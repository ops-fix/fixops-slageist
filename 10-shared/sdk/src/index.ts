/**
 * 10-shared/sdk - 內部服務通信 SDK
 * 讓 01-13 tier 可以互相調用
 */

import axios, { AxiosInstance } from 'axios';

// 服務端點配置
const SERVICE_ENDPOINTS = {
  identity: process.env.IDENTITY_URL || 'http://identity-service:3000',
  aiAgent: process.env.AI_AGENT_URL || 'http://ai-agent:3000',
  policy: process.env.POLICY_URL || 'http://policy-evaluator:3000',
  backend: process.env.BACKEND_URL || 'http://backend:3000',
  gateway: process.env.GATEWAY_URL || 'http://api-gateway:80',
};

export class ServiceClient {
  private client: AxiosInstance;
  private token?: string;

  constructor(serviceName: keyof typeof SERVICE_ENDPOINTS, token?: string) {
    this.token = token;
    this.client = axios.create({
      baseURL: SERVICE_ENDPOINTS[serviceName],
      timeout: 10000,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  }

  // GET 請求
  async get<T>(path: string): Promise<T> {
    const response = await this.client.get<T>(path);
    return response.data;
  }

  // POST 請求
  async post<T>(path: string, data: any): Promise<T> {
    const response = await this.client.post<T>(path, data);
    return response.data;
  }

  // PUT 請求
  async put<T>(path: string, data: any): Promise<T> {
    const response = await this.client.put<T>(path, data);
    return response.data;
  }

  // DELETE 請求
  async delete<T>(path: string): Promise<T> {
    const response = await this.client.delete<T>(path);
    return response.data;
  }
}

// 01-core: 身份認證客戶端
export class IdentityClient extends ServiceClient {
  constructor(token?: string) {
    super('identity', token);
  }

  async verifyToken(token: string): Promise<{ valid: boolean; userId?: string }> {
    return this.post('/verify', { token });
  }

  async checkPermission(token: string, role: string): Promise<{ hasPermission: boolean }> {
    return this.post('/check-permission', { token, role });
  }
}

// 02-intelligence: AI 客戶端
export class AIClient extends ServiceClient {
  constructor(token?: string) {
    super('aiAgent', token);
  }

  async analyzeCode(code: string): Promise<{ issues: any[]; suggestions: string[] }> {
    return this.post('/analyze', { code });
  }

  async generateFix(issue: any): Promise<{ fix: string; confidence: number }> {
    return this.post('/generate-fix', { issue });
  }
}

// 03-ai-governance: 策略客戶端
export class PolicyClient extends ServiceClient {
  constructor(token?: string) {
    super('policy', token);
  }

  async evaluatePolicy(
    resource: any,
    policyName: string
  ): Promise<{ allowed: boolean; violations: string[] }> {
    return this.post('/evaluate', { resource, policyName });
  }

  async listPolicies(): Promise<{ policies: string[] }> {
    return this.get('/policies');
  }
}

// 事件發布/訂閱（通過 Redis）
export class EventBus {
  private redis: any; // 實際使用 ioredis

  constructor() {
    // TODO: 連接 Redis
  }

  async publish(channel: string, message: any): Promise<void> {
    // 發布事件到 Redis
    console.log(`[EventBus] Publishing to ${channel}:`, message);
  }

  async subscribe(channel: string, handler: (message: any) => void): Promise<void> {
    // 訂閱 Redis 頻道
    console.log(`[EventBus] Subscribed to ${channel}`);
  }
}

// 使用範例
export const example = `
// 在任何服務中使用

import { IdentityClient, AIClient, PolicyClient } from '@gitops-autopilot/sdk';

// 1. 驗證身份
const identity = new IdentityClient();
const { valid, userId } = await identity.verifyToken(token);

// 2. 調用 AI 分析
const ai = new AIClient(token);
const { issues, suggestions } = await ai.analyzeCode(sourceCode);

// 3. 檢查策略
const policy = new PolicyClient(token);
const { allowed, violations } = await policy.evaluatePolicy(resource, 'security-policy');

// 4. 發布事件
const eventBus = new EventBus();
await eventBus.publish('code.analyzed', { userId, issues });
`;
