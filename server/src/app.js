const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');

const env = require('./config/env');
const apiRoutes = require('./routes');
const { apiLimiter } = require('./middleware/rateLimit.middleware');
const { errorHandler, notFoundHandler } = require('./middleware/error.middleware');

const app = express();

// --- Security middleware ---
app.use(helmet());
app.use(
  cors({
    origin: env.clientUrl,
    credentials: true,
  })
);
app.use(mongoSanitize()); // strips $ and . operators from req.body/query/params to block NoSQL injection

// --- Body & cookie parsing ---
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser(env.cookieSecret));

// --- Logging ---
app.use(morgan(env.isProd ? 'combined' : 'dev'));

// --- Rate limiting (global) ---
app.use('/api', apiLimiter);

// --- Routes ---
app.use('/api/v1', apiRoutes);

app.get('/', (req, res) => {
  res.send('Zomato Clone API is running. See /api/v1/health for status.');
});

// --- 404 + error handling (must be last) ---
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
