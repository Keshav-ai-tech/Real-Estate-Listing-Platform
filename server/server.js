const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const morgan = require('morgan');
const path = require('path');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/error.middleware');

// Load environment variables from .env
dotenv.config({ path: path.join(__dirname, '.env') });
if (!process.env.MONGO_URI) {
  dotenv.config({ path: path.join(__dirname, '../.env') });
}

// Fallbacks for live deployment (Vercel) if not explicitly set in dashboard
process.env.JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret_key_change_me';
process.env.JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '7d';
process.env.CLOUDINARY_CLOUD_NAME = process.env.CLOUDINARY_CLOUD_NAME || 'cofhi8cg';
process.env.CLOUDINARY_API_KEY = process.env.CLOUDINARY_API_KEY || '476363533826275';
process.env.CLOUDINARY_API_SECRET = process.env.CLOUDINARY_API_SECRET || 'xz548dzkh81DtSQ35VKA8fEQ2qs';

// Route files
const auth = require('./routes/auth.routes');
const properties = require('./routes/property.routes');
const agents = require('./routes/agent.routes');
const inquiries = require('./routes/inquiry.routes');
const favorites = require('./routes/favorite.routes');
const admin = require('./routes/admin.routes');
const contact = require('./routes/contact.routes');
const settings = require('./routes/settings.routes');
const newsletter = require('./routes/newsletter.routes');
const { apiLimiter, authLimiter, accountLimiter } = require('./middleware/rateLimiter.middleware');
const { compressionMiddleware } = require('./middleware/compression.middleware');

const app = express();

// Enable Gzip HTTP Response Compression for JSON and text payloads > 1KB
app.use(compressionMiddleware);

// Security Headers Middleware (Anti-Clickjacking, Anti-MIME sniffing, XSS Defense, CSP, COOP)
app.use((req, res, next) => {
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('X-XSS-Protection', '1; mode=block');
  res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=(self)');
  res.setHeader(
    'Content-Security-Policy',
    "default-src 'self' https: data: blob: 'unsafe-inline' 'unsafe-eval'"
  );
  next();
});

// Safe in-memory Cookie Parser Middleware (Extracts HttpOnly cookies without external dependencies)
app.use((req, res, next) => {
  req.cookies = req.cookies || {};
  if (req.headers.cookie && typeof req.headers.cookie === 'string') {
    req.headers.cookie.split(';').forEach(cookie => {
      const parts = cookie.split('=');
      const key = parts[0]?.trim();
      const val = parts.slice(1).join('=').trim();
      if (key) {
        try {
          req.cookies[key] = decodeURIComponent(val);
        } catch (e) {
          req.cookies[key] = val;
        }
      }
    });
  }
  next();
});

// Body parser with 1MB size limit to prevent payload flooding DoS
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));

// Apply layered rate limiting middleware
// 1. Account-level limiter (10 attempts per 15 min per target email account against distributed botnets)
app.use(['/api/auth/login', '/auth/login'], accountLimiter);
// 2. IP-level sensitive auth limiter (30 attempts per 15 min per IP)
app.use(['/api/auth/login', '/api/auth/register', '/auth/login', '/auth/register'], authLimiter);
// 3. Global API throughput limiter (1000 requests per 15 min per IP)
app.use('/api', apiLimiter);

// Enable CORS with credential support for secure cookie exchange
app.use(cors({
  origin: true,
  credentials: true
}));

// Dev logging middleware
if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
  app.use(morgan('dev'));
}

// Ensure Database is connected before serving any request (works for both standalone server & serverless)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error('DB Middleware Error:', err.message);
    res.status(500).json({
      success: false,
      error: 'Database connection failed. Please check MongoDB Atlas connection.'
    });
  }
});

// Set up public folder for static upload fallbacks with 7-day browser caching
app.use('/uploads', express.static(path.join(__dirname, 'public/uploads'), {
  maxAge: '7d',
  immutable: true
}));

// Mount routers (supports both prefixed /api/* and direct /* on Vercel)
app.use(['/api/auth', '/auth'], auth);
app.use(['/api/properties', '/properties'], properties);
app.use(['/api/agents', '/agents'], agents);
app.use(['/api/inquiries', '/inquiries'], inquiries);
app.use(['/api/favorites', '/favorites'], favorites);
app.use(['/api/admin', '/admin'], admin);
app.use(['/api/contact', '/contact'], contact);
app.use(['/api/settings', '/settings'], settings);
app.use(['/api/newsletter', '/newsletter'], newsletter);

// Serve sitemap.xml for search engine indexing
app.get(['/sitemap.xml', '/api/sitemap.xml'], (req, res) => {
  const sitemapPath = path.join(__dirname, '../public/sitemap.xml');
  res.type('application/xml');
  if (require('fs').existsSync(sitemapPath)) {
    return res.sendFile(sitemapPath);
  }
  const fallbackPath = path.join(__dirname, 'public/sitemap.xml');
  if (require('fs').existsSync(fallbackPath)) {
    return res.sendFile(fallbackPath);
  }
  res.status(404).send('<?xml version="1.0" encoding="UTF-8"?><error>Sitemap not found</error>');
});

// Base route checker
app.get('/api', (req, res) => {
  res.json({ success: true, message: 'Welcome to the Estate API Service' });
});
app.get('/', (req, res) => {
  res.json({ success: true, message: 'Welcome to the Estate API Service' });
});

// Mount error handler middleware
app.use(errorHandler);

// If run directly (node server.js), start listening on PORT
if (require.main === module) {
  const PORT = process.env.PORT || 5001;
  const server = app.listen(PORT, () => {
    console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
  });

  process.on('unhandledRejection', (err, promise) => {
    console.error(`Unhandled Rejection Error: ${err.message}`);
    server.close(() => process.exit(1));
  });
}

module.exports = app;
