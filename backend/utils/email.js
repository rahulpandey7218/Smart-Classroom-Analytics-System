const nodemailer = require('nodemailer');

const smtpPort = Number(process.env.SMTP_PORT) || 587;
const smtpSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: smtpPort,
  secure: smtpSecure,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  },
  requireTLS: true,
  tls: {
    rejectUnauthorized: false
  }
});

transporter.verify((error, success) => {
  if (error) {
    console.error('SMTP configuration problem:', error);
  } else {
    console.log('SMTP is configured and ready.');
  }
});

const sendOTP = async (email, otp) => {
  try {
    await transporter.sendMail({
      from: `"Smart Classroom" <${process.env.SMTP_USER}>`,
      to: email,
      subject: 'Your OTP Verification Code',
      html: `<h2>Smart Classroom Analytics</h2><p>Your OTP is: <strong>${otp}</strong></p><p>Valid for 10 minutes.</p>`
    });
  } catch (err) {
    console.error('Failed to send OTP email:', err);
    throw new Error('Failed to send OTP email. Check SMTP credentials and Gmail app password settings.');
  }
};

const sendNotificationEmail = async (email, subject, message) => {
  try {
    await transporter.sendMail({
      from: `"Smart Classroom" <${process.env.SMTP_USER}>`,
      to: email,
      subject,
      html: `<h2>${subject}</h2><p>${message}</p>`
    });
  } catch (err) {
    console.error('Failed to send notification email:', err);
    throw err;
  }
};

module.exports = { sendOTP, sendNotificationEmail };
