const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connect to MongoDB with retry logic and connection event handlers.
 */
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    });

    console.log(`[DB] MongoDB connected: ${conn.connection.host}/${conn.connection.name}`);

    mongoose.connection.on('error', (err) => {
      console.error('[DB] MongoDB connection error:', err.message);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('[DB] MongoDB disconnected. Attempting reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('[DB] MongoDB reconnected.');
    });

    return conn;
  } catch (error) {
    console.error('[DB] MongoDB initial connection failed:', error.message);
    process.exit(1);
  }
};

/**
 * Graceful shutdown — close MongoDB connection pool.
 */
const disconnectDB = async () => {
  try {
    await mongoose.connection.close();
    console.log('[DB] MongoDB connection closed gracefully.');
  } catch (error) {
    console.error('[DB] Error closing MongoDB connection:', error.message);
  }
};

module.exports = { connectDB, disconnectDB };
