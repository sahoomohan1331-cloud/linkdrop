const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// GET /api/links — get all links for current user
router.get('/', authMiddleware, async (req, res) => {
  try {
    const page = await prisma.page.findUnique({ where: { userId: req.user.userId } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    const links = await prisma.link.findMany({
      where: { pageId: page.id },
      orderBy: { sortOrder: 'asc' }
    });

    res.json(links);
  } catch (err) {
    console.error('Get links error:', err);
    res.status(500).json({ error: 'Failed to fetch links.' });
  }
});

// POST /api/links — add new link
router.post('/', authMiddleware, async (req, res) => {
  try {
    const { title, url, icon, scheduledStart, scheduledEnd } = req.body;

    if (!title || !url) {
      return res.status(400).json({ error: 'Title and URL are required.' });
    }

    // Basic URL validation
    try { new URL(url); } catch {
      return res.status(400).json({ error: 'Please enter a valid URL (include https://).' });
    }

    const page = await prisma.page.findUnique({ where: { userId: req.user.userId } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    // Get max sort order
    const maxLink = await prisma.link.findFirst({
      where: { pageId: page.id },
      orderBy: { sortOrder: 'desc' }
    });
    const nextOrder = maxLink ? maxLink.sortOrder + 1 : 0;

    const link = await prisma.link.create({
      data: {
        pageId: page.id,
        title,
        url,
        icon: icon || '🔗',
        sortOrder: nextOrder,
        scheduledStart: scheduledStart ? new Date(scheduledStart) : null,
        scheduledEnd: scheduledEnd ? new Date(scheduledEnd) : null
      }
    });

    res.status(201).json(link);
  } catch (err) {
    console.error('Create link error:', err);
    res.status(500).json({ error: 'Failed to create link.' });
  }
});

// PATCH /api/links/reorder — bulk update sort order
router.patch('/reorder', authMiddleware, async (req, res) => {
  try {
    const { links } = req.body; // [{ id, sortOrder }]

    if (!Array.isArray(links)) {
      return res.status(400).json({ error: 'links must be an array.' });
    }

    const page = await prisma.page.findUnique({ where: { userId: req.user.userId } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    // Update all sort orders in parallel
    await Promise.all(
      links.map(({ id, sortOrder }) =>
        prisma.link.update({
          where: { id, pageId: page.id },
          data: { sortOrder }
        })
      )
    );

    res.json({ message: 'Links reordered successfully.' });
  } catch (err) {
    console.error('Reorder error:', err);
    res.status(500).json({ error: 'Failed to reorder links.' });
  }
});

// PATCH /api/links/:id — update a link
router.patch('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, url, icon, isActive, scheduledStart, scheduledEnd } = req.body;

    const page = await prisma.page.findUnique({ where: { userId: req.user.userId } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    // Verify link belongs to this user's page
    const existingLink = await prisma.link.findFirst({ where: { id, pageId: page.id } });
    if (!existingLink) return res.status(404).json({ error: 'Link not found.' });

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (url !== undefined) {
      try { new URL(url); } catch {
        return res.status(400).json({ error: 'Please enter a valid URL.' });
      }
      updateData.url = url;
    }
    if (icon !== undefined) updateData.icon = icon;
    if (isActive !== undefined) updateData.isActive = isActive;
    
    if (scheduledStart !== undefined) {
      updateData.scheduledStart = scheduledStart ? new Date(scheduledStart) : null;
    }
    if (scheduledEnd !== undefined) {
      updateData.scheduledEnd = scheduledEnd ? new Date(scheduledEnd) : null;
    }

    const link = await prisma.link.update({ where: { id }, data: updateData });
    res.json(link);
  } catch (err) {
    console.error('Update link error:', err);
    res.status(500).json({ error: 'Failed to update link.' });
  }
});

// DELETE /api/links/:id — delete a link
router.delete('/:id', authMiddleware, async (req, res) => {
  try {
    const { id } = req.params;

    const page = await prisma.page.findUnique({ where: { userId: req.user.userId } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    const existingLink = await prisma.link.findFirst({ where: { id, pageId: page.id } });
    if (!existingLink) return res.status(404).json({ error: 'Link not found.' });

    await prisma.link.delete({ where: { id } });
    res.json({ message: 'Link deleted successfully.' });
  } catch (err) {
    console.error('Delete link error:', err);
    res.status(500).json({ error: 'Failed to delete link.' });
  }
});

module.exports = router;
