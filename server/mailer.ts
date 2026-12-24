import nodemailer, { type Transporter } from 'nodemailer';

export interface ContactNotificationPayload {
  id: string;
  name: string;
  email: string;
  company?: string;
  projectType: string;
  budget: string;
  timeline?: string;
  message: string;
}

function escapeHtml(value: string): string {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST &&
      process.env.SMTP_USER &&
      process.env.SMTP_PASS &&
      process.env.CONTACT_NOTIFICATION_EMAIL
  );
}

let transporter: Transporter | null = null;

function getTransporter(): Transporter {
  if (!transporter) {
    const port = parseInt(process.env.SMTP_PORT || '465', 10);
    const secure = process.env.SMTP_SECURE
      ? process.env.SMTP_SECURE === 'true'
      : port === 465;

    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port,
      secure,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS
      }
    });
  }
  return transporter;
}

export async function sendContactNotification(
  payload: ContactNotificationPayload
): Promise<{ sent: boolean; skipped?: boolean; error?: string }> {
  if (!isSmtpConfigured()) {
    return { sent: false, skipped: true };
  }

  const fromAddress = process.env.SMTP_FROM || process.env.SMTP_USER!;
  const toAddress = process.env.CONTACT_NOTIFICATION_EMAIL!;

  const safeName = escapeHtml(payload.name);
  const safeEmail = escapeHtml(payload.email);
  const safeCompany = payload.company ? escapeHtml(payload.company) : '';
  const safeType = escapeHtml(payload.projectType);
  const safeBudget = escapeHtml(payload.budget);
  const safeTimeline = payload.timeline ? escapeHtml(payload.timeline) : '';
  const safeMessage = escapeHtml(payload.message).replace(/\n/g, '<br />');

  const textBody = [
    `New portfolio contact message (${payload.id})`,
    `Name: ${payload.name}`,
    `Email: ${payload.email}`,
    payload.company ? `Organization: ${payload.company}` : null,
    `Topic: ${payload.projectType}`,
    `Scope: ${payload.budget}`,
    payload.timeline ? `Timeline: ${payload.timeline}` : null,
    '',
    'Message:',
    payload.message
  ]
    .filter(Boolean)
    .join('\n');

  const htmlBody = `
    <div style="font-family: Arial, sans-serif; color: #14150F; background: #F3F0E8; padding: 24px;">
      <div style="max-width: 600px; margin: 0 auto; background: #FFFFFF; border: 1px solid #E9E5DA; border-radius: 12px; padding: 24px;">
        <h2 style="margin: 0 0 12px; font-size: 20px;">New Portfolio Contact Message</h2>
        <p style="margin: 0 0 16px; color: #5F5E55; font-size: 13px;">Submitted on Muhammad Umar's QA Portfolio</p>
        <table style="width: 100%; border-collapse: collapse; font-size: 14px; margin-bottom: 16px;">
          <tr><td style="padding: 6px 0; color: #5F5E55; width: 120px;"><strong>Name</strong></td><td>${safeName}</td></tr>
          <tr><td style="padding: 6px 0; color: #5F5E55;"><strong>Email</strong></td><td>${safeEmail}</td></tr>
          ${safeCompany ? `<tr><td style="padding: 6px 0; color: #5F5E55;"><strong>Organization</strong></td><td>${safeCompany}</td></tr>` : ''}
          <tr><td style="padding: 6px 0; color: #5F5E55;"><strong>Topic</strong></td><td>${safeType}</td></tr>
          <tr><td style="padding: 6px 0; color: #5F5E55;"><strong>Scope</strong></td><td>${safeBudget}</td></tr>
          ${safeTimeline ? `<tr><td style="padding: 6px 0; color: #5F5E55;"><strong>Timeline</strong></td><td>${safeTimeline}</td></tr>` : ''}
        </table>
        <div style="background: #F3F0E8; border-radius: 8px; padding: 14px; font-size: 14px; line-height: 1.5;">
          ${safeMessage}
        </div>
      </div>
    </div>
  `;

  try {
    const cleanSubjectName = payload.name.replace(/[\r\n]+/g, ' ').trim();
    const cleanReplyTo = payload.email.replace(/[\r\n]+/g, '').trim();
    await getTransporter().sendMail({
      from: fromAddress,
      to: toAddress,
      replyTo: cleanReplyTo,
      subject: `New QA Portfolio Inquiry from ${cleanSubjectName}`,
      text: textBody,
      html: htmlBody
    });
    return { sent: true };
  } catch (err: any) {
    console.error('[mailer] Failed to send contact notification email:', err?.message || err);
    return { sent: false, error: 'Email notification could not be sent' };
  }
}
