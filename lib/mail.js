import nodemailer from "nodemailer";

export function isMailConfigured() {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

function createTransport() {
  const port = Number(process.env.SMTP_PORT) || 465;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
}

const escapeHtml = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );

// Sends a "let's connect" form submission to the site owner.
// Reply-To is the visitor, so hitting reply answers them directly.
export async function sendContactEmail({ name, email, message }) {
  const to = process.env.CONTACT_TO || process.env.ADMIN_EMAIL;
  if (!to) throw new Error("CONTACT_TO / ADMIN_EMAIL is not set");

  if (!isMailConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      // Local development only: no SMTP set up, so print the message in the server console.
      console.log(`[mail] SMTP not configured. Contact message to ${to}:\n${name} <${email}>\n${message}`);
      return;
    }
    throw new Error("SMTP is not configured");
  }

  await createTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    replyTo: `"${name.replace(/"/g, "")}" <${email}>`,
    subject: `Portfolio message from ${name}`,
    text: `From: ${name} <${email}>\n\n${message}`,
    html: `<p><strong>${escapeHtml(name)}</strong> (<a href="mailto:${escapeHtml(email)}">${escapeHtml(email)}</a>) sent you a message:</p><p style="white-space:pre-wrap">${escapeHtml(message)}</p>`,
  });
}

// Sends the password reset link. Throws if SMTP is missing or the send fails.
export async function sendResetEmail(to, link) {
  if (!isMailConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      // Local development only: no SMTP set up, so print the link in the server console.
      console.log(`[mail] SMTP not configured. Reset link for ${to}: ${link}`);
      return;
    }
    throw new Error("SMTP is not configured");
  }

  await createTransport().sendMail({
    from: process.env.MAIL_FROM || process.env.SMTP_USER,
    to,
    subject: "Reset your portfolio admin password",
    text: `Use this link to reset your admin password. It expires in 30 minutes and works once.\n\n${link}\n\nIf you did not request this, you can ignore this email.`,
    html: `<p>Use this link to reset your admin password. It expires in 30 minutes and works once.</p><p><a href="${link}">${link}</a></p><p>If you did not request this, you can ignore this email.</p>`,
  });
}
