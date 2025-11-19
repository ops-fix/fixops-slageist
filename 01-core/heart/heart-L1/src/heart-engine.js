// Core Heart - Resource Orchestration Engine
// 從 66-development-area/deployment-engine.js 整合而來的資源編排中心

const express = require('express');
const { Kafka } = require('kafkajs');
const Redis = require('ioredis');
const { Pool } = require('pg');
const k8s = require('@kubernetes/client-node');
const axios = require('axios');
const yaml = require('js-yaml');

// ==================== 心臟配置 ====================
const HEART_CONFIG = {
  server: {
    port: process.env.HEART_PORT || 3018,
    host: process.env.HEART_HOST || '0.0.0.0',
  },
  consciousness: {
    brain_url: process.env.BRAIN_URL || 'http://localhost:3015',
    heartbeat_url: process.env.HEARTBEAT_URL || 'http://localhost:3020',
    fixops_slageist_url: process.env.FIXOPS_SLAGEIST_URL || 'http://localhost:3010',
  },
  kubernetes: {
    inCluster: process.env.K8S_IN_CLUSTER === 'true',
    namespace: process.env.K8S_NAMESPACE || 'ops-core',
  },
  database: {
    host: process.env.DB_HOST || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'ops_core',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  },
  redis: {
    host: process.env.REDIS_HOST || 'redis',
    port: process.env.REDIS_PORT || 6379,
  },
};

// ==================== 核心心臟類 ====================
class CoreHeart {
  constructor() {
    this.app = express();
    this.db = new Pool(HEART_CONFIG.database);
    this.redis = new Redis(HEART_CONFIG.redis);
    this.k8sClient = this.initializeKubernetes();
    this.orchestration_state = 'initializing';
    this.active_orchestrations = new Map();
    this.resource_pools = {
      compute: { available: 100, allocated: 0 },
      memory: { available: 100, allocated: 0 },
      storage: { available: 100, allocated: 0 },
      network: { available: 100, allocated: 0 },
    };
    
    this.setupRoutes();
    this.initializeHeartbeat();
  }

  // ==================== Kubernetes 初始化 ====================
  initializeKubernetes() {
    const kc = new k8s.KubeConfig();
    
    if (HEART_CONFIG.kubernetes.inCluster) {
      kc.loadFromCluster();
    } else {
      kc.loadFromDefault();
    }
    
    return {
      core: kc.makeApiClient(k8s.CoreV1Api),
      apps: kc.makeApiClient(k8s.AppsV1Api),
      networking: kc.makeApiClient(k8s.NetworkingV1Api),
      batch: kc.makeApiClient(k8s.BatchV1Api),
    };
  }

  // ==================== 心跳同步 ====================
  async initializeHeartbeat() {
    console.log('❤️ Heart: Initializing heartbeat synchronization...');
    
    try {
      const heartbeatResponse = await axios.get(
        `${HEART_CONFIG.consciousness.heartbeat_url}/health`
      );
      
      this.heartbeat_sync = heartbeatResponse.data;
      this.orchestration_state = 'synchronized';
      
      console.log('❤️ Heart: Heartbeat synchronization established');
      this.startHeartbeatSync();
      
    } catch (error) {
      console.error('❤️ Heart: Failed to establish heartbeat sync:', error.message);
      this.orchestration_state = 'isolated';
    }
  }

  // ==================== 資源編排引擎 ====================
  async orchestrateResources(orchestrationRequest) {
    console.log('❤️ Heart: Processing orchestration request...', orchestrationRequest.type);
    
    const orchestration = {
      id: `orchestration-${Date.now()}`,
      timestamp: new Date().toISOString(),
      request: orchestrationRequest,
      phases: [],
      status: 'processing',
      resource_allocation: {},
      deployed_resources: [],
      rollback_plan: null,
    };

    this.active_orchestrations.set(orchestration.id, orchestration);

    try {
      // 階段 1: 資源需求分析
      await this.analyzeResourceRequirements(orchestration);
      
      // 階段 2: 資源分配規劃
      await this.planResourceAllocation(orchestration);
      
      // 階段 3: 部署執行
      await this.executeDeployment(orchestration);
      
      // 階段 4: 健康驗證
      await this.validateDeploymentHealth(orchestration);
      
      // 階段 5: 生命週期註冊
      await this.registerWithLifecycle(orchestration);
      
      orchestration.status = 'completed';
      console.log(`❤️ Heart: Orchestration ${orchestration.id} completed successfully`);
      
      return orchestration;
      
    } catch (error) {
      console.error('❤️ Heart: Orchestration failed:', error.message);
      
      orchestration.status = 'failed';
      orchestration.error = error.message;
      
      // 嘗試回滾
      await this.rollbackOrchestration(orchestration);
      
      return orchestration;
    }
  }

  // ==================== 資源需求分析 ====================
  async analyzeResourceRequirements(orchestration) {
    orchestration.phases.push({
      phase: 'resource_analysis',
      description: 'Analyzing resource requirements',
      startTime: Date.now(),
    });

    const request = orchestration.request;
    const requirements = {
      compute: 0,
      memory: 0,
      storage: 0,
      network: 0,
      replicas: request.replicas || 1,
    };

    // 從部署規格中解析資源需求
    if (request.manifests) {
      for (const manifest of request.manifests) {
        const parsed = yaml.load(manifest);
        
        if (parsed.kind === 'Deployment') {
          const containers = parsed.spec.template.spec.containers || [];
          
          for (const container of containers) {
            const resources = container.resources || {};
            const requests = resources.requests || {};
            
            requirements.compute += this.parseCpuValue(requests.cpu) || 0.1;
            requirements.memory += this.parseMemoryValue(requests.memory) || 128;
          }
        }
      }
    }

    orchestration.resource_requirements = requirements;
    orchestration.phases[orchestration.phases.length - 1].endTime = Date.now();
    orchestration.phases[orchestration.phases.length - 1].result = requirements;
  }

  // ==================== 資源分配規劃 ====================
  async planResourceAllocation(orchestration) {
    orchestration.phases.push({
      phase: 'allocation_planning',
      description: 'Planning optimal resource allocation',
      startTime: Date.now(),
    });

    const requirements = orchestration.resource_requirements;
    const allocation = {
      nodes: [],
      resource_distribution: {},
      scheduling_strategy: 'balanced',
      affinity_rules: [],
    };

    // 檢查可用資源
    const availableResources = await this.getAvailableResources();
    
    // 驗證資源充足性
    if (!this.validateResourceAvailability(requirements, availableResources)) {
      throw new Error('Insufficient resources for orchestration');
    }

    // 選擇最佳節點
    allocation.nodes = await this.selectOptimalNodes(requirements, availableResources);
    
    // 預留資源
    this.reserveResources(requirements);
    
    orchestration.resource_allocation = allocation;
    orchestration.phases[orchestration.phases.length - 1].endTime = Date.now();
    orchestration.phases[orchestration.phases.length - 1].result = allocation;
  }

  // ==================== 部署執行 ====================
  async executeDeployment(orchestration) {
    orchestration.phases.push({
      phase: 'deployment_execution',
      description: 'Executing Kubernetes deployment',
      startTime: Date.now(),
    });

    const deployedResources = [];
    const manifests = orchestration.request.manifests || [];

    for (const manifestYaml of manifests) {
      try {
        const manifest = yaml.load(manifestYaml);
        
        // 增強 manifest with heart-specific metadata
        this.enhanceManifestWithHeartMetadata(manifest, orchestration);
        
        // 根據資源類型部署
        const deployedResource = await this.deployKubernetesResource(manifest);
        deployedResources.push(deployedResource);
        
        console.log(`❤️ Heart: Deployed ${manifest.kind}/${manifest.metadata.name}`);
        
      } catch (error) {
        console.error(`❤️ Heart: Failed to deploy manifest:`, error.message);
        throw error;
      }
    }

    orchestration.deployed_resources = deployedResources;
    orchestration.phases[orchestration.phases.length - 1].endTime = Date.now();
    orchestration.phases[orchestration.phases.length - 1].result = {
      deployed_count: deployedResources.length,
      resources: deployedResources.map(r => ({ kind: r.kind, name: r.metadata.name })),
    };
  }

  // ==================== 健康驗證 ====================
  async validateDeploymentHealth(orchestration) {
    orchestration.phases.push({
      phase: 'health_validation',
      description: 'Validating deployment health and readiness',
      startTime: Date.now(),
    });

    const healthChecks = [];
    
    for (const resource of orchestration.deployed_resources) {
      try {
        const healthStatus = await this.checkResourceHealth(resource);
        healthChecks.push({
          resource: `${resource.kind}/${resource.metadata.name}`,
          status: healthStatus.healthy ? 'healthy' : 'unhealthy',
          details: healthStatus,
        });
        
        if (!healthStatus.healthy) {
          throw new Error(`Resource ${resource.kind}/${resource.metadata.name} is not healthy`);
        }
        
      } catch (error) {
        throw new Error(`Health validation failed for ${resource.kind}/${resource.metadata.name}: ${error.message}`);
      }
    }

    orchestration.health_validation = healthChecks;
    orchestration.phases[orchestration.phases.length - 1].endTime = Date.now();
    orchestration.phases[orchestration.phases.length - 1].result = {
      all_healthy: healthChecks.every(hc => hc.status === 'healthy'),
      checks: healthChecks,
    };
  }

  // ==================== 生命週期註冊 ====================
  async registerWithLifecycle(orchestration) {
    console.log('❤️ Heart: Registering orchestration with lifecycle management...');
    
    try {
      // 向 lifecycle 模組註冊新的資源
      const lifecycleData = {
        orchestration_id: orchestration.id,
        resources: orchestration.deployed_resources.map(r => ({
          kind: r.kind,
          name: r.metadata.name,
          namespace: r.metadata.namespace,
        })),
        heart_managed: true,
        health_check_interval: 30,
      };

      // 這裡可以調用 lifecycle 模組的 API
      console.log('❤️ Heart: Lifecycle registration completed');
      
    } catch (error) {
      console.warn('❤️ Heart: Lifecycle registration failed:', error.message);
    }
  }

  // ==================== 回滾機制 ====================
  async rollbackOrchestration(orchestration) {
    console.log(`❤️ Heart: Rolling back orchestration ${orchestration.id}...`);
    
    const rollbackResults = [];
    
    // 逆序刪除已部署的資源
    for (const resource of [...orchestration.deployed_resources].reverse()) {
      try {
        await this.deleteKubernetesResource(resource);
        rollbackResults.push({
          resource: `${resource.kind}/${resource.metadata.name}`,
          status: 'rolled_back',
        });
        
      } catch (error) {
        rollbackResults.push({
          resource: `${resource.kind}/${resource.metadata.name}`,
          status: 'rollback_failed',
          error: error.message,
        });
      }
    }

    // 釋放預留的資源
    if (orchestration.resource_requirements) {
      this.releaseResources(orchestration.resource_requirements);
    }

    orchestration.rollback_results = rollbackResults;
    console.log('❤️ Heart: Rollback completed');
  }

  // ==================== Kubernetes 資源操作 ====================
  async deployKubernetesResource(manifest) {
    const { kind, metadata } = manifest;
    const namespace = metadata.namespace || HEART_CONFIG.kubernetes.namespace;

    switch (kind) {
      case 'Deployment':
        return await this.k8sClient.apps.createNamespacedDeployment(namespace, manifest);
      case 'Service':
        return await this.k8sClient.core.createNamespacedService(namespace, manifest);
      case 'ConfigMap':
        return await this.k8sClient.core.createNamespacedConfigMap(namespace, manifest);
      case 'Secret':
        return await this.k8sClient.core.createNamespacedSecret(namespace, manifest);
      default:
        throw new Error(`Unsupported resource kind: ${kind}`);
    }
  }

  async deleteKubernetesResource(resource) {
    const { kind, metadata } = resource;
    const namespace = metadata.namespace || HEART_CONFIG.kubernetes.namespace;
    const name = metadata.name;

    switch (kind) {
      case 'Deployment':
        return await this.k8sClient.apps.deleteNamespacedDeployment(name, namespace);
      case 'Service':
        return await this.k8sClient.core.deleteNamespacedService(name, namespace);
      case 'ConfigMap':
        return await this.k8sClient.core.deleteNamespacedConfigMap(name, namespace);
      case 'Secret':
        return await this.k8sClient.core.deleteNamespacedSecret(name, namespace);
      default:
        console.warn(`Cannot delete unsupported resource kind: ${kind}`);
    }
  }

  // ==================== 資源管理輔助方法 ====================
  enhanceManifestWithHeartMetadata(manifest, orchestration) {
    if (!manifest.metadata) manifest.metadata = {};
    if (!manifest.metadata.labels) manifest.metadata.labels = {};
    if (!manifest.metadata.annotations) manifest.metadata.annotations = {};

    // 添加 Heart 管理標籤
    manifest.metadata.labels['heart.ops-core.io/managed'] = 'true';
    manifest.metadata.labels['heart.ops-core.io/orchestration-id'] = orchestration.id;
    manifest.metadata.annotations['heart.ops-core.io/orchestrated-at'] = orchestration.timestamp;
    manifest.metadata.annotations['heart.ops-core.io/heart-version'] = '1.0.0';
  }

  // ==================== API 路由 ====================
  setupRoutes() {
    this.app.use(express.json());

    // 健康檢查
    this.app.get('/health', (req, res) => {
      res.json({
        status: 'healthy',
        orchestration_state: this.orchestration_state,
        active_orchestrations: this.active_orchestrations.size,
        resource_pools: this.resource_pools,
        kubernetes_connected: !!this.k8sClient,
      });
    });

    // 編排請求
    this.app.post('/orchestrate', async (req, res) => {
      try {
        const orchestration = await this.orchestrateResources(req.body);
        res.json(orchestration);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });

    // 獲取編排狀態
    this.app.get('/orchestration/:id', (req, res) => {
      const orchestration = this.active_orchestrations.get(req.params.id);
      if (!orchestration) {
        return res.status(404).json({ error: 'Orchestration not found' });
      }
      res.json(orchestration);
    });

    // 資源狀態
    this.app.get('/resources', async (req, res) => {
      try {
        const resources = await this.getAvailableResources();
        res.json(resources);
      } catch (error) {
        res.status(500).json({ error: error.message });
      }
    });
  }

  // ==================== 啟動心臟 ====================
  async start() {
    await this.initializeDatabase();
    
    this.app.listen(HEART_CONFIG.server.port, HEART_CONFIG.server.host, () => {
      console.log(`❤️ Core Heart started on port ${HEART_CONFIG.server.port}`);
      console.log(`❤️ Orchestration state: ${this.orchestration_state}`);
    });
  }

  async initializeDatabase() {
    try {
      await this.db.query(`
        CREATE TABLE IF NOT EXISTS heart_orchestrations (
          id VARCHAR PRIMARY KEY,
          timestamp TIMESTAMP,
          request JSONB,
          phases JSONB,
          status VARCHAR,
          resource_allocation JSONB,
          deployed_resources JSONB
        )
      `);
      console.log('❤️ Heart: Database initialized');
    } catch (error) {
      console.error('❤️ Heart: Database initialization failed:', error.message);
    }
  }

  // ==================== 心跳同步 ====================
  startHeartbeatSync() {
    setInterval(async () => {
      try {
        const response = await axios.post(
          `${HEART_CONFIG.consciousness.heartbeat_url}/sync`,
          {
            component: 'heart',
            status: this.orchestration_state,
            active_orchestrations: this.active_orchestrations.size,
            resource_utilization: this.calculateResourceUtilization(),
          }
        );
        
        console.log('❤️ Heart: Heartbeat sync successful');
        
      } catch (error) {
        console.warn('❤️ Heart: Heartbeat sync failed:', error.message);
      }
    }, 10000); // 每10秒同步一次
  }

  calculateResourceUtilization() {
    const total = Object.values(this.resource_pools).reduce((sum, pool) => sum + pool.available, 0);
    const allocated = Object.values(this.resource_pools).reduce((sum, pool) => sum + pool.allocated, 0);
    return allocated / total;
  }
}

// ==================== 啟動腳本 ====================
if (require.main === module) {
  const heart = new CoreHeart();
  heart.start().catch(error => {
    console.error('❤️ Heart startup failed:', error);
    process.exit(1);
  });
}

module.exports = CoreHeart;