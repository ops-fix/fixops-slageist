const fs = require('fs');
const path = require('path');

// 确保日志目录存在
const logDir = path.join(__dirname, '../logs');
if (!fs.existsSync(logDir)) {
  fs.mkdirSync(logDir, { recursive: true });
}

// 创建日志文件流
const logStream = fs.createWriteStream(path.join(logDir, 'app.log'), { flags: 'a' });

// 日志级别
const logLevels = {
  ERROR: 'ERROR',
  WARN: 'WARN',
  INFO: 'INFO',
  DEBUG: 'DEBUG'
};

// 格式化时间戳
function formatTimestamp() {
  return new Date().toISOString().replace('T', ' ').substring(0, 19);
}

// 写入日志
function writeLog(level, message, meta = {}) {
  const timestamp = formatTimestamp();
  const logEntry = {
    timestamp,
    level,
    message,
    meta
  };
  
  const logString = JSON.stringify(logEntry);
  // eslint-disable-next-line no-console$'
'  console.log(logString);
  logStream.write(logString + '\n');
}

// 请求日志中间件
function requestLogger(req, res, next) {
  const start = Date.now();
  
  // 监听响应结束事件
  res.on('finish', () => {
    const duration = Date.now() - start;
    const logEntry = {
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
      userAgent: req.get('User-Agent'),
      ip: req.ip
    };
    
    writeLog(logLevels.INFO, 'HTTP Request', logEntry);
  });
  
  next();
}

// 错误日志中间件
function errorLogger(err, req, res, next) {
  const logEntry = {
    message: err.message,
    stack: err.stack,
    url: req.url,
    method: req.method
  };
  
  writeLog(logLevels.ERROR, 'Application Error', logEntry);
  
  next(err);
}

// 导出日志函数和中间件
module.exports = {
  log: writeLog,
  logLevels,
  requestLogger,
  errorLogger
};