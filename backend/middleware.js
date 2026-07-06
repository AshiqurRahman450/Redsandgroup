const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

const ACCESS_TOKEN_SECRET = process.env.ACCESS_TOKEN_SECRET || 'redsand_access_secret_key_123456';
const REFRESH_TOKEN_SECRET = process.env.REFRESH_TOKEN_SECRET || 'redsand_refresh_secret_key_789012';

// JWT authentication middleware
const authenticateJWT = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (authHeader) {
    const token = authHeader.split(' ')[1];

    jwt.verify(token, ACCESS_TOKEN_SECRET, (err, user) => {
      if (err) {
        return res.status(403).json({ message: 'Token is invalid or expired.' });
      }
      req.user = user;
      next();
    });
  } else {
    // Check cookie fallback (useful for server-side Next.js fetch requests)
    const token = req.cookies && req.cookies.accessToken;
    if (token) {
      jwt.verify(token, ACCESS_TOKEN_SECRET, (err, user) => {
        if (err) {
          return res.status(403).json({ message: 'Token is invalid or expired.' });
        }
        req.user = user;
        next();
      });
    } else {
      res.status(401).json({ message: 'Authorization header is missing.' });
    }
  }
};

// Role authorization middleware
const authorizeRole = (roles = []) => {
  if (typeof roles === 'string') {
    roles = [roles];
  }

  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized. Please login.' });
    }

    if (roles.length && !roles.includes(req.user.role)) {
      return res.status(403).json({ message: `Forbidden. Requires role: ${roles.join(' or ')}` });
    }

    next();
  };
};

// Rate limiter for inquiries (prevent spam)
const inquiryLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 minutes
  max: 5, // Limit each IP to 5 inquiry requests per windowMs
  message: {
    message: 'Too many inquiries sent from this IP. Please try again after 10 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Rate limiter for auth endpoints (prevent brute force)
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 15, // Limit each IP to 15 login/register requests per windowMs
  message: {
    message: 'Too many authentication attempts. Please try again after 15 minutes.'
  },
  standardHeaders: true,
  legacyHeaders: false
});

// Global error handler
const globalErrorHandler = (err, req, res, next) => {
  console.error('Unhandled Error:', err);
  
  const statusCode = err.status || 500;
  const message = err.message || 'An internal server error occurred.';
  
  res.status(statusCode).json({
    message,
    stack: process.env.NODE_ENV === 'production' ? null : err.stack
  });
};

module.exports = {
  authenticateJWT,
  authorizeRole,
  inquiryLimiter,
  authLimiter,
  globalErrorHandler,
  ACCESS_TOKEN_SECRET,
  REFRESH_TOKEN_SECRET
};
