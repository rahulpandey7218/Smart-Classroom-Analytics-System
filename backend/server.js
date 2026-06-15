// Smart Classroom Server
const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const connectDB = require('./config/db');
const { startDeadlineAlertCron } = require('./utils/deadlineAlerts');
const { assignClassesToAllTeachers } = require('./utils/assignClassesToTeacher');
dotenv.config();
connectDB();   // <-- Connect FIRST, crash immediately if DB fails

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*", // For development; restrict in production
    methods: ["GET", "POST"]
  }
});

const connectedUsers = {};
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('join-room', (userId) => {
    if (userId) {
      socket.join(`user-${userId}`);
      connectedUsers[userId] = socket.id;
      console.log(`User ${userId} joined room user-${userId}`);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
    Object.keys(connectedUsers).forEach(userId => {
      if (connectedUsers[userId] === socket.id) {
        delete connectedUsers[userId];
      }
    });
  });
});

// Make io available in requests
app.use((req, res, next) => {
  req.io = io;
  req.connectedUsers = connectedUsers;
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/admin', require('./routes/admin'));
app.use('/api/teacher', require('./routes/teacher'));
app.use('/api/student', require('./routes/student'));
app.use('/api/assignment', require('./routes/assignment'));
app.use('/api/notifications', require('./routes/notifications'));
app.use('/api/analytics', require('./routes/analytics'));

app.get('/', (req, res) => {
  res.json({ message: 'Smart Classroom Analytics API', status: 'Running' });
});

const DEFAULT_PORT = parseInt(process.env.PORT, 10) || 5000;

const startServer = () => {
  console.log(`Initializing server on port ${DEFAULT_PORT}...`);
  server.on('listening', () => {
    console.log(`Server running on port ${DEFAULT_PORT} with Socket.IO enabled`);
    // Start deadline alert cron job
    startDeadlineAlertCron(io);
    // Assign exactly 5 classes to all teachers
    assignClassesToAllTeachers();
  });

  server.on('close', () => {
    console.log('HTTP server closed.');
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${DEFAULT_PORT} is already in use. Backend must run on the same port as the frontend proxy (${DEFAULT_PORT}).`);
      process.exit(1);
    }

    console.error('Server error:', err);
    process.exit(1);
  });

  server.listen(DEFAULT_PORT);
};

startServer();
let shuttingDown = false;

const shutdown = (exitCode = 0, callback) => {
  if (shuttingDown) {
    if (callback) callback();
    return;
  }

  shuttingDown = true;
  console.log(`Shutting down server (exitCode=${exitCode})...`);

  if (!server) {
    console.log('No active server instance, exiting immediately.');
    if (callback) callback();
    return process.exit(exitCode);
  }

  server.close(() => {
    console.log('Server closed.');
    if (callback) callback();
    process.exit(exitCode);
  });

  setTimeout(() => {
    console.warn('Forced shutdown after timeout.');
    if (callback) callback();
    process.exit(exitCode);
  }, 5000).unref();
};

process.once('SIGUSR2', () => {
  console.log('SIGUSR2 received: nodemon restart requested.');
  shutdown(0, () => process.kill(process.pid, 'SIGUSR2'));
});
process.on('SIGINT', () => {
  console.log('SIGINT received: graceful shutdown requested.');
  shutdown(0);
});
process.on('SIGTERM', () => {
  console.log('SIGTERM received: terminating process.');
  shutdown(0);
});
process.on('SIGBREAK', () => {
  console.log('SIGBREAK received: Windows console termination requested.');
  shutdown(0);
});
process.on('uncaughtException', (err) => {
  console.error('Uncaught exception:', err);
  shutdown(1);
});
process.on('unhandledRejection', (reason) => {
  console.error('Unhandled rejection:', reason);
  shutdown(1);
});
