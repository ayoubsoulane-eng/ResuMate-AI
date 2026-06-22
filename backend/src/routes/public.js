import { Router } from 'express';
import db from '../db.js';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = Router();

/**
 * GET /api/public/stats
 * Public stats for the landing page.
 */
router.get('/stats', (req, res) => {
  try {
    const stats = db.getGlobalStats();
    res.json(stats);
  } catch (err) {
    console.error('Get public stats error:', err);
    res.status(500).json({ error: 'Failed to fetch public stats' });
  }
});

/**
 * POST /api/public/lead
 * Collect email for the lead magnet.
 */
router.post('/lead', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const id = db.generateId();
    await db.createLead({ id, email });

    res.json({ message: 'Success', leadId: id });
  } catch (err) {
    if (err.message?.includes('UNIQUE constraint failed')) {
      return res.json({ message: 'Already subscribed' });
    }
    console.error('Create lead error:', err);
    res.status(500).json({ error: 'Failed to collect lead' });
  }
});

/**
 * GET /api/public/lead
 * Download the ATS guide PDF.
 */
router.get('/lead', (req, res) => {
  const filePath = path.join(__dirname, '../../assets/ats-guide.pdf');
  res.download(filePath, 'ResuMate-AI-ATS-Guide.pdf');
});

export default router;
