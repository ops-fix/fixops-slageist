/**
 * 🏗️ GitOps Autopilot - 模塊架構配置
 * 按照 01-13 標準模塊結構設計
 */

export interface ModuleConfig {
  name: string;
  version: string;
  owner: string;
  type: string;
  description: string;
  enabled: boolean;
  dependencies: string[];
  components: Record<string, ComponentConfig>;
}

export interface ComponentConfig {
  type: string;
  path: string;
  enabled: boolean;
  description: string;
  endpoints?: string[];
  services?: string[];
}

/**
 * 01-13 模塊映射配置
 */
export const MODULES_CONFIG: Record<string, ModuleConfig> = {
  // 01-core: 核心平台服務
  core: {
    name: 'core-platform',
    version: '1.0.0',
    owner: 'platform-core-team',
    type: 'core-module',
    description: '核心平台服務：身份認證、事件總線、生命週期管理',
    enabled: true,
    dependencies: [],
    components: {
      identity: {
        type: 'service',
        path: '/api/core/identity',
        enabled: true,
        description: '身份認證和授權服務',
        endpoints: ['/auth', '/users', '/permissions'],
        services: ['AuthService', 'UserService'],
      },
      eventing: {
        type: 'infrastructure',
        path: '/api/core/events',
        enabled: true,
        description: '事件驅動架構和事件總線',
        endpoints: ['/events', '/subscriptions'],
        services: ['EventBusService', 'EventStoreService'],
      },
      lifecycle: {
        type: 'service',
        path: '/api/core/lifecycle',
        enabled: true,
        description: '資源生命週期管理',
        endpoints: ['/projects', '/deployments'],
        services: ['LifecycleService', 'ProjectService'],
      },
    },
  },

  // 02-intelligence: AI 智能平台
  intelligence: {
    name: 'intelligence-platform',
    version: '1.0.0',
    owner: 'ai-engineering-team',
    type: 'intelligence-module',
    description: 'AI 智能平台：模型註冊表、AI 代理、評估套件',
    enabled: true,
    dependencies: ['core'],
    components: {
      agents: {
        type: 'ai-agents',
        path: '/api/intelligence/agents',
        enabled: true,
        description: 'AI 代理自動決策和修復',
        endpoints: ['/agents', '/decisions', '/automations'],
        services: ['AgentService', 'DecisionService', 'AutomationService'],
      },
      modelRegistry: {
        type: 'ai-model-store',
        path: '/api/intelligence/models',
        enabled: true,
        description: 'AI 模型中央倉庫',
        endpoints: ['/models', '/weights', '/configs'],
        services: ['ModelRegistryService'],
      },
      evaluation: {
        type: 'evaluation-suite',
        path: '/api/intelligence/eval',
        enabled: true,
        description: 'AI 評估和驗證套件',
        endpoints: ['/evaluate', '/metrics', '/benchmarks'],
        services: ['EvaluationService'],
      },
    },
  },

  // 03-ai-governance: AI 治理
  governance: {
    name: 'ai-governance',
    version: '1.0.0',
    owner: 'platform-engineering-team',
    type: 'governance-module',
    description: 'AI 驅動的治理系統：政策評估、自動修復',
    enabled: true,
    dependencies: ['core', 'intelligence'],
    components: {
      policyEvaluator: {
        type: 'policy-engine',
        path: '/api/governance/policies',
        enabled: true,
        description: '政策評估和執行引擎',
        endpoints: ['/policies', '/evaluate', '/enforce'],
        services: ['PolicyService', 'EvaluationService'],
      },
      autoRemediation: {
        type: 'remediation-engine',
        path: '/api/governance/remediation',
        enabled: true,
        description: '自動修復和補救系統',
        endpoints: ['/remediate', '/fixes', '/suggestions'],
        services: ['RemediationService', 'FixGeneratorService'],
      },
      ragDecisionSupport: {
        type: 'rag-system',
        path: '/api/governance/rag',
        enabled: true,
        description: 'RAG 決策支援系統',
        endpoints: ['/query', '/knowledge', '/decisions'],
        services: ['RAGService', 'KnowledgeService'],
      },
    },
  },

  // 04-platform: 平台基礎設施
  platform: {
    name: 'platform-infrastructure',
    version: '1.0.0',
    owner: 'platform-team',
    type: 'platform-module',
    description: '平台基礎設施：Kubernetes 操作器、運行時鏡像',
    enabled: true,
    dependencies: ['core'],
    components: {
      operators: {
        type: 'k8s-operators',
        path: '/api/platform/operators',
        enabled: true,
        description: 'Kubernetes 操作器',
        endpoints: ['/operators', '/deploy', '/scale'],
        services: ['OperatorService', 'K8sService'],
      },
      gateway: {
        type: 'api-gateway',
        path: '/api/platform/gateway',
        enabled: true,
        description: 'API 網關和路由',
        endpoints: ['/gateway', '/routes', '/middleware'],
        services: ['GatewayService', 'RouteService'],
      },
    },
  },

  // 05-applications: 應用層
  applications: {
    name: 'applications-layer',
    version: '1.0.0',
    owner: 'application-team',
    type: 'application-module',
    description: '應用層：前端、後端、服務範例',
    enabled: true,
    dependencies: ['core', 'platform'],
    components: {
      codeScanner: {
        type: 'scanning-service',
        path: '/api/applications/scan',
        enabled: true,
        description: '代碼掃描和分析服務',
        endpoints: ['/scan', '/scans', '/results'],
        services: ['CodeScannerService', 'SecurityScanService', 'QualityScanService'],
      },
      automation: {
        type: 'automation-engine',
        path: '/api/applications/automation',
        enabled: true,
        description: '自動化執行引擎',
        endpoints: ['/automation', '/rules', '/execute'],
        services: ['AutomationEngineService', 'RuleService'],
      },
    },
  },

  // 06-devops: DevOps 工具鏈
  devops: {
    name: 'devops-toolchain',
    version: '1.0.0',
    owner: 'devops-team',
    type: 'devops-module',
    description: 'DevOps 工具鏈：CI/CD、部署、監控',
    enabled: true,
    dependencies: ['core', 'platform'],
    components: {
      cicd: {
        type: 'ci-cd-pipeline',
        path: '/api/devops/cicd',
        enabled: true,
        description: 'CI/CD 流水線管理',
        endpoints: ['/pipelines', '/builds', '/deployments'],
        services: ['CICDService', 'BuildService'],
      },
    },
  },

  // 07-security: 安全模塊
  security: {
    name: 'security-platform',
    version: '1.0.0',
    owner: 'security-team',
    type: 'security-module',
    description: '安全平台：漏洞掃描、合規檢查',
    enabled: true,
    dependencies: ['core'],
    components: {
      vulnerability: {
        type: 'vulnerability-scanner',
        path: '/api/security/vulnerabilities',
        enabled: true,
        description: '漏洞掃描和評估',
        endpoints: ['/vulnerabilities', '/scan', '/reports'],
        services: ['VulnerabilityService', 'SecurityReportService'],
      },
    },
  },

  // 08-observability: 可觀測性
  observability: {
    name: 'observability-platform',
    version: '1.0.0',
    owner: 'sre-team',
    type: 'observability-module',
    description: '可觀測性：監控、日誌、追蹤',
    enabled: true,
    dependencies: ['core'],
    components: {
      monitoring: {
        type: 'monitoring-system',
        path: '/api/observability/monitoring',
        enabled: true,
        description: '系統監控和告警',
        endpoints: ['/metrics', '/alerts', '/health'],
        services: ['MonitoringService', 'AlertService'],
      },
    },
  },
};

/**
 * 獲取啟用的模塊
 */
export function getEnabledModules(): Record<string, ModuleConfig> {
  return Object.fromEntries(Object.entries(MODULES_CONFIG).filter(([_, config]) => config.enabled));
}

/**
 * 獲取模塊的所有端點
 */
export function getModuleEndpoints(moduleName: string): string[] {
  const module = MODULES_CONFIG[moduleName];
  if (!module) return [];

  return Object.values(module.components)
    .filter(component => component.enabled)
    .flatMap(component => component.endpoints || []);
}

/**
 * 檢查模塊依賴
 */
export function checkModuleDependencies(moduleName: string): boolean {
  const module = MODULES_CONFIG[moduleName];
  if (!module) return false;

  return module.dependencies.every(dep => MODULES_CONFIG[dep]?.enabled);
}
