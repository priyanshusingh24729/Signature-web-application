import nodemailer from 'nodemailer';
import util from 'util';

let transporter;

if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_PORT === '465',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
} else {
  // Development fallback: simple logger transport
  transporter = {
    sendMail: async (mailOptions) => {
      // Log message to console and pretend it was sent
      // Avoid exposing huge HTML blobs in logs during tests
      // Use util.inspect for compact output
      const brief = {
        from: mailOptions.from,
        to: mailOptions.to,
        subject: mailOptions.subject,
      };
      console.info('[mail-dev] sendMail called:', util.inspect(brief, { colors: false, depth: 2 }));
      return Promise.resolve({ accepted: [mailOptions.to] });
    },
  };
}

const buildMail = (to, subject, html) => ({
  from: process.env.EMAIL_FROM || 'noreply@signatureapp.local',
  to,
  subject,
  html,
});

export const sendVerificationEmail = async (email, verificationLink) => {
  const mailOptions = buildMail(
    email,
    'Verify Your Email - Signature App',
    `
      <h2>Email Verification</h2>
      <p>Thank you for signing up! Please verify your email address by clicking the link below:</p>
      <a href="${verificationLink}">Verify Email</a>
      <p>This link expires in 24 hours.</p>
    `
  );

  return transporter.sendMail(mailOptions);
};

export const sendSigningRequest = async (email, signingLink, documentName, message) => {
  const mailOptions = buildMail(
    email,
    `Signature Required: ${documentName}`,
    `
      <h2>Signature Request</h2>
      <p>You have been requested to sign the document: <strong>${documentName}</strong></p>
      <p>${message || ''}</p>
      <a href="${signingLink}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
        Sign Document
      </a>
      <p>This signing link expires in 7 days.</p>
    `
  );

  return transporter.sendMail(mailOptions);
};

export const sendDocumentCompleted = async (email, documentName) => {
  const mailOptions = buildMail(
    email,
    `Document Completed: ${documentName}`,
    `
      <h2>Document Signing Completed</h2>
      <p>The document "<strong>${documentName}</strong>" has been signed by all parties and is now complete.</p>
      <p>You can download the fully signed document from your dashboard.</p>
    `
  );

  return transporter.sendMail(mailOptions);
};

export const sendPasswordResetEmail = async (email, resetLink) => {
  const mailOptions = buildMail(
    email,
    'Password Reset - Signature App',
    `
      <h2>Password Reset Request</h2>
      <p>We received a password reset request for your account. Click the link below to reset your password:</p>
      <a href="${resetLink}">Reset Password</a>
      <p>This link expires in 1 hour. If you didn't request this, please ignore this email.</p>
    `
  );

  return transporter.sendMail(mailOptions);
};
