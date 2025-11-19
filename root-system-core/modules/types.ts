/**
 * 平台级治理类型定义
 * 集中定义所有治理模块、通道、事件的核心类型
 */

// 治理模块配置类型
export interface SectionConfig {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  priority: Priority;
  version: string;
  createdAt: number;
  updatedAt: number;
  metadata?: SectionMetadata;
  labels?: string[];
  icon?: string;
}

export interface SectionMetadata {
  category?: GovernanceCategory;
  tags?: string[];
  maturity?: MaturityLevel;
  compliance?: ComplianceInfo;
  metrics?: MetricDefinition[];
  alerts?: AlertDefinition[];
  refreshInterval?: number;
  retentionPolicy?: RetentionPolicy;
}

// 治理配置类型
export interface GovernanceConfig {
  version: string;
  environment: 'development' | 'testing' | 'staging' | 'production';
  globalSettings: GlobalSettings;
  sections: SectionConfig[];
  channels: ChannelConfig[];
  retentionPolicies: RetentionPolicy[];
  security: SecurityConfig;
}

export interface GlobalSettings {
  timeout: number;
  retryAttempts: number;
  cacheEnabled: boolean;
  loggingLevel: 'debug' | 'info' | 'warn' | 'error';
  auditEnabled: boolean;
  monitoringEnabled: boolean;
  security: SecurityConfig;
}

// 安全配置类型
export interface SecurityConfig {
  encryption: boolean;
  authentication: boolean;
  authorization: boolean;
  audit: boolean;
  compliance: boolean;
}

// 合规信息类型
export interface ComplianceInfo {
  standards: string[];
  certifications: string[];
  requirements: ComplianceRequirement[];
  auditTrail: boolean;
  evidenceRequired?: boolean;
}

export interface ComplianceRequirement {
  id: string;
  description: string;
  status: 'compliant' | 'non-compliant' | 'partial';
  evidence?: string;
  lastVerified?: number;
}

// 指标定义类型
export interface MetricDefinition {
  id: string;
  name: string;
  description: string;
  type: 'counter' | 'gauge' | 'histogram' | 'summary';
  unit: string;
  labels: string[];
  thresholds: Threshold[];
  collectionInterval: number;
  retentionPeriod: number;
}

export interface Threshold {
  level: 'critical' | 'high' | 'medium' | 'low' | 'info';
  value: number;
  operator: 'lt' | 'lte' | 'gt' | 'gte' | 'eq';
  description: string;
  action: 'alert' | 'warning' | 'info';
}

// 告警定义类型
export interface AlertDefinition {
  id: string;
  name: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  condition: AlertCondition;
  actions: AlertAction[];
  enabled: boolean;
  cooldownPeriod: number;
}

export interface AlertCondition {
  metric: string;
  threshold: Threshold;
  duration: number;
  frequency: number;
}

export interface AlertAction {
  type: 'notification' | 'webhook' | 'script' | 'remediation';
  target: string;
  parameters: Record<string, any>;
  confirmationRequired: boolean;
}

// 通道配置类型
export interface ChannelConfig {
  id: string;
  name: string;
  type: 'rest' | 'websocket' | 'sse' | 'grpc' | 'message-queue';
  endpoint: string;
  timeout: number;
  retryAttempts: number;
  headers?: Record<string, string>;
  authentication?: AuthenticationConfig;
  reconnect?: ReconnectConfig;
  qualityOfService?: QualityOfService;
}

export interface AuthenticationConfig {
  type: 'none' | 'bearer' | 'api-key' | 'oauth2' | 'custom';
  token?: string;
  apiKey?: string;
  clientId?: string;
  clientSecret?: string;
  customAuth?: () => Promise<string>;
}

export interface ReconnectConfig {
  enabled: boolean;
  maxAttempts: number;
  initialDelay: number;
  maxDelay: number;
  backoffMultiplier: number;
}

export interface QualityOfService {
  priority: 'low' | 'normal' | 'high' | 'critical';
  delivery: 'at-most-once' | 'at-least-once' | 'exactly-once';
  persistence: boolean;
}

// 保留策略类型
export interface RetentionPolicy {
  type: 'logs' | 'metrics' | 'audit' | 'events';
  duration: number;
  compression: boolean;
  encryption: boolean;
}

// 治理事件类型
export interface GovernanceEvent {
  type: string;
  payload: any;
  timestamp: number;
  metadata?: Record<string, any>;
}

export interface SectionEvent {
  type: 'section.updated' | 'section.error' | 'section.enabled' | 'section.disabled';
  sectionId: string;
  data?: any;
  timestamp: number;
}

export interface ChannelEvent {
  type: string;
  payload: any;
  timestamp: number;
  metadata?: Record<string, any>;
}

// 枚举类型
export enum Priority {
  LOW = 1,
  MEDIUM = 2,
  HIGH = 3,
  CRITICAL = 4
}

export enum Status {
  LOADING = 'loading',
  READY = 'ready',
  ERROR = 'error',
  DISABLED = 'disabled'
}

export type GovernanceCategory = 
  | 'architecture' 
  | 'security' 
  | 'performance' 
  | 'compliance' 
  | 'monitoring' 
  | 'governance';

export type MaturityLevel = 
  | 'experimental' 
  | 'development' 
  | 'testing' 
  | 'production' 
  | 'deprecated';

// 测试环境专用类型
export interface TestEnvironmentConfig {
  environment: 'testing';
  testDataSources: TestDataSource[];
  testValidationRules: TestValidationRule[];
  testPerformanceThresholds: TestPerformanceThresholds;
}

export interface TestDataSource {
  id: string;
  type: 'mock' | 'stub' | 'fixture' | 'live-test';
  description: string;
  data: any;
  validationRules: string[];
}

export interface TestValidationRule {
  id: string;
  name: string;
  description: string;
  condition: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  action: 'fail' | 'warn' | 'log';
}

export interface TestPerformanceThresholds {
  responseTime: number;
  throughput: number;
  errorRate: number;
  availability: number;
}

export interface TestData {
  id: string;
  name: string;
  description: string;
  environment: string;
  testCases: TestCase[];
  expectedResults: ExpectedResult[];
  validationStatus: 'pending' | 'running' | 'passed' | 'failed';
}

export interface TestCase {
  id: string;
  name: string;
  description: string;
  input: any;
  expectedOutput: any;
  validationRules: string[];
}

export interface ExpectedResult {
  metric: string;
  expectedValue: any;
  tolerance: number;
  unit: string;
}

export interface TestStatus {
  status: 'test-passed' | 'test-failed' | 'test-running' | 'test-pending';
  details: string;
  timestamp: number;
  metrics: TestMetrics;
}

export interface TestMetrics {
  executionTime: number;
  successRate: number;
  errorCount: number;
  warningCount: number;
  coverage: number;
}

// 验证结果类型
export interface ValidationResult {
  isValid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  metadata?: Record<string, any>;
}

export interface ValidationError {
  field: string;
  message: string;
  code: string;
  severity: 'error' | 'critical';
  suggestion?: string;
}

export interface ValidationWarning {
  field: string;
  message: string;
  code: string;
  severity: 'warning';
  suggestion?: string;
}

// 企业级验证配置
export interface EnterpriseValidationConfig {
  complianceStandards: string[];
  securityLevel: 'low' | 'medium' | 'high' | 'critical';
  auditRequirements: string[];
  performanceRequirements: PerformanceRequirements;
}

export interface PerformanceRequirements {
  responseTime: number;
  availability: number;
  throughput: number;
  scalability: number;
}

// 导出所有类型
export type {
  // 基础配置类型
  SectionConfig,
  GovernanceConfig,
  GlobalSettings,
  SecurityConfig,
  
  // 合规与指标类型
  ComplianceInfo,
  ComplianceRequirement,
  MetricDefinition,
  Threshold,
  AlertDefinition,
  AlertCondition,
  AlertAction,
  
  // 通道类型
  ChannelConfig,
  AuthenticationConfig,
  ReconnectConfig,
  QualityOfService,
  
  // 事件类型
  GovernanceEvent,
  SectionEvent,
  ChannelEvent,
  
  // 测试环境类型
  TestEnvironmentConfig,
  TestDataSource,
  TestValidationRule,
  TestPerformanceThresholds,
  TestData,
  TestCase,
  ExpectedResult,
  TestStatus,
  TestMetrics,
  
  // 验证类型
  ValidationResult,
  ValidationError,
  ValidationWarning,
  EnterpriseValidationConfig,
  PerformanceRequirements
};
