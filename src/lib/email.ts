import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.example.com",
  port: Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_SECURE === "true",
  auth: {
    user: process.env.EMAIL_USER || "user",
    pass: process.env.EMAIL_PASS || "pass",
  },
});

export const sendEmail = async (to: string, subject: string, text: string, html?: string) => {
  if (!process.env.EMAIL_HOST) {
    console.log("Mock Email Sent:", { to, subject, text });
    return;
  }
  
  try {
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM || '"Support" <support@example.com>',
      to,
      subject,
      text,
      html: html || text,
    });
    console.log("Message sent: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    return null;
  }
};

