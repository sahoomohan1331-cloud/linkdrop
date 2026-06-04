const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/page — get current user's page (protected)
router.get('/page', authMiddleware, async (req, res) => {
  try {
    const page = await prisma.page.findUnique({
      where: { userId: req.user.userId },
      include: {
        links: { orderBy: { sortOrder: 'asc' } }
      }
    });

    if (!page) {
      return res.status(404).json({ error: 'Page not found.' });
    }

    res.json(page);
  } catch (err) {
    console.error('Get page error:', err);
    res.status(500).json({ error: 'Failed to fetch page.' });
  }
});

// PATCH /api/page — update page details (protected)
router.patch('/page', authMiddleware, async (req, res) => {
  try {
    const { username, displayName, bio, theme, avatarUrl } = req.body;

    // Validate username if provided
    if (username) {
      const usernameRegex = /^[a-z0-9_]{3,30}$/;
      if (!usernameRegex.test(username)) {
        return res.status(400).json({
          error: 'Username must be 3-30 characters: only lowercase letters, numbers, underscores.'
        });
      }

      // Check if username is taken by someone else
      const existing = await prisma.page.findUnique({ where: { username } });
      if (existing && existing.userId !== req.user.userId) {
        return res.status(409).json({ error: 'This username is already taken.' });
      }
    }

    const updateData = {};
    if (username !== undefined) updateData.username = username;
    if (displayName !== undefined) updateData.displayName = displayName;
    if (bio !== undefined) updateData.bio = bio;
    if (theme !== undefined) updateData.theme = theme;
    if (avatarUrl !== undefined) updateData.avatarUrl = avatarUrl;

    const page = await prisma.page.update({
      where: { userId: req.user.userId },
      data: updateData,
      include: { links: { orderBy: { sortOrder: 'asc' } } }
    });

    res.json(page);
  } catch (err) {
    console.error('Update page error:', err);
    res.status(500).json({ error: 'Failed to update page.' });
  }
});

// GET /p/:username — PUBLIC route (no auth needed)
router.get('/p/:username', async (req, res) => {
  try {
    const { username } = req.params;

    const page = await prisma.page.findUnique({
      where: { username },
      include: {
        links: {
          where: { isActive: true },
          orderBy: { sortOrder: 'asc' }
        }
      }
    });

    if (!page || !page.isPublished) {
      return res.status(404).json({ error: 'Page not found.' });
    }

    const now = new Date();
    
    // Filter scheduled links: only show links if they are currently inside the start/end window
    const visibleLinks = page.links.filter(link => {
      if (link.scheduledStart && new Date(link.scheduledStart) > now) {
        return false;
      }
      if (link.scheduledEnd && new Date(link.scheduledEnd) < now) {
        return false;
      }
      return true;
    });

    // Return only public-safe fields
    res.json({
      id: page.id,
      username: page.username,
      displayName: page.displayName,
      bio: page.bio,
      avatarUrl: page.avatarUrl,
      theme: page.theme,
      links: visibleLinks
    });
  } catch (err) {
    console.error('Public page error:', err);
    res.status(500).json({ error: 'Failed to fetch page.' });
  }
});

// POST /p/:username/subscribe — public endpoint to capture visitor emails
router.post('/p/:username/subscribe', async (req, res) => {
  try {
    const { username } = req.params;
    const { email } = req.body;

    if (!email || !email.includes('@')) {
      return res.status(400).json({ error: 'Please enter a valid email address.' });
    }

    const page = await prisma.page.findUnique({ where: { username } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    // Prevent duplicate subscriptions on the same page
    const existing = await prisma.subscriber.findFirst({
      where: { pageId: page.id, email: email.toLowerCase().trim() }
    });

    if (existing) {
      return res.status(409).json({ error: 'You are already subscribed to this page!' });
    }

    const subscriber = await prisma.subscriber.create({
      data: {
        pageId: page.id,
        email: email.toLowerCase().trim()
      }
    });

    res.status(201).json({ message: 'Thank you for subscribing!', subscriber });
  } catch (err) {
    console.error('Subscription error:', err);
    res.status(500).json({ error: 'Failed to subscribe.' });
  }
});

// GET /api/page/subscribers — get subscriber leads for logged in user (protected)
router.get('/page/subscribers', authMiddleware, async (req, res) => {
  try {
    const page = await prisma.page.findUnique({ where: { userId: req.user.userId } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    const subscribers = await prisma.subscriber.findMany({
      where: { pageId: page.id },
      orderBy: { createdAt: 'desc' }
    });

    res.json(subscribers);
  } catch (err) {
    console.error('Get subscribers error:', err);
    res.status(500).json({ error: 'Failed to fetch subscribers.' });
  }
});

module.exports = router;
