const mongoose = require('mongoose');
const dotenv = require('dotenv');
const Template = require('../models/Template');
const Architecture = require('../models/Architecture');

// 加载环境变量
dotenv.config();

// 数据库连接
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log('🔗 Connected to MongoDB'))
.catch((error) => console.error('❌ MongoDB connection error:', error));

// 示例模板数据
const sampleTemplates = [
  {
    name: "电商平台",
    description: "完整的B2C电商平台架构，包含商品管理、订单处理、支付集成等",
    techStack: ["React", "Node.js", "MongoDB", "Redis", "Docker"],
    components: ["前端商城", "用户服务", "商品服务", "订单服务", "支付服务", "通知服务"],
    useCases: ["在线购物", "商品展示", "订单管理"],
    category: "ecommerce"
  },
  {
    name: "社交网络",
    description: "现代社交媒体平台架构，支持实时消息、动态发布、用户关系等",
    techStack: ["Vue.js", "Django", "PostgreSQL", "WebSocket", "Celery"],
    components: ["前端应用", "用户认证", "动态发布", "消息服务", "实时通讯", "推荐系统"],
    useCases: ["社交互动", "内容分享", "实时通讯"],
    category: "social"
  },
  {
    name: "企业管理系统",
    description: "完整的企业级管理系统，包含权限管理、工作流、报表分析等",
    techStack: ["Angular", "Spring Boot", "MySQL", "RabbitMQ", "Kubernetes"],
    components: ["前端管理", "权限系统", "工作流引擎", "报表服务", "文件管理", "审计日志"],
    useCases: ["企业管理", "工作流", "数据分析"],
    category: "enterprise"
  }
];

// 示例架构数据
const sampleArchitectures = [
  {
    name: "微服务架构示例",
    description: "基于微服务的系统架构设计",
    components: [
      { id: 1, type: "frontend", name: "React前端应用", x: 100, y: 100 },
      { id: 2, type: "backend", name: "Node.js API服务", x: 300, y: 100 },
      { id: 3, type: "database", name: "MongoDB数据库", x: 500, y: 100 },
      { id: 4, type: "cache", name: "Redis缓存", x: 300, y: 250 },
      { id: 5, type: "gateway", name: "Nginx网关", x: 100, y: 250 }
    ],
    connections: [
      { source: 1, target: 2 },
      { source: 2, target: 3 },
      { source: 2, target: 4 },
      { source: 5, target: 1 }
    ],
    techStack: ["React", "Node.js", "MongoDB", "Redis", "Nginx"]
  }
];

// 初始化数据库
async function initDB() {
  try {
    // 清空现有数据
    await Template.deleteMany({});
    await Architecture.deleteMany({});
    
    // 插入示例模板
    await Template.insertMany(sampleTemplates);
    // eslint-disable-next-line no-console$'
'    console.log('✅ Sample templates inserted');
    
    // 插入示例架构
    await Architecture.insertMany(sampleArchitectures);
    // eslint-disable-next-line no-console$'
'    console.log('✅ Sample architectures inserted');
    
    // eslint-disable-next-line no-console$'
'    console.log('🎉 Database initialization completed');
    process.exit(0);
  } catch (error) {
    // eslint-disable-next-line no-console$'
'    console.error('❌ Database initialization failed:', error);
    process.exit(1);
  }
}

// 运行初始化
initDB();