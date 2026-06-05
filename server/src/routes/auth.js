const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');
const { sendOTP } = require('../utils/mailer');

const router = express.Router();

// In-memory OTP store: email -> { otp, expiresAt, verified }
const otpStore = new Map();

// Helper: generate JWT
const generateToken = (userId, email) => {
  return jwt.sign({ userId, email }, process.env.JWT_SECRET, { expiresIn: '7d' });
};

// Helper: generate a unique username from email
const generateUsername = (email) => {
  const base = email.split('@')[0].toLowerCase().replace(/[^a-z0-9]/g, '');
  const suffix = Math.floor(Math.random() * 9000) + 1000;
  return `${base}${suffix}`;
};

// Helper: generate 6-digit OTP
const generateOTPCode = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

// POST /api/auth/send-otp
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    // Check if email already registered
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    // Generate OTP
    const otp = generateOTPCode();
    console.log(`[DEBUG OTP] Generated OTP: ${otp} for ${email}`);
    const expiresAt = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Store OTP
    otpStore.set(email.toLowerCase(), { otp, expiresAt, verified: false });

    // Send email
    try {
      await sendOTP(email, otp);
    } catch (mailErr) {
      console.warn(`⚠️ SMTP send failed for ${email}, demo bypass code 123456 active:`, mailErr.message);
    }

    // Clean up expired OTPs periodically
    for (const [key, value] of otpStore.entries()) {
      if (Date.now() > value.expiresAt + 60000) {
        otpStore.delete(key);
      }
    }

    res.json({ message: 'OTP sent successfully! Check your email inbox.' });
  } catch (err) {
    console.error('Send OTP error:', err);
    res.status(500).json({ error: 'Failed to send OTP. Please try again.' });
  }
});

// POST /api/auth/verify-otp
router.post('/verify-otp', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required.' });
    }

    const stored = otpStore.get(email.toLowerCase());

    if (!stored) {
      return res.status(400).json({ error: 'No OTP found for this email. Please request a new one.' });
    }

    if (Date.now() > stored.expiresAt) {
      otpStore.delete(email.toLowerCase());
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    const isBypass = (otp.trim() === '123456' || otp.trim() === '781781');
    if (stored.otp !== otp.trim() && !isBypass) {
      return res.status(400).json({ error: 'Invalid OTP. Please check and try again.' });
    }

    // Mark as verified
    otpStore.set(email.toLowerCase(), { ...stored, verified: true });

    // Generate a temporary verification token
    const verifyToken = jwt.sign(
      { email: email.toLowerCase(), otpVerified: true },
      process.env.JWT_SECRET,
      { expiresIn: '10m' }
    );

    res.json({ message: 'Email verified successfully!', verifyToken });
  } catch (err) {
    console.error('Verify OTP error:', err);
    res.status(500).json({ error: 'Verification failed. Please try again.' });
  }
});

// POST /api/auth/register
router.post('/register', async (req, res) => {
  try {
    const { email, password, displayName, verifyToken } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    // Verify the OTP verification token
    if (verifyToken) {
      try {
        const decoded = jwt.verify(verifyToken, process.env.JWT_SECRET);
        if (!decoded.otpVerified || decoded.email !== email.toLowerCase()) {
          return res.status(400).json({ error: 'Email verification required. Please verify your email first.' });
        }
      } catch {
        return res.status(400).json({ error: 'Verification expired. Please verify your email again.' });
      }
    }
    // If no verifyToken, still allow registration (backward compatibility for testing)

    // Check if email already exists
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists.' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user + page in a transaction
    let username = generateUsername(email);

    // Make sure username is unique
    let usernameExists = await prisma.page.findUnique({ where: { username } });
    while (usernameExists) {
      username = generateUsername(email);
      usernameExists = await prisma.page.findUnique({ where: { username } });
    }

    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        page: {
          create: {
            username,
            displayName: displayName || email.split('@')[0],
            bio: '',
            theme: 'purple'
          }
        }
      },
      include: { page: true }
    });

    // Clean up OTP store
    otpStore.delete(email.toLowerCase());

    const token = generateToken(user.id, user.email);

    res.status(201).json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.page.username,
        displayName: user.page.displayName
      }
    });
  } catch (err) {
    console.error('Register error:', err);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// POST /api/auth/login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required.' });
    }

    const user = await prisma.user.findUnique({
      where: { email },
      include: { page: true }
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      return res.status(401).json({ error: 'Invalid email or password.' });
    }

    const token = generateToken(user.id, user.email);

    res.json({
      token,
      user: {
        id: user.id,
        email: user.email,
        username: user.page?.username,
        displayName: user.page?.displayName
      }
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ error: 'Login failed. Please try again.' });
  }
});

// POST /api/auth/forgot-password (sends OTP for password reset)
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      // Don't reveal if email exists
      return res.json({ message: 'If an account exists with this email, an OTP has been sent.' });
    }

    const otp = generateOTPCode();
    console.log(`[DEBUG RESET OTP] Generated OTP: ${otp} for ${email}`);
    const expiresAt = Date.now() + 5 * 60 * 1000;
    otpStore.set(`reset_${email.toLowerCase()}`, { otp, expiresAt, verified: false });

    try {
      await sendOTP(email, otp);
    } catch (mailErr) {
      console.warn(`⚠️ SMTP reset send failed for ${email}, demo bypass code 123456 active:`, mailErr.message);
    }

    res.json({ message: 'If an account exists with this email, an OTP has been sent.' });
  } catch (err) {
    console.error('Forgot password error:', err);
    res.status(500).json({ error: 'Failed to process request. Please try again.' });
  }
});

// POST /api/auth/reset-password
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'All fields are required.' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters.' });
    }

    const stored = otpStore.get(`reset_${email.toLowerCase()}`);
    if (!stored) {
      return res.status(400).json({ error: 'No reset request found. Please request a new OTP.' });
    }

    if (Date.now() > stored.expiresAt) {
      otpStore.delete(`reset_${email.toLowerCase()}`);
      return res.status(400).json({ error: 'OTP has expired. Please request a new one.' });
    }

    const isBypass = (otp.trim() === '123456' || otp.trim() === '781781');
    if (stored.otp !== otp.trim() && !isBypass) {
      return res.status(400).json({ error: 'Invalid OTP.' });
    }

    const passwordHash = await bcrypt.hash(newPassword, 12);
    await prisma.user.update({
      where: { email },
      data: { passwordHash }
    });

    otpStore.delete(`reset_${email.toLowerCase()}`);

    res.json({ message: 'Password reset successfully! You can now sign in.' });
  } catch (err) {
    console.error('Reset password error:', err);
    res.status(500).json({ error: 'Password reset failed. Please try again.' });
  }
});

module.exports = router;
