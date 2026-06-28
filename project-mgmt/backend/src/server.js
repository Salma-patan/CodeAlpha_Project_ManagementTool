const express = require('express');
const cors = require('cors');
const http = require('http');
const WebSocket = require('ws');
const { notifications } = require('./data/store');

const app = express();
const server = http.createServer(app);

// WebSocket Server
const wss = new WebSocket.Server({ server });
const clients = new Map(); // userId -> ws

wss.on('connection', (ws, req) => {
  const params = new URLSearchParams(req.url.replace('/?', ''));
  const userId = params.get('userId');
  if (userId) {
    clients.set(userId, ws);
    console.log(`WS connected: ${userId}`);
  }

  ws.on('close', () => {
    for (const [key, val] of clients.entries()) {
      if (val === ws) {
        clients.delete(key);
        console.log(`WS disconnected: ${key}`);
        break;
      }
    }
  });
});

// Broadcast notification to user
const notifyUser = (userId, data) => {
  const ws = clients.get(userId);
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(data));
  }
};

// Make notifyUser available to routes
app.set('notifyUser', notifyUser);

// Middleware
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5173'],
  credentials: true
}));
app.use(express.json());

// Request logger
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.path}`);
  next();
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/projects', require('./routes/projects'));
app.use('/api/tasks', require('./routes/tasks'));
app.use('/api/notifications', require('./routes/notifications'));

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', time: new Date().toISOString() });
});

// 404
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.path} not found` });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Internal server error' });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`\n🚀 ProjectFlow Backend running on http://localhost:${PORT}`);
  console.log(`📋 Demo Accounts:`);
  console.log(`   Admin:       admin@projectflow.com / admin123`);
  console.log(`   Team Leader: lead@projectflow.com  / lead123`);
  console.log(`   Member:      dev@projectflow.com   / dev123`);
  console.log(`   Client:      client@projectflow.com / client123`);
  console.log(`\n🔌 WebSocket running on ws://localhost:${PORT}\n`);
});
