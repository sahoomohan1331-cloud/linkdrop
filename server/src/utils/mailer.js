const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.SMTP_EMAIL,
    pass: process.env.SMTP_APP_PASSWORD
  },
  connectionTimeout: 6000, // 6 seconds timeout to prevent hanging on Render
  greetingTimeout: 6000,
  socketTimeout: 6000
});

// Verify connection on startup
transporter.verify().then(() => {
  console.log('📧 Gmail SMTP connected — OTP emails ready');
}).catch(err => {
  console.error('📧 SMTP connection failed:', err.message);
});

/**
 * Send OTP email with a clean, styled HTML template
 */
async function sendOTP(toEmail, otp) {
  const html = `
    <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 480px; margin: 0 auto; background: #0a0a0f; border-radius: 12px; overflow: hidden; border: 1px solid #1a1a2e;">
      <div style="background: linear-gradient(135deg, #8b5cf6, #06b6d4); padding: 32px 24px; text-align: center;">
        <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: -0.5px;">⬡ LinkDrop</h1>
        <p style="color: rgba(255,255,255,0.85); margin: 8px 0 0; font-size: 14px;">Verify your email address</p>
      </div>
      <div style="padding: 32px 24px; text-align: center;">
        <p style="color: #9ca3af; font-size: 14px; margin: 0 0 24px;">Use this code to verify your email and create your LinkDrop account:</p>
        <div style="background: #13131f; border: 2px solid #2d2d44; border-radius: 8px; padding: 20px; margin: 0 auto; display: inline-block;">
          <span style="font-size: 36px; font-weight: 800; letter-spacing: 8px; color: #d4f93e; font-family: 'Courier New', monospace;">${otp}</span>
        </div>
        <p style="color: #6b7280; font-size: 12px; margin: 24px 0 0;">This code expires in <strong style="color: #f59e0b;">5 minutes</strong>.</p>
        <p style="color: #4b5563; font-size: 11px; margin: 16px 0 0;">If you didn't request this, you can safely ignore this email.</p>
      </div>
      <div style="background: #06060a; padding: 16px 24px; text-align: center; border-top: 1px solid #1a1a2e;">
        <p style="color: #4b5563; font-size: 11px; margin: 0;">© 2026 LinkDrop · Built with 💜</p>
      </div>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"LinkDrop" <${process.env.SMTP_EMAIL}>`,
    to: toEmail,
    subject: `${otp} is your LinkDrop verification code`,
    html
  });

  console.log(`📧 OTP sent to ${toEmail} (Message ID: ${info.messageId})`);
  return info;
}

module.exports = { sendOTP };
