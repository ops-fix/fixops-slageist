/**
 * 02-intelligence/agents - AI代理管理模塊
 * 單一職責：AI代理創建、部署、監控、交互管理
 * 完整閉環：包含代理生命週期、對話管理、任務執行、性能監控
 */

import { Router, Request, Response } from 'express';
import { Pool } from 'pg';
import { RedisClientType } from 'redis';
import { EventEmitter } from 'events';

// ==================== 類型定義 ====================
interface Agent {
  id: string;
  name: string;
  type: 'conversational' | 'task-executor' | 'monitor' | 'analyzer' | 'decision-maker';
  config: AgentConfig;
  status: 'active' | 'idle' | 'busy' | 'error' | 'stopped';
  deployment: AgentDeployment;
  metrics: AgentMetrics;
  created_at: Date;
  updated_at: Date;
}

interface AgentConfig {
  model: string;
  temperature: number;
  maxTokens: number;
  systemPrompt: string;
  tools: string[];
  capabilities: string[];
  constraints: Record<string, any>;
}

interface AgentDeployment {
  environment: 'development' | 'staging' | 'production';
  replicas: number;
  resources: {
    cpu: string;
    memory: string;
    gpu?: string;
  };
  endpoints: string[];
}

interface AgentMetrics {
  totalRequests: number;
  successfulRequests: number;
  failedRequests: number;
  averageResponseTime: number;
  lastActivity: Date;
  uptime: number;
}

interface Conversation {
  id: string;
  agentId: string;
  userId: string;
  status: 'active' | 'completed' | 'abandoned';
  messages: ConversationMessage[];
  context: Record<string, any>;
  created_at: Date;
  updated_at: Date;
}

interface ConversationMessage {
  id: string;
  role: 'user' | 'agent' | 'system';
  content: string;
  metadata: Record<string, any>;
  timestamp: Date;
}

interface Task {
  id: string;
  agentId: string;
  type: string;
  input: Record<string, any>;
  output?: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed';
  priority: 'low' | 'medium' | 'high' | 'critical';
  created_at: Date;
  completed_at?: Date;
  error?: string;
}

// ==================== AI代理服務核心 ====================
class AgentService extends EventEmitter {
  private agents = new Map<string, Agent>();
  private conversations = new Map<string, Conversation>();
  private activeTasks = new Map<string, Task>();

  constructor(
    private pool: Pool,
    private redis: RedisClientType
  ) {
    super();
    this.initializeTables();
    this.startMetricsCollection();
    this.setupTaskProcessor();
  }

  // 初始化數據表
  private async initializeTables(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS agents (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        name VARCHAR(255) UNIQUE NOT NULL,
        type VARCHAR(100) NOT NULL,
        config JSONB NOT NULL,
        status VARCHAR(50) DEFAULT 'idle',
        deployment JSONB,
        metrics JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS conversations (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id UUID REFERENCES agents(id),
        user_id VARCHAR(255),
        status VARCHAR(50) DEFAULT 'active',
        context JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        updated_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS conversation_messages (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        conversation_id UUID REFERENCES conversations(id),
        role VARCHAR(50) NOT NULL,
        content TEXT NOT NULL,
        metadata JSONB DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS agent_tasks (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        agent_id UUID REFERENCES agents(id),
        type VARCHAR(100) NOT NULL,
        input JSONB NOT NULL,
        output JSONB,
        status VARCHAR(50) DEFAULT 'pending',
        priority VARCHAR(20) DEFAULT 'medium',
        created_at TIMESTAMP DEFAULT NOW(),
        completed_at TIMESTAMP,
        error TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_conversations_agent ON conversations(agent_id);
      CREATE INDEX IF NOT EXISTS idx_messages_conversation ON conversation_messages(conversation_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_agent ON agent_tasks(agent_id);
      CREATE INDEX IF NOT EXISTS idx_tasks_status ON agent_tasks(status);
    `);
  }

  // 創建新代理
  async createAgent(
    name: string,
    type: Agent['type'],
    config: AgentConfig,
    deployment: AgentDeployment
  ): Promise<Agent> {
    const result = await this.pool.query(
      `INSERT INTO agents (name, type, config, deployment, status)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, type, JSON.stringify(config), JSON.stringify(deployment), 'idle']
    );

    const agentData = result.rows[0];
    const agent: Agent = {
      id: agentData.id,
      name: agentData.name,
      type: agentData.type,
      config: agentData.config,
      status: agentData.status,
      deployment: agentData.deployment,
      metrics: {
        totalRequests: 0,
        successfulRequests: 0,
        failedRequests: 0,
        averageResponseTime: 0,
        lastActivity: new Date(),
        uptime: 0,
      },
      created_at: agentData.created_at,
      updated_at: agentData.updated_at,
    };

    this.agents.set(agent.id, agent);

    // 部署代理
    await this.deployAgent(agent.id);

    // 發布代理創建事件
    await this.redis.publish(
      'agent-events',
      JSON.stringify({
        type: 'agent_created',
        agentId: agent.id,
        name: agent.name,
        timestamp: new Date(),
      })
    );

    this.emit('agentCreated', agent);

    return agent;
  }

  // 部署代理
  async deployAgent(agentId: string): Promise<void> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }

    agent.status = 'active';

    // 更新數據庫
    await this.pool.query('UPDATE agents SET status = $1, updated_at = NOW() WHERE id = $2', [
      'active',
      agentId,
    ]);

    // 發布部署命令
    await this.redis.publish(
      'agent-commands',
      JSON.stringify({
        command: 'deploy',
        agentId: agentId,
        deployment: agent.deployment,
        timestamp: new Date(),
      })
    );

    this.emit('agentDeployed', agent);
  }

  // 開始對話
  async startConversation(
    agentId: string,
    userId: string,
    initialMessage?: string
  ): Promise<Conversation> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }

    const result = await this.pool.query(
      `INSERT INTO conversations (agent_id, user_id, status)
       VALUES ($1, $2, $3) RETURNING *`,
      [agentId, userId, 'active']
    );

    const conversationData = result.rows[0];
    const conversation: Conversation = {
      id: conversationData.id,
      agentId: conversationData.agent_id,
      userId: conversationData.user_id,
      status: conversationData.status,
      messages: [],
      context: {},
      created_at: conversationData.created_at,
      updated_at: conversationData.updated_at,
    };

    this.conversations.set(conversation.id, conversation);

    // 添加初始消息
    if (initialMessage) {
      await this.addMessage(conversation.id, 'user', initialMessage);

      // 觸發代理回應
      setTimeout(() => this.processUserMessage(conversation.id, initialMessage), 100);
    }

    return conversation;
  }

  // 添加消息到對話
  async addMessage(
    conversationId: string,
    role: ConversationMessage['role'],
    content: string,
    metadata: Record<string, any> = {}
  ): Promise<ConversationMessage> {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) {
      throw new Error(`Conversation ${conversationId} not found`);
    }

    const result = await this.pool.query(
      `INSERT INTO conversation_messages (conversation_id, role, content, metadata)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [conversationId, role, content, JSON.stringify(metadata)]
    );

    const messageData = result.rows[0];
    const message: ConversationMessage = {
      id: messageData.id,
      role: messageData.role,
      content: messageData.content,
      metadata: messageData.metadata,
      timestamp: messageData.created_at,
    };

    conversation.messages.push(message);
    conversation.updated_at = new Date();

    return message;
  }

  // 處理用戶消息
  private async processUserMessage(conversationId: string, message: string): Promise<void> {
    const conversation = this.conversations.get(conversationId);
    if (!conversation) return;

    const agent = this.agents.get(conversation.agentId);
    if (!agent) return;

    try {
      agent.status = 'busy';
      const startTime = Date.now();

      // 模擬AI處理時間
      await new Promise(resolve => setTimeout(resolve, 1000 + Math.random() * 2000));

      // 生成AI回應（這裡是模擬，實際需要調用AI服務）
      const response = await this.generateAIResponse(agent, conversation, message);

      // 添加代理回應
      await this.addMessage(conversationId, 'agent', response);

      // 更新指標
      const responseTime = Date.now() - startTime;
      agent.metrics.totalRequests++;
      agent.metrics.successfulRequests++;
      agent.metrics.averageResponseTime =
        (agent.metrics.averageResponseTime * (agent.metrics.totalRequests - 1) + responseTime) /
        agent.metrics.totalRequests;
      agent.metrics.lastActivity = new Date();

      agent.status = 'active';

      this.emit('messageProcessed', { conversationId, responseTime });
    } catch (error: any) {
      agent.metrics.failedRequests++;
      agent.status = 'error';

      await this.addMessage(
        conversationId,
        'system',
        `Error: ${error instanceof Error ? error.message : String(error)}`
      );

      this.emit('messageError', {
        conversationId,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  // 生成AI回應（模擬）
  private async generateAIResponse(
    agent: Agent,
    conversation: Conversation,
    userMessage: string
  ): Promise<string> {
    // 這裡應該調用實際的AI服務，如OpenAI API或本地模型
    // 現在返回模擬回應

    const responses = [
      `我理解您說的「${userMessage}」。讓我來幫助您處理這個問題。`,
      `根據您的輸入「${userMessage}」，我建議以下解決方案...`,
      `好的，關於「${userMessage}」這個話題，我的分析是...`,
      `我已經處理了您的請求「${userMessage}」，結果如下...`,
    ];

    return responses[Math.floor(Math.random() * responses.length)];
  }

  // 創建任務
  async createTask(
    agentId: string,
    type: string,
    input: Record<string, any>,
    priority: Task['priority'] = 'medium'
  ): Promise<Task> {
    const result = await this.pool.query(
      `INSERT INTO agent_tasks (agent_id, type, input, priority)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [agentId, type, JSON.stringify(input), priority]
    );

    const taskData = result.rows[0];
    const task: Task = {
      id: taskData.id,
      agentId: taskData.agent_id,
      type: taskData.type,
      input: taskData.input,
      status: taskData.status,
      priority: taskData.priority,
      created_at: taskData.created_at,
    };

    this.activeTasks.set(task.id, task);

    // 將任務加入處理隊列
    await this.redis.lPush(`agent-tasks:${agentId}`, JSON.stringify(task));

    return task;
  }

  // 任務處理器
  private setupTaskProcessor(): void {
    setInterval(async () => {
      // 處理所有代理的任務隊列
      for (const [agentId, agent] of this.agents.entries()) {
        if (agent.status === 'active') {
          await this.processAgentTasks(agentId);
        }
      }
    }, 5000); // 每5秒檢查一次
  }

  // 處理代理任務
  private async processAgentTasks(agentId: string): Promise<void> {
    const taskData = await this.redis.rPop(`agent-tasks:${agentId}`);
    if (!taskData) return;

    const task: Task = JSON.parse(taskData);

    try {
      task.status = 'running';

      // 模擬任務執行
      await new Promise(resolve => setTimeout(resolve, 2000));

      // 生成任務結果
      const output = {
        result: `Task ${task.type} completed successfully`,
        timestamp: new Date(),
        executionTime: 2000,
      };

      task.output = output;
      task.status = 'completed';
      task.completed_at = new Date();

      // 更新數據庫
      await this.pool.query(
        `UPDATE agent_tasks SET status = $1, output = $2, completed_at = $3 WHERE id = $4`,
        ['completed', JSON.stringify(output), task.completed_at, task.id]
      );

      this.emit('taskCompleted', task);
    } catch (error: any) {
      task.status = 'failed';
      task.error = error instanceof Error ? error.message : String(error);

      await this.pool.query(`UPDATE agent_tasks SET status = $1, error = $2 WHERE id = $3`, [
        'failed',
        error instanceof Error ? error.message : String(error),
        task.id,
      ]);

      this.emit('taskFailed', {
        task,
        error: error instanceof Error ? error.message : String(error),
      });
    }
  }

  // 獲取代理
  getAgent(agentId: string): Agent | undefined {
    return this.agents.get(agentId);
  }

  // 獲取所有代理
  getAllAgents(): Agent[] {
    return Array.from(this.agents.values());
  }

  // 獲取對話
  getConversation(conversationId: string): Conversation | undefined {
    return this.conversations.get(conversationId);
  }

  // 開始指標收集
  private startMetricsCollection(): void {
    setInterval(async () => {
      for (const [agentId, agent] of this.agents.entries()) {
        // 更新運行時間
        if (agent.status === 'active') {
          agent.metrics.uptime += 60000; // 1分鐘
        }

        // 保存指標到數據庫
        await this.pool.query('UPDATE agents SET metrics = $1, updated_at = NOW() WHERE id = $2', [
          JSON.stringify(agent.metrics),
          agentId,
        ]);
      }
    }, 60000); // 每分鐘更新一次
  }
}

// ==================== 路由處理器 ====================
class AgentRoutes {
  private router = Router();

  constructor(private agentService: AgentService) {
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // 創建代理
    this.router.post('/agents', async (req: Request, res: Response) => {
      try {
        const { name, type, config, deployment } = req.body;
        const agent = await this.agentService.createAgent(name, type, config, deployment);
        res.status(201).json({ agent });
      } catch (error: any) {
        res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
      }
    });

    // 獲取所有代理
    this.router.get('/agents', (req: Request, res: Response) => {
      const agents = this.agentService.getAllAgents();
      res.json({ agents });
    });

    // 獲取特定代理
    this.router.get('/agents/:agentId', (req: Request, res: Response) => {
      const agent = this.agentService.getAgent(req.params.agentId);
      if (!agent) {
        return res.status(404).json({ error: 'Agent not found' });
      }
      res.json({ agent });
    });

    // 開始對話
    this.router.post('/agents/:agentId/conversations', async (req: Request, res: Response) => {
      try {
        const { agentId } = req.params;
        const { userId, message } = req.body;

        const conversation = await this.agentService.startConversation(agentId, userId, message);
        res.status(201).json({ conversation });
      } catch (error: any) {
        res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
      }
    });

    // 發送消息
    this.router.post(
      '/conversations/:conversationId/messages',
      async (req: Request, res: Response) => {
        try {
          const { conversationId } = req.params;
          const { content } = req.body;

          const message = await this.agentService.addMessage(conversationId, 'user', content);

          // 觸發代理處理
          setTimeout(() => {
            this.agentService['processUserMessage'](conversationId, content);
          }, 100);

          res.status(201).json({ message });
        } catch (error: any) {
          res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
        }
      }
    );

    // 獲取對話
    this.router.get('/conversations/:conversationId', (req: Request, res: Response) => {
      const conversation = this.agentService.getConversation(req.params.conversationId);
      if (!conversation) {
        return res.status(404).json({ error: 'Conversation not found' });
      }
      res.json({ conversation });
    });

    // 創建任務
    this.router.post('/agents/:agentId/tasks', async (req: Request, res: Response) => {
      try {
        const { agentId } = req.params;
        const { type, input, priority } = req.body;

        const task = await this.agentService.createTask(agentId, type, input, priority);
        res.status(201).json({ task });
      } catch (error: any) {
        res.status(400).json({ error: error instanceof Error ? error.message : String(error) });
      }
    });

    // 代理健康檢查
    this.router.get('/health', (req: Request, res: Response) => {
      const agents = this.agentService.getAllAgents();
      const activeCount = agents.filter(a => a.status === 'active').length;

      res.json({
        module: '02-intelligence/agents',
        status: agents.length > 0 && activeCount > 0 ? 'healthy' : 'no-agents',
        agents: {
          total: agents.length,
          active: activeCount,
          idle: agents.filter(a => a.status === 'idle').length,
          busy: agents.filter(a => a.status === 'busy').length,
          error: agents.filter(a => a.status === 'error').length,
        },
        timestamp: new Date().toISOString(),
      });
    });
  }

  getRouter(): Router {
    return this.router;
  }
}

// ==================== 模塊工廠 ====================
export class IntelligenceAgentsModule {
  public readonly service: AgentService;
  public readonly routes: AgentRoutes;

  constructor(pool: Pool, redis: RedisClientType) {
    this.service = new AgentService(pool, redis);
    this.routes = new AgentRoutes(this.service);
  }

  getRouter(): Router {
    return this.routes.getRouter();
  }

  // 模塊健康檢查
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      const agents = this.service.getAllAgents();
      const activeCount = agents.filter(a => a.status === 'active').length;

      return {
        status: agents.length > 0 ? 'healthy' : 'no-agents',
        details: {
          module: '02-intelligence/agents',
          totalAgents: agents.length,
          activeAgents: activeCount,
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          module: '02-intelligence/agents',
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString(),
        },
      };
    }
  }
}

// ==================== 導出 ====================
export default IntelligenceAgentsModule;
export type { Agent, Conversation, Task, AgentConfig, AgentDeployment };
