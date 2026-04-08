const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Joi = require('joi');
const User = require('../models/User');
const logger = require('../utils/logger');
const { 
  validatePasswordStrength, 
  sanitizeInput, 
  validateEmail 
} = require('../utils/securityValidation');
const {
  isAccountLocked,
  recordFailedLogin,
  clearFailedLogin,
  revokeToken
} = require('../middleware/authMiddleware');
const securityConfig = require('../config/security');

// ============================================
// VALIDATION SCHEMAS
// ============================================

const registerSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Invalid email format'
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required'
  }),
  firstName: Joi.string().trim().required().messages({
    'string.empty': 'First name is required'
  }),
  lastName: Joi.string().trim().required().messages({
    'string.empty': 'Last name is required'
  })
});

const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Invalid email format'
  }),
  password: Joi.string().required().messages({
    'string.empty': 'Password is required'
  })
});

const refreshTokenSchema = Joi.object({
  refreshToken: Joi.string().required()
});

// ============================================
// REGISTER ENDPOINT
// ============================================

router.post('/register', async (req, res) => {
  try {
    const { error, value } = registerSchema.validate(req.body);
    if (error) {
      logger.warn(`Registration validation failed: ${error.details[0].message}`);
      return res.status(400).json({ error: error.details[0].message });
    }

    // Validate email format
    if (!validateEmail(value.email)) {
      return res.status(400).json({ error: 'Invalid email address' });
    }

    // Sanitize inputs to prevent XSS
    const sanitizedEmail = sanitizeInput(value.email.toLowerCase());
    const sanitizedFirstName = sanitizeInput(value.firstName);
    const sanitizedLastName = sanitizeInput(value.lastName);

    // Check if email already exists (case-insensitive)
    const existingUser = await User.findOne({ 
      where: { email: sanitizedEmail } 
    });
    if (existingUser) {
      logger.warn(`Registration attempt with existing email: ${sanitizedEmail}`);
      // Don't reveal if email exists (security best practice)
      return res.status(400).json({ error: 'Registration failed. Please check your input.' });
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(value.password);
    if (!passwordValidation.isValid) {
      logger.warn(`Password validation failed: ${passwordValidation.message}`);
      return res.status(400).json({ 
        error: 'Password does not meet security requirements',
        requirements: {
          minLength: '12 characters',
          uppercase: 'At least one uppercase letter',
          lowercase: 'At least one lowercase letter',
          numbers: 'At least one number',
          specialChars: 'At least one special character (@$!%*?&)'
        }
      });
    }

    // Hash password with bcrypt
    const hashedPassword = await bcrypt.hash(value.password, 10);
    
    // Create new user
    const user = await User.create({
      email: sanitizedEmail,
      password: hashedPassword,
      firstName: sanitizedFirstName,
      lastName: sanitizedLastName,
      role: 'user'
    });

    logger.info(`New user registered: ${user.email}`);
    
    // Don't return sensitive information
    res.status(201).json({ 
      message: 'User registered successfully. Please log in.' 
    });
  } catch (error) {
    logger.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again later.' });
  }
});


// ============================================
// LOGIN ENDPOINT
// ============================================

router.post('/login', async (req, res) => {
  try {
    const { error, value } = loginSchema.validate(req.body);
    if (error) {
      logger.warn(`Login validation failed: ${error.details[0].message}`);
      return res.status(400).json({ error: 'Invalid login credentials' });
    }

    const sanitizedEmail = sanitizeInput(value.email.toLowerCase());

    // Check if account is locked
    if (isAccountLocked(sanitizedEmail)) {
      logger.warn(`Login attempt on locked account: ${sanitizedEmail}`);
      return res.status(429).json({ 
        error: 'Account temporarily locked due to multiple failed login attempts. Please try again later.' 
      });
    }

    // Find user (generic error message for security)
    const user = await User.findOne({ 
      where: { email: sanitizedEmail } 
    });

    if (!user) {
      recordFailedLogin(sanitizedEmail);
      logger.warn(`Login attempt with non-existent email: ${sanitizedEmail}`);
      // Generic error message to prevent email enumeration
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    // Verify password
    const isPasswordValid = await bcrypt.compare(value.password, user.password);
    
    if (!isPasswordValid) {
      recordFailedLogin(sanitizedEmail);
      logger.warn(`Failed login attempt for user: ${sanitizedEmail}`);
      return res.status(401).json({ error: 'Invalid login credentials' });
    }

    // Clear failed login attempts on successful login
    clearFailedLogin(sanitizedEmail);

    // Generate tokens
    const accessToken = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: securityConfig.jwt.accessTokenExpiry }
    );

    const refreshToken = jwt.sign(
      { id: user.id, email: user.email, type: 'refresh' },
      process.env.JWT_REFRESH_SECRET || 'your-refresh-secret',
      { expiresIn: securityConfig.jwt.refreshTokenExpiry }
    );

    logger.info(`User logged in successfully: ${user.email}`);

    // Set refresh token as httpOnly cookie
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: securityConfig.https.enabled,
      sameSite: 'Strict',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    // Return access token and user info
    res.json({ 
      accessToken,
      user: { 
        id: user.id, 
        email: user.email, 
        role: user.role,
        firstName: user.firstName,
        lastName: user.lastName
      } 
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ error: 'Login failed. Please try again later.' });
  }
});

// ============================================
// REFRESH TOKEN ENDPOINT
// ============================================

router.post('/refresh-token', async (req, res) => {
  try {
    const { error, value } = refreshTokenSchema.validate(req.body);
    if (error) {
      return res.status(400).json({ error: 'Invalid refresh token' });
    }

    try {
      const decoded = jwt.verify(
        value.refreshToken,
        process.env.JWT_REFRESH_SECRET || 'your-refresh-secret'
      );

      if (decoded.type !== 'refresh') {
        return res.status(401).json({ error: 'Invalid token type' });
      }

      const user = await User.findByPk(decoded.id);
      if (!user) {
        return res.status(401).json({ error: 'User not found' });
      }

      // Generate new access token
      const newAccessToken = jwt.sign(
        { id: user.id, email: user.email, role: user.role },
        process.env.JWT_SECRET || 'your-secret-key',
        { expiresIn: securityConfig.jwt.accessTokenExpiry }
      );

      logger.info(`Token refreshed for user: ${user.email}`);
      res.json({ accessToken: newAccessToken });
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        return res.status(401).json({ error: 'Refresh token has expired. Please login again.' });
      }
      return res.status(401).json({ error: 'Invalid refresh token' });
    }
  } catch (error) {
    logger.error('Token refresh error:', error);
    res.status(500).json({ error: 'Token refresh failed' });
  }
});

// ============================================
// LOGOUT ENDPOINT
// ============================================

router.post('/logout', (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7);
      revokeToken(token);
      logger.info('User logged out successfully');
    }

    // Clear refresh token cookie
    res.clearCookie('refreshToken');

    res.json({ message: 'Logged out successfully' });
  } catch (error) {
    logger.error('Logout error:', error);
    res.status(500).json({ error: 'Logout failed' });
  }
});

module.exports = router;
