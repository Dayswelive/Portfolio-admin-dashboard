import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport, type Transporter } from 'nodemailer';

/** Nothing should keep a login request waiting longer than this. */
const SEND_TIMEOUT_MS = 15_000;

/**
 * Four drivers:
 *   console -> logs the code, so local development needs no mail credentials
 *   brevo   -> Brevo HTTP API; a single verified sender is enough, no domain
 *   resend  -> Resend HTTP API; needs a verified sending *domain*
 *   smtp    -> any SMTP server, incl. Gmail with an app password
 *
 * Pick an HTTP driver when hosting on Render, Vercel or Fly: they block
 * outbound SMTP ports (25/465/587), so `smtp` there hangs until it times out.
 *
 * Add another driver by extending the switch in `send`.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  /** Built once and reused; nodemailer pools connections internally. */
  private transporter?: Transporter;

  constructor(private readonly config: ConfigService) {}

  async sendOtp(email: string, code: string, ttlMinutes: number): Promise<void> {
    const subject = `Your sign-in code: ${code}`;
    const text = [
      `Your one-time sign-in code is ${code}.`,
      ``,
      `It expires in ${ttlMinutes} minutes and can only be used once.`,
      `If you did not request this, you can ignore this email.`,
    ].join('\n');

    const html = `
      <div style="font-family:system-ui,-apple-system,'Segoe UI',sans-serif;max-width:420px">
        <h2 style="font-size:16px;margin:0 0 12px">Portfolio Admin sign-in</h2>
        <p style="font-size:14px;color:#475569;margin:0 0 16px">Use this code to sign in:</p>
        <p style="font-size:30px;font-weight:700;letter-spacing:6px;margin:0 0 16px">${code}</p>
        <p style="font-size:13px;color:#64748b;margin:0">
          Expires in ${ttlMinutes} minutes and can only be used once.<br>
          If you did not request this, you can ignore this email.
        </p>
      </div>`;

    await this.send(email, subject, text, html);
  }

  private async send(to: string, subject: string, text: string, html?: string): Promise<void> {
    const driver = this.config.get<string>('MAIL_DRIVER', 'console');

    switch (driver) {
      case 'brevo':
        return this.sendViaBrevo(to, subject, text, html);
      case 'smtp':
        return this.sendViaSmtp(to, subject, text, html);
      case 'resend':
        return this.sendViaResend(to, subject, text, html);
      default:
        // Deliberately loud so the code is easy to spot in the terminal.
        this.logger.log(
          `\n` +
            `+--------------------------------------------------+\n` +
            `| OUTBOUND EMAIL (MAIL_DRIVER=console)             |\n` +
            `+--------------------------------------------------+\n` +
            `  To:      ${to}\n` +
            `  Subject: ${subject}\n\n` +
            text.replace(/^/gm, '  ') +
            `\n+--------------------------------------------------+`,
        );
    }
  }

  /**
   * Brevo needs only a verified *sender address* - no domain ownership - so a
   * plain Gmail sender can reach any recipient. Over HTTPS, so host SMTP
   * blocks do not apply.
   */
  private async sendViaBrevo(to: string, subject: string, text: string, html?: string): Promise<void> {
    const apiKey = this.config.get<string>('BREVO_API_KEY');
    if (!apiKey) {
      this.logger.error('MAIL_DRIVER=brevo requires BREVO_API_KEY');
      throw new ServiceUnavailableException('Email is not configured. Contact the administrator.');
    }

    const { name, email } = this.parseFrom();
    if (!email) {
      this.logger.error('MAIL_DRIVER=brevo requires MAIL_FROM to contain a sender address');
      throw new ServiceUnavailableException('Email is not configured. Contact the administrator.');
    }

    await this.postJson(
      'https://api.brevo.com/v3/smtp/email',
      { 'api-key': apiKey },
      {
        sender: { name, email },
        to: [{ email: to }],
        subject,
        textContent: text,
        htmlContent: html ?? text,
      },
      'Brevo',
      to,
    );
  }

  /** Accepts either `Name <a@b.com>` or a bare `a@b.com`. */
  private parseFrom(): { name: string; email: string } {
    const raw = (this.config.get<string>('MAIL_FROM') ?? '').trim().replace(/^"|"$/g, '');
    const match = raw.match(/^(.*?)\s*<([^>]+)>$/);
    if (match) return { name: match[1].trim() || 'Portfolio Admin', email: match[2].trim() };
    return { name: 'Portfolio Admin', email: raw };
  }

  /** Shared POST + error handling for the HTTP providers. */
  private async postJson(
    url: string,
    headers: Record<string, string>,
    body: unknown,
    provider: string,
    to: string,
  ): Promise<void> {
    let response: Response;
    try {
      response = await fetch(url, {
        method: 'POST',
        headers: { ...headers, 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(body),
        signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`${provider} request failed: ${message}`);
      throw new ServiceUnavailableException('Could not send the sign-in code. Please try again shortly.');
    }

    if (!response.ok) {
      // The provider's body says exactly what is wrong (unverified sender,
      // bad key, quota) - worth logging verbatim.
      this.logger.error(`${provider} rejected the message (${response.status}): ${await response.text()}`);
      throw new ServiceUnavailableException('Could not send the sign-in code. Please try again shortly.');
    }

    this.logger.log(`Sent sign-in code to ${to} via ${provider}`);
  }

  /**
   * Works with any SMTP server. For Gmail you need SMTP_USER plus an app
   * password (not the account password), which requires 2FA on the account.
   *
   * Will NOT work on Render/Vercel/Fly - they block outbound SMTP ports.
   */
  private async sendViaSmtp(to: string, subject: string, text: string, html?: string): Promise<void> {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASSWORD');

    if (!host || !user || !pass) {
      this.logger.error('MAIL_DRIVER=smtp requires SMTP_HOST, SMTP_USER and SMTP_PASSWORD');
      throw new ServiceUnavailableException('Email is not configured. Contact the administrator.');
    }

    const port = Number(this.config.get('SMTP_PORT', 465));
    this.transporter ??= createTransport({
      host,
      port,
      // 465 is implicit TLS; 587 upgrades via STARTTLS.
      secure: (this.config.get<string>('SMTP_SECURE') ?? String(port === 465)) === 'true',
      auth: { user, pass },
      // Without these a host that silently drops SMTP traffic leaves the login
      // request hanging for minutes instead of failing fast.
      connectionTimeout: SEND_TIMEOUT_MS,
      greetingTimeout: SEND_TIMEOUT_MS,
      socketTimeout: SEND_TIMEOUT_MS,
    });

    // Gmail rewrites or rejects a From that is not the authenticated account,
    // so fall back to SMTP_USER rather than trusting MAIL_FROM blindly.
    const from = this.config.get<string>('MAIL_FROM') || user;

    try {
      const info = await this.transporter.sendMail({ from, to, subject, text, html });
      this.logger.log(`Sent sign-in code to ${to} (${info.messageId})`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      this.logger.error(`SMTP send to ${to} failed: ${message}`);
      throw new ServiceUnavailableException('Could not send the sign-in code. Please try again shortly.');
    }
  }

  private async sendViaResend(to: string, subject: string, text: string, html?: string): Promise<void> {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    const from = this.config.get<string>('MAIL_FROM');

    if (!apiKey || !from) {
      this.logger.error('MAIL_DRIVER=resend requires RESEND_API_KEY and MAIL_FROM');
      throw new ServiceUnavailableException('Email is not configured. Contact the administrator.');
    }

    await this.postJson(
      'https://api.resend.com/emails',
      { Authorization: `Bearer ${apiKey}` },
      { from, to: [to], subject, text, html },
      'Resend',
      to,
    );
  }
}
