import nodemailer from "nodemailer";
import dotenv from 'dotenv';

dotenv.config();

if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
  console.warn("WARNING: Email credentials (EMAIL_USER/EMAIL_PASS) might be missing in process.env");
}

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 587,
  secure: false,
  auth: {
    user: process.env.EMAIL_USER || "",
    pass: process.env.EMAIL_PASS || "",
  },
  tls: {
    rejectUnauthorized: false,
  },
});

// Verify transporter on startup
transporter.verify((error) => {
  if (error) {
    console.error("❌ SMTP Connection Error:", error.message);
  } else {
    console.log("✅ Email transporter is ready to send messages");
  }
});

/**
 * Send a plain HTML email (no Handlebars template needed)
 * @param {object} options
 * @param {string} options.to
 * @param {string} options.subject
 * @param {string} options.html  - HTML string
 * @param {string} [options.text] - Plain text fallback
 */
const sendEmail = async ({ to, subject, html, text }) => {
  try {
    const info = await transporter.sendMail({
      from: `"EduSphere" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
      text: text || html.replace(/<[^>]+>/g, ""),
    });
    console.log("📧 Email sent to", to, "| Message ID:", info.messageId);
  } catch (err) {
    console.error("❌ Failed to send email to", to, ":", err.message);
    throw err;
  }
};

export default sendEmail;