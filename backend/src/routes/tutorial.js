import express from 'express';
import { generateTutorialResponse } from '../services/ai-service.js';

const router = express.Router();

/**
 * POST /api/tutorial/chat
 * Chat with the AI Tutorial Assistant
 */
router.post('/chat', async (req, res) => {
  try {
    const { message, context } = req.body;
    
    if (!message) {
      return res.status(400).json({ error: 'Message is required' });
    }

    const response = await generateTutorialResponse(message, context);
    
    res.json({ response });
  } catch (err) {
    console.error('Tutorial chat error:', err.message);
    res.status(500).json({ error: 'Failed to get tutor response' });
  }
});

export default router;
