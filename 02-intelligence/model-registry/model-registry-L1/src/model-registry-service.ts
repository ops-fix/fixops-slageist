#!/usr/bin/env node

/**
 * Model Registry Service (L1)
 * 02-intelligence/model-registry
 *
 * 核心功能：
 * - AI模型註冊與管理
 * - 模型版本控制
 * - 模型元數據存儲
 * - 模型部署狀態追蹤
 */

import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import path from 'path';
import fs from 'fs/promises';

const app = express();
const PORT = process.env.MODEL_REGISTRY_PORT || 3020;

// Middleware
app.use(cors());
app.use(express.json());

// ==================== 類型定義 ====================

interface ModelMetadata {
  id: string;
  name: string;
  version: string;
  description?: string;
  type: 'language-model' | 'embedding' | 'classification' | 'generation' | 'reasoning';
  framework: 'pytorch' | 'tensorflow' | 'onnx' | 'huggingface' | 'custom';
  size?: string; // e.g., "7B", "13B", "175B"
  parameters?: number;
  tags: string[];
  author?: string;
  license?: string;
  createdAt: Date;
  updatedAt: Date;
}

interface ModelDeployment {
  id: string;
  modelId: string;
  endpoint?: string;
  status: 'pending' | 'deploying' | 'active' | 'inactive' | 'error';
  environment: 'development' | 'staging' | 'production';
  resources?: {
    cpu?: string;
    memory?: string;
    gpu?: string;
  };
  deployedAt?: Date;
  lastHealthCheck?: Date;
  error?: string;
}

interface ModelPerformance {
  modelId: string;
  deploymentId?: string;
  metrics: {
    accuracy?: number;
    latency?: number; // ms
    throughput?: number; // requests/sec
    tokenPerSecond?: number;
    costPerToken?: number;
  };
  benchmark?: string;
  measuredAt: Date;
}

// ==================== Model Registry 實現 ====================

class ModelRegistryService {
  private models = new Map<string, ModelMetadata>();
  private deployments = new Map<string, ModelDeployment>();
  private performances = new Map<string, ModelPerformance[]>();

  constructor() {
    this.initializeDefaultModels();
  }

  private initializeDefaultModels() {
    // GPT-4 模型
    const gpt4: ModelMetadata = {
      id: 'gpt-4-001',
      name: 'GPT-4',
      version: '1.0.0',
      description: 'Large language model for general-purpose tasks',
      type: 'language-model',
      framework: 'custom',
      size: '175B+',
      parameters: 175000000000,
      tags: ['language', 'generation', 'reasoning', 'openai'],
      author: 'OpenAI',
      license: 'proprietary',
      createdAt: new Date('2023-03-14'),
      updatedAt: new Date(),
    };

    // GPT-4 Turbo
    const gpt4Turbo: ModelMetadata = {
      id: 'gpt-4-turbo-001',
      name: 'GPT-4 Turbo',
      version: '1.0.0',
      description: 'High-performance GPT-4 with 128K context window',
      type: 'language-model',
      framework: 'custom',
      size: '175B+',
      parameters: 175000000000,
      tags: ['language', 'generation', 'reasoning', 'openai', 'turbo'],
      author: 'OpenAI',
      license: 'proprietary',
      createdAt: new Date('2024-04-09'),
      updatedAt: new Date(),
    };

    // GPT-4o
    const gpt4o: ModelMetadata = {
      id: 'gpt-4o-001',
      name: 'GPT-4o',
      version: '1.0.0',
      description: 'Optimized GPT-4 with improved performance and 128K context',
      type: 'language-model',
      framework: 'custom',
      size: '175B+',
      parameters: 175000000000,
      tags: ['language', 'generation', 'reasoning', 'openai', 'optimized'],
      author: 'OpenAI',
      license: 'proprietary',
      createdAt: new Date('2024-05-13'),
      updatedAt: new Date(),
    };

    // o1-preview (GPT-5.1 系列)
    const o1Preview: ModelMetadata = {
      id: 'o1-preview-001',
      name: 'o1-preview',
      version: '1.0.0',
      description: 'GPT-5.1 advanced reasoning model with high reasoning effort',
      type: 'reasoning',
      framework: 'custom',
      size: '175B+',
      parameters: 175000000000,
      tags: ['language', 'reasoning', 'openai', 'gpt-5.1', 'o1'],
      author: 'OpenAI',
      license: 'proprietary',
      createdAt: new Date('2024-09-12'),
      updatedAt: new Date(),
    };

    // o1-mini (GPT-5.1 系列精簡版)
    const o1Mini: ModelMetadata = {
      id: 'o1-mini-001',
      name: 'o1-mini',
      version: '1.0.0',
      description: 'GPT-5.1 compact reasoning model with medium reasoning effort',
      type: 'reasoning',
      framework: 'custom',
      size: '65B+',
      parameters: 65000000000,
      tags: ['language', 'reasoning', 'openai', 'gpt-5.1', 'o1', 'mini'],
      author: 'OpenAI',
      license: 'proprietary',
      createdAt: new Date('2024-09-12'),
      updatedAt: new Date(),
    };

    // GPT-3.5 Turbo
    const gpt35: ModelMetadata = {
      id: 'gpt-3.5-turbo-001',
      name: 'GPT-3.5 Turbo',
      version: '1.0.0',
      description: 'Optimized language model for chat applications',
      type: 'language-model',
      framework: 'custom',
      size: '175B',
      parameters: 175000000000,
      tags: ['language', 'chat', 'generation', 'openai'],
      author: 'OpenAI',
      license: 'proprietary',
      createdAt: new Date('2023-03-01'),
      updatedAt: new Date(),
    };

    // Claude 3
    const claude3: ModelMetadata = {
      id: 'claude-3-opus-001',
      name: 'Claude 3 Opus',
      version: '1.0.0',
      description: 'Advanced reasoning and analysis model',
      type: 'reasoning',
      framework: 'custom',
      size: 'Unknown',
      tags: ['reasoning', 'analysis', 'anthropic'],
      author: 'Anthropic',
      license: 'proprietary',
      createdAt: new Date('2024-03-04'),
      updatedAt: new Date(),
    };

    // 嵌入模型
    const embedding: ModelMetadata = {
      id: 'text-embedding-ada-002',
      name: 'Text Embedding Ada 002',
      version: '2.0.0',
      description: 'Text embedding model for semantic similarity',
      type: 'embedding',
      framework: 'custom',
      size: '1B',
      parameters: 1000000000,
      tags: ['embedding', 'similarity', 'openai'],
      author: 'OpenAI',
      license: 'proprietary',
      createdAt: new Date('2022-12-15'),
      updatedAt: new Date(),
    };

    // 本地 Llama 模型
    const llama: ModelMetadata = {
      id: 'llama-2-13b-chat',
      name: 'Llama 2 13B Chat',
      version: '1.0.0',
      description: 'Open-source conversational AI model',
      type: 'language-model',
      framework: 'pytorch',
      size: '13B',
      parameters: 13000000000,
      tags: ['open-source', 'chat', 'llama', 'meta'],
      author: 'Meta',
      license: 'custom',
      createdAt: new Date('2023-07-18'),
      updatedAt: new Date(),
    };

    this.models.set(gpt4.id, gpt4);
    this.models.set(gpt4Turbo.id, gpt4Turbo);
    this.models.set(gpt4o.id, gpt4o);
    this.models.set(o1Preview.id, o1Preview);
    this.models.set(o1Mini.id, o1Mini);
    this.models.set(gpt35.id, gpt35);
    this.models.set(claude3.id, claude3);
    this.models.set(embedding.id, embedding);
    this.models.set(llama.id, llama);

    // 創建默認部署
    this.createDefaultDeployments();
  }

  private createDefaultDeployments() {
    // GPT-4 生產部署
    const gpt4Deployment: ModelDeployment = {
      id: 'deploy-gpt4-prod',
      modelId: 'gpt-4-001',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      status: 'active',
      environment: 'production',
      resources: { cpu: '4 cores', memory: '16GB' },
      deployedAt: new Date(),
      lastHealthCheck: new Date(),
    };

    // GPT-3.5 開發部署
    const gpt35Deployment: ModelDeployment = {
      id: 'deploy-gpt35-dev',
      modelId: 'gpt-3.5-turbo-001',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      status: 'active',
      environment: 'development',
      resources: { cpu: '2 cores', memory: '8GB' },
      deployedAt: new Date(),
      lastHealthCheck: new Date(),
    };

    // 嵌入模型部署
    const embeddingDeployment: ModelDeployment = {
      id: 'deploy-embed-prod',
      modelId: 'text-embedding-ada-002',
      endpoint: 'https://api.openai.com/v1/embeddings',
      status: 'active',
      environment: 'production',
      resources: { cpu: '2 cores', memory: '4GB' },
      deployedAt: new Date(),
      lastHealthCheck: new Date(),
    };

    this.deployments.set(gpt4Deployment.id, gpt4Deployment);
    this.deployments.set(gpt35Deployment.id, gpt35Deployment);
    this.deployments.set(embeddingDeployment.id, embeddingDeployment);

    // GPT-4 Turbo 部署
    const gpt4TurboDeployment: ModelDeployment = {
      id: 'deploy-gpt4-turbo-prod',
      modelId: 'gpt-4-turbo-001',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      status: 'active',
      environment: 'production',
      resources: { cpu: '4 cores', memory: '16GB' },
      deployedAt: new Date(),
      lastHealthCheck: new Date(),
    };

    // GPT-4o 部署
    const gpt4oDeployment: ModelDeployment = {
      id: 'deploy-gpt4o-prod',
      modelId: 'gpt-4o-001',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      status: 'active',
      environment: 'production',
      resources: { cpu: '4 cores', memory: '16GB' },
      deployedAt: new Date(),
      lastHealthCheck: new Date(),
    };

    // o1-preview 部署 (GPT-5.1)
    const o1PreviewDeployment: ModelDeployment = {
      id: 'deploy-o1-preview-prod',
      modelId: 'o1-preview-001',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      status: 'active',
      environment: 'production',
      resources: { cpu: '8 cores', memory: '32GB' },
      deployedAt: new Date(),
      lastHealthCheck: new Date(),
    };

    // o1-mini 部署 (GPT-5.1)
    const o1MiniDeployment: ModelDeployment = {
      id: 'deploy-o1-mini-prod',
      modelId: 'o1-mini-001',
      endpoint: 'https://api.openai.com/v1/chat/completions',
      status: 'active',
      environment: 'production',
      resources: { cpu: '4 cores', memory: '16GB' },
      deployedAt: new Date(),
      lastHealthCheck: new Date(),
    };

    this.deployments.set(gpt4TurboDeployment.id, gpt4TurboDeployment);
    this.deployments.set(gpt4oDeployment.id, gpt4oDeployment);
    this.deployments.set(o1PreviewDeployment.id, o1PreviewDeployment);
    this.deployments.set(o1MiniDeployment.id, o1MiniDeployment);
  }

  // 註冊新模型
  registerModel(metadata: Partial<ModelMetadata>): ModelMetadata {
    const model: ModelMetadata = {
      id: metadata.id || uuidv4(),
      name: metadata.name || 'Unnamed Model',
      version: metadata.version || '1.0.0',
      description: metadata.description,
      type: metadata.type || 'language-model',
      framework: metadata.framework || 'custom',
      size: metadata.size,
      parameters: metadata.parameters,
      tags: metadata.tags || [],
      author: metadata.author,
      license: metadata.license,
      createdAt: metadata.createdAt || new Date(),
      updatedAt: new Date(),
    };

    this.models.set(model.id, model);
    return model;
  }

  // 獲取所有模型
  getAllModels(): ModelMetadata[] {
    return Array.from(this.models.values());
  }

  // 獲取特定模型
  getModel(modelId: string): ModelMetadata | undefined {
    return this.models.get(modelId);
  }

  // 更新模型
  updateModel(modelId: string, updates: Partial<ModelMetadata>): ModelMetadata | null {
    const model = this.models.get(modelId);
    if (!model) return null;

    const updatedModel = {
      ...model,
      ...updates,
      id: model.id, // 不允許修改ID
      updatedAt: new Date(),
    };

    this.models.set(modelId, updatedModel);
    return updatedModel;
  }

  // 刪除模型
  deleteModel(modelId: string): boolean {
    // 檢查是否有活動部署
    const activeDeployments = Array.from(this.deployments.values()).filter(
      d => d.modelId === modelId && d.status === 'active'
    );

    if (activeDeployments.length > 0) {
      throw new Error(`Cannot delete model ${modelId}: has active deployments`);
    }

    return this.models.delete(modelId);
  }

  // 創建部署
  createDeployment(deployment: Partial<ModelDeployment>): ModelDeployment {
    if (!deployment.modelId || !this.models.has(deployment.modelId)) {
      throw new Error('Invalid model ID');
    }

    const newDeployment: ModelDeployment = {
      id: deployment.id || uuidv4(),
      modelId: deployment.modelId,
      endpoint: deployment.endpoint,
      status: deployment.status || 'pending',
      environment: deployment.environment || 'development',
      resources: deployment.resources,
      deployedAt: deployment.status === 'active' ? new Date() : undefined,
      lastHealthCheck: deployment.status === 'active' ? new Date() : undefined,
      error: deployment.error,
    };

    this.deployments.set(newDeployment.id, newDeployment);
    return newDeployment;
  }

  // 獲取模型的部署
  getModelDeployments(modelId: string): ModelDeployment[] {
    return Array.from(this.deployments.values()).filter(d => d.modelId === modelId);
  }

  // 獲取部署
  getDeployment(deploymentId: string): ModelDeployment | undefined {
    return this.deployments.get(deploymentId);
  }

  // 更新部署狀態
  updateDeploymentStatus(
    deploymentId: string,
    status: ModelDeployment['status'],
    error?: string
  ): boolean {
    const deployment = this.deployments.get(deploymentId);
    if (!deployment) return false;

    deployment.status = status;
    deployment.error = error;
    deployment.lastHealthCheck = new Date();

    if (status === 'active' && !deployment.deployedAt) {
      deployment.deployedAt = new Date();
    }

    return true;
  }

  // 記錄性能指標
  recordPerformance(performance: Omit<ModelPerformance, 'measuredAt'>): void {
    const record: ModelPerformance = {
      ...performance,
      measuredAt: new Date(),
    };

    if (!this.performances.has(performance.modelId)) {
      this.performances.set(performance.modelId, []);
    }

    const records = this.performances.get(performance.modelId)!;
    records.push(record);

    // 保持最新100條記錄
    if (records.length > 100) {
      records.splice(0, records.length - 100);
    }
  }

  // 獲取性能指標
  getPerformanceMetrics(modelId: string): ModelPerformance[] {
    return this.performances.get(modelId) || [];
  }

  // 搜索模型
  searchModels(query: {
    name?: string;
    type?: string;
    framework?: string;
    tags?: string[];
    author?: string;
  }): ModelMetadata[] {
    const models = Array.from(this.models.values());

    return models.filter(model => {
      if (query.name && !model.name.toLowerCase().includes(query.name.toLowerCase())) {
        return false;
      }
      if (query.type && model.type !== query.type) {
        return false;
      }
      if (query.framework && model.framework !== query.framework) {
        return false;
      }
      if (query.author && model.author !== query.author) {
        return false;
      }
      if (query.tags && query.tags.length > 0) {
        const hasAllTags = query.tags.every(tag =>
          model.tags.some(modelTag => modelTag.toLowerCase().includes(tag.toLowerCase()))
        );
        if (!hasAllTags) return false;
      }
      return true;
    });
  }

  // 獲取統計信息
  getStats() {
    const models = Array.from(this.models.values());
    const deployments = Array.from(this.deployments.values());

    const modelsByType = models.reduce(
      (acc, model) => {
        acc[model.type] = (acc[model.type] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const deploymentsByStatus = deployments.reduce(
      (acc, deployment) => {
        acc[deployment.status] = (acc[deployment.status] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const deploymentsByEnvironment = deployments.reduce(
      (acc, deployment) => {
        acc[deployment.environment] = (acc[deployment.environment] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      totalModels: models.length,
      totalDeployments: deployments.length,
      modelsByType,
      deploymentsByStatus,
      deploymentsByEnvironment,
      averageModelAge: this.calculateAverageModelAge(models),
      timestamp: new Date().toISOString(),
    };
  }

  private calculateAverageModelAge(models: ModelMetadata[]): number {
    if (models.length === 0) return 0;

    const now = new Date().getTime();
    const totalAge = models.reduce((sum, model) => {
      return sum + (now - model.createdAt.getTime());
    }, 0);

    return Math.round(totalAge / models.length / (1000 * 60 * 60 * 24)); // days
  }
}

// ==================== 路由設置 ====================

const registryService = new ModelRegistryService();

// 健康檢查
app.get('/health', (req, res) => {
  const stats = registryService.getStats();
  res.json({
    status: 'healthy',
    service: 'Model Registry',
    port: PORT,
    stats,
    timestamp: new Date().toISOString(),
  });
});

// 模型管理路由
app.get('/models', (req, res) => {
  const { name, type, framework, tags, author } = req.query;

  if (name || type || framework || tags || author) {
    // 搜索模型
    const query = {
      name: name as string,
      type: type as string,
      framework: framework as string,
      tags: tags ? (tags as string).split(',') : undefined,
      author: author as string,
    };

    const models = registryService.searchModels(query);
    return res.json({ models, count: models.length });
  }

  // 獲取所有模型
  const models = registryService.getAllModels();
  res.json({ models, count: models.length });
});

app.get('/models/:modelId', (req, res) => {
  const model = registryService.getModel(req.params.modelId);
  if (!model) {
    return res.status(404).json({ error: 'Model not found' });
  }
  res.json({ model });
});

app.post('/models', (req, res) => {
  try {
    const model = registryService.registerModel(req.body);
    res.status(201).json({ model });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/models/:modelId', (req, res) => {
  try {
    const model = registryService.updateModel(req.params.modelId, req.body);
    if (!model) {
      return res.status(404).json({ error: 'Model not found' });
    }
    res.json({ model });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/models/:modelId', (req, res) => {
  try {
    const deleted = registryService.deleteModel(req.params.modelId);
    if (!deleted) {
      return res.status(404).json({ error: 'Model not found' });
    }
    res.json({ success: true });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 部署管理路由
app.get('/models/:modelId/deployments', (req, res) => {
  const deployments = registryService.getModelDeployments(req.params.modelId);
  res.json({ deployments });
});

app.post('/models/:modelId/deployments', (req, res) => {
  try {
    const deploymentData = { ...req.body, modelId: req.params.modelId };
    const deployment = registryService.createDeployment(deploymentData);
    res.status(201).json({ deployment });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/deployments/:deploymentId', (req, res) => {
  const deployment = registryService.getDeployment(req.params.deploymentId);
  if (!deployment) {
    return res.status(404).json({ error: 'Deployment not found' });
  }
  res.json({ deployment });
});

app.patch('/deployments/:deploymentId/status', (req, res) => {
  const { status, error } = req.body;
  const updated = registryService.updateDeploymentStatus(req.params.deploymentId, status, error);

  if (!updated) {
    return res.status(404).json({ error: 'Deployment not found' });
  }

  res.json({ success: true });
});

// 性能指標路由
app.get('/models/:modelId/performance', (req, res) => {
  const metrics = registryService.getPerformanceMetrics(req.params.modelId);
  res.json({ metrics });
});

app.post('/models/:modelId/performance', (req, res) => {
  const { deploymentId, metrics, benchmark } = req.body;

  registryService.recordPerformance({
    modelId: req.params.modelId,
    deploymentId,
    metrics,
    benchmark,
  });

  res.status(201).json({ success: true });
});

// 統計信息
app.get('/stats', (req, res) => {
  const stats = registryService.getStats();
  res.json({ stats });
});

// 快速訪問常用模型
app.get('/models/quick/gpt-4', (req, res) => {
  const model = registryService.getModel('gpt-4-001');
  const deployments = registryService.getModelDeployments('gpt-4-001');
  res.json({ model, deployments });
});

app.get('/models/quick/gpt-4-turbo', (req, res) => {
  const model = registryService.getModel('gpt-4-turbo-001');
  const deployments = registryService.getModelDeployments('gpt-4-turbo-001');
  res.json({ model, deployments });
});

app.get('/models/quick/gpt-4o', (req, res) => {
  const model = registryService.getModel('gpt-4o-001');
  const deployments = registryService.getModelDeployments('gpt-4o-001');
  res.json({ model, deployments });
});

app.get('/models/quick/o1-preview', (req, res) => {
  const model = registryService.getModel('o1-preview-001');
  const deployments = registryService.getModelDeployments('o1-preview-001');
  res.json({ model, deployments });
});

app.get('/models/quick/o1-mini', (req, res) => {
  const model = registryService.getModel('o1-mini-001');
  const deployments = registryService.getModelDeployments('o1-mini-001');
  res.json({ model, deployments });
});

app.get('/models/quick/embedding', (req, res) => {
  const model = registryService.getModel('text-embedding-ada-002');
  const deployments = registryService.getModelDeployments('text-embedding-ada-002');
  res.json({ model, deployments });
});

// ==================== 服務器啟動 ====================

const server = app.listen(PORT, () => {
  console.log(`🤖 Model Registry Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔗 Models API: http://localhost:${PORT}/models`);
  console.log(`📈 Stats: http://localhost:${PORT}/stats`);
});

// 優雅關閉
process.on('SIGTERM', () => {
  console.log('🛑 Model Registry Service shutting down...');
  server.close(() => {
    console.log('✅ Model Registry Service stopped');
    process.exit(0);
  });
});

export default app;
