const http = require('http');
const app = require('./app');
const env = require('./config/env');
const connectDB = require('./config/db');
const { initSocket } = require('./config/socket');

async function start() {
  await connectDB();

  const httpServer = http.createServer(app);

  // Socket.io shares the same HTTP server instance (single port on Render).
  initSocket(httpServer);

  httpServer.listen(env.port, () => {
    // eslint-disable-next-line no-console
    console.log(`[server] Running in ${env.nodeEnv} mode on port ${env.port}`);
  });

  process.on('unhandledRejection', (err) => {
    // eslint-disable-next-line no-console
    console.error('[server] Unhandled rejection:', err);
    httpServer.close(() => process.exit(1));
  });

  process.on('SIGTERM', () => {
    // eslint-disable-next-line no-console
    console.log('[server] SIGTERM received. Shutting down gracefully.');
    httpServer.close(() => process.exit(0));
  });
}

start();
