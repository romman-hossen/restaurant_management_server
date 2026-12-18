import nodemailer from "nodemailer";

// SMTP_URL looks like smtps://user:password@smtp.example.com
// Without it no email is sent and everything else still works.
export const sendMail = async ({ to, subject, text }) => {
  if (!process.env.SMTP_URL) return false;

  const transport = nodemailer.createTransport({
    url: process.env.SMTP_URL,
    // A slow mail server must not keep a customer waiting
    connectionTimeout: 5000,
    greetingTimeout: 5000,
    socketTimeout: 5000,
  });
  await transport.sendMail({ from: process.env.MAIL_FROM || to, to, subject, text });
  return true;
};
