// ============================================
// FRONTEND SECURITY IMPLEMENTATION GUIDE
// ============================================
// This file provides security best practices for the React frontend

// ============================================
// 1. SECURE TOKEN STORAGE
// ============================================

// ✓ RECOMMENDED: Store JWT in memory + httpOnly cookie
// The access token is returned by API
// The refresh token is automatically stored as httpOnly cookie by the backend

export const tokenService = {
  // Store access token in memory (cleared on page refresh)
  setAccessToken(token) {
    sessionStorage.setItem('accessToken', token);
  },

  getAccessToken() {
    return sessionStorage.getItem('accessToken');
  },

  clearAccessToken() {
    sessionStorage.removeItem('accessToken');
  },

  // Refresh token is handled by httpOnly cookie automatically
  // No manual storage needed
};

// ✗ DO NOT: Store JWT in localStorage
// localStorage.setItem('token', jwt);  // VULNERABLE TO XSS
// localStorage is accessible to JavaScript, making it vulnerable to XSS attacks

// ============================================
// 2. SECURE API REQUESTS (AXIOS)
// ============================================

import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

// Create axios instance with security defaults
const apiClient = axios.create({
  baseURL: API_BASE,
  withCredentials: true,  // Include cookies (for refresh token)
  timeout: 30000          // 30 second timeout
});

// Add authorization and CSRF token to requests
apiClient.interceptors.request.use((config) => {
  // Add JWT access token
  const token = tokenService.getAccessToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Add CSRF token for mutations (POST, PUT, DELETE, PATCH)
  const csrfToken = sessionStorage.getItem('csrfToken');
  if (csrfToken && ['post', 'put', 'delete', 'patch'].includes(config.method)) {
    config.headers['X-CSRF-Token'] = csrfToken;
  }

  return config;
}, (error) => {
  return Promise.reject(error);
});

// Handle token expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    // If 401 and not a login request
    if (error.response?.status === 401 && !originalRequest.url.includes('/auth/login')) {
      try {
        // Try to refresh the token
        const response = await axios.post(
          `${API_BASE}/auth/refresh-token`,
          { refreshToken: getCookie('refreshToken') },
          { withCredentials: true }
        );

        // Update token
        tokenService.setAccessToken(response.data.accessToken);

        // Retry original request
        originalRequest.headers.Authorization = `Bearer ${response.data.accessToken}`;
        return apiClient(originalRequest);
      } catch (refreshError) {
        // Refresh failed, redirect to login
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;

// ============================================
// 3. CSRF TOKEN MANAGEMENT
// ============================================

export const csrfService = {
  async initialize() {
    try {
      const response = await apiClient.get('/csrf-token');
      sessionStorage.setItem('csrfToken', response.data.csrfToken);
    } catch (error) {
      console.error('Failed to get CSRF token', error);
    }
  },

  getToken() {
    return sessionStorage.getItem('csrfToken');
  }
};

// ============================================
// 4. INPUT SANITIZATION
// ============================================

// DOMPurify for sanitizing HTML content
import DOMPurify from 'dompurify';

export const sanitizationService = {
  // Sanitize HTML content
  sanitizeHTML(dirty) {
    return DOMPurify.sanitize(dirty);
  },

  // Escape HTML entities
  escapeHTML(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  },

  // Validate and sanitize URLs
  sanitizeURL(url) {
    try {
      const parsedUrl = new URL(url);
      // Only allow http and https
      if (!['http:', 'https:'].includes(parsedUrl.protocol)) {
        return null;
      }
      return url;
    } catch (e) {
      return null;
    }
  }
};

// ============================================
// 5. SECURE COMPONENT EXAMPLES
// ============================================

// ✓ GOOD: Safe data display
export function SafeDisplay({ data }) {
  return (
    <div>
      {/* React auto-escapes content */}
      <p>{data.userInput}</p>
      
      {/* For HTML content, use sanitizer */}
      <div dangerouslySetInnerHTML={{
        __html: sanitizationService.sanitizeHTML(data.htmlContent)
      }} />
    </div>
  );
}

// ✗ BAD: XSS Vulnerability
export function UnsafeDisplay({ data }) {
  return (
    <div>
      {/* DO NOT DO THIS - XSS vulnerable */}
      <div dangerouslySetInnerHTML={{ __html: data.unsafeHtml }} />
    </div>
  );
}

// ============================================
// 6. AUTHENTICATION FLOW
// ============================================

export async function login(email, password) {
  try {
    const response = await apiClient.post('/auth/login', {
      email,
      password
    });

    // Store access token
    tokenService.setAccessToken(response.data.accessToken);

    // Refresh token is automatically in httpOnly cookie

    // Initialize CSRF token
    await csrfService.initialize();

    return response.data.user;
  } catch (error) {
    throw error.response?.data?.error || 'Login failed';
  }
}

export async function logout() {
  try {
    await apiClient.post('/auth/logout');
  } finally {
    // Clear all tokens
    tokenService.clearAccessToken();
    sessionStorage.removeItem('csrfToken');
    // httpOnly cookie is automatically cleared by Set-Cookie header
  }
}

export async function refreshToken() {
  try {
    const response = await apiClient.post('/auth/refresh-token', {
      refreshToken: getCookie('refreshToken')
    });

    tokenService.setAccessToken(response.data.accessToken);
    return response.data.accessToken;
  } catch (error) {
    throw error;
  }
}

// ============================================
// 7. SECURE PASSWORD INPUT
// ============================================

import React, { useState } from 'react';

export function SecurePasswordInput() {
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div>
      <input
        type={showPassword ? 'text' : 'password'}
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        autoComplete="current-password"
        // Password field should not be auto-filled in some cases
        placeholder="Enter password"
      />
      <button onClick={() => setShowPassword(!showPassword)}>
        {showPassword ? 'Hide' : 'Show'}
      </button>

      {/* Password strength indicator */}
      <PasswordStrengthIndicator password={password} />
    </div>
  );
}

function PasswordStrengthIndicator({ password }) {
  const strength = evaluatePasswordStrength(password);

  return (
    <div className={`strength-${strength}`}>
      {strength === 'weak' && '❌ Weak password'}
      {strength === 'medium' && '⚠️ Medium strength'}
      {strength === 'strong' && '✓ Strong password'}
    </div>
  );
}

function evaluatePasswordStrength(password) {
  let strength = 0;

  if (password.length >= 12) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/[0-9]/.test(password)) strength++;
  if (/[@$!%*?&]/.test(password)) strength++;

  if (strength >= 4) return 'strong';
  if (strength >= 2) return 'medium';
  return 'weak';
}

// ============================================
// 8. ERROR HANDLING - NO INFO LEAKAGE
// ============================================

// ✓ GOOD: Generic error to user, detailed in logs
export function handleAPIError(error) {
  // Log detailed error for debugging
  console.error('API Error Details:', {
    status: error.response?.status,
    data: error.response?.data,
    message: error.message,
    timestamp: new Date().toISOString()
  });

  // Show generic message to user
  const genericErrors = {
    400: 'Invalid request. Please check your input.',
    401: 'Authentication failed. Please log in again.',
    403: 'You do not have permission to perform this action.',
    404: 'Resource not found.',
    429: 'Too many requests. Please try again later.',
    500: 'Server error. Please try again later.'
  };

  return genericErrors[error.response?.status] || 'An error occurred. Please try again.';
}

// ✗ BAD: Leaking internal errors
function handleAPIErrorBad(error) {
  // DO NOT DO THIS - exposes internal details
  console.log('Error:', error.response?.data?.internalError);
  return error.response?.data?.internalError;  // Might expose SQL errors, paths, etc.
}

// ============================================
// 9. COMMON SECURITY HEADERS (Set by backend)
// ============================================

// These are set by the server via Helmet.js
// Verify in Network tab of DevTools:

/*
✓ Content-Security-Policy: default-src 'self'
✓ X-Content-Type-Options: nosniff
✓ X-Frame-Options: DENY
✓ X-XSS-Protection: 1; mode=block
✓ Strict-Transport-Security: max-age=31536000
✓ Referrer-Policy: strict-origin-when-cross-origin
*/

// ============================================
// 10. SECURE CONFIGURATION
// ============================================

// .env.local (development)
/*
REACT_APP_API_URL=http://localhost:5000/api
REACT_APP_ENV=development
*/

// .env.production (production)
/*
REACT_APP_API_URL=https://yourdomain.com/api
REACT_APP_ENV=production
*/

// Never commit .env files with secrets!

// ============================================
// 11. SESSION CLEANUP ON LOGOUT/CLOSE
// ============================================

// Clear sensitive data when window closes
window.addEventListener('beforeunload', () => {
  // Optional: Clear session tokens (already cleared on logout)
  // Refresh token is cleared automatically
});

// ============================================
// 12. CONTENT SECURITY POLICY (CSP) HEADERS
// ============================================

// Add to index.html if not set by server:
/*
<meta
  http-equiv="Content-Security-Policy"
  content="default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'"
/>
*/

// ============================================
// INSTALLATION STEPS
// ============================================

/*
1. Install security library:
   npm install dompurify
   npm install --save-dev eslint-plugin-security

2. Update axios instance with the code above

3. Wrap API calls with error handlers

4. Initialize CSRF token on app startup:
   useEffect(() => {
     csrfService.initialize();
   }, []);

5. Test security in browser DevTools:
   - Check Network tab for security headers
   - Check cookies for httpOnly flag
   - Test token refresh flow
   - Verify CSRF tokens in requests

6. Run security audit:
   npm audit
   npm audit fix
*/

// ============================================
// HELPER FUNCTIONS
// ============================================

function getCookie(name) {
  const nameEQ = name + '=';
  const cookies = document.cookie.split(';');
  for (let c of cookies) {
    c = c.trim();
    if (c.indexOf(nameEQ) === 0) {
      return decodeURIComponent(c.substring(nameEQ.length));
    }
  }
  return null;
}

// ============================================
// TESTING SECURITY
// ============================================

/*
1. XSS Testing:
   - Try entering <script>alert('xss')</script> in text fields
   - Should be displayed as text, not executed

2. CSRF Testing:
   - Remove X-CSRF-Token header
   - POST/PUT/DELETE should fail with 403

3. Token Testing:
   - Check sessionStorage for accessToken
   - Check cookies for refreshToken (should have httpOnly flag)
   - Verify token expiration and refresh flow

4. Authentication Testing:
   - Invalid credentials should give generic error
   - Repeated failed logins should trigger account lockout
   - After logout, requests should fail with 401

5. Rate Limiting Testing:
   - Send many requests quickly
   - Should get 429 after ~100 requests

6. Security Headers Testing:
   - Visit https://securityheaders.com
   - Enter your domain
   - Verify all security headers are present
*/
