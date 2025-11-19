const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');
const socketIo = require('socket.io');
const fileUpload = require('express-fileupload');

// 加载环境变量
dotenv.config();

// 创建Express应用
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// 中间件
app.use(cors());
app.use(express.json());
app.use(fileUpload());

// 数据库连接
const { connectDB } = require('./config/database');
connectDB();

// 日志中间件
const { requestLogger } = require('./middleware/logger');
app.use(requestLogger);

// 路由
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api', require('./routes/architectureRoutes'));

// Socket.IO连接处理
io.on('connection', (socket) => {
  // eslint-disable-next-line no-console$'
'  console.log('New client connected');
  
  socket.on('disconnect', () => {
    // eslint-disable-next-line no-console$'
'    console.log('Client disconnected');
  });
});

// 健康检查端点
app.get('/api/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// 404处理
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// 错误处理中间件
const { errorLogger } = require('./middleware/logger');
app.use(errorLogger);
app.use((err, req, res, next) => {
  res.status(500).json({ 
    message: 'Internal server error',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

// 启动服务器
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  // eslint-disable-next-line no-console$'
'  console.log(`🚀 Server running on port ${PORT}`);
  // eslint-disable-next-line no-console$'
'  console.log(`📡 Socket.IO listening on ws://localhost:${PORT}`);
});

module.exports = { app, server, io };