const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const env = require('./env');

let io;

function initSocket(httpServer) {
  io = new Server(httpServer, {
    cors: {
      origin: env.clientUrl,
      credentials: true,
    },
  });

  // Authenticate every socket connection using the same access token used for REST calls.
  io.use((socket, next) => {
    try {
      const token =
        socket.handshake.auth?.token ||
        socket.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication required'));
      }

      const decoded = jwt.verify(token, env.jwt.accessSecret);
      socket.user = decoded; // { id, role }
      next();
    } catch (err) {
      next(new Error('Invalid or expired token'));
    }
  });

  io.on('connection', (socket) => {
    const { id, role } = socket.user;

    // Join personal room (for direct notifications) and role-based room.
    socket.join(`user:${id}`);
    socket.join(`role:${role}`);

    // eslint-disable-next-line no-console
    console.log(`[socket] Connected: user=${id} role=${role} socket=${socket.id}`);

    socket.on('disconnect', () => {
      // eslint-disable-next-line no-console
      console.log(`[socket] Disconnected: user=${id} socket=${socket.id}`);
    });
  });

  return io;
}

function getIO() {
  if (!io) {
    throw new Error('Socket.io not initialized. Call initSocket(server) first.');
  }
  return io;
}

module.exports = { initSocket, getIO };
