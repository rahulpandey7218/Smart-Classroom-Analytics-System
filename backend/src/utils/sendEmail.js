const { createTransporter } = require('../config/smtp');

const sendEmail = async (to, subject, text, html) => {
  try {
    const transporter = createTransporter();
    
    const mailOptions = {
      from: process.env.SMTP_FROM,
      to,
      subject,
      text,
      html,
    };

    const info = await transporter.sendMail(mailOptions);
    console.log('Email sent: ' + info.response);
    return info;
  } catch (error) {
    console.error('Error sending email:', error);
    if (error.message?.startsWith('Missing email configuration:')) {
      throw error;
    }

    throw new Error('Failed to send email. Check SMTP host, port, username, password, and sender address.');
  }
};

module.exports = sendEmail;
