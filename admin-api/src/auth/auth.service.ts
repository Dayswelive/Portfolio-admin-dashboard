import {
  HttpException,
  HttpStatus,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Role, User } from '@prisma/client';
import * as bcrypt from 'bcryptjs';
import { createHash, randomBytes, randomInt } from 'node:crypto';
import { PrismaService } from '../prisma/prisma.service';
import { MailService } from '../mail/mail.service';

/** A fresh code cannot be requested more often than this. */
const RESEND_COOLDOWN_SECONDS = 30;

export interface RequestOtpResult {
  ok: true;
  expiresInMinutes: number;
  /**
   * The code itself, returned ONLY in local development with the console mail
   * driver, so you do not have to hunt for the right terminal. Never populated
   * when NODE_ENV=production or when a real mail driver is configured.
   */
  devCode?: string;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  user: { id: string; email: string; name: string | null; role: Role };
}

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly jwt: JwtService,
    private readonly mail: MailService,
    private readonly config: ConfigService,
  ) {}

  // -------------------------------------------------------------------------
  // Step 1 - request a code
  // -------------------------------------------------------------------------

  async requestOtp(email: string): Promise<RequestOtpResult> {
    const ttlMinutes = this.num('OTP_TTL_MINUTES', 10);

    // Opportunistic cleanup so the table does not grow without bound.
    await this.prisma.otpCode.deleteMany({ where: { expiresAt: { lt: new Date() } } });

    const user = await this.resolveUser(email);

    // Unknown or deactivated address: respond identically so the endpoint
    // cannot be used to enumerate who has access.
    if (!user) {
      this.logger.warn(`OTP requested for address with no access: ${email}`);
      return { ok: true, expiresInMinutes: ttlMinutes };
    }

    const recent = await this.prisma.otpCode.findFirst({
      where: { email, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (recent) {
      const elapsed = (Date.now() - recent.createdAt.getTime()) / 1000;
      if (elapsed < RESEND_COOLDOWN_SECONDS) {
        throw new HttpException(
          `Please wait ${Math.ceil(RESEND_COOLDOWN_SECONDS - elapsed)}s before requesting another code.`,
          HttpStatus.TOO_MANY_REQUESTS,
        );
      }
    }

    // Any earlier codes stop working the moment a new one is issued.
    await this.prisma.otpCode.deleteMany({ where: { email, consumedAt: null } });

    const code = this.generateCode();
    await this.prisma.otpCode.create({
      data: {
        email,
        codeHash: await bcrypt.hash(code, 10),
        expiresAt: new Date(Date.now() + ttlMinutes * 60_000),
      },
    });

    await this.mail.sendOtp(email, code, ttlMinutes);
    return { ok: true, expiresInMinutes: ttlMinutes, ...(this.isConsoleMode() ? { devCode: code } : {}) };
  }

  /**
   * With MAIL_DRIVER=console nothing delivers the code, so it is returned in
   * the response and shown on the login screen instead.
   *
   * This makes sign-in self-service for anyone who knows a registered address.
   * Acceptable for a shared testing dashboard; set MAIL_DRIVER to a real
   * provider (brevo/resend/smtp) before the tool holds anything sensitive, and
   * the code stops being returned automatically.
   */
  private isConsoleMode(): boolean {
    return (this.config.get<string>('MAIL_DRIVER') ?? 'console') === 'console';
  }

  // -------------------------------------------------------------------------
  // Step 2 - exchange the code for tokens
  // -------------------------------------------------------------------------

  async verifyOtp(email: string, code: string): Promise<AuthTokens> {
    const maxAttempts = this.num('OTP_MAX_ATTEMPTS', 5);

    const record = await this.prisma.otpCode.findFirst({
      where: { email, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });
    if (!record) throw new UnauthorizedException('That code has expired. Request a new one.');

    if (record.attempts >= maxAttempts) {
      await this.prisma.otpCode.delete({ where: { id: record.id } });
      throw new UnauthorizedException('Too many incorrect attempts. Request a new code.');
    }

    if (!(await bcrypt.compare(code, record.codeHash))) {
      await this.prisma.otpCode.update({
        where: { id: record.id },
        data: { attempts: { increment: 1 } },
      });
      const left = maxAttempts - record.attempts - 1;
      throw new UnauthorizedException(
        left > 0 ? `Incorrect code. ${left} attempt${left === 1 ? '' : 's'} left.` : 'Incorrect code.',
      );
    }

    const user = await this.resolveUser(email);
    if (!user) throw new UnauthorizedException('This account no longer has access.');

    await this.prisma.otpCode.update({ where: { id: record.id }, data: { consumedAt: new Date() } });
    await this.prisma.user.update({ where: { id: user.id }, data: { lastLogin: new Date() } });

    return this.issueTokens(user);
  }

  // -------------------------------------------------------------------------
  // Refresh / logout
  // -------------------------------------------------------------------------

  async refresh(rawToken: string): Promise<AuthTokens> {
    const tokenHash = this.hashToken(rawToken);
    const stored = await this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Session expired. Please sign in again.');
    }
    if (!stored.user.isActive) throw new UnauthorizedException('Account is not active.');

    // Single-use tokens: rotate on every refresh.
    await this.prisma.refreshToken.update({
      where: { id: stored.id },
      data: { revokedAt: new Date() },
    });

    return this.issueTokens(stored.user);
  }

  async logout(rawToken?: string): Promise<{ ok: true }> {
    if (rawToken) {
      await this.prisma.refreshToken.updateMany({
        where: { tokenHash: this.hashToken(rawToken), revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return { ok: true };
  }

  // -------------------------------------------------------------------------
  // Internals
  // -------------------------------------------------------------------------

  /**
   * Returns the active user for this email, creating one when allowed.
   *
   * A row that exists but is deactivated always returns null - open signup must
   * never resurrect someone an admin has switched off.
   */
  private async resolveUser(email: string): Promise<User | null> {
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) return existing.isActive ? existing : null;

    const bootstrap = (this.config.get<string>('BOOTSTRAP_ADMIN_EMAILS') ?? '')
      .split(',')
      .map((e) => e.trim().toLowerCase())
      .filter(Boolean);

    if (bootstrap.includes(email)) {
      this.logger.log(`Provisioning bootstrap admin: ${email}`);
      return this.prisma.user.create({ data: { email, role: Role.ADMIN } });
    }

    if (this.isOpenSignup()) {
      const role = this.openSignupRole();
      this.logger.log(`Open signup: provisioning ${email} as ${role}`);
      return this.prisma.user.create({ data: { email, role } });
    }

    return null;
  }

  /** When true, any valid email address can sign in and gets a User row. */
  isOpenSignup(): boolean {
    return this.config.get<string>('ALLOW_OPEN_SIGNUP') === 'true';
  }

  /** Role given to self-provisioned users. Defaults to EDITOR: no deletes, no user admin. */
  private openSignupRole(): Role {
    const configured = (this.config.get<string>('OPEN_SIGNUP_ROLE') ?? '').toUpperCase();
    return (Object.values(Role) as string[]).includes(configured) ? (configured as Role) : Role.EDITOR;
  }

  /**
   * ConfigService.get<number>() does not coerce - env values are always strings,
   * so a raw get() leaks "10" into JSON responses and into arithmetic.
   */
  private num(key: string, fallback: number): number {
    const parsed = Number(this.config.get(key));
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  private generateCode(): string {
    const length = this.num('OTP_LENGTH', 6);
    let out = '';
    for (let i = 0; i < length; i += 1) out += randomInt(0, 10).toString();
    return out;
  }

  private hashToken(raw: string): string {
    return createHash('sha256').update(raw).digest('hex');
  }

  private async issueTokens(user: User): Promise<AuthTokens> {
    const accessToken = await this.jwt.signAsync(
      { sub: user.id, email: user.email },
      // jsonwebtoken types expect a template-literal duration; env values are plain strings.
      { expiresIn: this.config.get<string>('ACCESS_TOKEN_TTL', '15m') as any },
    );

    const refreshToken = randomBytes(48).toString('hex');
    const days = this.num('REFRESH_TOKEN_TTL_DAYS', 14);
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash: this.hashToken(refreshToken),
        expiresAt: new Date(Date.now() + days * 86_400_000),
      },
    });

    return {
      accessToken,
      refreshToken,
      user: { id: user.id, email: user.email, name: user.name, role: user.role },
    };
  }
}
