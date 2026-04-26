const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const env = require('./config/env');
const errorHandler = require('./middleware/error.middleware');
const { apiLimiter } = require('./middleware/rateLimiter.middleware');

// ── Route imports ────────────────────────────────────
const authRoutes = require('./modules/auth/auth.route');
const userRoutes = require('./modules/user/user.route');
const clientRoutes = require('./modules/client/client.route');
const resellerRoutes = require('./modules/reseller/reseller.route');
const productRoutes = require('./modules/product/product.route');
const storefrontRoutes = require('./modules/storefront/storefront.route');
const orderRoutes = require('./modules/order/order.route');
const paymentRoutes = require('./modules/payment/payment.route');
const payoutRoutes = require('./modules/payout/payout.route');
const disputeRoutes = require('./modules/dispute/dispute.route');
const analyticsRoutes = require('./modules/analytics/analytics.route');

const app = express();

// ── Security headers ─────────────────────────────────
app.use(helmet());

// ── CORS ─────────────────────────────────────────────
app.use(cors({
  origin: env.CORS_ORIGIN,
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

// ── Logging ──────────────────────────────────────────
if (env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
} else {
  app.use(morgan('combined'));
}

// ── Cookie parser ────────────────────────────────────
app.use(cookieParser());

// ── Body parser ──────────────────────────────────────
// NOTE: Webhook routes handle their own body parsing (raw for signature)
// This global JSON parser will NOT conflict because webhook routes
// are mounted before this middleware would apply to them via their
// own express.raw() middleware in payment.route.js
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// ── Rate limiting ────────────────────────────────────
app.use('/api/', apiLimiter);

// ── Health check ─────────────────────────────────────
app.get('/api/v1/health', (_req, res) => {
  res.json({
    success: true,
    message: 'Vendly API is running',
    timestamp: new Date().toISOString(),
    environment: env.NODE_ENV,
  });
});

// ── API Routes (v1) ──────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/users', userRoutes);
app.use('/api/v1/clients', clientRoutes);
app.use('/api/v1/resellers', resellerRoutes);
app.use('/api/v1/products', productRoutes);
app.use('/api/v1/storefronts', storefrontRoutes);
app.use('/api/v1/orders', orderRoutes);
app.use('/api/v1/payments', paymentRoutes);
app.use('/api/v1/payouts', payoutRoutes);
app.use('/api/v1/disputes', disputeRoutes);
app.use('/api/v1/analytics', analyticsRoutes);

// ── 404 handler ──────────────────────────────────────
app.use((_req, res) => {
  res.status(404).json({
    success: false,
    statusCode: 404,
    message: 'Route not found',
  });
});

// ── Global error handler ─────────────────────────────
app.use(errorHandler);

module.exports = app;
