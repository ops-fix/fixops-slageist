const mongoose = require('mongoose');
const { log, logLevels } = require('../middleware/logger');

// 数据库连接配置
const dbConfig = {
  development: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/architect_ai_dev',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },
  production: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/architect_ai',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      // 生产环境额外配置
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000,
    },
  },
};

// 获取当前环境配置
const getDbConfig = () => {
  const env = process.env.NODE_ENV || 'development';
  return dbConfig[env];
};

// 连接数据库
const connectDB = async () => {
  const config = getDbConfig();

  try {
    await mongoose.connect(config.uri, config.options);
    log(logLevels.INFO, 'MongoDB connected successfully', { uri: config.uri });
  } catch (error) {
    log(logLevels.ERROR, 'MongoDB connection failed', {
      uri: config.uri,
      error: error.message,
    });
    process.exit(1);
  }
};

// 数据库连接事件监听
mongoose.connection.on('connected', () => {
  log(logLevels.INFO, 'Mongoose connected to DB');
});

mongoose.connection.on('error', err => {
  log(logLevels.ERROR, 'Mongoose connection error', { error: err.message });
});

mongoose.connection.on('disconnected', () => {
  log(logLevels.WARN, 'Mongoose disconnected from DB');
});

// 优雅关闭
process.on('SIGINT', async () => {
  await mongoose.connection.close();
  log(logLevels.INFO, 'Mongoose connection closed due to app termination');
  process.exit(0);
});

module.exports = {
  connectDB,
  getDbConfig,
};
