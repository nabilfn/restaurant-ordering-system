const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
require('dotenv').config();
const authRoutes = require('./src/routes/authRoutes');
const menuRoutes = require('./src/routes/menuRoutes');
const analyticsRoutes = require('./src/routes/analyticsRoutes');
const pointsRoutes = require('./src/routes/pointsRoutes');

const db = require('./src/config/db');
const orderRoutes = require('./src/routes/orderRoutes');
const setupOrderSocket = require('./src/sockets/orderSocket');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

app.use(cors());
app.use(express.json());
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/points', pointsRoutes);

// Make io accessible in controllers
app.set('io', io);

// Routes
app.get('/', (req, res) => {
  res.json({ status: 'Backend running ✅' });
});
app.use('/api/orders', orderRoutes);

// Socket.IO
setupOrderSocket(io);

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => console.log(`Server on port ${PORT}`));