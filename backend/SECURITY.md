# 🔒 Security Documentation

This document provides comprehensive information about the security features implemented in the Web Server Management Application.

## Table of Contents

1. [Authentication & Authorization](#authentication--authorization)
2. [Network Security](#network-security)
3. [Data Protection](#data-protection)
4. [Input Validation & Output Encoding](#input-validation--output-encoding)
5. [Session Management](#session-management)
6. [API Security](#api-security)
7. [WebSocket Security](#websocket-security)
8. [Security Configuration](#security-configuration)
9. [Security Best Practices](#security-best-practices)
10. [Threat Model & Mitigation](#threat-model--mitigation)
11. [Incident Response](#incident-response)

---

## Authentication & Authorization

### JWT (JSON Web Tokens)

The application uses JWT for stateless authentication:

- **Access Token**: 24-hour expiration for API requests
- **Refresh Token**: 7-day expiration for obtaining new access tokens
- **Secure Storage**: Refresh tokens stored in httpOnly cookies (prevents XSS theft)

```javascript
// Token verification
const token = req.headers.authorization?.split(' ')[1];
const decoded = jwt.verify(token, process.env.JWT_SECRET);
```

### Token Refresh Flow

```
1. User logs in → receives accessToken + refreshToken (cookie)
2. AccessToken expires → client uses refreshToken
3. Server validates refreshToken → issues new accessToken
4. Old refreshToken can be revoked (force re-login)
```

### Role-Based Access Control (RBAC)

```javascript
// Require admin role for sensitive operations
app.use('/api/admin', requireRole('admin'), routes);

// User roles: 'admin', 'operator', 'user'
```

### Account Lockout Mechanism

- **Max Failed Attempts**: 5 login failures
- **Lockout Duration**: 15 minutes
- **Tracking**: Per email address to prevent enumeration

```javascript
isAccountLocked(email)      // Check if account is locked
recordFailedLogin(email)    // Record failed attempt
clearFailedLogin(email)     // Clear on successful login
```

---

## Network Security

### HTTPS/TLS

Required in production for encrypted transport:

```javascript
HTTPS_ENABLED=true
CERT_PATH=/etc/ssl/certs/server.crt
KEY_PATH=/etc/ssl/private/server.key
```

### Security Headers (Helmet.js)

Implemented headers:

| Header | Value | Purpose |
|--------|-------|---------|
| Strict-Transport-Security | max-age=31536000 | Force HTTPS |
| X-Frame-Options | DENY | Prevent clickjacking |
| X-Content-Type-Options | nosniff | Prevent MIME sniffing |
| X-XSS-Protection | 1; mode=block | Enable XSS filter |
| Content-Security-Policy | default-src 'self' | XSS prevention |
| Referrer-Policy | strict-origin-when-cross-origin | Control referrer info |

### CORS (Cross-Origin Resource Sharing)

Whitelist-based origin validation:

```javascript
cors: {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-CSRF-Token'],
  maxAge: 86400
}
```

---

## Data Protection

### Password Hashing

- **Algorithm**: bcrypt with 10 salt rounds
- **Never**: Store plain text passwords
- **Verification**: `await bcrypt.compare(inputPassword, hashedPassword)`

### Password Policy

Requirements enforced at registration:

```
✓ Minimum 12 characters (configurable)
✓ At least one uppercase letter
✓ At least one lowercase letter
✓ At least one number
✓ At least one special character (@$!%*?&)
```

### Password Validation Rules

```javascript
PASSWORD_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{12,}$/
```

### Database Connection

```javascript
// MySQL SSL connection recommended
DB_SSL=true
// Connection string with SSL enabled
dialect: 'mysql',
dialectOptions: {
  ssl: 'Amazon RDS'  // or true for self-signed
}
```

---

## Input Validation & Output Encoding

### Input Sanitization

Prevents XSS attacks by escaping HTML entities:

```javascript
sanitizeInput(input)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')
```

### Domain Validation

```javascript
validateDomain(domain)  // RFC-compliant domain validation
validateEmail(email)    // RFC-compliant email validation
validateIPv4(ip)        // IPv4 address validation
validateIPv6(ip)        // IPv6 address validation
```

### SQL Injection Prevention

- **ORM Usage**: Sequelize ORM automatically parameterizes queries
- **No Raw Queries**: Avoid `sequelize.query()` with string concatenation
- **Prepared Statements**: Used automatically by ORM

```javascript
// ✓ SAFE - Uses parameterized queries
User.findOne({ where: { email: userInput } });

// ✗ UNSAFE - Do NOT use this pattern
sequelize.query(`SELECT * FROM users WHERE email = '${userInput}'`);
```

---

## Session Management

### Session Configuration

```javascript
session: {
  secret: process.env.SESSION_SECRET,  // Must be strong & unique
  timeout: 60 * 60 * 1000,             // 1 hour
  refreshThreshold: 15 * 60 * 1000     // Refresh before expiry
}
```

### Token Revocation

Logout invalidates tokens:

```javascript
revokeToken(token)  // Adds token to revocation list

// WebSocket disconnects automatically revoke tokens
io.on('disconnect', () => {
  // Token becomes invalid
});
```

### Cookie Security (Refresh Token)

```javascript
res.cookie('refreshToken', token, {
  httpOnly: true,        // Prevent JS access (XSS protection)
  secure: true,          // HTTPS only (in production)
  sameSite: 'Strict',    // CSRF protection
  maxAge: 7 * 24 * 60 * 60 * 1000  // 7 days
});
```

---

## API Security

### CSRF (Cross-Site Request Forgery) Protection

Token-based CSRF protection:

```javascript
// GET /api/csrf-token → returns { csrfToken }
// POST/PUT/DELETE must include X-CSRF-Token header

app.post('/api/data', verifyCSRFToken, (req, res) => {
  // CSRF token verified before processing
});
```

**Features**:
- Token rotation on each request
- One-time token usage (prevents replay)
- Automatic cleanup after 24 hours
- Skips GET/HEAD/OPTIONS (safe methods)

### Rate Limiting

Dual-level rate limiting:

**Global Rate Limit**:
```
- 100 requests per IP per 15 minutes
- 429 Too Many Requests response
```

**Login-Specific Rate Limit**:
```
- 5 attempts per IP per 15 minutes
- Combines with account lockout for brute force prevention
```

### Request Validation

```javascript
// All inputs validated with Joi schemas
const loginSchema = Joi.object({
  email: Joi.string().email().required(),
  password: Joi.string().required()
});

// Automatic validation error response
if (error) {
  return res.status(400).json({ error: error.details[0].message });
}
```

### Error Handling

**Security Principles**:
- Generic error messages to users (prevent information leakage)
- Detailed errors in server logs only
- Never expose internal structure/paths

```javascript
// ✓ GOOD - Generic message
res.status(401).json({ error: 'Invalid login credentials' });

// ✗ BAD - Information disclosure
res.status(401).json({ 
  error: 'User not found',  // Leaks user existence
  details: 'No user with email in database'
});
```

---

## WebSocket Security

### WebSocket Authentication

All WebSocket connections require JWT authentication:

```javascript
io.use((socket, next) => {
  const token = socket.handshake.auth.token;
  
  if (!token) {
    return next(new Error('Authentication error'));
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    next();
  } catch (err) {
    next(new Error('Authentication error'));
  }
});
```

### Authorization Checks

```javascript
socket.on('subscribe-to-updates', (data) => {
  // Verify user can only subscribe to their own data
  if (data.userId === socket.userId) {
    socket.join(`user-${data.userId}`);
  } else {
    socket.emit('error', 'Unauthorized');
  }
});
```

### Real-time Security

- Disconnect on auth failure
- Automatic timeout for inactive connections
- Per-user room isolation
- Audit logging of all events

---

## Security Configuration

### Environment Variables

**Critical Variables** (must be set in production):

```bash
JWT_SECRET                  # 32+ character random string
JWT_REFRESH_SECRET          # 32+ character random string
SESSION_SECRET              # 32+ character random string
HTTPS_ENABLED              # true in production
ALLOWED_ORIGINS            # Whitelist domains
```

**Recommended Setup**:

```bash
# Generate strong secrets
openssl rand -hex 32  # JWT secrets
openssl rand -hex 16  # Session secret

# In .env file
JWT_SECRET=$(openssl rand -hex 32)
JWT_REFRESH_SECRET=$(openssl rand -hex 32)
SESSION_SECRET=$(openssl rand -hex 16)
HTTPS_ENABLED=true
ALLOWED_ORIGINS=https://yourdomain.com
```

### Configuration File

See [`backend/src/config/security.js`](../backend/src/config/security.js) for:
- JWT settings
- HTTPS/TLS configuration
- Session management
- Rate limiting policies
- Password policies
- CORS settings
- Security headers
- API constraints

---

## Security Best Practices

### 1. Regular Security Updates

- **Framework updates**: Check `npm update` regularly
- **CVE monitoring**: Subscribe to security advisories
- **Dependency scanning**: Run `npm audit` frequently

```bash
# Check for vulnerabilities
npm audit

# Fix vulnerabilities
npm audit fix

# Update dependencies
npm update
```

### 2. Logging & Monitoring

All security events logged:

```
✓ Failed login attempts
✓ Account lockouts
✓ Invalid tokens
✓ CSRF token violations
✓ Rate limit violations
✓ Unauthorized access attempts
✓ API errors
✓ WebSocket authentication failures
```

**Recommended Monitoring**:
- Alert on multiple failed logins
- Alert on repeated rate limit violations
- Alert on CSRF violations
- Daily security log review

### 3. Database Security

```bash
# Strong database password
password: $(openssl rand -base64 32)

# Database user with minimal privileges
CREATE USER 'app_user'@'localhost' IDENTIFIED BY '...';
GRANT SELECT, INSERT, UPDATE ON server_management.* TO 'app_user'@'localhost';

# Enable SSL connections
ALTER USER 'app_user'@'localhost' REQUIRE SSL;

# Regular backups
mysqldump -u root -p --ssl server_management > backup.sql
```

### 4. File Permissions

```bash
# Configuration files
chmod 600 .env
chmod 600 .env.security
chmod 600 backend/src/config/security.js

# SSL certificates
chmod 600 /etc/ssl/private/server.key
chmod 644 /etc/ssl/certs/server.crt

# Log directory
chmod 755 /var/log/server-app
chmod 644 /var/log/server-app/*.log
```

### 5. Backup & Recovery

- **Daily backups** of database and configuration
- **Off-site storage** of sensitive backups
- **Recovery testing** monthly
- **Encryption** of backups (at rest)

### 6. Two-Factor Authentication (2FA)

```javascript
// Future enhancement
TWO_FACTOR_ENABLED=true
TWO_FACTOR_METHOD=totp  // TOTP/SMS/Email
```

---

## Threat Model & Mitigation

### Identified Threats

| Threat | Severity | Mitigation |
|--------|----------|-----------|
| Brute Force Attacks | High | Account lockout (5 attempts), rate limiting, CAPTCHA (future) |
| Man-in-the-Middle (MITM) | High | HTTPS/TLS, HSTS header, certificate pinning (future) |
| Cross-Site Scripting (XSS) | High | Input sanitization, output encoding, CSP headers |
| Cross-Site Request Forgery (CSRF) | High | CSRF token validation, SameSite cookies |
| SQL Injection | High | Parameterized queries (ORM), input validation |
| Session Hijacking | Medium | HTTPOnly cookies, secure transport, token expiration |
| Weak Passwords | Medium | Password policy enforcement, strength validation |
| Unauthorized Access | Medium | RBAC, authentication, authorization checks |
| Information Disclosure | Low | Generic error messages, log sanitization |

### Prevention Matrix

```
┌─────────────────────────────────────────────────────────┐
│ Threat Layer 1       │ Threat Layer 2      │ Active Controls │
├──────────────────────┼─────────────────────┼──────────────────┤
│ Network              │ MITM                │ HTTPS/TLS        │
│                      │ Eavesdropping       │ HSTS              │
├──────────────────────┼─────────────────────┼──────────────────┤
│ Authentication       │ Brute Force         │ Rate Limiting    │
│                      │ Weak Passwords      │ Account Lockout  │
│                      │ Token Theft         │ HTTPOnly Cookie  │
├──────────────────────┼─────────────────────┼──────────────────┤
│ Application          │ XSS                 │ Input Sanitize   │
│                      │ CSRF                │ CSRF Token       │
│                      │ SQL Injection       │ Parameterized Q  │
├──────────────────────┼─────────────────────┼──────────────────┤
│ Session              │ Hijacking           │ Token Expiration │
│                      │ Fixation            │ Secure Cookies   │
│                      │ Replay              │ One-time CSRF    │
└─────────────────────────────────────────────────────────┘
```

---

## Incident Response

### Security Incident Procedures

#### 1. Suspicious Login Activity

```bash
# Check authentication logs
tail -f /var/log/server-app/app.log | grep -i "login\|failed"

# Trigger account lockout for investigation
UPDATE users SET locked_until = NOW() + INTERVAL 24 HOUR WHERE suspicious = 1;
```

#### 2. Potential Data Breach

```bash
# 1. Isolate the system
sudo iptables -A INPUT -j DROP  # Block all traffic

# 2. Preserve evidence
sudo cp -r /var/log/server-app /backup/incident-logs-$(date +%Y%m%d)

# 3. Notify users
# Email template: Account security notice, password reset link

# 4. Reset all sessions
DELETE FROM sessions;
```

#### 3. DDoS / Rate Limit Attack

```bash
# Check current requests
tail -f /var/log/server-app/app.log | grep "429\|Too many"

# Increase rate limits temporarily or block IPs
iptables -A INPUT -s ATTACKER_IP -j DROP

# Monitor recovery
watch -n 1 'tail -20 /var/log/server-app/app.log'
```

#### 4. Vulnerability Discovered

```bash
# 1. Assess severity
# 2. Develop patch
# 3. Test in staging
# 4. Deploy to production
# 5. Verify fix
# 6. Notify users if necessary
# 7. Document in security.md
```

### Incident Response Checklist

- [ ] Assess severity (Critical/High/Medium/Low)
- [ ] Isolate affected systems
- [ ] Preserve evidence and logs
- [ ] Investigate root cause
- [ ] Develop remediation plan
- [ ] Deploy fix to staging
- [ ] Test thoroughly
- [ ] Deploy to production
- [ ] Monitor system closely
- [ ] Notify stakeholders if needed
- [ ] Update security documentation
- [ ] Schedule post-incident review

### Security Contacts

- **Security Team Email**: security@yourdomain.com
- **Emergency**: +1-XXX-XXX-XXXX
- **On-Call**: Check /etc/security/oncall.txt

---

## Compliance & Standards

### Standards Followed

- **OWASP Top 10**: Addressed all major categories
- **CWE Top 25**: Mitigated most critical weaknesses
- **PCI-DSS**: (if handling payments) Core requirements
- **GDPR**: (if handling EU data) Privacy controls
- **RFC Standards**: JWT, OAuth2, HTTP security

### Compliance Checklist

- [ ] HTTPS/TLS in production
- [ ] Strong password policy
- [ ] Access control & RBAC
- [ ] Audit logging
- [ ] Regular security updates
- [ ] Input validation
- [ ] Output encoding
- [ ] CSRF protection
- [ ] Rate limiting
- [ ] Dependency scanning
- [ ] Security headers
- [ ] Error handling (no info leak)
- [ ] Database security
- [ ] Backup & recovery
- [ ] Security training

---

## Additional Resources

### Security Tools

```bash
# Dependency vulnerability scanning
npm audit
npm audit fix

# OWASP dependency check
npm install -g snyk
snyk test

# Security headers checking
curl -I https://yourdomain.com

# SSL/TLS certificate verification
openssl s_client -connect yourdomain.com:443
```

### Further Reading

- [OWASP Top 10](https://owasp.org/www-project-top-ten/)
- [Node.js Security Best Practices](https://nodejs.org/en/docs/guides/security/)
- [Express Security](https://expressjs.com/en/advanced/best-practice-security.html)
- [JWT Best Practices](https://tools.ietf.org/html/rfc8725)
- [CWE Top 25](https://cwe.mitre.org/top25/archive/)

---

## Support & Updates

### Reporting Security Issues

**Do NOT** create public issues for security vulnerabilities.

- **Email**: security@yourdomain.com
- **Format**: Detailed description, steps to reproduce, impact
- **Response Time**: 48 hours
- **Fix Timeline**: 5-7 days for critical issues

### Security Update Frequency

- **Critical vulnerabilities**: Patched immediately
- **High severity**: Patched within 48 hours
- **Medium severity**: Patched within 1 week
- **Low severity**: Patched in next release

---

**Last Updated**: 2024
**Version**: 1.0
**Review Date**: Q1 2025
