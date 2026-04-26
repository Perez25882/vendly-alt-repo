const app = require('./src/app');
const env = require('./src/config/env');
const { connectDB, disconnectDB } = require('./src/config/db');
const { startReservationExpiryJob } = require('./src/jobs/reservationExpiry.job');

let cronTask = null;

const startServer = async () => {
  try {
    // 1. Connect to MongoDB
    await connectDB();

    // 2. Start cron jobs
    cronTask = startReservationExpiryJob();

    // 3. Start Express server
    const server = app.listen(env.PORT, () => {
      console.log(`
  ╔══════════════════════════════════════════════════╗
  ║                                                  ║
  ║   🚀  Vendly API Server                          ║
  ║                                                  ║
  ║   Environment : ${env.NODE_ENV.padEnd(30)}║
  ║   Port        : ${String(env.PORT).padEnd(30)}║
  ║   API Base    : /api/v1${' '.repeat(23)}║
  ║   Health      : http://localhost:${env.PORT}/api/v1/health  ║
  ║                                                  ║
  ╚══════════════════════════════════════════════════╝
      `);
    });

    // ── Graceful shutdown ────────────────────────────
    const shutdown = async (signal) => {
      console.log(`\n[Server] ${signal} received. Shutting down gracefully...`);

      // Stop cron jobs
      if (cronTask) {
        cronTask.stop();
        console.log('[Server] Cron jobs stopped.');
      }

      // Close HTTP server (stop accepting new connections)
      server.close(async () => {
        console.log('[Server] HTTP server closed.');

        // Disconnect from MongoDB
        await disconnectDB();

        process.exit(0);
      });

      // Force exit after 10 seconds if graceful shutdown fails
      setTimeout(() => {
        console.error('[Server] Forced shutdown after timeout.');
        process.exit(1);
      }, 10000);
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));

    // Handle unhandled rejections
    process.on('unhandledRejection', (reason, promise) => {
      console.error('[Server] Unhandled Rejection at:', promise, 'reason:', reason);
    });

    process.on('uncaughtException', (error) => {
      console.error('[Server] Uncaught Exception:', error);
      shutdown('UNCAUGHT_EXCEPTION');
    });

  } catch (error) {
    console.error('[Server] Failed to start:', error.message);
    process.exit(1);
  }
};

startServer();
