// Security configuration
module.exports = {
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'change-this-secret-in-production',
    accessTokenExpiry: '24h',
    refreshTokenExpiry: '7d'
  },

  // HTTPS/TLS Configuration
  https: {
    enabled: process.env.HTTPS_ENABLED === 'true',
    certPath: process.env.CERT_PATH || '/etc/ssl/certs/server.crt',
    keyPath: process.env.KEY_PATH || '/etc/ssl/private/server.key'
  },

  // Session Configuration
  session: {
    secret: process.env.SESSION_SECRET || 'change-this-secret-in-production',
    timeout: 60 * 60 * 1000, // 1 hour
    refreshThreshold: 15 * 60 * 1000 // 15 minutes
  },

  // Rate Limiting
  rateLimit: {
    windowMs: 15 * 60 * 1000, // 15 minutes
    maxRequests: 100,
    maxLoginAttempts: 5,
    lockoutTime: 15 * 60 * 1000 // 15 minutes
  },

  // Password Policy
  passwordPolicy: {
    minLength: 12,
    requireUppercase: true,
    requireLowercase: true,
    requireNumbers: true,
    requireSpecialChars: true,
    expiryDays: 90,
    historyCount: 5 // Remember last 5 passwords
  },

  // CORS Configuration
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
    exposedHeaders: ['X-CSRF-Token'],
    maxAge: 86400 // 24 hours
  },

  // Security Headers
  securityHeaders: {
    'Strict-Transport-Security': 'max-age=31536000; includeSubDomains',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'X-XSS-Protection': '1; mode=block',
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'",
    'Referrer-Policy': 'strict-origin-when-cross-origin',
    'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
  },

  // Database Security
  database: {
    encryption: true,
    connectionTimeout: 10000,
    ssl: process.env.DB_SSL === 'true',
    pool: {
      max: 5,
      min: 2,
      acquire: 30000,
      idle: 10000
    }
  },

  // Logging & Monitoring
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    sensitiveFields: ['password', 'token', 'credit_card', 'ssn', 'key'],
    auditLog: true,
    alertOnSuspiciousActivity: true
  },

  // Two-Factor Authentication
  twoFactorAuth: {
    enabled: process.env.ENABLE_2FA === 'true',
    issuer: 'ServerManagerPro',
    window: 1
  },

  // API Security
  api: {
    maxRequestSize: '10mb',
    maxQueryStringSize: '16kb',
    requestTimeout: 30000,
    enableRequestSigning: true
  },

  // File Upload Security
  fileUpload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedMimeTypes: ['image/jpeg', 'image/png', 'text/plain', 'application/pdf'],
    scanForViruses: true
  },

  // Environment
  environment: process.env.NODE_ENV || 'development',
  debug: process.env.DEBUG === 'true'
};
