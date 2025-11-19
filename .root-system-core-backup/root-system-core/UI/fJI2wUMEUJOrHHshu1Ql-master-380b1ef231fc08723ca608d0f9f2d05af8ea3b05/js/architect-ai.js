// 架构者AI核心功能实现
class ArchitectAI {
    constructor() {
        this.currentUser = null;
        this.currentArchitecture = {
            components: [],
            connections: []
        };
        this.templates = {
            ecommerce: {
                name: "电商平台",
                techStack: ["React", "Node.js", "MongoDB", "Redis", "Docker"],
                components: ["前端商城", "用户服务", "商品服务", "订单服务", "支付服务", "通知服务"],
                code: `// 电商平台架构示例
const express = require('express');
const mongoose = require('mongoose');
const redis = require('redis');

// 微服务架构
const services = {
    userService: '用户管理服务',
    productService: '商品管理服务',
    orderService: '订单处理服务',
    paymentService: '支付集成服务',
    notificationService: '消息通知服务'
};

// 数据库配置
const dbConfig = {
    mongodb: 'mongodb://localhost:27017/ecommerce',
    redis: 'redis://localhost:6379'
};

module.exports = { services, dbConfig };`
            },
            social: {
                name: "社交网络",
                techStack: ["Vue.js", "Django", "PostgreSQL", "WebSocket", "Celery"],
                components: ["前端应用", "用户认证", "动态发布", "消息服务", "实时通讯", "推荐系统"],
                code: `# 社交网络架构示例
from django.db import models
from django.contrib.auth.models import User

class Post(models.Model):
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    content = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    likes = models.ManyToManyField(User, related_name='liked_posts')

class Message(models.Model):
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='sent_messages')
    receiver = models.ForeignKey(User, on_delete=models.CASCADE, related_name='received_messages')
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)`
            },
            enterprise: {
                name: "企业管理系统",
                techStack: ["Angular", "Spring Boot", "MySQL", "RabbitMQ", "Kubernetes"],
                components: ["前端管理", "权限系统", "工作流引擎", "报表服务", "文件管理", "审计日志"],
                code: `// 企业管理系统架构示例
@SpringBootApplication
@EnableJpaAuditing
public class EnterpriseApplication {
    public static void main(String[] args) {
        SpringApplication.run(EnterpriseApplication.class, args);
    }
}

@Entity
public class User {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String username;
    private String email;
    
    @ManyToMany(fetch = FetchType.EAGER)
    private Set<Role> roles = new HashSet<>();
}`
            }
        };
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupDragAndDrop();
        this.loadSavedArchitecture();
        this.checkAuthStatus();
    }

    // 检查用户认证状态
    async checkAuthStatus() {
        const token = localStorage.getItem('token');
        if (token) {
            try {
                const response = await fetch('http://localhost:3000/api/auth/me', {
                    headers: {
                        'Authorization': `Bearer ${token}`
                    }
                });
                
                if (response.ok) {
                    const data = await response.json();
                    this.currentUser = data.data.user;
                    this.updateAuthUI();
                } else {
                    // Token无效，清除本地存储
                    localStorage.removeItem('token');
                    this.currentUser = null;
                    this.updateAuthUI();
                }
            } catch (error) {
                // eslint-disable-next-line no-console$'
'                console.error('检查认证状态失败:', error);
                localStorage.removeItem('token');
                this.currentUser = null;
                this.updateAuthUI();
            }
        }
    }

    // 更新认证UI
    updateAuthUI() {
        const loginBtn = document.getElementById('login-btn');
        const registerBtn = document.getElementById('register-btn');
        const userMenu = document.getElementById('user-menu');
        const usernameDisplay = document.getElementById('username-display');
        
        if (this.currentUser) {
            // 用户已登录
            loginBtn.classList.add('hidden');
            registerBtn.classList.add('hidden');
            userMenu.classList.remove('hidden');
            usernameDisplay.textContent = this.currentUser.username;
        } else {
            // 用户未登录
            loginBtn.classList.remove('hidden');
            registerBtn.classList.remove('hidden');
            userMenu.classList.add('hidden');
        }
    }

    // 用户登录
    async login(username, password) {
        try {
            const response = await fetch('http://localhost:3000/api/auth/login', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                // 检查邮箱是否已验证
                if (!data.data.user.isEmailVerified) {
                    alert('请先验证您的邮箱地址！');
                    // 显示重新发送验证邮件的选项
                    this.showResendVerificationEmail(data.data.user.email);
                    return false;
                }
                
                // 保存token到本地存储
                localStorage.setItem('token', data.data.token);
                this.currentUser = data.data.user;
                this.updateAuthUI();
                
                // 关闭登录模态框
                document.getElementById('login-modal').close();
                
                alert('登录成功！');
                return true;
            } else {
                alert(`登录失败: ${data.message}`);
                return false;
            }
        } catch (error) {
            // eslint-disable-next-line no-console$'
'            console.error('登录请求失败:', error);
            alert('登录请求失败，请稍后重试');
            return false;
        }
    }

    // 显示重新发送验证邮件选项
    showResendVerificationEmail(email) {
        if (confirm('您的邮箱尚未验证，是否重新发送验证邮件？')) {
            this.resendVerificationEmail(email);
        }
    }

    // 重新发送验证邮件
    async resendVerificationEmail(email) {
        try {
            const response = await fetch('http://localhost:3000/api/auth/resend-verification', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ email })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert('验证邮件已发送，请检查您的邮箱！');
            } else {
                alert(`发送失败: ${data.message}`);
            }
        } catch (error) {
            // eslint-disable-next-line no-console$'
'            console.error('重新发送验证邮件失败:', error);
            alert('请求失败，请稍后重试');
        }
    }

    // 验证邮箱
    async verifyEmail(token) {
        try {
            const response = await fetch(`http://localhost:3000/api/auth/verify-email?token=${token}`);
            const data = await response.json();
            
            if (response.ok) {
                alert('邮箱验证成功！');
                // 如果用户已登录，更新用户状态
                if (this.currentUser) {
                    this.currentUser.isEmailVerified = true;
                    this.updateAuthUI();
                }
                return true;
            } else {
                alert(`验证失败: ${data.message}`);
                return false;
            }
        } catch (error) {
            // eslint-disable-next-line no-console$'
'            console.error('邮箱验证失败:', error);
            alert('验证失败，请稍后重试');
            return false;
        }
    }

    // 用户注册
    async register(username, email, password) {
        try {
            const response = await fetch('http://localhost:3000/api/auth/register', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            });
            
            const data = await response.json();
            
            if (response.ok) {
                alert('注册成功！请登录');
                // 切换到登录模态框
                document.getElementById('register-modal').close();
                showLoginModal();
                return true;
            } else {
                alert(`注册失败: ${data.message}`);
                return false;
            }
        } catch (error) {
            // eslint-disable-next-line no-console$'
'            console.error('注册请求失败:', error);
            alert('注册请求失败，请稍后重试');
            return false;
        }
    }

    // 用户登出
    logout() {
        localStorage.removeItem('token');
        this.currentUser = null;
        this.updateAuthUI();
        alert('已登出');
    }

    setupEventListeners() {
        // 导航滚动
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });

        // 组件拖拽事件
        document.querySelectorAll('[draggable="true"]').forEach(item => {
            item.addEventListener('dragstart', this.handleDragStart.bind(this));
        });
    }

    setupDragAndDrop() {
        const canvas = document.getElementById('design-canvas');
        
        canvas.addEventListener('dragover', (e) => {
            e.preventDefault();
            canvas.classList.add('border-primary');
        });

        canvas.addEventListener('dragleave', (e) => {
            canvas.classList.remove('border-primary');
        });

        canvas.addEventListener('drop', (e) => {
            e.preventDefault();
            canvas.classList.remove('border-primary');
            this.handleDrop(e);
        });
    }

    handleDragStart(e) {
        e.dataTransfer.setData('text/plain', e.target.dataset.component);
    }

    handleDrop(e) {
        const componentType = e.dataTransfer.getData('text/plain');
        const rect = e.target.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        this.addComponent(componentType, x, y);
    }

    addComponent(type, x, y) {
        const component = {
            id: Date.now(),
            type: type,
            x: x,
            y: y,
            name: this.getComponentName(type)
        };
        
        this.currentArchitecture.components.push(component);
        this.renderCanvas();
    }

    getComponentName(type) {
        const names = {
            frontend: '前端应用',
            backend: '后端服务',
            database: '数据库',
            cache: '缓存系统',
            queue: '消息队列',
            gateway: 'API网关'
        };
        return names[type] || '未知组件';
    }

    renderCanvas() {
        const canvas = document.getElementById('design-canvas');
        canvas.innerHTML = '';
        
        if (this.currentArchitecture.components.length === 0) {
            canvas.innerHTML = `
                <div class="text-center text-gray-500">
                    <i class="fas fa-plus-circle text-4xl mb-2"></i>
                    <p>拖拽左侧组件到此处开始设计</p>
                </div>
            `;
            return;
        }

        this.currentArchitecture.components.forEach(comp => {
            const element = document.createElement('div');
            element.className = 'absolute bg-white border-2 border-gray-300 rounded-lg p-4 shadow-lg cursor-move';
            element.style.left = comp.x + 'px';
            element.style.top = comp.y + 'px';
            element.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-${this.getComponentIcon(comp.type)} mr-2"></i>
                    <span>${comp.name}</span>
                </div>
            `;
            canvas.appendChild(element);
        });
    }

    getComponentIcon(type) {
        const icons = {
            frontend: 'desktop',
            backend: 'server',
            database: 'database',
            cache: 'memory',
            queue: 'stream',
            gateway: 'shield-alt'
        };
        return icons[type] || 'cog';
    }

    generateArchitecture() {
        if (this.currentArchitecture.components.length === 0) {
            alert('请先添加架构组件！');
            return;
        }

        const recommendation = this.analyzeArchitecture();
        this.showRecommendation(recommendation);
    }

    analyzeArchitecture() {
        const components = this.currentArchitecture.components;
        const types = components.map(c => c.type);
        
        let recommendation = {
            techStack: [],
            suggestions: [],
            code: ''
        };

        // 基于组件类型推荐技术栈
        if (types.includes('frontend')) {
            recommendation.techStack.push('React', 'Tailwind CSS');
        }
        if (types.includes('backend')) {
            recommendation.techStack.push('Node.js', 'Express');
        }
        if (types.includes('database')) {
            recommendation.techStack.push('MongoDB');
        }
        if (types.includes('cache')) {
            recommendation.techStack.push('Redis');
        }
        if (types.includes('queue')) {
            recommendation.techStack.push('RabbitMQ');
        }
        if (types.includes('gateway')) {
            recommendation.techStack.push('Nginx');
        }

        // 生成架构建议
        recommendation.suggestions = [
            '使用微服务架构提高可扩展性',
            '实现API网关统一入口管理',
            '添加缓存层提升系统性能',
            '使用容器化部署简化运维',
            '实现服务发现和负载均衡'
        ];

        // 生成示例代码
        recommendation.code = this.generateSampleCode(types);

        return recommendation;
    }

    generateSampleCode(types) {
        let code = '';
        
        if (types.includes('frontend') && types.includes('backend')) {
            code += `// 前后端分离架构示例
const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors());
app.use(express.json());

// API路由
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    // eslint-disable-next-line no-console$'
'    console.log(\`Server running on port \${PORT}\`);
});`;
        }

        if (types.includes('database')) {
            code += `\n\n// 数据库连接示例
const mongoose = require('mongoose');

mongoose.connect('mongodb://localhost:27017/myapp', {
    useNewUrlParser: true,
    useUnifiedTopology: true
});

const db = mongoose.connection;
db.on('error', console.error.bind(console, 'connection error:'));
db.once('open', () => {
    // eslint-disable-next-line no-console$'
'    console.log('Connected to MongoDB');
});`;
        }

        return code;
    }

    showRecommendation(recommendation) {
        const modal = document.getElementById('wizard-modal');
        const content = document.getElementById('wizard-content');
        
        content.innerHTML = `
            <div class="space-y-4">
                <h4 class="text-lg font-bold">架构分析结果</h4>
                
                <div>
                    <h5 class="font-semibold mb-2">推荐技术栈：</h5>
                    <div class="flex flex-wrap gap-2">
                        ${recommendation.techStack.map(tech => 
                            `<span class="badge badge-primary">${tech}</span>`
                        ).join('')}
                    </div>
                </div>
                
                <div>
                    <h5 class="font-semibold mb-2">架构建议：</h5>
                    <ul class="list-disc list-inside space-y-1">
                        ${recommendation.suggestions.map(s => `<li>${s}</li>`).join('')}
                    </ul>
                </div>
                
                <div>
                    <h5 class="font-semibold mb-2">示例代码：</h5>
                    <div class="mockup-code">
                        <pre><code>${recommendation.code}</code></pre>
                    </div>
                </div>
                
                <div class="flex gap-2">
                    <button class="btn btn-primary" onclick="architectAI.downloadArchitecture()">
                        <i class="fas fa-download mr-2"></i>
                        下载架构
                    </button>
                    <button class="btn btn-outline" onclick="architectAI.saveArchitecture()">
                        <i class="fas fa-save mr-2"></i>
                        保存架构
                    </button>
                </div>
            </div>
        `;
        
        modal.showModal();
    }

    generateCode() {
        const projectName = document.getElementById('project-name').value || 'my-app';
        const techStack = document.getElementById('tech-stack').value;
        const authModule = document.getElementById('auth-module').checked;
        const dbModule = document.getElementById('db-module').checked;
        const apiModule = document.getElementById('api-module').checked;
        const uiModule = document.getElementById('ui-module').checked;

        const code = this.generateProjectCode({
            projectName,
            techStack,
            modules: { authModule, dbModule, apiModule, uiModule }
        });

        document.getElementById('code-preview').innerHTML = `<code>${code}</code>`;
    }

    generateProjectCode(config) {
        const { projectName, techStack, modules } = config;
        
        let code = '';
        
        switch(techStack) {
            case 'mern':
                code = this.generateMERNCode(projectName, modules);
                break;
            case 'django':
                code = this.generateDjangoCode(projectName, modules);
                break;
            case 'spring':
                code = this.generateSpringCode(projectName, modules);
                break;
            default:
                code = this.generateGenericCode(projectName, techStack, modules);
        }
        
        return code;
    }

    generateMERNCode(projectName, modules) {
        return `// ${projectName} - MERN Stack Project

// package.json
{
  "name": "${projectName}",
  "version": "1.0.0",
  "description": "Generated by 架构者AI",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "client": "cd client && npm start",
    "dev:full": "concurrently \\"npm run dev\\" \\"npm run client\\""
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.0"${modules.authModule ? ',\n    "jsonwebtoken": "^9.0.0",\n    "bcryptjs": "^2.4.3"' : ''}
  },
  "devDependencies": {
    "nodemon": "^2.0.20",
    "concurrently": "^7.6.0"
  }
}

// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 数据库连接
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/${projectName}', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// 路由${modules.apiModule ? `
app.use('/api/users', require('./routes/users'));
app.use('/api/posts', require('./routes/posts'));` : ''}

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console$'
'  console.log(\`Server running on port \${PORT}\`);
});`;
    }

    generateDjangoCode(projectName, modules) {
        return `# ${projectName} - Django Project

# requirements.txt
Django==4.2.7
djangorestframework==3.14.0
django-cors-headers==4.3.1
psycopg2-binary==2.9.7${modules.authModule ? '\ndjangorestframework-simplejwt==5.3.0' : ''}

# settings.py
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'api',
]

# models.py
from django.db import models
from django.contrib.auth.models import User

class Post(models.Model):
    title = models.CharField(max_length=200)
    content = models.TextField()
    author = models.ForeignKey(User, on_delete=models.CASCADE)
    created_at = models.DateTimeField(auto_now_add=True)
    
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
    permission_classes = [IsAuthenticated]`;
    }

    loadTemplate(templateType) {
        const template = this.templates[templateType];
        if (template) {
            const modal = document.getElementById('wizard-modal');
            const content = document.getElementById('wizard-content');
            
            content.innerHTML = `
                <div class="space-y-4">
                    <h4 class="text-lg font-bold">${template.name} 模板</h4>
                    
                    <div>
                        <h5 class="font-semibold mb-2">技术栈：</h5>
                        <div class="flex flex-wrap gap-2">
                            ${template.techStack.map(tech => 
                                `<span class="badge badge-primary">${tech}</span>`
                            ).join('')}
                        </div>
                    </div>
                    
                    <div>
                        <h5 class="font-semibold mb-2">系统组件：</h5>
                        <ul class="list-disc list-inside space-y-1">
                            ${template.components.map(c => `<li>${c}</li>`).join('')}
                        </ul>
                    </div>
                    
                    <div>
                        <h5 class="font-semibold mb-2">示例代码：</h5>
                        <div class="mockup-code">
                            <pre><code>${template.code}</code></pre>
                        </div>
                    </div>
                    
                    <div class="flex gap-2">
                        <button class="btn btn-primary" onclick="architectAI.useTemplate('${templateType}')">
                            <i class="fas fa-check mr-2"></i>
                            使用此模板
                        </button>
                    </div>
                </div>
            `;
            
            modal.showModal();
        }

        useTemplate(templateType) {
            const template = this.templates[templateType];
            if (template) {
                document.getElementById('project-name').value = template.name.toLowerCase().replace(/\s+/g, '-');
                
                // 根据模板设置技术栈
                const techMap = {
                    'React': 'mern',
                    'Vue.js': 'mEVN',
                    'Angular': 'mean',
                    'Node.js': 'mern',
                    'Django': 'django',
                    'Spring Boot': 'spring'
                };
                
                const techStack = template.techStack[0];
                const selectElement = document.getElementById('tech-stack');
                for (let option of selectElement.options) {
                    if (option.text.includes(techStack)) {
                        option.selected = true;
                        break;
                    }
                }
                
                // 关闭模态框
                document.getElementById('wizard-modal').close();
                
                // 滚动到代码生成器
                document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
            }
        }

        downloadArchitecture() {
            const recommendation = this.analyzeArchitecture();
            const data = {
                architecture: this.currentArchitecture,
                recommendation: recommendation,
                timestamp: new Date().toISOString()
            };
            
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = 'architecture-design.json';
            a.click();
            URL.revokeObjectURL(url);
        }

        saveArchitecture() {
            localStorage.setItem('savedArchitecture', JSON.stringify(this.currentArchitecture));
            alert('架构已保存！');
        }

        loadSavedArchitecture() {
            const saved = localStorage.getItem('savedArchitecture');
            if (saved) {
                this.currentArchitecture = JSON.parse(saved);
                this.renderCanvas();
            }
        }
    }
}

// 初始化
const architectAI = new ArchitectAI();

// 全局函数
function startWizard() {
    document.getElementById('wizard-modal').showModal();
    document.getElementById('wizard-content').innerHTML = `
        <div class="text-center">
            <h4 class="text-lg font-bold mb-4">欢迎使用架构设计向导</h4>
            <p class="mb-4">让我们一步步帮您设计最适合的系统架构</p>
            <button class="btn btn-primary" onclick="showWizard()">
                开始设计
            </button>
        </div>
    `;
}

function showWizard() {
    document.getElementById('wizard-modal').showModal();
    document.getElementById('wizard-content').innerHTML = `
        <div class="space-y-4">
            <h4 class="text-lg font-bold">架构设计向导</h4>
            <p>请选择您的项目需求：</p>
            <div class="form-control">
                <label class="label">
                    <span class="label-text">项目类型</span>
                </label>
                <select id="wizard-project-type" class="select select-bordered">
                    <option value="web">Web应用</option>
                    <option value="mobile">移动应用</option>
                    <option value="api">API服务</option>
                    <option value="ecommerce">电商平台</option>
                    <option value="social">社交网络</option>
                </select>
            </div>
            <div class="form-control">
                <label class="label">
                    <span class="label-text">预期用户量</span>
                </label>
                <select id="wizard-users" class="select select-bordered">
                    <option value="100">100以内</option>
                    <option value="1000">1000以内</option>
                    <option value="10000">1万以内</option>
                    <option value="100000">10万以上</option>
                </select>
            </div>
            <button class="btn btn-primary" onclick="generateWizardArchitecture()">
                生成架构建议
            </button>
        </div>
    `;
}

function generateWizardArchitecture() {
    const projectType = document.getElementById('wizard-project-type').value;
    const users = document.getElementById('wizard-users').value;
    
    // 基于选择生成建议
    let recommendation = {
        frontend: 'React',
        backend: 'Node.js',
        database: 'PostgreSQL',
        cache: 'Redis'
    };
    
    if (users > 10000) {
        recommendation.backend = 'Spring Boot';
        recommendation.database = 'MySQL Cluster';
    }
    
    document.getElementById('wizard-content').innerHTML = `
        <div class="space-y-4">
            <h4 class="text-lg font-bold">架构建议</h4>
            <div class="grid grid-cols-2 gap-4">
                <div class="text-center p-4 bg-base-200 rounded-lg">
                    <i class="fas fa-desktop text-2xl mb-2"></i>
                    <p class="font-semibold">前端</p>
                    <p>${recommendation.frontend}</p>
                </div>
                <div class="text-center p-4 bg-base-200 rounded-lg">
                    <i class="fas fa-server text-2xl mb-2"></i>
                    <p class="font-semibold">后端</p>
                    <p>${recommendation.backend}</p>
                </div>
                <div class="text-center p-4 bg-base-200 rounded-lg">
                    <i class="fas fa-database text-2xl mb-2"></i>
                    <p class="font-semibold">数据库</p>
                    <p>${recommendation.database}</p>
                </div>
                <div class="text-center p-4 bg-base-200 rounded-lg">
                    <i class="fas fa-memory text-2xl mb-2"></i>
                    <p class="font-semibold">缓存</p>
                    <p>${recommendation.cache}</p>
                </div>
            </div>
            <button class="btn btn-primary" onclick="applyRecommendation()">
                应用此架构
            </button>
        </div>
    `;
}

function applyRecommendation() {
    document.getElementById('wizard-modal').close();
    document.getElementById('generator').scrollIntoView({ behavior: 'smooth' });
}

function showDemo() {
    alert('演示视频功能开发中...');
}

function downloadCode() {
    const code = document.getElementById('code-preview').textContent;
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-code.txt';
    a.click();
    URL.revokeObjectURL(url);
}

function copyCode() {
    const code = document.getElementById('code-preview').textContent;
    navigator.clipboard.writeText(code).then(() => {
        alert('代码已复制到剪贴板！');
    });
}

function loadTemplate(templateType) {
    architectAI.loadTemplate(templateType);
}

// 新增：根据想法生成应用
function generateAppFromIdea() {
    const idea = document.getElementById('app-idea').value;
    const techStack = document.getElementById('app-tech-stack').value;
    
    if (!idea) {
        alert('请输入您的应用想法！');
        return;
    }
    
    // 分析想法并生成应用结构
    const appStructure = architectAI.analyzeIdea(idea);
    const code = architectAI.generateAppCode(appStructure, techStack);
    
    // 显示应用预览
    architectAI.showAppPreview(appStructure, code);
}

// 新增：完善应用
function refineApp() {
    const modal = document.getElementById('wizard-modal');
    const content = document.getElementById('wizard-content');
    
    content.innerHTML = `
        <div class="space-y-4">
            <h4 class="text-lg font-bold">完善您的应用</h4>
            <p>请告诉我们您希望如何改进应用：</p>
            <div class="form-control">
                <label class="label">
                    <span class="label-text">改进建议</span>
                </label>
                <textarea id="refinement-idea" class="textarea textarea-bordered h-24" placeholder="例如：添加用户头像功能，修改颜色主题，增加数据验证等..."></textarea>
            </div>
            <button class="btn btn-primary" onclick="applyRefinement()">
                <i class="fas fa-sync mr-2"></i>
                应用改进
            </button>
        </div>
    `;
    
    modal.showModal();
}

// 新增：应用改进
function applyRefinement() {
    const refinementIdea = document.getElementById('refinement-idea').value;
    if (!refinementIdea) {
        alert('请输入改进建议！');
        return;
    }
    
    // 这里应该实现更复杂的AI改进建议分析
    alert(`感谢您的改进建议！我们将在后续版本中实现"${refinementIdea}"功能。`);
    document.getElementById('wizard-modal').close();
}

// 新增：下载应用
function downloadApp() {
    const idea = document.getElementById('app-idea').value;
    const techStack = document.getElementById('app-tech-stack').value;
    
    if (!idea) {
        alert('请先生成应用！');
        return;
    }
    
    // 生成应用代码
    const structure = architectAI.analyzeIdea(idea);
    const code = architectAI.generateAppCode(structure, techStack);
    
    // 创建下载
    const blob = new Blob([code], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'generated-app.txt';
    a.click();
    URL.revokeObjectURL(url);
}

// 在ArchitectAI类中添加新方法
ArchitectAI.prototype.analyzeIdea = function(idea) {
    // 这里应该使用更复杂的AI分析，目前使用简单的关键词匹配
    const features = [];
    const components = [];
    
    if (idea.includes('任务') || idea.includes('todo') || idea.includes('Task')) {
        features.push('任务管理');
        components.push('任务列表', '任务创建', '任务编辑', '任务删除');
    }
    
    if (idea.includes('用户') || idea.includes('注册') || idea.includes('登录')) {
        features.push('用户认证');
        components.push('用户注册', '用户登录', '用户资料');
    }
    
    if (idea.includes('聊天') || idea.includes('消息') || idea.includes('Chat')) {
        features.push('实时通讯');
        components.push('消息列表', '消息发送', '在线状态');
    }
    
    if (idea.includes('电商') || idea.includes('购物') || idea.includes('商品')) {
        features.push('电商平台');
        components.push('商品展示', '购物车', '订单管理', '支付集成');
    }
    
    // 如果没有匹配到特定功能，提供通用功能
    if (features.length === 0) {
        features.push('基础功能');
        components.push('用户界面', '数据管理', 'API接口');
    }
    
    return {
        idea: idea,
        features: features,
        components: components
    };
};

// 全局函数：显示登录模态框
function showLoginModal() {
    document.getElementById('login-modal').showModal();
}

// 全局函数：显示注册模态框
function showRegisterModal() {
    document.getElementById('register-modal').showModal();
}

// 全局函数：显示个人资料模态框
function showProfileModal() {
    const profileContent = document.getElementById('profile-content');
    if (architectAI.currentUser) {
        profileContent.innerHTML = `
            <div class="space-y-4">
                <div class="flex items-center space-x-4">
                    <div class="avatar placeholder">
                        <div class="bg-neutral text-neutral-content rounded-full w-16">
                            <span class="text-2xl">${architectAI.currentUser.username.charAt(0).toUpperCase()}</span>
                        </div>
                    </div>
                    <div>
                        <h4 class="text-xl font-bold">${architectAI.currentUser.username}</h4>
                        <p class="text-base-content/70">${architectAI.currentUser.email}</p>
                    </div>
                </div>
                <div class="divider"></div>
                <div class="grid grid-cols-2 gap-4">
                    <div class="stat">
                        <div class="stat-title">注册时间</div>
                        <div class="stat-value text-sm">${new Date(architectAI.currentUser.createdAt).toLocaleDateString()}</div>
                    </div>
                    <div class="stat">
                        <div class="stat-title">架构设计</div>
                        <div class="stat-value text-sm">0</div>
                    </div>
                </div>
            </div>
        `;
    } else {
        profileContent.innerHTML = `<p>请先登录</p>`;
    }
    document.getElementById('profile-modal').showModal();
}

// 全局函数：用户登出
function logout() {
    architectAI.logout();
}

// 为登录表单添加事件监听器
document.getElementById('login-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const username = document.getElementById('login-username').value;
    const password = document.getElementById('login-password').value;
    await architectAI.login(username, password);
});

// 为注册表单添加事件监听器
document.getElementById('register-form').addEventListener('submit', async function(e) {
    e.preventDefault();
    const username = document.getElementById('register-username').value;
    const email = document.getElementById('register-email').value;
    const password = document.getElementById('register-password').value;
    const passwordConfirm = document.getElementById('register-password-confirm').value;
    
    if (password !== passwordConfirm) {
        alert('两次输入的密码不一致');
        return;
    }
    
    await architectAI.register(username, email, password);
});

ArchitectAI.prototype.generateAppCode = function(structure, techStack) {
    let code = '';
    
    switch(techStack) {
        case 'mern':
            code = this.generateMERNApp(structure);
            break;
        case 'django':
            code = this.generateDjangoApp(structure);
            break;
        case 'spring':
            code = this.generateSpringApp(structure);
            break;
        default:
            code = this.generateGenericApp(structure, techStack);
    }
    
    return code;
};

ArchitectAI.prototype.generateMERNApp = function(structure) {
    return `// 基于想法生成的MERN应用
// 应用想法: ${structure.idea}

// package.json
{
  "name": "generated-app",
  "version": "1.0.0",
  "description": "应用基于以下想法生成: ${structure.idea}",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js",
    "client": "cd client && npm start",
    "dev:full": "concurrently \\"npm run dev\\" \\"npm run client\\""
  },
  "dependencies": {
    "express": "^4.18.2",
    "mongoose": "^7.0.0",
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "jsonwebtoken": "^9.0.0",
    "bcryptjs": "^2.4.3"
  },
  "devDependencies": {
    "nodemon": "^2.0.20",
    "concurrently": "^7.6.0"
  }
}

// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
require('dotenv').config();

const app = express();

// 中间件
app.use(cors());
app.use(express.json());

// 数据库连接
mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/generated_app', {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// ${structure.features.join(', ')} 相关路由
${this.generateMERNRoutes(structure)}

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString(), features: [${structure.features.map(f => `"${f}"`).join(', ')}] });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  // eslint-disable-next-line no-console$'
'  console.log(\`Server running on port \${PORT}\`);
});

// client/src/App.js
import React, { useState, useEffect } from 'react';  // TODO: Check if this import is used
import './App.css';

function App() {
  const [features] = useState([${structure.features.map(f => `"${f}"`).join(', ')}]);
  
  return (
    <div className="App">
      <header className="App-header">
        <h1>生成的应用</h1>
        <p>基于想法: ${structure.idea}</p>
      </header>
      <main>
        <section>
          <h2>功能特性</h2>
          <ul>
            {features.map((feature, index) => (
              <li key={index}>{feature}</li>
            ))}
          </ul>
        </section>
        ${this.generateMERNComponents(structure)}
      </main>
    </div>
  );
}

export default App;`;
};

ArchitectAI.prototype.generateMERNRoutes = function(structure) {
    let routes = '';
    
    if (structure.features.includes('用户认证')) {
        routes += `// 用户认证路由
app.post('/api/register', async (req, res) => {
  // 用户注册逻辑
});

app.post('/api/login', async (req, res) => {
  // 用户登录逻辑
});

`;
    }
    
    if (structure.features.includes('任务管理')) {
        routes += `// 任务管理路由
app.get('/api/tasks', async (req, res) => {
  // 获取任务列表
});

app.post('/api/tasks', async (req, res) => {
  // 创建新任务
});

app.put('/api/tasks/:id', async (req, res) => {
  // 更新任务
});

app.delete('/api/tasks/:id', async (req, res) => {
  // 删除任务
});

`;
    }
    
    return routes;
};

ArchitectAI.prototype.generateMERNComponents = function(structure) {
    let components = '';
    
    if (structure.features.includes('任务管理')) {
        components += `
        <section>
          <h2>任务管理</h2>
          <div>
            <input type="text" placeholder="新建任务" />
            <button>添加</button>
          </div>
          <ul>
            <li>任务1</li>
            <li>任务2</li>
          </ul>
        </section>`;
    }
    
    return components;
};

ArchitectAI.prototype.generateDjangoApp = function(structure) {
    return `# 基于想法生成的Django应用
# 应用想法: ${structure.idea}

# requirements.txt
Django==4.2.7
djangorestframework==3.14.0
django-cors-headers==4.3.1
psycopg2-binary==2.9.7
djangorestframework-simplejwt==5.3.0

# settings.py
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'rest_framework',
    'corsheaders',
    'api',
]

# models.py
from django.db import models
from django.contrib.auth.models import User

class GeneratedModel(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.name

# views.py
from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import GeneratedModel
from .serializers import GeneratedModelSerializer

class GeneratedModelViewSet(viewsets.ModelViewSet):
    queryset = GeneratedModel.objects.all()
    serializer_class = GeneratedModelSerializer
    permission_classes = [IsAuthenticated]`;
};

ArchitectAI.prototype.generateSpringApp = function(structure) {
    return `// 基于想法生成的Spring Boot应用
// 应用想法: ${structure.idea}

@SpringBootApplication
public class GeneratedAppApplication {
    public static void main(String[] args) {
        SpringApplication.run(GeneratedAppApplication.class, args);
    }
}

@Entity
@Table(name = "generated_entities")
public class GeneratedEntity {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String name;
    private String description;
    
    // getters and setters
}

@RestController
@RequestMapping("/api")
public class GeneratedController {
    
    @Autowired
    private GeneratedService generatedService;
    
    @GetMapping("/entities")
    public List<GeneratedEntity> getAllEntities() {
        return generatedService.findAll();
    }
    
    // 基于功能的其他端点
}`;
};

ArchitectAI.prototype.generateGenericApp = function(structure, techStack) {
    return `// 基于想法生成的应用
// 应用想法: ${structure.idea}
// 技术栈: ${techStack}

// 这是一个基于您想法生成的应用框架
// 主要功能: ${structure.features.join(', ')}

// 请根据您的具体需求完善代码实现`;
};

ArchitectAI.prototype.showAppPreview = function(structure, code) {
    const preview = document.getElementById('app-preview');
    preview.innerHTML = `
        <div class="text-left">
            <h3 class="text-xl font-bold mb-2">${structure.features.join(', ')}</h3>
            <p class="mb-4">应用想法: ${structure.idea}</p>
            <div class="mockup-code">
                <pre><code>${code.substring(0, 500)}...</code></pre>
            </div>
            <p class="text-sm text-base-content/70 mt-2">应用已生成，您可以下载完整代码或进一步完善。</p>
        </div>
    `;
};