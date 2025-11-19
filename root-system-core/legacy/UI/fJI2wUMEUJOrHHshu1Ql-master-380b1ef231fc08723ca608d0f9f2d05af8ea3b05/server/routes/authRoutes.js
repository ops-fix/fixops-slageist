const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/auth');

// 用户注册
router.post('/register', authController.register);

// 用户登录
router.post('/login', authController.login);

// 获取当前用户信息（需要认证）
router.get('/me', authMiddleware, authController.getCurrentUser);

// 验证邮箱
router.get('/verify-email', authController.verifyEmail);

// 重新发送验证邮件
router.post('/resend-verification', authController.resendVerificationEmail);

module.exports = router;
