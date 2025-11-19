const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { log, logLevels } = require('./logger');

// 认证中间件
const auth = async (req, res, next) => {
  try {
    // 从请求头获取token
    const token = req.header('Authorization')?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({ 
        success: false,
        message: '访问被拒绝，未提供认证令牌' 
      });
    }
    
    // 验证token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
    
    // 查找用户
    const user = await User.findById(decoded.userId);
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: '无效的认证令牌' 
      });
    }
    
    // 检查账户是否激活
    if (!user.isActive) {
      return res.status(401).json({ 
        success: false,
        message: '账户已被禁用' 
      });
    }
    
    // 将用户信息附加到请求对象
    req.userId = decoded.userId;
    req.userRole = decoded.role;
    req.user = user;
    
    next();
  } catch (error) {
    log(logLevels.ERROR, 'Authentication failed', { error: error.message });
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ 
        success: false,
        message: '无效的认证令牌' 
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ 
        success: false,
        message: '认证令牌已过期' 
      });
    }
    
    res.status(500).json({ 
      success: false,
      message: '服务器内部错误' 
    });
  }
};

module.exports = auth;