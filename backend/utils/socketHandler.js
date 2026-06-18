import { Server } from 'socket.io';

let io;
// Map to keep track of connected users and their sockets: userId -> Set of socketId
const userSockets = new Map();

export const initSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.FRONTEND_URL || 'http://localhost:5173',
      methods: ['GET', 'POST', 'PUT', 'DELETE'],
      credentials: true,
    },
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Register user ID associated with this socket
    socket.on('register', (userId) => {
      if (userId) {
        socket.userId = userId;
        if (!userSockets.has(userId)) {
          userSockets.set(userId, new Set());
        }
        userSockets.get(userId).add(socket.id);
        console.log(`User ${userId} registered socket: ${socket.id}`);
      }
    });

    // Support ticket room join
    socket.on('join_ticket', (ticketId) => {
      socket.join(`ticket_${ticketId}`);
      console.log(`Socket ${socket.id} joined ticket room: ticket_${ticketId}`);
    });

    // Chat message event
    socket.on('send_message', (data) => {
      // data: { ticketId, message, senderId, senderName }
      const { ticketId } = data;
      // Broadcast to everyone in the ticket room
      io.to(`ticket_${ticketId}`).emit('receive_message', data);
    });

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id}`);
      if (socket.userId && userSockets.has(socket.userId)) {
        const sockets = userSockets.get(socket.userId);
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(socket.userId);
        }
        console.log(`User ${socket.userId} removed socket reference.`);
      }
    });
  });

  return io;
};

// Send real-time notification to a specific user
export const sendNotification = (userId, notificationData) => {
  if (!io) return;
  const targetId = userId.toString();
  const sockets = userSockets.get(targetId);

  if (sockets && sockets.size > 0) {
    sockets.forEach((socketId) => {
      io.to(socketId).emit('notification', notificationData);
    });
    console.log(`Notification sent in real-time to user: ${targetId}`);
  } else {
    console.log(`User ${targetId} is offline. Notification queued in DB.`);
  }
};

// Global system alert
export const sendGlobalAlert = (event, data) => {
  if (io) {
    io.emit(event, data);
  }
};

export { io };
