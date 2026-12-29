import nodemailer from "nodemailer";

let transporter = null;

function getTransporter() {
  if (transporter) return transporter;
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  return transporter;
}

/**
 * Sends an email when SMTP is configured; otherwise logs it to the console.
 * Never throws — email failures must not break the request flow.
 */
export async function sendEmail({ to, subject, html, text }) {
  const t = getTransporter();
  if (!t) {
    console.log(`[email:skipped] To: ${to} | Subject: ${subject}`);
    return { skipped: true };
  }
  try {
    await t.sendMail({
      from: process.env.EMAIL_FROM || "EventHub <no-reply@eventhub.dev>",
      to,
      subject,
      text,
      html,
    });
    return { sent: true };
  } catch (err) {
    console.error("[email:error]", err.message);
    return { error: err.message };
  }
}

export function registrationEmailTemplate({ name, eventTitle, ticketCode, status }) {
  return `
    <div style="font-family:sans-serif;max-width:560px;margin:auto">
      <h2 style="color:#4f46e5">EventHub</h2>
      <p>Hi ${name},</p>
      <p>Your registration for <strong>${eventTitle}</strong> is <strong>${status}</strong>.</p>
      <p>Ticket number: <code>${ticketCode}</code></p>
      <p>You can view and download your ticket from your dashboard.</p>
      <hr /><p style="color:#888;font-size:12px">EventHub — Online Event Registration System</p>
    </div>`;
}
