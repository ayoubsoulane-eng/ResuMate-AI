import { Router } from 'express';
import { authenticate } from '../middleware/auth.js';
import { enhanceBulletPoint, calculateATSScore, autoSaveResume } from '../services/advanced-ai-service.js';
import db from '../db.js';

const router = Router();

router.use(authenticate);

/**
 * POST /api/advanced/enhance-bullet
 * Takes a bullet point and returns 3 enhanced versions.
 */
router.post('/enhance-bullet', async (req, res) => {
  try {
    const { bulletPoint, jobTitle } = req.body;
    if (!bulletPoint?.trim()) {
      return res.status(400).json({ error: 'Bullet point text is required' });
    }

    const enhanced = await enhanceBulletPoint(bulletPoint, { jobTitle });
    res.json({ original: bulletPoint, ...enhanced });
  } catch (err) {
    console.error('Bullet enhancer error:', err);
    res.status(500).json({ error: 'Failed to enhance bullet point' });
  }
});

/**
 * POST /api/advanced/ats-score
 * Real-time ATS scoring: analyzes resume against job description.
 */
router.post('/ats-score', async (req, res) => {
  try {
    const { resumeContent, jobDescription } = req.body;
    if (!resumeContent?.trim() || !jobDescription?.trim()) {
      return res.status(400).json({ error: 'Resume content and job description are required' });
    }

    const result = await calculateATSScore(resumeContent, jobDescription);
    res.json(result);
  } catch (err) {
    console.error('ATS score error:', err);
    res.status(500).json({ error: 'Failed to calculate ATS score' });
  }
});

/**
 * POST /api/advanced/auto-save
 * Debounced auto-save for resume content.
 * Accepts partial content updates without explicit save action.
 */
router.post('/auto-save', async (req, res) => {
  try {
    const { resumeId, title, content } = req.body;
    if (!content) {
      return res.status(400).json({ error: 'Content is required' });
    }

    const result = autoSaveResume({
      resumeId: resumeId || null,
      userId: req.user.id,
      content,
      title,
      db,
    });

    res.json({
      resume: result,
      message: 'Auto-saved',
      savedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Auto-save error:', err);
    res.status(err.message === 'Resume not found' ? 404 : 500).json({
      error: err.message === 'Resume not found' ? 'Resume not found' : 'Failed to auto-save',
    });
  }
});

/**
 * GET /api/advanced/ats-score/:resumeId
 * ATS score for a specific saved resume against its job description.
 */
router.get('/ats-score/:resumeId', async (req, res) => {
  try {
    const resume = db.getResumeById(req.params.resumeId);
    if (!resume) {
      return res.status(404).json({ error: 'Resume not found' });
    }
    if (resume.user_id !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const content = typeof resume.content === 'string'
      ? resume.content
      : JSON.stringify(resume.content);
    const jobDesc = resume.job_description || '';

    const result = await calculateATSScore(content, jobDesc);
    res.json({
      resumeId: resume.id,
      resumeTitle: resume.title,
      ...result,
    });
  } catch (err) {
    console.error('ATS score error:', err);
    res.status(500).json({ error: 'Failed to calculate ATS score' });
  }
});

export default router;