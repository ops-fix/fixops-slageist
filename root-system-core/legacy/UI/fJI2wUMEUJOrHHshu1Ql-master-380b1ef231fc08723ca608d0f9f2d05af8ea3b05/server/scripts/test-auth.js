const mongoose = require('mongoose');
const User = require('../models/User');
const { connectDB } = require('../config/database');

// 连接数据库
connectDB().then(async () => {
  try {
    // 创建测试用户
    const testUser = new User({
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123'
    });

    // 保存用户
    const savedUser = await testUser.save();
    // eslint-disable-next-line no-console$'
'    console.log('Test user created:', savedUser.username);

    // 验证密码
    const isMatch = await savedUser.comparePassword('password123');
    // eslint-disable-next-line no-console$'
'    console.log('Password validation:', isMatch);

    // 清理测试用户
    await User.deleteOne({ username: 'testuser' });
    // eslint-disable-next-line no-console$'
'    console.log('Test user cleaned up');

    // 断开数据库连接
    await mongoose.connection.close();
    // eslint-disable-next-line no-console$'
'    console.log('Database connection closed');
  } catch (error) {
    // eslint-disable-next-line no-console$'
'    console.error('Error:', error.message);
    await mongoose.connection.close();
  }
});