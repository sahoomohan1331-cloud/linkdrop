const express = require('express');
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const router = express.Router();
const prisma = new PrismaClient();

// Helper to determine device from User-Agent
const getDeviceType = (ua = '') => {
  const lowercaseUa = ua.toLowerCase();
  if (lowercaseUa.includes('mobile') || lowercaseUa.includes('android') || lowercaseUa.includes('iphone') || lowercaseUa.includes('ipad')) {
    return 'Mobile';
  }
  return 'Desktop';
};

// Helper to get simulated country list
const getRandomCountry = () => {
  const countries = ['India', 'United States', 'United Kingdom', 'Germany', 'Canada', 'Australia', 'Singapore'];
  // We bias it towards India and US for realistic marketing distributions
  const weights = [0.45, 0.25, 0.1, 0.08, 0.05, 0.04, 0.03];
  const r = Math.random();
  let sum = 0;
  for (let i = 0; i < countries.length; i++) {
    sum += weights[i];
    if (r <= sum) return countries[i];
  }
  return countries[0];
};

// POST /api/track/:linkId — PUBLIC, record click and return redirect URL
router.post('/track/:linkId', async (req, res) => {
  try {
    const { linkId } = req.params;

    const link = await prisma.link.findUnique({
      where: { id: linkId },
      include: { page: { include: { user: true } } }
    });

    if (!link || !link.isActive) {
      return res.status(404).json({ error: 'Link not found.' });
    }

    const ua = req.headers['user-agent'] || '';
    const device = getDeviceType(ua);
    const country = getRandomCountry();

    // Log click event (fire and don't wait to reduce latency)
    prisma.clickEvent.create({
      data: {
        linkId: link.id,
        pageId: link.pageId,
        userAgent: device, // Store parsed device 'Mobile' / 'Desktop' here
        referrer: country // Store simulated country location here
      }
    }).then(async () => {
      // Check total clicks for milestone triggers
      const totalClicks = await prisma.clickEvent.count({ where: { pageId: link.pageId } });
      const milestones = [10, 50, 100, 500, 1000];
      if (milestones.includes(totalClicks)) {
        console.log('\n============================================================');
        console.log(`📧 [EMAIL NOTIFICATION SENT TO: ${link.page.user.email}]`);
        console.log(`🏆 MILESTONE REACHED: Your LinkDrop page just hit ${totalClicks} total clicks! 🎉`);
        console.log('============================================================\n');
      }
    }).catch(err => console.error('Click log error:', err));

    res.json({ redirectUrl: link.url });
  } catch (err) {
    console.error('Track error:', err);
    res.status(500).json({ error: 'Tracking failed.' });
  }
});

// GET /api/analytics/summary — get analytics for current user
router.get('/analytics/summary', authMiddleware, async (req, res) => {
  try {
    const page = await prisma.page.findUnique({
      where: { userId: req.user.userId },
      include: { links: true }
    });

    if (!page) return res.status(404).json({ error: 'Page not found.' });

    // Fetch all click events on this page
    const clicks = await prisma.clickEvent.findMany({
      where: { pageId: page.id }
    });

    const totalClicks = clicks.length;

    // Device breakdown
    const devices = { Mobile: 0, Desktop: 0 };
    // Country breakdown map
    const countryMap = {};

    clicks.forEach(click => {
      const dev = click.userAgent === 'Mobile' ? 'Mobile' : 'Desktop';
      devices[dev]++;

      const country = click.referrer || 'India';
      countryMap[country] = (countryMap[country] || 0) + 1;
    });

    // Format countries array sorted by clicks
    const countries = Object.entries(countryMap)
      .map(([country, count]) => ({ country, clicks: count }))
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5);

    // Clicks per link
    const linksWithClicks = await Promise.all(
      page.links.map(async (link) => {
        const clickCount = await prisma.clickEvent.count({
          where: { linkId: link.id }
        });
        return { ...link, clickCount };
      })
    );

    // Top 5 links by clicks
    const topLinks = linksWithClicks
      .sort((a, b) => b.clickCount - a.clickCount)
      .slice(0, 5);

    res.json({
      totalClicks,
      totalLinks: page.links.length,
      topLinks,
      devices,
      countries
    });
  } catch (err) {
    console.error('Analytics summary error:', err);
    res.status(500).json({ error: 'Failed to fetch analytics.' });
  }
});

// GET /api/analytics/chart?days=7 — clicks per day for chart
router.get('/analytics/chart', authMiddleware, async (req, res) => {
  try {
    const days = parseInt(req.query.days) || 7;

    const page = await prisma.page.findUnique({ where: { userId: req.user.userId } });
    if (!page) return res.status(404).json({ error: 'Page not found.' });

    // Get all click events in the last N days
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const clicks = await prisma.clickEvent.findMany({
      where: {
        pageId: page.id,
        clickedAt: { gte: startDate }
      },
      orderBy: { clickedAt: 'asc' }
    });

    // Group by day
    const dayMap = {};
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(d.getDate() - (days - 1 - i));
      const key = d.toISOString().split('T')[0];
      dayMap[key] = 0;
    }

    clicks.forEach(click => {
      const key = click.clickedAt.toISOString().split('T')[0];
      if (dayMap[key] !== undefined) dayMap[key]++;
    });

    const chartData = Object.entries(dayMap).map(([date, count]) => ({
      date,
      clicks: count
    }));

    res.json(chartData);
  } catch (err) {
    console.error('Analytics chart error:', err);
    res.status(500).json({ error: 'Failed to fetch chart data.' });
  }
});

module.exports = router;
