const crypto = require('crypto');
const logger = require('../utils/logger');

// CSRF token storage (in production, use Redis)
const csrfTokens = new Map();

// Generate CSRF token
const generateCSRFToken = (sessionId) => {
  const token = crypto.randomBytes(32).toString('hex');
  csrfTokens.set(token, {
    sessionId,
    createdAt: Date.now(),
    used: false
  });
  
  // Clean up old tokens after 24 hours
  setTimeout(() => {
    csrfTokens.delete(token);
  }, 24 * 60 * 60 * 1000);
  
  return token;
};

// Verify CSRF token
const verifyCSRFToken = (req, res, next) => {
  // Skip GET requests
  if (req.method === 'GET' || req.method === 'HEAD' || req.method === 'OPTIONS') {
    return next();
  }

  const token = req.headers['x-csrf-token'] || req.body._csrf;

  if (!token) {
    logger.warn(`CSRF token missing for ${req.method} ${req.path}`);
    return res.status(403).json({ error: 'CSRF token missing' });
  }

  const tokenData = csrfTokens.get(token);

  if (!tokenData) {
    logger.warn(`Invalid CSRF token used`);
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }

  if (tokenData.used) {
    logger.warn(`CSRF token reuse attempted`);
    return res.status(403).json({ error: 'CSRF token already used' });
  }

  // Mark token as used
  tokenData.used = true;

  next();
};

// Get CSRF token
const getCSRFToken = (req, res) => {
  try {
    const sessionId = req.user?.id || req.sessionID;
    const token = generateCSRFToken(sessionId);
    res.json({ csrfToken: token });
  } catch (error) {
    logger.error('Error generating CSRF token:', error);
    res.status(500).json({ error: 'Failed to generate CSRF token' });
  }
};

module.exports = {
  generateCSRFToken,
  verifyCSRFToken,
  getCSRFToken
};
