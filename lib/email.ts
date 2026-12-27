import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = "OC Digital <no-reply@ocdigitalny.com>";

export async function sendClientCredentials(
  name: string, email: string, tempPassword: string,
) {
  await resend.emails.send({
    from: FROM,
    to: email,
    subject: "Your OC Digital client portal is ready",
    html: [
      `<p>Hi ${name},</p>`,
      `<p>Your portal is ready. Sign in at `,
      `https://portal.ocdigitalny.com/login</p>`,
      `<p>Temporary password: <b>${tempPassword}</b></p>`,
      `<p>You will be asked to change it after signing in.</p>`,
    ].join(""),
  });
}

export async function sendClientMessage(
  clientName: string, clientEmail: string, subject: string, message: string,
) {
  await resend.emails.send({
    from: FROM,
    to: "ocdigitalstrategy@gmail.com", // the director inbox
    replyTo: clientEmail,
    subject: `[Client Portal] ${subject}`,
    html: `<p><b>From:</b> ${clientName} (${clientEmail})</p><p>${message}</p>`,
  });
}