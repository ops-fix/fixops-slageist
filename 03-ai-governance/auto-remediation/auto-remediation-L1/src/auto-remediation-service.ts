#!/usr/bin/env node

/**
 * Auto-Remediation Service (L1)
 * 03-ai-governance/auto-remediation - Port 3021
 * 
 * 核心功能：
 * - 自動修復策略違規
 * - AI驅動的代碼修復
 * - 配置自動調整
 * - 修復效果追蹤
 */

import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.AUTO_REMEDIATION_PORT || 3021;

// Middleware
app.use(cors());
app.use(express.json());

// ==================== 類型定義 ====================

interface RemediationRule {
  id: string;
  name: string;
  violationType: string; // 對應的違規類型
  category: 'security' | 'quality' | 'naming' | 'architecture' | 'performance';
  description: string;
  fixType: 'replace' | 'insert' | 'remove' | 'transform' | 'configure';
  template?: string; // 修復模板
  confidence: number; // 自動修復信心度 (0-1)
  requiresApproval: boolean; // 是否需要人工確認
  priority: number; // 修復優先級 (1-10)
  enabled: boolean;
  createdAt: Date;
}

interface RemediationRequest {
  id: string;
  source: 'policy-evaluator' | 'manual' | 'ci-pipeline' | 'monitoring';
  target: {
    type: 'file' | 'config' | 'deployment' | 'database' | 'infrastructure';
    path?: string;
    content?: string;
    metadata?: any;
  };
  violations: Array<{
    ruleId: string;
    severity: string;
    message: string;
    location?: {
      line?: number;
      column?: number;
    };
    evidence?: any;
  }>;
  context?: {
    environment?: string;
    module?: string;
    tier?: string;
  };
  options?: {
    autoApply?: boolean;
    testFirst?: boolean;
    createBackup?: boolean;
  };
}

interface RemediationAction {
  id: string;
  requestId: string;
  ruleId: string;
  type: RemediationRule['fixType'];
  description: string;
  changes: Array<{
    operation: 'replace' | 'insert' | 'remove' | 'move';
    location: {
      line?: number;
      column?: number;
      start?: number;
      end?: number;
    };
    original?: string;
    replacement?: string;
    newContent?: string;
  }>;
  confidence: number;
  riskLevel: 'low' | 'medium' | 'high';
  rollbackInfo?: {
    backupPath?: string;
    originalContent?: string;
    timestamp: Date;
  };
}

interface RemediationResult {
  id: string;
  requestId: string;
  status: 'pending' | 'analyzing' | 'ready' | 'applying' | 'completed' | 'failed' | 'rollback';
  summary: {
    totalViolations: number;
    actionsPlanned: number;
    actionsApplied: number;
    actionsFailed: number;
    requiresApproval: number;
  };
  actions: RemediationAction[];
  applied: boolean;
  tested: boolean;
  rollbackAvailable: boolean;
  error?: string;
  startedAt: Date;
  completedAt?: Date;
  duration?: number;
}

// ==================== Auto-Remediation 實現 ====================

class AutoRemediationService {
  private rules = new Map<string, RemediationRule>();
  private requests = new Map<string, RemediationRequest>();
  private results = new Map<string, RemediationResult>();

  constructor() {
    this.initializeDefaultRules();
  }

  private initializeDefaultRules() {
    const securityRules: Partial<RemediationRule>[] = [
      {
        id: 'fix-hardcoded-secrets',
        name: 'Replace Hardcoded Secrets',
        violationType: 'sec-001',
        category: 'security',
        description: 'Replace hardcoded secrets with environment variables',
        fixType: 'replace',
        template: 'process.env.{SECRET_NAME}',
        confidence: 0.9,
        requiresApproval: true,
        priority: 10
      },
      {
        id: 'fix-sql-injection',
        name: 'Fix SQL Injection',
        violationType: 'sec-002',
        category: 'security', 
        description: 'Convert string concatenation to parameterized queries',
        fixType: 'replace',
        confidence: 0.8,
        requiresApproval: true,
        priority: 9
      },
      {
        id: 'fix-http-to-https',
        name: 'Convert HTTP to HTTPS',
        violationType: 'sec-003',
        category: 'security',
        description: 'Replace HTTP URLs with HTTPS',
        fixType: 'replace',
        confidence: 0.95,
        requiresApproval: false,
        priority: 7
      }
    ];

    const qualityRules: Partial<RemediationRule>[] = [
      {
        id: 'add-error-handling',
        name: 'Add Error Handling',
        violationType: 'quality-001',
        category: 'quality',
        description: 'Add try-catch blocks to async functions',
        fixType: 'transform',
        confidence: 0.7,
        requiresApproval: false,
        priority: 5
      },
      {
        id: 'remove-console-log',
        name: 'Remove Console.log',
        violationType: 'quality-002',
        category: 'quality',
        description: 'Remove or replace console.log statements',
        fixType: 'remove',
        confidence: 0.95,
        requiresApproval: false,
        priority: 3
      }
    ];

    const namingRules: Partial<RemediationRule>[] = [
      {
        id: 'fix-filename-kebab',
        name: 'Convert to Kebab Case',
        violationType: 'naming-001',
        category: 'naming',
        description: 'Convert filename to kebab-case',
        fixType: 'transform',
        confidence: 0.85,
        requiresApproval: false,
        priority: 4
      }
    ];

    const allRules = [...securityRules, ...qualityRules, ...namingRules];

    allRules.forEach(rule => {
      const completeRule: RemediationRule = {
        id: rule.id!,
        name: rule.name!,
        violationType: rule.violationType!,
        category: rule.category!,
        description: rule.description!,
        fixType: rule.fixType!,
        template: rule.template,
        confidence: rule.confidence!,
        requiresApproval: rule.requiresApproval!,
        priority: rule.priority!,
        enabled: true,
        createdAt: new Date()
      };
      this.rules.set(completeRule.id, completeRule);
    });
  }

  // 創建修復請求
  async createRemediationRequest(request: Omit<RemediationRequest, 'id'>): Promise<RemediationResult> {
    const requestId = uuidv4();
    const fullRequest: RemediationRequest = {
      id: requestId,
      ...request
    };

    this.requests.set(requestId, fullRequest);

    // 分析並規劃修復
    const result = await this.planRemediation(fullRequest);
    this.results.set(result.id, result);

    // 如果設置了自動應用且沒有需要審批的操作
    if (request.options?.autoApply && 
        result.summary.requiresApproval === 0) {
      await this.applyRemediation(result.id);
    }

    return result;
  }

  // 規劃修復
  private async planRemediation(request: RemediationRequest): Promise<RemediationResult> {
    const resultId = uuidv4();
    const startTime = new Date();
    
    const result: RemediationResult = {
      id: resultId,
      requestId: request.id,
      status: 'analyzing',
      summary: {
        totalViolations: request.violations.length,
        actionsPlanned: 0,
        actionsApplied: 0,
        actionsFailed: 0,
        requiresApproval: 0
      },
      actions: [],
      applied: false,
      tested: false,
      rollbackAvailable: false,
      startedAt: startTime
    };

    try {
      // 為每個違規規劃修復動作
      for (const violation of request.violations) {
        const remediationRule = this.findRemediationRule(violation.ruleId);
        if (remediationRule && remediationRule.enabled) {
          const action = await this.planRemediationAction(
            request,
            violation,
            remediationRule
          );
          if (action) {
            result.actions.push(action);
            if (remediationRule.requiresApproval) {
              result.summary.requiresApproval++;
            }
          }
        }
      }

      result.summary.actionsPlanned = result.actions.length;
      result.status = 'ready';

    } catch (error) {
      result.status = 'failed';
      result.error = error.message;
    }

    return result;
  }

  // 查找修復規則
  private findRemediationRule(violationRuleId: string): RemediationRule | undefined {
    return Array.from(this.rules.values())
      .find(rule => rule.violationType === violationRuleId);
  }

  // 規劃單個修復動作
  private async planRemediationAction(
    request: RemediationRequest,
    violation: RemediationRequest['violations'][0],
    rule: RemediationRule
  ): Promise<RemediationAction | null> {
    
    const actionId = uuidv4();
    
    try {
      let changes: RemediationAction['changes'] = [];
      
      switch (rule.fixType) {
        case 'replace':
          changes = await this.planReplaceAction(request, violation, rule);
          break;
        case 'insert':
          changes = await this.planInsertAction(request, violation, rule);
          break;
        case 'remove':
          changes = await this.planRemoveAction(request, violation, rule);
          break;
        case 'transform':
          changes = await this.planTransformAction(request, violation, rule);
          break;
        case 'configure':
          changes = await this.planConfigureAction(request, violation, rule);
          break;
      }

      const action: RemediationAction = {
        id: actionId,
        requestId: request.id,
        ruleId: rule.id,
        type: rule.fixType,
        description: rule.description,
        changes,
        confidence: rule.confidence,
        riskLevel: this.calculateRiskLevel(rule, violation),
        rollbackInfo: {
          originalContent: request.target.content,
          timestamp: new Date()
        }
      };

      return action;

    } catch (error) {
      console.error(`Failed to plan action for rule ${rule.id}:`, error);
      return null;
    }
  }

  // 計算風險級別
  private calculateRiskLevel(rule: RemediationRule, violation: any): 'low' | 'medium' | 'high' {
    if (rule.category === 'security' && violation.severity === 'critical') {
      return 'high';
    }
    if (rule.confidence < 0.7) {
      return 'high';
    }
    if (rule.requiresApproval) {
      return 'medium';
    }
    return 'low';
  }

  // 規劃替換操作
  private async planReplaceAction(
    request: RemediationRequest,
    violation: any,
    rule: RemediationRule
  ): Promise<RemediationAction['changes']> {
    
    const changes: RemediationAction['changes'] = [];
    
    if (rule.violationType === 'sec-001') { // 硬編碼密鑰
      const evidence = violation.evidence?.text || '';
      const secretName = this.extractSecretName(evidence);
      changes.push({
        operation: 'replace',
        location: violation.location,
        original: evidence,
        replacement: `process.env.${secretName}`
      });
    } else if (rule.violationType === 'sec-003') { // HTTP to HTTPS
      const evidence = violation.evidence?.text || '';
      changes.push({
        operation: 'replace',
        location: violation.location,
        original: evidence,
        replacement: evidence.replace(/^http:\/\//, 'https://')
      });
    }

    return changes;
  }

  // 規劃插入操作
  private async planInsertAction(
    request: RemediationRequest,
    violation: any,
    rule: RemediationRule
  ): Promise<RemediationAction['changes']> {
    
    const changes: RemediationAction['changes'] = [];

    // 示例：插入缺失的錯誤處理
    if (rule.violationType === 'quality-001') {
      const insertLocation = violation.location || { line: 1, column: 1 };
      changes.push({
        operation: 'insert',
        location: insertLocation,
        newContent: 'try {\n  // existing code\n} catch (error) {\n  console.error("Error:", error);\n  throw error;\n}'
      });
    }

    return changes;
  }

  // 規劃移除操作
  private async planRemoveAction(
    request: RemediationRequest,
    violation: any,
    rule: RemediationRule
  ): Promise<RemediationAction['changes']> {
    
    const changes: RemediationAction['changes'] = [];

    // 示例：移除 console.log
    if (rule.violationType === 'quality-002') {
      changes.push({
        operation: 'remove',
        location: violation.location,
        original: violation.evidence?.text || 'console.log(...)'
      });
    }

    return changes;
  }

  // 規劃轉換操作
  private async planTransformAction(
    request: RemediationRequest,
    violation: any,
    rule: RemediationRule
  ): Promise<RemediationAction['changes']> {
    
    const changes: RemediationAction['changes'] = [];

    if (rule.violationType === 'naming-001') { // 文件名轉換
      const originalPath = request.target.path || '';
      const newPath = this.toKebabCase(originalPath);
      changes.push({
        operation: 'move',
        location: { line: 0, column: 0 },
        original: originalPath,
        replacement: newPath
      });
    }

    return changes;
  }

  // 規劃配置操作
  private async planConfigureAction(
    request: RemediationRequest,
    violation: any,
    rule: RemediationRule
  ): Promise<RemediationAction['changes']> {
    
    const changes: RemediationAction['changes'] = [];
    
    // 示例：修改配置文件
    if (request.target.type === 'config') {
      changes.push({
        operation: 'replace',
        location: { line: 1, column: 1 },
        original: violation.evidence?.text || '',
        replacement: 'corrected configuration'
      });
    }

    return changes;
  }

  // 應用修復
  async applyRemediation(resultId: string): Promise<RemediationResult> {
    const result = this.results.get(resultId);
    if (!result) {
      throw new Error('Remediation result not found');
    }

    if (result.status !== 'ready') {
      throw new Error(`Cannot apply remediation: status is ${result.status}`);
    }

    result.status = 'applying';
    
    try {
      // 創建備份
      if (result.actions.some(a => a.rollbackInfo)) {
        result.rollbackAvailable = true;
      }

      // 按優先級排序並應用修復
      const sortedActions = result.actions.sort((a, b) => {
        const ruleA = this.rules.get(a.ruleId);
        const ruleB = this.rules.get(b.ruleId);
        return (ruleB?.priority || 0) - (ruleA?.priority || 0);
      });

      for (const action of sortedActions) {
        try {
          await this.applyAction(action);
          result.summary.actionsApplied++;
        } catch (error) {
          console.error(`Failed to apply action ${action.id}:`, error);
          result.summary.actionsFailed++;
        }
      }

      // 運行測試（如果配置）
      const request = this.requests.get(result.requestId);
      if (request?.options?.testFirst) {
        result.tested = await this.runTests(result);
      }

      result.status = 'completed';
      result.applied = true;
      result.completedAt = new Date();
      result.duration = result.completedAt.getTime() - result.startedAt.getTime();

    } catch (error) {
      result.status = 'failed';
      result.error = error.message;
    }

    return result;
  }

  // 應用單個修復動作
  private async applyAction(action: RemediationAction): Promise<void> {
    // 模擬應用修復操作
    // 實際實現需要真正修改文件/配置
    
    console.log(`Applying action ${action.id}: ${action.description}`);
    
    for (const change of action.changes) {
      switch (change.operation) {
        case 'replace':
          console.log(`  Replace "${change.original}" with "${change.replacement}"`);
          break;
        case 'insert':
          console.log(`  Insert "${change.newContent}" at line ${change.location.line}`);
          break;
        case 'remove':
          console.log(`  Remove "${change.original}"`);
          break;
        case 'move':
          console.log(`  Move "${change.original}" to "${change.replacement}"`);
          break;
      }
    }

    // 模擬處理時間
    await new Promise(resolve => setTimeout(resolve, 100));
  }

  // 運行測試
  private async runTests(result: RemediationResult): Promise<boolean> {
    // 模擬測試運行
    console.log(`Running tests for remediation ${result.id}`);
    
    // 模擬測試時間
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // 95% 成功率
    return Math.random() > 0.05;
  }

  // 回滾修復
  async rollbackRemediation(resultId: string): Promise<RemediationResult> {
    const result = this.results.get(resultId);
    if (!result) {
      throw new Error('Remediation result not found');
    }

    if (!result.rollbackAvailable) {
      throw new Error('Rollback not available');
    }

    result.status = 'rollback';
    
    // 模擬回滾操作
    console.log(`Rolling back remediation ${resultId}`);
    await new Promise(resolve => setTimeout(resolve, 500));
    
    result.applied = false;
    result.tested = false;
    
    return result;
  }

  // 輔助函數
  private extractSecretName(secretText: string): string {
    const match = secretText.match(/(password|secret|key|token)/i);
    if (match) {
      return match[1].toUpperCase() + '_' + Math.random().toString(36).substr(2, 5).toUpperCase();
    }
    return 'SECRET_' + Math.random().toString(36).substr(2, 8).toUpperCase();
  }

  private toKebabCase(str: string): string {
    return str
      .replace(/([a-z])([A-Z])/g, '$1-$2')
      .replace(/[\s_]+/g, '-')
      .toLowerCase();
  }

  // 獲取方法
  getAllRules(): RemediationRule[] {
    return Array.from(this.rules.values());
  }

  getResult(resultId: string): RemediationResult | undefined {
    return this.results.get(resultId);
  }

  getRequest(requestId: string): RemediationRequest | undefined {
    return this.requests.get(requestId);
  }

  getStats() {
    const rules = Array.from(this.rules.values());
    const results = Array.from(this.results.values());

    return {
      totalRules: rules.length,
      enabledRules: rules.filter(r => r.enabled).length,
      totalRequests: results.length,
      successfulRemediations: results.filter(r => r.status === 'completed').length,
      averageConfidence: rules.reduce((sum, rule) => sum + rule.confidence, 0) / rules.length,
      rulesByCategory: this.groupBy(rules, 'category'),
      resultsByStatus: this.groupBy(results, 'status'),
      timestamp: new Date().toISOString()
    };
  }

  private groupBy<T>(array: T[], key: keyof T): Record<string, number> {
    return array.reduce((acc, item) => {
      const value = String(item[key]);
      acc[value] = (acc[value] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
  }
}

// ==================== 路由設置 ====================

const remediationService = new AutoRemediationService();

// 健康檢查
app.get('/health', (req, res) => {
  const stats = remediationService.getStats();
  res.json({
    status: 'healthy',
    service: 'Auto-Remediation',
    port: PORT,
    stats,
    timestamp: new Date().toISOString()
  });
});

// 創建修復請求
app.post('/remediate', async (req, res) => {
  try {
    const result = await remediationService.createRemediationRequest(req.body);
    res.status(201).json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 應用修復
app.post('/remediate/:resultId/apply', async (req, res) => {
  try {
    const result = await remediationService.applyRemediation(req.params.resultId);
    res.json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 回滾修復
app.post('/remediate/:resultId/rollback', async (req, res) => {
  try {
    const result = await remediationService.rollbackRemediation(req.params.resultId);
    res.json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 獲取修復結果
app.get('/remediate/:resultId', (req, res) => {
  const result = remediationService.getResult(req.params.resultId);
  if (!result) {
    return res.status(404).json({ error: 'Remediation result not found' });
  }
  res.json({ result });
});

// 快速修復常見問題
app.post('/quick-fix/security', async (req, res) => {
  try {
    const { violations, target } = req.body;
    const request = {
      source: 'manual' as const,
      target,
      violations: violations.filter((v: any) => v.ruleId.startsWith('sec-')),
      options: { autoApply: false, testFirst: true, createBackup: true }
    };
    
    const result = await remediationService.createRemediationRequest(request);
    res.status(201).json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.post('/quick-fix/quality', async (req, res) => {
  try {
    const { violations, target } = req.body;
    const request = {
      source: 'manual' as const,
      target,
      violations: violations.filter((v: any) => v.ruleId.startsWith('quality-')),
      options: { autoApply: true, testFirst: false, createBackup: false }
    };
    
    const result = await remediationService.createRemediationRequest(request);
    res.status(201).json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 規則管理
app.get('/rules', (req, res) => {
  const rules = remediationService.getAllRules();
  res.json({ rules, count: rules.length });
});

// 統計信息
app.get('/stats', (req, res) => {
  const stats = remediationService.getStats();
  res.json({ stats });
});

// ==================== 服務器啟動 ====================

const server = app.listen(PORT, () => {
  console.log(`🔧 Auto-Remediation Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🛠️  Remediate API: http://localhost:${PORT}/remediate`);
  console.log(`⚡ Quick Fix API: http://localhost:${PORT}/quick-fix/*`);
  console.log(`📈 Stats: http://localhost:${PORT}/stats`);
});

// 優雅關閉
process.on('SIGTERM', () => {
  console.log('🛑 Auto-Remediation Service shutting down...');
  server.close(() => {
    console.log('✅ Auto-Remediation Service stopped');
    process.exit(0);
  });
});

export default app;