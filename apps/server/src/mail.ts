/**
 * @file   apps/server/src/mail.ts
 * @brief  Outgoing mail: the port, SMTP through nodemailer, and a mailbox for tests.
 *
 * Responsibility: the forgotten-password mail is the only mail (DECISIONS D24). SMTP comes from
 *                 SC_SMTP_HOST and SC_SMTP_PORT (development: Mailpit of ops/compose.dev.yml);
 *                 without them there is no mailer and the reset route says so. Plain text only.
 *                 A relay that is not loopback is used only with TLS (D209).
 * Depends on:     nodemailer
 */
import nodemailer from 'nodemailer';

export interface Mail {
  readonly to: string;
  readonly subject: string;
  readonly text: string;
}

export interface Mailer {
  send(mail: Mail): Promise<void>;
}

export interface SmtpConfig {
  readonly host: string;
  readonly port: number;
  readonly from: string;
}

// The relay of this machine: 127.0.0.0/8, ::1 or localhost, with or without the brackets of an IPv6 literal.
const isLoopback = (host: string): boolean =>
  /^127\./.test(host) || ['localhost', '::1', '[::1]'].includes(host.toLowerCase());

/**
 * A plain connection on the loopback relay (development: Mailpit). Any other relay must give
 * TLS (`requireTLS`: STARTTLS or nothing, never a downgrade), so a mail goes encrypted or fails:
 * the link in it must not travel in the clear (D209). A real server's relay settings come with
 * the installer (BACKLOG 11).
 */
export function transportOptions(config: SmtpConfig): {
  readonly host: string;
  readonly port: number;
  readonly secure: boolean;
  readonly requireTLS: boolean;
} {
  return {
    host: config.host,
    port: config.port,
    secure: false,
    requireTLS: !isLoopback(config.host),
  };
}

export function smtpMailer(config: SmtpConfig): Mailer {
  const transport = nodemailer.createTransport(transportOptions(config));
  return {
    async send(mail) {
      await transport.sendMail({ from: config.from, ...mail });
    },
  };
}

/** Keeps every mail in a list, for tests. */
export function mailbox(): Mailer & { readonly sent: Mail[] } {
  const sent: Mail[] = [];
  return {
    sent,
    send: (mail) => {
      sent.push(mail);
      return Promise.resolve();
    },
  };
}
