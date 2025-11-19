// 技术栈指导中心 - 全面的技术栈选择指南
class TechStackGuide {
    constructor() {
        this.techStacks = {
            // 前端技术栈
            frontend: {
                react: {
                    name: "React",
                    category: "前端框架",
                    description: "Facebook开发的声明式JavaScript库，用于构建用户界面",
                    strengths: ["组件化开发", "虚拟DOM高性能", "庞大生态系统", "React Native跨平台"],
                    weaknesses: ["学习曲线陡峭", "需要额外工具链", "JSX语法学习成本"],
                    useCases: ["单页应用", "复杂交互界面", "跨平台移动应用", "大型企业应用"],
                    ecosystem: ["Next.js", "Redux", "React Router", "Material-UI", "Styled-components"],
                    learningPath: ["JavaScript ES6+", "JSX语法", "组件生命周期", "状态管理", "路由管理"],
                    performance: 95,
                    community: 98,
                    learningDifficulty: 75,
                    codeExample: `import React, { useState, useEffect } from 'react';
import axios from 'axios';  // TODO: Check if this import is used
  // TODO: Check if this import is used
function UserList() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        axios.get('/api/users')
            .then(response => {
                setUsers(response.data);
                setLoading(false);
            });
    }, []);

    return (
        <div className="user-list">
            {loading ? 'Loading...' : 
                users.map(user => (
                    <div key={user.id} className="user-card">
                        <h3>{user.name}</h3>
                        <p>{user.email}</p>
                    </div>
                ))
            }
        </div>
    );
}`
                },
                vue: {
                    name: "Vue.js",
                    category: "前端框架",
                    description: "渐进式JavaScript框架，易学易用，灵活高效",
                    strengths: ["学习曲线平缓", "模板语法直观", "响应式数据绑定", "单文件组件"],
                    weaknesses: ["大型项目架构需要经验", "生态系统相对较小", "TypeScript支持较晚"],
                    useCases: ["中小型项目", "快速原型开发", "渐进式迁移", "企业后台系统"],
                    ecosystem: ["Nuxt.js", "Vuex", "Vue Router", "Vuetify", "Element UI"],
                    learningPath: ["HTML/CSS/JS基础", "Vue基础语法", "组件化开发", "状态管理", "路由管理"],
                    performance: 92,
                    community: 90,
                    learningDifficulty: 45,
                    codeExample: `<template>
  <div class="user-list">
    <div v-if="loading">Loading...</div>
    <div v-else>
      <div v-for="user in users" :key="user.id" class="user-card">
        <h3>{{ user.name }}</h3>
        <p>{{ user.email }}</p>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';  // TODO: Check if this import is used
  // TODO: Check if this import is used
export default {
  data() {
    return {
      users: [],
      loading: true
    };
  },
  async mounted() {
    const response = await axios.get('/api/users');
    this.users = response.data;
    this.loading = false;
  }
};
</script>`
                },
                angular: {
                    name: "Angular",
                    category: "前端框架",
                    description: "Google开发的完整前端框架，提供开箱即用的解决方案",
                    strengths: ["完整框架解决方案", "TypeScript原生支持", "强大的CLI工具", "企业级特性"],
                    weaknesses: ["学习曲线陡峭", "框架较重", "性能开销较大"],
                    useCases: ["大型企业应用", "复杂业务系统", "团队协作开发", "长期维护项目"],
                    ecosystem: ["Angular Material", "NgRx", "Angular CLI", "Ionic", "PrimeNG"],
                    learningPath: ["TypeScript", "Angular基础", "依赖注入", "RxJS", "模块化开发"],
                    performance: 88,
                    community: 85,
                    learningDifficulty: 80,
                    codeExample: `import { Component, OnInit } from '@angular/core';
import { HttpClient } from '@angular/common/http';  // TODO: Check if this import is used
  // TODO: Check if this import is used
@Component({
  selector: 'app-user-list',
  template: \`
    <div class="user-list">
      <div *ngIf="loading">Loading...</div>
      <div *ngIf="!loading">
        <div *ngFor="let user of users" class="user-card">
          <h3>{{ user.name }}</h3>
          <p>{{ user.email }}</p>
        </div>
      </div>
    </div>
  \`
})
export class UserListComponent implements OnInit {
  users: any[] = [];
  loading = true;

  constructor(private http: HttpClient) {}

  ngOnInit() {
    this.http.get<any[]>('/api/users')
      .subscribe(users => {
        this.users = users;
        this.loading = false;
      });
  }
}`
                }
            },

            // 后端技术栈
            backend: {
                nodejs: {
                    name: "Node.js",
                    category: "后端运行时",
                    description: "基于Chrome V8引擎的JavaScript运行时，实现JavaScript服务端开发",
                    strengths: ["JavaScript全栈开发", "非阻塞I/O", "NPM生态系统", "微服务友好"],
                    weaknesses: ["CPU密集型任务性能", "回调地狱", "单线程限制"],
                    useCases: ["RESTful API", "实时应用", "微服务架构", "全栈JavaScript项目"],
                    ecosystem: ["Express.js", "Koa.js", "NestJS", "Fastify", "Socket.io"],
                    learningPath: ["JavaScript基础", "异步编程", "Express框架", "数据库集成", "API设计"],
                    performance: 90,
                    community: 95,
                    learningDifficulty: 60,
                    codeExample: `const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 数据库连接
mongoose.connect('mongodb://localhost:27017/myapp', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// 用户模型
const User = mongoose.model('User', {
    name: String,
    email: { type: String, unique: true },
    createdAt: { type: Date, default: Date.now }
});

// API路由
app.get('/api/users', async (req, res) => {
    try {
        const users = await User.find();
        res.json(users);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

app.post('/api/users', async (req, res) => {
    try {
        const user = new User(req.body);
        await user.save();
        res.status(201).json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

const app = express();
app.listen(3000, () => {
    // eslint-disable-next-line no-console$'
'    console.log('Server running on port 3000');
});`
                },
                django: {
                    name: "Django",
                    category: "后端框架",
                    description: "Python高级Web框架，鼓励快速开发和简洁实用的设计",
                    strengths: ["快速开发", "ORM强大", "管理后台自动生成", "安全性高", "电池齐全"],
                    weaknesses: ["性能相对较低", "学习曲线陡峭", "灵活性受限"],
                    useCases: ["内容管理系统", "电商平台", "社交网络", "企业内网系统"],
                    ecosystem: ["Django REST Framework", "Celery", "Redis", "PostgreSQL", "Gunicorn"],
                    learningPath: ["Python基础", "Django基础", "ORM使用", "视图和模板", "部署配置"],
                    performance: 85,
                    community: 92,
                    learningDifficulty: 70,
                    codeExample: `# models.py
from django.db import models
from django.contrib.auth.models import User

class Post(models.Model):
    title = models.CharField(max_length=200)
    content = models.TextField()
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    published = models.BooleanField(default=False)

    def __str__(self):
        return self.title

# views.py
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import Post
from .serializers import PostSerializer

class PostViewSet(viewsets.ModelViewSet):
    queryset = Post.objects.all()
    serializer_class = PostSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Post.objects.filter(author=self.request.user)

# urls.py
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import PostViewSet

router = DefaultRouter()
router.register(r'posts', PostViewSet)

urlpatterns = [
    path('api/', include(router.urls)),
]`
                },
                spring: {
                    name: "Spring Boot",
                    category: "后端框架",
                    description: "Java企业级应用开发框架，简化Spring应用初始搭建和开发过程",
                    strengths: ["企业级特性", "生态丰富", "微服务支持", "性能优秀", "社区活跃"],
                    weaknesses: ["学习曲线陡峭", "配置复杂", "启动时间较长", "内存占用较高"],
                    useCases: ["企业级应用", "微服务架构", "RESTful API", "批处理系统", "消息驱动应用"],
                    ecosystem: ["Spring Cloud", "Spring Data", "Spring Security", "MyBatis", "Hibernate"],
                    learningPath: ["Java基础", "Spring基础", "Spring Boot", "Spring Data", "Spring Security"],
                    performance: 92,
                    community: 95,
                    learningDifficulty: 85,
                    codeExample: `@SpringBootApplication
@RestController
@RequestMapping("/api")
public class Application {

    public static void main(String[] args) {
        SpringApplication.run(Application.class, args);
    }

    @Autowired
    private UserService userService;

    @GetMapping("/users")
    public List<User> getAllUsers() {
        return userService.findAll();
    }

    @PostMapping("/users")
    public User createUser(@RequestBody User user) {
        return userService.save(user);
    }

    @GetMapping("/users/{id}")
    public ResponseEntity<User> getUserById(@PathVariable Long id) {
        return userService.findById(id)
            .map(user -> ResponseEntity.ok().body(user))
            .orElse(ResponseEntity.notFound().build());
    }
}

@Entity
@Table(name = "users")
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false, unique = true)
    private String username;
    
    @Column(nullable = false)
    private String email;
    
    @Column(nullable = false)
    private String password;
    
    @CreationTimestamp
    private LocalDateTime createdAt;
    
    // getters and setters
}`
                },
                fastapi: {
                    name: "FastAPI",
                    category: "后端框架",
                    description: "现代、快速（高性能）的Python Web框架，基于标准Python类型提示",
                    strengths: ["高性能", "自动API文档", "类型检查", "异步支持", "现代Python"],
                    weaknesses: ["相对较新", "生态系统较小", "学习资源有限"],
                    useCases: ["RESTful API", "微服务", "机器学习API", "实时应用", "原型开发"],
                    ecosystem: ["SQLAlchemy", "Alembic", "Celery", "Redis", "PostgreSQL"],
                    learningPath: ["Python基础", "异步编程", "FastAPI基础", "数据库集成", "部署配置"],
                    performance: 95,
                    community: 80,
                    learningDifficulty: 65,
                    codeExample: `from fastapi import FastAPI, HTTPException, Depends
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import List
import models
from database import SessionLocal, engine

models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="My API", version="1.0.0")

# 数据库依赖
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Pydantic模型
class UserCreate(BaseModel):
    username: str
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    email: str
    
    class Config:
        orm_mode = True

# API路由
@app.post("/users/", response_model=UserResponse)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    db_user = models.User(**user.dict())
    db.add(db_user)
    db.commit()
    db.refresh(db_user)
    return db_user

@app.get("/users/", response_model=List[UserResponse])
def read_users(skip: int = 0, limit: int = 100, db: Session = Depends(get_db)):
    users = db.query(models.User).offset(skip).limit(limit).all()
    return users

@app.get("/users/{user_id}", response_model=UserResponse)
def read_user(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if user is None:
        raise HTTPException(status_code=404, detail="User not found")
    return user`
                }
            },

            // 数据库技术栈
            database: {
                mysql: {
                    name: "MySQL",
                    category: "关系型数据库",
                    description: "最流行的开源关系型数据库管理系统",
                    strengths: ["成熟稳定", "性能优秀", "社区支持", "ACID事务", "主从复制"],
                    weaknesses: ["扩展性有限", "复杂查询性能", "JSON支持有限"],
                    useCases: ["Web应用", "电商平台", "内容管理系统", "企业应用"],
                    ecosystem: ["MySQL Workbench", "phpMyAdmin", "MySQL Cluster", "Percona"],
                    learningPath: ["SQL基础", "数据库设计", "索引优化", "查询优化", "主从配置"],
                    performance: 90,
                    community: 98,
                    learningDifficulty: 60,
                    codeExample: `-- 创建数据库
CREATE DATABASE IF NOT EXISTS myapp;
USE myapp;

-- 创建用户表
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- 创建文章表
CREATE TABLE posts (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(200) NOT NULL,
    content TEXT,
    user_id INT NOT NULL,
    published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- 创建索引
CREATE INDEX idx_user_email ON users(email);
CREATE INDEX idx_post_user ON posts(user_id);
CREATE INDEX idx_post_created ON posts(created_at);

-- 插入示例数据
INSERT INTO users (username, email, password) VALUES
('john_doe', 'john@example.com', 'hashed_password'),
('jane_smith', 'jane@example.com', 'hashed_password');

INSERT INTO posts (title, content, user_id, published) VALUES
('My First Post', 'This is the content of my first post', 1, TRUE),
('Another Post', 'More interesting content here', 2, TRUE);`
                },
                postgresql: {
                    name: "PostgreSQL",
                    category: "关系型数据库",
                    description: "功能强大的开源对象关系型数据库系统",
                    strengths: ["功能丰富", "扩展性强", "JSON支持", "并发控制", "地理空间支持"],
                    weaknesses: ["配置复杂", "学习曲线陡峭", "性能调优复杂"],
                    useCases: ["复杂业务系统", "地理信息系统", "金融系统", "数据仓库", "JSON存储"],
                    ecosystem: ["pgAdmin", "PostGIS", "TimescaleDB", "Citus", "PgBouncer"],
                    learningPath: ["SQL基础", "PostgreSQL特性", "索引优化", "性能调优", "扩展开发"],
                    performance: 92,
                    community: 90,
                    learningDifficulty: 75,
                    codeExample: `-- 创建数据库
CREATE DATABASE myapp;

-- 创建扩展
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";

-- 创建用户表
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    profile JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建文章表
CREATE TABLE posts (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(200) NOT NULL,
    content TEXT,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    tags TEXT[],
    metadata JSONB,
    published BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 创建全文搜索索引
CREATE INDEX idx_posts_search ON posts USING gin(to_tsvector('english', title || ' ' || content));

-- 创建JSONB索引
CREATE INDEX idx_users_profile ON users USING gin(profile);
CREATE INDEX idx_posts_metadata ON posts USING gin(metadata);

-- 创建几何数据表
CREATE TABLE locations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(100) NOT NULL,
    geom GEOMETRY(POINT, 4326),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 插入示例数据
INSERT INTO users (username, email, password, profile) VALUES
('john_doe', 'john@example.com', 'hashed_password', '{"age": 30, "city": "New York"}'),
('jane_smith', 'jane@example.com', 'hashed_password', '{"age": 25, "city": "San Francisco"}');

INSERT INTO posts (title, content, user_id, tags, metadata) VALUES
('PostgreSQL Tips', 'Advanced PostgreSQL techniques...', 
 (SELECT id FROM users WHERE username='john_doe'), 
 ARRAY['postgresql', 'database'], 
 '{"views": 100, "likes": 20}');`
                },
                mongodb: {
                    name: "MongoDB",
                    category: "NoSQL数据库",
                    description: "基于文档的分布式数据库，为现代应用设计",
                    strengths: ["灵活的数据模型", "水平扩展", "高性能", "丰富的查询语言", "云原生"],
                    weaknesses: ["事务支持有限", "内存占用高", "复杂查询性能", "数据一致性"],
                    useCases: ["内容管理", "物联网", "实时分析", "移动应用", "产品目录"],
                    ecosystem: ["MongoDB Atlas", "MongoDB Compass", "Mongoose", "MongoDB Charts", "MongoDB Stitch"],
                    learningPath: ["JSON/BSON", "CRUD操作", "索引优化", "聚合管道", "分片集群"],
                    performance: 88,
                    community: 85,
                    learningDifficulty: 55,
                    codeExample: `// 连接MongoDB
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/myapp', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

// 定义用户Schema
const userSchema = new mongoose.Schema({
    username: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true
    },
    password: {
        type: String,
        required: true
    },
    profile: {
        firstName: String,
        lastName: String,
        age: Number,
        address: {
            street: String,
            city: String,
            country: String
        },
        interests: [String]
    },
    createdAt: {
        type: Date,
        default: Date.now
    },
    lastLogin: Date
});

// 定义文章Schema
const postSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        maxlength: 200
    },
    content: {
        type: String,
        required: true
    },
    author: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    tags: [String],
    metadata: {
        views: { type: Number, default: 0 },
        likes: { type: Number, default: 0 },
        shares: { type: Number, default: 0 }
    },
    comments: [{
        user: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User'
        },
        content: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    published: {
        type: Boolean,
        default: false
    },
    publishedAt: Date
}, {
    timestamps: true
});

// 创建索引
userSchema.index({ email: 1 });
userSchema.index({ username: 1 });
userSchema.index({ 'profile.age': 1 });

postSchema.index({ title: 'text', content: 'text' });
postSchema.index({ tags: 1 });
postSchema.index({ author: 1, createdAt: -1 });

// 创建模型
const User = mongoose.model('User', userSchema);
const Post = mongoose.model('Post', postSchema);

// 使用示例
async function createUser(userData) {
    const user = new User(userData);
    return await user.save();
}

async function createPost(postData) {
    const post = new Post(postData);
    return await post.save();
}

async function getUserPosts(userId) {
    return await Post.find({ author: userId })
        .populate('author', 'username email')
        .sort({ createdAt: -1 });
}

async function searchPosts(query) {
    return await Post.find(
        { $text: { $search: query } },
        { score: { $meta: "textScore" } }
    )
    .sort({ score: { $meta: "textScore" } })
    .limit(10);
}`
                },
                redis: {
                    name: "Redis",
                    category: "缓存数据库",
                    description: "开源的内存数据结构存储，用作数据库、缓存和消息代理",
                    strengths: ["极高性能", "丰富数据结构", "持久化支持", "发布订阅", "集群支持"],
                    weaknesses: ["内存限制", "数据一致性", "持久化性能", "复杂查询有限"],
                    useCases: ["缓存层", "会话存储", "实时排行榜", "消息队列", "分布式锁"],
                    ecosystem: ["Redis Sentinel", "Redis Cluster", "Redisson", "Jedis", "RedisInsight"],
                    learningPath: ["基本数据结构", "持久化机制", "集群配置", "性能优化", "高级特性"],
                    performance: 99,
                    community: 90,
                    learningDifficulty: 50,
                    codeExample: `const redis = require('redis');
const client = redis.createClient();

client.on('error', (err) => {
    // eslint-disable-next-line no-console$'
'    console.log('Redis Client Error', err);
});

client.connect();

// 字符串操作
await client.set('user:1:name', 'John Doe');
await client.set('user:1:email', 'john@example.com');
await client.expire('user:1:name', 3600); // 1小时过期

// 哈希操作
await client.hSet('user:1', {
    name: 'John Doe',
    email: 'john@example.com',
    age: 30,
    city: 'New York'
});

// 列表操作
await client.lPush('posts:recent', 'post:1', 'post:2', 'post:3');
const recentPosts = await client.lRange('posts:recent', 0, 9);

// 集合操作
await client.sAdd('tags:post:1', 'javascript', 'nodejs', 'redis');
const tags = await client.sMembers('tags:post:1');

// 有序集合 - 排行榜
await client.zAdd('leaderboard:scores', [
    { score: 100, value: 'user:1' },
    { score: 95, value: 'user:2' },
    { score: 85, value: 'user:3' }
]);

const topUsers = await client.zRevRange('leaderboard:scores', 0, 9, 'WITHSCORES');

// 发布订阅
const subscriber = client.duplicate();
await subscriber.connect();

await subscriber.subscribe('notifications', (message) => {
    // eslint-disable-next-line no-console$'
'    console.log('Received notification:', message);
});

await client.publish('notifications', 'New post published!');

// 事务
await client.multi()
    .set('user:1:posts', 10)
    .incr('user:1:posts')
    .exec();

// 分布式锁
async function withLock(lockKey, timeout, callback) {
    const lockId = Date.now().toString();
    const result = await client.set(lockKey, lockId, {
        PX: timeout,
        NX: true
    });
    
    if (result) {
        try {
            return await callback();
        } finally {
            await client.del(lockKey);
        }
    }
    throw new Error('Could not acquire lock');
}`
                }
            },

            // DevOps和部署技术栈
            devops: {
                docker: {
                    name: "Docker",
                    category: "容器化",
                    description: "开源的应用容器引擎，让开发者打包应用和依赖包到可移植的容器中",
                    strengths: ["环境一致性", "快速部署", "资源隔离", "微服务友好", "跨平台"],
                    weaknesses: ["学习曲线", "存储性能", "网络配置复杂", "安全问题"],
                    useCases: ["应用容器化", "微服务架构", "持续集成", "开发环境", "生产部署"],
                    ecosystem: ["Docker Compose", "Docker Swarm", "Kubernetes", "Portainer", "Harbor"],
                    learningPath: ["容器基础", "Dockerfile", "Compose", "Swarm", "Kubernetes"],
                    performance: 90,
                    community: 95,
                    learningDifficulty: 70,
                    codeExample: `# Dockerfile
FROM node:16-alpine

WORKDIR /app

# 复制package文件
COPY package*.json ./
RUN npm ci --only=production

# 复制应用代码
COPY . .

# 创建非root用户
RUN addgroup -g 1001 -S nodejs
RUN adduser -S nextjs -u 1001

# 改变文件所有权
RUN chown -R nextjs:nodejs /app/.next
USER nextjs

# 暴露端口
EXPOSE 3000

# 健康检查
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD curl -f http://localhost:3000/api/health || exit 1

# 启动应用
CMD ["npm", "start"]

# docker-compose.yml
version: '3.8'

services:
  app:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=production
      - DATABASE_URL=postgresql://user:password@db:5432/myapp
    depends_on:
      - db
      - redis
    restart: unless-stopped

  db:
    image: postgres:14-alpine
    environment:
      POSTGRES_DB: myapp
      POSTGRES_USER: user
      POSTGRES_PASSWORD: password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    volumes:
      - redis_data:/data
    restart: unless-stopped

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - app
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:`
                },
                kubernetes: {
                    name: "Kubernetes",
                    category: "容器编排",
                    description: "开源的容器集群管理系统，用于自动化部署、扩展和管理容器化应用",
                    strengths: ["自动扩缩容", "自愈能力", "服务发现", "滚动更新", "多云支持"],
                    weaknesses: ["学习曲线陡峭", "配置复杂", "资源开销", "调试困难"],
                    useCases: ["微服务架构", "大规模容器管理", "高可用系统", "多云部署", "自动运维"],
                    ecosystem: ["Helm", "Istio", "Prometheus", "Grafana", "ArgoCD"],
                    learningPath: ["容器基础", "K8s架构", "Pod管理", "Service网络", "配置管理"],
                    performance: 95,
                    community: 90,
                    learningDifficulty: 85,
                    codeExample: `# deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: myapp-deployment
  labels:
    app: myapp
spec:
  replicas: 3
  selector:
    matchLabels:
      app: myapp
  template:
    metadata:
      labels:
        app: myapp
    spec:
      containers:
      - name: myapp
        image: myapp:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: myapp-secrets
              key: database-url
        resources:
          requests:
            memory: "64Mi"
            cpu: "250m"
          limits:
            memory: "128Mi"
            cpu: "500m"
        livenessProbe:
          httpGet:
            path: /health
            port: 3000
          initialDelaySeconds: 30
          periodSeconds: 10
        readinessProbe:
          httpGet:
            path: /ready
            port: 3000
          initialDelaySeconds: 5
          periodSeconds: 5

---
apiVersion: v1
kind: Service
metadata:
  name: myapp-service
spec:
  selector:
    app: myapp
  ports:
    - protocol: TCP
      port: 80
      targetPort: 3000
  type: LoadBalancer

---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata:
  name: myapp-ingress
  annotations:
    kubernetes.io/ingress.class: nginx
    cert-manager.io/cluster-issuer: letsencrypt-prod
spec:
  tls:
  - hosts:
    - myapp.example.com
    secretName: myapp-tls
  rules:
  - host: myapp.example.com
    http:
      paths:
      - path: /
        pathType: Prefix
        b