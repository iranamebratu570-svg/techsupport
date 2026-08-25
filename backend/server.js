const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
});

// Middleware
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Database connection
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/techsupport')
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error('❌ MongoDB connection error:', err));

// Make io accessible to routes
app.set('io', io);

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/users', require('./routes/users'));
app.use('/api/requests', require('./routes/requests'));
app.use('/api/messages', require('./routes/messages'));
app.use('/api/ratings', require('./routes/ratings'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/payments', require('./routes/payments'));
app.use('/api/notifications', require('./routes/notifications'));

// Health check
app.get('/api/health', (req, res) => res.json({ status: 'OK', timestamp: new Date() }));

// Socket.io setup
const connectedUsers = new Map(); // userId -> socketId

io.on('connection', (socket) => {
  console.log('🔌 New socket connection:', socket.id);

  // Register user with their socket
  socket.on('register', (userId) => {
    connectedUsers.set(userId, socket.id);
    socket.userId = userId;
    console.log(`👤 User ${userId} registered with socket ${socket.id}`);
  });

  // Join a request/conversation room
  socket.on('join_room', (roomId) => {
    socket.join(roomId);
    console.log(`🚪 Socket ${socket.id} joined room ${roomId}`);
  });

  socket.on('leave_room', (roomId) => {
    socket.leave(roomId);
  });

  // Chat messaging
  socket.on('send_message', (data) => {
    // Broadcast to the room (both sender and receiver see it)
    io.to(data.roomId).emit('receive_message', data);
  });

  // Typing indicators
  socket.on('typing', (data) => {
    socket.to(data.roomId).emit('user_typing', { userId: data.userId, typing: data.typing });
  });

  // WebRTC signaling
  socket.on('call_user', (data) => {
    const targetSocket = connectedUsers.get(data.targetUserId);
    if (targetSocket) {
      io.to(targetSocket).emit('incoming_call', {
        from: data.from,
        fromName: data.fromName,
        signal: data.signal,
        roomId: data.roomId,
      });
    }
  });

  socket.on('answer_call', (data) => {
    const targetSocket = connectedUsers.get(data.targetUserId);
    if (targetSocket) {
      io.to(targetSocket).emit('call_accepted', { signal: data.signal });
    }
  });

  socket.on('reject_call', (data) => {
    const targetSocket = connectedUsers.get(data.targetUserId);
    if (targetSocket) {
      io.to(targetSocket).emit('call_rejected');
    }
  });

  socket.on('end_call', (data) => {
    const targetSocket = connectedUsers.get(data.targetUserId);
    if (targetSocket) {
      io.to(targetSocket).emit('call_ended');
    }
  });

  // ICE candidates for WebRTC
  socket.on('ice_candidate', (data) => {
    const targetSocket = connectedUsers.get(data.targetUserId);
    if (targetSocket) {
      io.to(targetSocket).emit('ice_candidate', { candidate: data.candidate });
    }
  });

  // Notifications
  socket.on('send_notification', (data) => {
    const targetSocket = connectedUsers.get(data.targetUserId);
    if (targetSocket) {
      io.to(targetSocket).emit('notification', data.notification);
    }
  });

  socket.on('disconnect', () => {
    if (socket.userId) {
      connectedUsers.delete(socket.userId);
      console.log(`👋 User ${socket.userId} disconnected`);
    }
  });
});

// Export io and connectedUsers for use in controllers
module.exports = { io, connectedUsers };

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});