/**
 * 02-intelligence 模塊服務
 * 智能系統：AI 代理、模型註冊、評估套件
 */

import { Pool } from 'pg';
import { RedisClientType } from 'redis';

export interface IntelligenceModule {
  agents: AgentService;
  modelRegistry: ModelRegistryService;
  evaluation: EvaluationService;
}

// AI 代理服務
export class AgentService {
  constructor(
    private pool: Pool,
    private redis: RedisClientType
  ) {}

  async createAgent(config: AgentConfig): Promise<Agent> {
    const result = await this.pool.query(
      'INSERT INTO agents (name, type, config, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [config.name, config.type, JSON.stringify(config), 'active']
    );
    
    const agent = result.rows[0];
    
    // 發布代理創建事件
    await this.redis.publish('agent-events', JSON.stringify({
      type: 'agent_created',
      agent: agent,
      timestamp: new Date()
    }));
    
    return agent;
  }

  async getAgents(): Promise<Agent[]> {
    const result = await this.pool.query(
      'SELECT * FROM agents WHERE status = $1 ORDER BY created_at DESC',
      ['active']
    );
    return result.rows;
  }

  async deployAgent(agentId: string, environment: string): Promise<DeploymentResult> {
    // 部署代理到指定環境
    const result = await this.pool.query(
      'UPDATE agents SET environment = $1, deployed_at = NOW() WHERE id = $2 RETURNING *',
      [environment, agentId]
    );
    
    return {
      success: true,
      agentId,
      environment,
      deployedAt: new Date()
    };
  }
}

// 模型註冊表服務
export class ModelRegistryService {
  constructor(
    private pool: Pool,
    private redis: RedisClientType
  ) {}

  async registerModel(model: ModelDefinition): Promise<RegisteredModel> {
    const result = await this.pool.query(
      `INSERT INTO model_registry 
       (name, version, type, config, metrics, status) 
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [
        model.name,
        model.version,
        model.type,
        JSON.stringify(model.config),
        JSON.stringify(model.metrics),
        'registered'
      ]
    );
    
    return result.rows[0];
  }

  async getModel(name: string, version?: string): Promise<RegisteredModel | null> {
    const query = version 
      ? 'SELECT * FROM model_registry WHERE name = $1 AND version = $2'
      : 'SELECT * FROM model_registry WHERE name = $1 ORDER BY created_at DESC LIMIT 1';
    
    const params = version ? [name, version] : [name];
    const result = await this.pool.query(query, params);
    
    return result.rows[0] || null;
  }

  async listModels(): Promise<RegisteredModel[]> {
    const result = await this.pool.query(
      'SELECT * FROM model_registry ORDER BY created_at DESC'
    );
    return result.rows;
  }
}

// 評估套件服務
export class EvaluationService {
  constructor(
    private pool: Pool,
    private redis: RedisClientType
  ) {}

  async createEvaluation(config: EvaluationConfig): Promise<Evaluation> {
    const result = await this.pool.query(
      `INSERT INTO evaluations 
       (name, model_id, test_suite, config, status) 
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [
        config.name,
        config.modelId,
        config.testSuite,
        JSON.stringify(config),
        'pending'
      ]
    );
    
    const evaluation = result.rows[0];
    
    // 啟動異步評估
    this.runEvaluationAsync(evaluation.id);
    
    return evaluation;
  }

  private async runEvaluationAsync(evaluationId: string): Promise<void> {
    // 異步執行評估
    setTimeout(async () => {
      try {
        // 模擬評估過程
        const results = {
          accuracy: Math.random(),
          precision: Math.random(),
          recall: Math.random(),
          f1Score: Math.random(),
          executionTime: Date.now()
        };
        
        await this.pool.query(
          'UPDATE evaluations SET status = $1, results = $2, completed_at = NOW() WHERE id = $3',
          ['completed', JSON.stringify(results), evaluationId]
        );
        
        // 發布評估完成事件
        await this.redis.publish('evaluation-events', JSON.stringify({
          type: 'evaluation_completed',
          evaluationId,
          results,
          timestamp: new Date()
        }));
        
      } catch (error) {
        await this.pool.query(
          'UPDATE evaluations SET status = $1, error = $2 WHERE id = $3',
          ['failed', error.message, evaluationId]
        );
      }
    }, 5000); // 5秒後完成評估
  }

  async getEvaluation(evaluationId: string): Promise<Evaluation | null> {
    const result = await this.pool.query(
      'SELECT * FROM evaluations WHERE id = $1',
      [evaluationId]
    );
    return result.rows[0] || null;
  }
}

// 創建 Intelligence 模塊工廠
export function createIntelligenceModule(
  pool: Pool, 
  redis: RedisClientType
): IntelligenceModule {
  return {
    agents: new AgentService(pool, redis),
    modelRegistry: new ModelRegistryService(pool, redis),
    evaluation: new EvaluationService(pool, redis)
  };
}

// 類型定義
interface AgentConfig {
  name: string;
  type: 'conversational' | 'task-executor' | 'monitor' | 'analyzer';
  config: Record<string, any>;
}

interface Agent {
  id: string;
  name: string;
  type: string;
  config: Record<string, any>;
  status: 'active' | 'inactive' | 'error';
  created_at: Date;
  environment?: string;
  deployed_at?: Date;
}

interface ModelDefinition {
  name: string;
  version: string;
  type: 'llm' | 'classifier' | 'generator' | 'analyzer';
  config: Record<string, any>;
  metrics: Record<string, number>;
}

interface RegisteredModel {
  id: string;
  name: string;
  version: string;
  type: string;
  config: Record<string, any>;
  metrics: Record<string, any>;
  status: 'registered' | 'deployed' | 'deprecated';
  created_at: Date;
}

interface EvaluationConfig {
  name: string;
  modelId: string;
  testSuite: string;
  config: Record<string, any>;
}

interface Evaluation {
  id: string;
  name: string;
  model_id: string;
  test_suite: string;
  config: Record<string, any>;
  status: 'pending' | 'running' | 'completed' | 'failed';
  results?: Record<string, any>;
  created_at: Date;
  completed_at?: Date;
}

interface DeploymentResult {
  success: boolean;
  agentId: string;
  environment: string;
  deployedAt: Date;
}