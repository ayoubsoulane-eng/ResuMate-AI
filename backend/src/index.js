/**
 * ResuMate AI - Backend API Server
 * 
 * Main entry point that wires up all routes and middleware.
 */

import 'dotenv/config';
import express from 'express';
import cors from 'cors';

import authRoutes from './routes/auth.js';
import resumeRoutes from './routes/resumes.js';
import subscriptionRoutes from './routes/subscriptions.js';
import aiRoutes from './routes/ai.js';
import pdfRoutes from './routes/pdf.js';
import paymentRoutes from './routes/payments.js';
import tutorialRoutes from './routes/tutorial.js';
import advancedRoutes from './routes/advanced.js';

const app = express();
const PORT = process.env.PORT || 3001;

// ---- Middleware ----

app.use(cors({
  origin: process.env.FRONTEND_URL || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));

// Stripe webhook needs raw body
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }));

// ---- Health Check ----

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'ResuMate AI API',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
  });
});

// ---- Routes ----

app.use('/api/auth', authRoutes);
app.use('/api/resumes', resumeRoutes);
app.use('/api/subscriptions', subscriptionRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/pdf', pdfRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/tutorial', tutorialRoutes);
app.use('/api/advanced', advancedRoutes);

// ---- Premium Error Handler (friendly user-facing messages) ----

/**
 * Friendly error codes that mask technical details from users.
 */
const ERROR_MESSAGES = {
  VALIDATION: 'Please check your input and try again.',
  AUTHENTICATION: 'Please sign in to continue.',
  AUTHORIZATION: "You don't have access to this resource.",
  NOT_FOUND: 'The requested resource was not found.',
  RATE_LIMIT: 'Our AI is thinking hard! Please wait a moment and try again.',
  PAYMENT: 'There was an issue processing your payment. Please try again.',
  AI_UNAVAILABLE: 'Our AI assistant is currently unavailable. Your resume has been saved and you can continue editing.',
  SERVER: 'Something went wrong on our end. We\'ve been notified and are working on it.',
};

app.use((err, req, res, next) => {
  // Don't log expected/mock mode messages
  const errMsg = err.message || '';
  if (!errMsg.includes('No OpenAI API key') && !errMsg.includes('No Stripe key')) {
    console.error('[ResuMate] Error:', errMsg);
  }

  // Determine friendly message based on error type
  let friendlyMessage = ERROR_MESSAGES.SERVER;
  let statusCode = 500;

  if (err.status === 400 || errMsg.includes('required') || errMsg.includes('validation')) {
    friendlyMessage = ERROR_MESSAGES.VALIDATION;
    statusCode = 400;
  } else if (err.status === 401 || errMsg.includes('Authentication')) {
    friendlyMessage = ERROR_MESSAGES.AUTHENTICATION;
    statusCode = 401;
  } else if (err.status === 403) {
    friendlyMessage = ERROR_MESSAGES.AUTHORIZATION;
    statusCode = 403;
  } else if (err.status === 404) {
    friendlyMessage = ERROR_MESSAGES.NOT_FOUND;
    statusCode = 404;
  } else if (errMsg.includes('429') || errMsg.includes('quota')) {
    friendlyMessage = ERROR_MESSAGES.RATE_LIMIT;
  } else if (errMsg.includes('Stripe') || errMsg.includes('payment')) {
    friendlyMessage = ERROR_MESSAGES.PAYMENT;
  } else if (errMsg.includes('OpenAI') || errMsg.includes('AI')) {
    friendlyMessage = ERROR_MESSAGES.AI_UNAVAILABLE;
  }

  res.status(statusCode).json({
    error: friendlyMessage,
    status: statusCode,
  });
});

// ---- Start ----

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n  🚀 ResuMate AI API Server`);
  console.log(`  📡 Listening on http://0.0.0.0:${PORT}`);
  console.log(`  🩺 Health: http://localhost:${PORT}/api/health\n`);
});