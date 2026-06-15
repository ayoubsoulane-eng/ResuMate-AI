/**
 * Advanced AI Intelligence Service
 * 
 * Premium features: bullet point enhancement, real-time ATS scoring,
 * and debounced auto-save support.
 */

const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

/**
 * Bullet Point Enhancer
 * Takes a single bullet point and returns 3 versions in different styles.
 * 
 * @param {string} bulletPoint - Original bullet point text
 * @param {Object} options
 * @param {string} options.jobTitle - Target job title for context
 * @returns {Promise<Object>} { metricDriven, executiveTone, actionOriented }
 */
export async function enhanceBulletPoint(bulletPoint, options = {}) {
  if (!bulletPoint?.trim()) {
    return getFallbackEnhancements('', options.jobTitle);
  }

  // Try OpenAI if available
  if (OPENAI_API_KEY) {
    try {
      const { default: OpenAI } = await import('openai');
      const openai = new OpenAI({ apiKey: OPENAI_API_KEY });

      const response = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: `You are a professional resume writer. Rewrite the given bullet point into 3 distinct versions:
1. "metricDriven" — Focus on measurable impact, numbers, percentages, and dollar amounts. Use STAR format.
2. "executiveTone" — Strategic, leadership-focused language. Emphasize decision-making and vision.
3. "actionOriented" — Strong action verbs, direct, concise. Start with powerful verbs like Spearheaded, Orchestrated, etc.

Return ONLY valid JSON in this exact format:
{
  "metricDriven": "...",
  "executiveTone": "...",
  "actionOriented": "..."
}`,
          },
          {
            role: 'user',
            content: `Bullet point: "${bulletPoint}"${options.jobTitle ? `\nTarget role: ${options.jobTitle}` : ''}`,
          },
        ],
        temperature: 0.7,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0]?.message?.content;
      return JSON.parse(content);
    } catch (err) {
      console.error('Bullet enhancer error:', err.message);
      return getFallbackEnhancements(bulletPoint, options.jobTitle);
    }
  }

  // Fallback template-based enhancement
  return getFallbackEnhancements(bulletPoint, options.jobTitle);
}

/**
 * Real-time ATS Scorer
 * Analyzes resume content against job description and returns match score with keyword analysis.
 * 
 * @param {string} resumeContent - Full resume text
 * @param {string} jobDescription - Target job description
 * @returns {Promise<Object>} { score, matchedKeywords, missingKeywords, suggestions }
 */
export async function calculateATSScore(resumeContent, jobDescription) {
  if (!resumeContent?.trim() || !jobDescription?.trim()) {
    return {
      score: 0,
      matchedKeywords: [],
      missingKeywords: ['Job description required for scoring'],
      suggestions: ['Paste a job description to see your ATS match score'],
    };
  }

  // Simple keyword-based scoring (always available, no API key needed)
  const resumeLower = resumeContent.toLowerCase();
  const jobLower = jobDescription.toLowerCase();

  // Extract keywords from job description (words that appear with frequency)
  const stopWords = new Set(['the', 'a', 'an', 'and', 'or', 'but', 'in', 'on', 'at', 'to', 'for', 'of', 'with', 'by', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'have', 'has', 'had', 'do', 'does', 'did', 'will', 'would', 'could', 'should', 'may', 'might', 'shall', 'can', 'need', 'must', 'it', 'its', 'this', 'that', 'these', 'those', 'we', 'you', 'they', 'he', 'she', 'from', 'as', 'about', 'into', 'through', 'during', 'before', 'after', 'above', 'below', 'between', 'such', 'each', 'all', 'both', 'few', 'more', 'most', 'other', 'some', 'no', 'not', 'very', 'just', 'than', 'also', 'if', 'then', 'else', 'when', 'where', 'why', 'how']);

  // Get significant words from job description (2+ chars, not stop words)
  const jobWords = jobLower.split(/[^a-zA-Z]+/).filter(w => w.length > 2 && !stopWords.has(w));

  // Count word frequencies
  const wordFreq = {};
  jobWords.forEach(w => { wordFreq[w] = (wordFreq[w] || 0) + 1; });

  // Get top keywords (words appearing 2+ times or technical-looking words)
  const keywords = Object.entries(wordFreq)
    .filter(([word, count]) => count >= 2 || word.length > 5)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([word]) => word);

  // Check which keywords match
  const matchedKeywords = keywords.filter(kw => resumeLower.includes(kw));
  const missingKeywords = keywords.filter(kw => !resumeLower.includes(kw));

  // Calculate score
  const score = keywords.length > 0
    ? Math.round((matchedKeywords.length / keywords.length) * 100)
    : 50;

  // Generate suggestions
  const suggestions = [];
  if (missingKeywords.length > 0) {
    suggestions.push(`Add these keywords: ${missingKeywords.slice(0, 5).join(', ')}`);
  }
  if (score < 40) {
    suggestions.push('Your resume needs significant keyword optimization for this role');
  } else if (score < 70) {
    suggestions.push('Good match! Try incorporating more industry-specific terms');
  } else {
    suggestions.push('Strong match! Your resume is well-optimized for this role');
  }

  return { score, matchedKeywords, missingKeywords, suggestions };
}

/**
 * Debounced Auto-Save Endpoint
 * Saves resume content incrementally without requiring explicit save action.
 * 
 * @param {string} resumeId - Resume ID (or null for new)
 * @param {string} userId - User ID
 * @param {Object} content - Partial resume content to save
 * @param {string} title - Resume title
 * @returns {Promise<Object>} Saved resume
 */
export function autoSaveResume({ resumeId, userId, content, title, db }) {
  const now = new Date().toISOString();

  if (resumeId) {
    // Update existing resume
    const existing = db.getResumeById(resumeId);
    if (!existing) throw new Error('Resume not found');
    if (existing.user_id !== userId) throw new Error('Access denied');

    // Merge content with existing
    const existingContent = typeof existing.content === 'string'
      ? JSON.parse(existing.content)
      : existing.content;
    const mergedContent = { ...existingContent, ...(typeof content === 'string' ? JSON.parse(content) : content) };

    return db.updateResume(resumeId, {
      content: JSON.stringify(mergedContent),
      title: title || existing.title,
    });
  } else {
    // Create new resume
    const id = db.generateId();
    return db.createResume({
      id,
      userId,
      title: title || 'Untitled Resume',
      content: JSON.stringify(content || {}),
      jobDescription: '',
    });
  }
}

// ---- Fallback ----

function getFallbackEnhancements(bullet, jobTitle) {
  if (!bullet?.trim()) {
    return {
      metricDriven: 'Increased team productivity by 25% through implementation of agile methodologies',
      executiveTone: 'Spearheaded organizational transformation by championing cross-functional collaboration and strategic process improvements',
      actionOriented: 'Orchestrated a comprehensive workflow redesign that accelerated delivery timelines',
    };
  }

  // Simple rule-based enhancement
  const hasNumbers = /\d+/.test(bullet);
  const hasVerb = /^(Led|Managed|Created|Developed|Implemented|Designed|Built|Spearheaded|Orchestrated|Optimized|Drove|Delivered)\b/i.test(bullet);

  return {
    metricDriven: hasNumbers
      ? bullet
      : `${bullet.replace(/^(.*?)(\s+|$)/, (m) => m)} resulting in measurable improvements in team efficiency and delivery quality`,
    executiveTone: hasVerb
      ? bullet.replace(/^(Led|Managed|Created|Developed|Implemented|Designed|Built)\b/i, 'Spearheaded')
      : `Spearheaded initiatives to ${bullet.charAt(0).toLowerCase() + bullet.slice(1)}`,
    actionOriented: hasVerb
      ? bullet
      : `Orchestrated ${bullet.charAt(0).toLowerCase() + bullet.slice(1)} across multiple teams and stakeholders`,
  };
}