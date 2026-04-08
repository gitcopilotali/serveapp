const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const rateLimit = require('express-rate-limit');
const socketIO = require('socket.io');
const http = require('http');
require('dotenv').config();

const securityConfig = require('./config/security');
const authRoutes = require('./routes/auth');
const dnsRoutes = require('./routes/dns');
const openlitespeedRoutes = require('./routes/openlitespeed');
const websiteRoutes = require('./routes/website');
const sslRoutes = require('./routes/ssl');
const emailRoutes = require('./routes/email');
const serverRoutes = require('./routes/server');
const userRoutes = require('./routes/user');

const { authMiddleware, requireRole } = require('./middleware/authMiddleware');
const { verifyCSRFToken, getCSRFToken } = require('./middleware/csrfMiddleware');
const errorHandler = require('./middleware/errorHandler');
const logger = require('./utils/logger');

const app = express();
const server = http.createServer(app);
const io = socketIO(server, {
  cors: securityConfig.cors,
  transports: ['websocket', 'polling'],
  pingInterval: 25000,
  pingTimeout: 60000
});

// ============================================
// SECURITY MIDDLEWARE SETUP
// ============================================

// Helmet - Set security HTTP headers
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'", "'unsafe-inline'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:']
    }
  },
  strictTransportSecurity: {
    maxAge: 31536000,
    includeSubDomains: true,
    preload: true
  },
  frameguard: { action: 'deny' },
  noSniff: true,
  xssFilter: true,
  referrerPolicy: { policy: 'strict-origin-when-cross-origin' }
}));

// CORS - Cross-Origin Resource Sharing
app.use(cors({
  origin: securityConfig.cors.origin,
  credentials: securityConfig.cors.credentials,
  methods: securityConfig.cors.methods,
  allowedHeaders: securityConfig.cors.allowedHeaders,
  exposedHeaders: securityConfig.cors.exposedHeaders,
  maxAge: securityConfig.cors.maxAge
}));

// Request size limiting
app.use(express.json({ limit: securityConfig.api.maxRequestSize }));
app.use(express.urlencoded({ 
  limit: securityConfig.api.maxRequestSize,
  extended: true 
}));

// Rate Limiting - Prevent brute force attacks
const limiter = rateLimit({
  windowMs: securityConfig.rateLimit.windowMs,
  max: securityConfig.rateLimit.maxRequests,
  message: 'Too many requests from this IP, please try again later',
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    logger.warn(`Rate limit exceeded for IP: ${req.ip}`);
    res.status(429).json({
      error: 'Too many requests',
      retryAfter: req.rateLimit.resetTime
    });
  }
});

const loginLimiter = rateLimit({
  windowMs: securityConfig.rateLimit.windowMs,
  max: securityConfig.rateLimit.maxLoginAttempts,
  skipSuccessfulRequests: true,
  message: 'Too many login attempts, please try again later'
});

app.use('/api/', limiter);
app.use('/api/auth/login', loginLimiter);

// Logging
const morganMiddleware = morgan('combined', {
  skip: (req) => {
    // Skip logging for health checks
    return req.path === '/api/health';
  },
  stream: {
    write: (message) => logger.info(message.trim())
  }
});
app.use(morganMiddleware);

// Request timeout
app.use((req, res, next) => {
  req.setTimeout(securityConfig.api.requestTimeout);
  next();
});

// Custom security headers
app.use((req, res, next) => {
  Object.entries(securityConfig.securityHeaders).forEach(([key, value]) => {
    res.setHeader(key, value);
  });
  next();
});

// ============================================
// ROUTES
// ============================================

// Health check (no auth required)
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

// CSRF token endpoint
app.get('/api/csrf-token', getCSRFToken);

// Public routes (no authentication required)
app.use('/api/auth', authRoutes);

// Protected routes (authentication required)
app.use('/api/dns', authMiddleware, verifyCSRFToken, dnsRoutes);
app.use('/api/openlitespeed', authMiddleware, verifyCSRFToken, openlitespeedRoutes);
app.use('/api/website', authMiddleware, verifyCSRFToken, websiteRoutes);
app.use('/api/ssl', authMiddleware, verifyCSRFToken, sslRoutes);
app.use('/api/email', authMiddleware, verifyCSRFToken, emailRoutes);
app.use('/api/server', authMiddleware, verifyCSRFToken, serverRoutes);
app.use('/api/user', authMiddleware, verifyCSRFToken, userRoutes);

// ============================================
// WEBSOCKET SECURITY
// ============================================

io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    return next(new Error('Authentication error'));
  }

  try {
    const jwt = require('jsonwebtoken');
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    socket.userId = decoded.id;
    next();
  } catch (err) {
    logger.warn('Invalid WebSocket token');
    next(new Error('Authentication error'));
  }
});

io.on('connection', (socket) => {
  logger.info(`User ${socket.userId} connected to WebSocket`);

  socket.on('subscribe-to-updates', (data) => {
    if (data.userId === socket.userId) {
      socket.join(`user-${data.userId}`);
      logger.info(`User ${data.userId} subscribed to updates`);
    } else {
      logger.warn(`Unauthorized subscription attempt by user ${socket.userId}`);
      socket.emit('error', 'Unauthorized');
    }
  });

  socket.on('disconnect', () => {
    logger.info(`User ${socket.userId} disconnected`);
  });

  socket.on('error', (error) => {
    logger.error(`WebSocket error for user ${socket.userId}:`, error);
  });
});

app.io = io;

// ============================================
// ERROR HANDLING
// ============================================

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

// Global error handler
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  logger.info(`🔒 Server running securely on port ${PORT}`);
  logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
  logger.info(`HTTPS: ${securityConfig.https.enabled ? 'Enabled' : 'Disabled'}`);
  logger.info(`2FA: ${securityConfig.twoFactorAuth.enabled ? 'Enabled' : 'Disabled'}`);
  console.log(`🚀 Secure server is running at http://localhost:${PORT}`);
});

module.exports = server;
