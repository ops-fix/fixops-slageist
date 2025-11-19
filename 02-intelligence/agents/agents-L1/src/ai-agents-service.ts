#!/usr/bin/env node

/**
 * AI Agents Service (L1)
 * 02-intelligence/agents - Port 3002
 * 
 * 核心功能：
 * - AI代理管理和執行
 * - 決策引擎
 * - 任務調度
 * - 模型推理
 */

import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.AI_AGENT_PORT || 3002;

// Middleware
app.use(cors());
app.use(express.json());

// ==================== 類型定義 ====================

interface AgentConfig {
  id: string;
  name: string;
  type: 'governance' | 'remediation' | 'evaluation' | 'decision-support';
  model?: string;
  temperature?: number;
  maxTokens?: number;
  tools?: string[];
}

interface Task {
  id: string;
  agentId: string;
  type: string;
  input: any;
  output?: any;
  status: 'pending' | 'running' | 'completed' | 'failed';
  priority: number;
  createdAt: Date;
  completedAt?: Date;
  error?: string;
}

interface Agent {
  config: AgentConfig;
  status: 'idle' | 'busy' | 'error';
  lastActivity: Date;
  tasksCompleted: number;
  tasksTotal: number;
}

// ==================== Agent 實現 ====================

class AIAgentService {
  private agents = new Map<string, Agent>();
  private tasks = new Map<string, Task>();

  constructor() {
    this.initializeDefaultAgents();
  }

  private initializeDefaultAgents() {
    // 治理代理
    const governanceAgent: Agent = {
      config: {
        id: 'gov-001',
        name: 'Governance Agent',
        type: 'governance',
        model: 'gpt-4',
        temperature: 0.1,
        tools: ['policy-check', 'compliance-scan']
      },
      status: 'idle',
      lastActivity: new Date(),
      tasksCompleted: 0,
      tasksTotal: 0
    };

    // 修復代理
    const remediationAgent: Agent = {
      config: {
        id: 'rem-001',
        name: 'Auto-Remediation Agent',
        type: 'remediation',
        model: 'gpt-4',
        temperature: 0.2,
        tools: ['code-fix', 'config-repair', 'security-patch']
      },
      status: 'idle',
      lastActivity: new Date(),
      tasksCompleted: 0,
      tasksTotal: 0
    };

    // 評估代理
    const evaluationAgent: Agent = {
      config: {
        id: 'eval-001',
        name: 'Evaluation Agent',
        type: 'evaluation',
        model: 'gpt-4',
        temperature: 0.0,
        tools: ['quality-check', 'safety-scan', 'performance-test']
      },
      status: 'idle',
      lastActivity: new Date(),
      tasksCompleted: 0,
      tasksTotal: 0
    };

    // 決策支持代理
    const decisionAgent: Agent = {
      config: {
        id: 'dec-001',
        name: 'Decision Support Agent',
        type: 'decision-support',
        model: 'gpt-4',
        temperature: 0.3,
        tools: ['rag-search', 'knowledge-graph', 'recommendation']
      },
      status: 'idle',
      lastActivity: new Date(),
      tasksCompleted: 0,
      tasksTotal: 0
    };

    this.agents.set(governanceAgent.config.id, governanceAgent);
    this.agents.set(remediationAgent.config.id, remediationAgent);
    this.agents.set(evaluationAgent.config.id, evaluationAgent);
    this.agents.set(decisionAgent.config.id, decisionAgent);
  }

  // 創建代理
  createAgent(config: Partial<AgentConfig>): Agent {
    const agentConfig: AgentConfig = {
      id: config.id || uuidv4(),
      name: config.name || 'Unnamed Agent',
      type: config.type || 'evaluation',
      model: config.model || 'gpt-3.5-turbo',
      temperature: config.temperature || 0.7,
      maxTokens: config.maxTokens || 1000,
      tools: config.tools || []
    };

    const agent: Agent = {
      config: agentConfig,
      status: 'idle',
      lastActivity: new Date(),
      tasksCompleted: 0,
      tasksTotal: 0
    };

    this.agents.set(agentConfig.id, agent);
    return agent;
  }

  // 獲取所有代理
  getAllAgents(): Agent[] {
    return Array.from(this.agents.values());
  }

  // 獲取特定代理
  getAgent(agentId: string): Agent | undefined {
    return this.agents.get(agentId);
  }

  // 創建任務
  async createTask(agentId: string, type: string, input: any, priority: number = 5): Promise<Task> {
    const agent = this.agents.get(agentId);
    if (!agent) {
      throw new Error(`Agent ${agentId} not found`);
    }

    const task: Task = {
      id: uuidv4(),
      agentId,
      type,
      input,
      status: 'pending',
      priority,
      createdAt: new Date()
    };

    this.tasks.set(task.id, task);
    agent.tasksTotal++;

    // 立即執行任務（L1 簡化版）
    this.executeTask(task.id);

    return task;
  }

  // 執行任務
  private async executeTask(taskId: string): Promise<void> {
    const task = this.tasks.get(taskId);
    if (!task) return;

    const agent = this.agents.get(task.agentId);
    if (!agent) return;

    try {
      // 更新狀態
      task.status = 'running';
      agent.status = 'busy';
      agent.lastActivity = new Date();

      // 模擬AI處理
      const output = await this.processWithAI(agent, task);

      // 完成任務
      task.output = output;
      task.status = 'completed';
      task.completedAt = new Date();
      agent.status = 'idle';
      agent.tasksCompleted++;

    } catch (error) {
      task.status = 'failed';
      task.error = error.message;
      agent.status = 'error';
    }
  }

  // AI處理模擬
  private async processWithAI(agent: Agent, task: Task): Promise<any> {
    // 根據代理類型和任務類型處理
    switch (agent.config.type) {
      case 'governance':
        return this.processGovernanceTask(task);
      case 'remediation':
        return this.processRemediationTask(task);
      case 'evaluation':
        return this.processEvaluationTask(task);
      case 'decision-support':
        return this.processDecisionTask(task);
      default:
        return { result: 'Task processed', timestamp: new Date().toISOString() };
    }
  }

  // 治理任務處理
  private async processGovernanceTask(task: Task): Promise<any> {
    const { input } = task;
    
    // 模擬策略檢查
    await new Promise(resolve => setTimeout(resolve, 100));
    
    return {
      type: 'governance-result',
      policyCompliant: Math.random() > 0.3, // 70%合規率
      violations: input.checkViolations ? ['naming-convention', 'security-policy'] : [],
      recommendation: 'Apply governance policies and fix naming conventions',
      confidence: 0.85,
      timestamp: new Date().toISOString()
    };
  }

  // 修復任務處理
  private async processRemediationTask(task: Task): Promise<any> {
    const { input } = task;
    
    await new Promise(resolve => setTimeout(resolve, 200));
    
    return {
      type: 'remediation-result',
      fixApplied: true,
      changes: [
        { file: input.file || 'unknown.ts', line: 42, fix: 'Added error handling' },
        { file: input.file || 'unknown.ts', line: 58, fix: 'Fixed async/await' }
      ],
      testsRun: true,
      testsPassed: 12,
      testsFailed: 1,
      rollbackAvailable: true,
      timestamp: new Date().toISOString()
    };
  }

  // 評估任務處理
  private async processEvaluationTask(task: Task): Promise<any> {
    const { input } = task;
    
    await new Promise(resolve => setTimeout(resolve, 150));
    
    return {
      type: 'evaluation-result',
      qualityScore: Math.round(75 + Math.random() * 20), // 75-95 分
      safetyScore: Math.round(85 + Math.random() * 15),  // 85-100 分
      performanceScore: Math.round(70 + Math.random() * 25), // 70-95 分
      issues: input.findIssues ? ['performance-bottleneck'] : [],
      recommendations: [
        'Optimize database queries',
        'Add input validation',
        'Implement error boundaries'
      ],
      timestamp: new Date().toISOString()
    };
  }

  // 決策支持任務處理
  private async processDecisionTask(task: Task): Promise<any> {
    const { input } = task;
    
    await new Promise(resolve => setTimeout(resolve, 300));
    
    return {
      type: 'decision-result',
      recommendation: 'Proceed with L3 deployment after fixing security issues',
      confidence: 0.78,
      reasoning: [
        'System stability is within acceptable range',
        'Security patches need to be applied',
        'Performance metrics look good'
      ],
      alternatives: [
        { option: 'Deploy to L2 first', confidence: 0.65 },
        { option: 'Wait for next release', confidence: 0.45 }
      ],
      knowledgeBase: ['kb-security-001', 'kb-deploy-002'],
      timestamp: new Date().toISOString()
    };
  }

  // 獲取任務
  getTask(taskId: string): Task | undefined {
    return this.tasks.get(taskId);
  }

  // 獲取代理的所有任務
  getAgentTasks(agentId: string): Task[] {
    return Array.from(this.tasks.values()).filter(task => task.agentId === agentId);
  }

  // 系統統計
  getSystemStats() {
    const agents = Array.from(this.agents.values());
    const tasks = Array.from(this.tasks.values());
    
    return {
      agents: {
        total: agents.length,
        idle: agents.filter(a => a.status === 'idle').length,
        busy: agents.filter(a => a.status === 'busy').length,
        error: agents.filter(a => a.status === 'error').length
      },
      tasks: {
        total: tasks.length,
        pending: tasks.filter(t => t.status === 'pending').length,
        running: tasks.filter(t => t.status === 'running').length,
        completed: tasks.filter(t => t.status === 'completed').length,
        failed: tasks.filter(t => t.status === 'failed').length
      },
      performance: {
        averageTaskTime: this.calculateAverageTaskTime(tasks),
        successRate: this.calculateSuccessRate(tasks)
      }
    };
  }

  private calculateAverageTaskTime(tasks: Task[]): number {
    const completedTasks = tasks.filter(t => t.status === 'completed' && t.completedAt);
    if (completedTasks.length === 0) return 0;
    
    const totalTime = completedTasks.reduce((sum, task) => {
      return sum + (task.completedAt!.getTime() - task.createdAt.getTime());
    }, 0);
    
    return Math.round(totalTime / completedTasks.length);
  }

  private calculateSuccessRate(tasks: Task[]): number {
    const completedTasks = tasks.filter(t => t.status === 'completed' || t.status === 'failed');
    if (completedTasks.length === 0) return 100;
    
    const successfulTasks = tasks.filter(t => t.status === 'completed');
    return Math.round((successfulTasks.length / completedTasks.length) * 100);
  }
}

// ==================== 路由設置 ====================

const agentService = new AIAgentService();

// 健康檢查
app.get('/health', (req, res) => {
  const stats = agentService.getSystemStats();
  res.json({
    status: 'healthy',
    service: 'AI Agents',
    port: PORT,
    stats,
    timestamp: new Date().toISOString()
  });
});

// 獲取所有代理
app.get('/agents', (req, res) => {
  const agents = agentService.getAllAgents();
  res.json({ agents });
});

// 獲取特定代理
app.get('/agents/:agentId', (req, res) => {
  const agent = agentService.getAgent(req.params.agentId);
  if (!agent) {
    return res.status(404).json({ error: 'Agent not found' });
  }
  res.json({ agent });
});

// 創建代理
app.post('/agents', (req, res) => {
  try {
    const agent = agentService.createAgent(req.body);
    res.status(201).json({ agent });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 創建任務
app.post('/agents/:agentId/tasks', async (req, res) => {
  try {
    const { agentId } = req.params;
    const { type, input, priority } = req.body;
    
    const task = await agentService.createTask(agentId, type, input, priority);
    res.status(201).json({ task });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 獲取任務
app.get('/tasks/:taskId', (req, res) => {
  const task = agentService.getTask(req.params.taskId);
  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }
  res.json({ task });
});

// 獲取代理的任務
app.get('/agents/:agentId/tasks', (req, res) => {
  const tasks = agentService.getAgentTasks(req.params.agentId);
  res.json({ tasks });
});

// 系統統計
app.get('/stats', (req, res) => {
  const stats = agentService.getSystemStats();
  res.json({ stats });
});

// 執行治理檢查
app.post('/governance/check', async (req, res) => {
  try {
    const task = await agentService.createTask('gov-001', 'policy-check', req.body, 8);
    res.json({ task });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 執行自動修復
app.post('/remediation/fix', async (req, res) => {
  try {
    const task = await agentService.createTask('rem-001', 'auto-fix', req.body, 7);
    res.json({ task });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 執行評估
app.post('/evaluation/assess', async (req, res) => {
  try {
    const task = await agentService.createTask('eval-001', 'quality-assessment', req.body, 6);
    res.json({ task });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 決策支持
app.post('/decision/support', async (req, res) => {
  try {
    const task = await agentService.createTask('dec-001', 'decision-analysis', req.body, 5);
    res.json({ task });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// ==================== 服務器啟動 ====================

const server = app.listen(PORT, () => {
  console.log(`🤖 AI Agents Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Agents API: http://localhost:${PORT}/agents`);
  console.log(`📈 Stats: http://localhost:${PORT}/stats`);
});

// 優雅關閉
process.on('SIGTERM', () => {
  console.log('🛑 AI Agents Service shutting down...');
  server.close(() => {
    console.log('✅ AI Agents Service stopped');
    process.exit(0);
  });
});

export default app;