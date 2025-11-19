const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { log, logLevels } = require('../middleware/logger');
const nodemailer = require('nodemailer');
const crypto = require('crypto');

// 发送验证邮件
const sendVerificationEmail = async (user, req) => {
  try {
    // 生成验证令牌
    const verificationToken = crypto.randomBytes(32).toString('hex');
    
    // 设置令牌过期时间（1小时后）
    const expires = Date.now() + 3600000;
    
    // 保存令牌和过期时间到用户文档
    user.emailVerificationToken = verificationToken;
    user.emailVerificationExpires = expires;
    await user.save();
    
    // 创建验证链接
    const verificationUrl = `${req.protocol}://${req.get('host')}/api/auth/verify-email?token=${verificationToken}`;
    
    // 配置邮件传输器（使用示例配置）
    const transporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || 'smtp.ethereal.email',
      port: process.env.EMAIL_PORT || 587,
      auth: {
        user: process.env.EMAIL_USER || 'your_email@example.com',
        pass: process.env.EMAIL_PASS || 'your_password'
      }
    });
    
    // 邮件内容
    const mailOptions = {
      from: process.env.EMAIL_FROM || 'noreply@example.com',
      to: user.email,
      subject: '请验证您的邮箱地址',
      html: `
        <h2>欢迎注册我们的平台！</h2>
        <p>请点击下面的链接验证您的邮箱地址：</p>
        <a href="${verificationUrl}" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">验证邮箱</a>
        <p>如果您无法点击按钮，请复制以下链接到浏览器地址栏：</p>
        <p>${verificationUrl}</p>
        <p>此链接将在1小时后过期。</p>
      `
    };
    
    // 发送邮件
    await transporter.sendMail(mailOptions);
    log(logLevels.INFO, 'Verification email sent', { userId: user._id, email: user.email });
  } catch (error) {
    log(logLevels.ERROR, 'Failed to send verification email', { error: error.message, userId: user._id });
    throw new Error('发送验证邮件失败');
  }
};

// 用户注册
exports.register = async (req, res) => {
  try {
    const { username, email, password } = req.body;
    
    // 检查用户是否已存在
    const existingUser = await User.findOne({ 
      $or: [{ email }, { username }] 
    });
    
    if (existingUser) {
      return res.status(400).json({ 
        success: false,
        message: '用户名或邮箱已存在' 
      });
    }
    
    // 创建新用户
    const user = new User({ username, email, password });
    await user.save();
    
    // 发送验证邮件
    await sendVerificationEmail(user, req);
    
    // 生成JWT令牌
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '24h' }
    );
    
    log(logLevels.INFO, 'User registered successfully', { userId: user._id });
    
    res.status(201).json({
      success: true,
      message: '用户注册成功，请检查邮箱以验证您的账户',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    log(logLevels.ERROR, 'User registration failed', { error: error.message });
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// 验证邮箱
exports.verifyEmail = async (req, res) => {
  try {
    const { token } = req.query;
    
    // 查找具有此令牌且未过期的用户
    const user = await User.findOne({
      emailVerificationToken: token,
      emailVerificationExpires: { $gt: Date.now() }
    });
    
    if (!user) {
      return res.status(400).json({
        success: false,
        message: '验证令牌无效或已过期'
      });
    }
    
    // 更新用户为已验证状态
    user.isEmailVerified = true;
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    await user.save();
    
    log(logLevels.INFO, 'Email verified successfully', { userId: user._id });
    
    res.json({
      success: true,
      message: '邮箱验证成功！'
    });
  } catch (error) {
    log(logLevels.ERROR, 'Email verification failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: '邮箱验证失败'
    });
  }
};

// 重新发送验证邮件
exports.resendVerificationEmail = async (req, res) => {
  try {
    const { email } = req.body;
    
    // 查找用户
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: '用户不存在'
      });
    }
    
    if (user.isEmailVerified) {
      return res.status(400).json({
        success: false,
        message: '邮箱已验证'
      });
    }
    
    // 发送验证邮件
    await sendVerificationEmail(user, req);
    
    res.json({
      success: true,
      message: '验证邮件已重新发送，请检查您的邮箱'
    });
  } catch (error) {
    log(logLevels.ERROR, 'Resend verification email failed', { error: error.message });
    res.status(500).json({
      success: false,
      message: '重新发送验证邮件失败'
    });
  }
};

// 用户登录
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    // 查找用户
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ 
        success: false,
        message: '邮箱或密码错误' 
      });
    }
    
    // 验证密码
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(401).json({ 
        success: false,
        message: '邮箱或密码错误' 
      });
    }
    
    // 检查账户是否激活
    if (!user.isActive) {
      return res.status(401).json({ 
        success: false,
        message: '账户已被禁用' 
      });
    }
    
    // 检查邮箱是否已验证
    if (!user.isEmailVerified) {
      return res.status(401).json({ 
        success: false,
        message: '请先验证您的邮箱地址' 
      });
    }
    
    // 生成JWT令牌
    const token = jwt.sign(
      { userId: user._id, username: user.username, role: user.role },
      process.env.JWT_SECRET || 'fallback_secret_key',
      { expiresIn: '24h' }
    );
    
    log(logLevels.INFO, 'User logged in successfully', { userId: user._id });
    
    res.json({
      success: true,
      message: '登录成功',
      data: {
        user: {
          id: user._id,
          username: user.username,
          email: user.email,
          role: user.role
        },
        token
      }
    });
  } catch (error) {
    log(logLevels.ERROR, 'User login failed', { error: error.message });
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// 获取当前用户信息
exports.getCurrentUser = async (req, res) => {
  try {
    const user = await User.findById(req.userId).select('-password');
    
    if (!user) {
      return res.status(404).json({ 
        success: false,
        message: '用户不存在' 
      });
    }
    
    res.json({
      success: true,
      data: {
        user
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};