import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

/**
 * Two drivers:
 *   console -> logs the code, so local development needs no mail credentials
 *   resend  -> POSTs to the Resend API
 *
 * Add another driver by extending the switch in `send`.
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(private readonly config: ConfigService) {}

  async sendOtp(email: string, code: string, ttlMinutes: number): Promise<void> {
    const subject = `Your sign-in code: ${code}`;
    const text = [
      `Your one-time sign-in code is ${code}.`,
      ``,
      `It expires in ${ttlMinutes} minutes and can only be used once.`,
      `If you did not request this, you can ignore this email.`,
    ].join('\n');

    await this.send(email, subject, text);
  }

  private async send(to: string, subject: string, text: string): Promise<void> {
    const driver = this.config.get<string>('MAIL_DRIVER', 'console');

    if (driver === 'resend') {
      await this.sendViaResend(to, subject, text);
      return;
    }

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

  private async sendViaResend(to: string, subject: string, text: string): Promise<void> {
    const apiKey = this.config.get<string>('RESEND_API_KEY');
    const from = this.config.get<string>('MAIL_FROM');

    if (!apiKey || !from) {
      throw new Error('MAIL_DRIVER=resend requires RESEND_API_KEY and MAIL_FROM');
    }

    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });

    if (!response.ok) {
      const body = await response.text();
      this.logger.error(`Resend rejected the message (${response.status}): ${body}`);
      throw new Error('Failed to send email');
    }
  }
}
