const express = require('express');
const helmet = require('helmet');
const cors = require('cors');
const rateLimit = require('express-rate-limit');
const mongoSanitize = require('express-mongo-sanitize');
const { clean: cleanXss } = require('xss-clean/lib/xss');
const morgan = require('morgan');
const path = require('path');

const { notFound, errorHandler } = require('./middlewares/errorMiddleware');
const authRoutes = require('./routes/authRoutes');

const app = express();

app.use(helmet());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});
app.use(limiter);

const configuredFrontendUrls = (process.env.FRONTEND_URL || '')
  .split(',')
  .map((url) => url.trim())
  .filter(Boolean);

const allowedOrigins = new Set(
  configuredFrontendUrls.length
    ? configuredFrontendUrls
    : ['http://localhost:3000', 'http://localhost:3001', 'http://localhost:5173']
);

const isLocalDevOrigin = (origin) => (
  process.env.NODE_ENV === 'development'
  && /^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(origin)
);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin) || isLocalDevOrigin(origin)) {
      callback(null, true);
      return;
    }

    callback(new Error(`Not allowed by CORS: ${origin}`));
  },
  credentials: true,
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

const sanitizeValue = (value) => {
  if (typeof value === 'string') {
    return cleanXss(value);
  }
  if (Array.isArray(value)) {
    return value.map(sanitizeValue);
  }
  if (value && typeof value === 'object') {
    const sanitizedObj = {};
    for (const [k, v] of Object.entries(value)) {
      sanitizedObj[k] = sanitizeValue(v);
    }
    return sanitizedObj;
  }
  return value;
};

const setRequestValue = (req, key, value) => {
  if (key === 'query') {
    Object.defineProperty(req, key, {
      value,
      writable: true,
      enumerable: true,
      configurable: true,
    });
    return;
  }

  req[key] = value;
};

const sanitizeRequestData = (req, res, next) => {
  ['body', 'params', 'headers', 'query'].forEach((key) => {
    if (req[key]) {
      setRequestValue(req, key, mongoSanitize.sanitize(req[key]));
    }
  });

  ['body', 'params', 'query'].forEach((key) => {
    if (req[key]) {
      setRequestValue(req, key, sanitizeValue(req[key]));
    }
  });

  next();
};

app.use(sanitizeRequestData);

if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

app.use('/api/auth', authRoutes);

app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'Smart Classroom Analytics API is running',
    timestamp: new Date().toISOString(),
  });
});

app.use(notFound);
app.use(errorHandler);

module.exports = app;
