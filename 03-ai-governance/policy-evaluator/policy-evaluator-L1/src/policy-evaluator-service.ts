#!/usr/bin/env node

/**
 * Policy Evaluator Service (L1)
 * 03-ai-governance/policy-evaluator - Port 3003
 *
 * 核心功能：
 * - AI驅動的策略評估
 * - 治理規則引擎
 * - 合規檢查與報告
 * - 自動策略建議
 */

import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = process.env.POLICY_EVALUATOR_PORT || 3003;

// Middleware
app.use(cors());
app.use(express.json());

// ==================== 類型定義 ====================

interface PolicyRule {
  id: string;
  name: string;
  category: 'security' | 'compliance' | 'quality' | 'naming' | 'architecture';
  severity: 'critical' | 'high' | 'medium' | 'low' | 'info';
  description: string;
  pattern?: string;
  condition: string;
  message: string;
  suggestion?: string;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

interface PolicyViolation {
  id: string;
  ruleId: string;
  ruleName: string;
  category: string;
  severity: string;
  message: string;
  suggestion?: string;
  location?: {
    file?: string;
    line?: number;
    column?: number;
    path?: string;
  };
  evidence?: any;
  confidence: number;
  timestamp: Date;
}

interface EvaluationRequest {
  target: {
    type: 'file' | 'directory' | 'config' | 'deployment' | 'code' | 'module';
    path?: string;
    content?: string;
    metadata?: any;
  };
  rules?: string[]; // 指定要檢查的規則ID
  context?: {
    environment?: string;
    tier?: string;
    module?: string;
  };
}

interface EvaluationResult {
  id: string;
  requestId?: string;
  target: EvaluationRequest['target'];
  summary: {
    totalRules: number;
    violationsFound: number;
    criticalCount: number;
    highCount: number;
    mediumCount: number;
    lowCount: number;
    complianceScore: number;
  };
  violations: PolicyViolation[];
  suggestions: string[];
  passed: boolean;
  evaluatedAt: Date;
  duration: number;
}

// ==================== Policy Evaluator 實現 ====================

class PolicyEvaluatorService {
  private rules = new Map<string, PolicyRule>();
  private evaluations = new Map<string, EvaluationResult>();

  constructor() {
    this.initializeDefaultRules();
  }

  private initializeDefaultRules() {
    // 安全策略規則
    const securityRules: Partial<PolicyRule>[] = [
      {
        id: 'sec-001',
        name: 'No Hardcoded Secrets',
        category: 'security',
        severity: 'critical',
        description: 'Detect hardcoded secrets in source code',
        pattern: '(password|secret|key|token)\\s*=\\s*["\'][^"\'\\s]+["\']',
        condition: 'contains_pattern',
        message: 'Hardcoded secret detected',
        suggestion: 'Use environment variables or secret management systems',
      },
      {
        id: 'sec-002',
        name: 'SQL Injection Prevention',
        category: 'security',
        severity: 'high',
        description: 'Prevent SQL injection vulnerabilities',
        pattern: 'SELECT\\s+.*\\s+FROM\\s+.*\\s*\\+\\s*["\']',
        condition: 'contains_pattern',
        message: 'Potential SQL injection vulnerability',
        suggestion: 'Use parameterized queries or ORM',
      },
      {
        id: 'sec-003',
        name: 'HTTPS Required',
        category: 'security',
        severity: 'high',
        description: 'Ensure HTTPS is used for external connections',
        pattern: 'http://(?!localhost|127\\.0\\.0\\.1)',
        condition: 'contains_pattern',
        message: 'HTTP connection to external service detected',
        suggestion: 'Use HTTPS for external API calls',
      },
    ];

    // 命名規範規則
    const namingRules: Partial<PolicyRule>[] = [
      {
        id: 'naming-001',
        name: 'Kebab Case Files',
        category: 'naming',
        severity: 'medium',
        description: 'Files should use kebab-case naming',
        pattern: '^[a-z0-9]+(-[a-z0-9]+)*\\.(ts|js|tsx|jsx|md|yml|yaml)$',
        condition: 'filename_matches',
        message: 'File name should use kebab-case',
        suggestion: 'Rename file to use kebab-case (lowercase with hyphens)',
      },
      {
        id: 'naming-002',
        name: 'PascalCase Classes',
        category: 'naming',
        severity: 'low',
        description: 'Class names should use PascalCase',
        pattern: 'class\\s+[A-Z][a-zA-Z0-9]*',
        condition: 'contains_pattern',
        message: 'Class name should use PascalCase',
        suggestion: 'Use PascalCase for class names (FirstLetterUppercase)',
      },
    ];

    // 架構規則
    const architectureRules: Partial<PolicyRule>[] = [
      {
        id: 'arch-001',
        name: 'Module ID Format',
        category: 'architecture',
        severity: 'high',
        description: 'Module IDs must follow domain.module@Lx format',
        pattern: '^[a-z-]+\\.[a-z-]+@L[1-5]$',
        condition: 'moduleId_matches',
        message: 'Invalid module ID format',
        suggestion: 'Use format: domain.module@Lx (e.g., core.identity@L1)',
      },
      {
        id: 'arch-002',
        name: 'Tier Directory Structure',
        category: 'architecture',
        severity: 'medium',
        description: 'Modules must have L1-L5 tier directories',
        condition: 'has_tier_structure',
        message: 'Missing tier directory structure',
        suggestion: 'Create module-L1/ through module-L5/ directories',
      },
    ];

    // 質量規則
    const qualityRules: Partial<PolicyRule>[] = [
      {
        id: 'quality-001',
        name: 'Error Handling Required',
        category: 'quality',
        severity: 'medium',
        description: 'Async functions should have error handling',
        pattern: 'async\\s+function[^}]*await[^}]*(?!try|catch)',
        condition: 'contains_pattern',
        message: 'Async function missing error handling',
        suggestion: 'Add try-catch blocks around await statements',
      },
      {
        id: 'quality-002',
        name: 'Console.log Prevention',
        category: 'quality',
        severity: 'low',
        description: 'Avoid console.log in production code',
        pattern: 'console\\.log\\s*\\(',
        condition: 'contains_pattern',
        message: 'console.log statement found',
        suggestion: 'Use proper logging library or remove debug statements',
      },
    ];

    // 合規規則
    const complianceRules: Partial<PolicyRule>[] = [
      {
        id: 'comp-001',
        name: 'License Header Required',
        category: 'compliance',
        severity: 'medium',
        description: 'Source files should have license headers',
        condition: 'has_license_header',
        message: 'Missing license header',
        suggestion: 'Add Apache 2.0 license header to source files',
      },
    ];

    // 註冊所有規則
    const allRules = [
      ...securityRules,
      ...namingRules,
      ...architectureRules,
      ...qualityRules,
      ...complianceRules,
    ];

    allRules.forEach(rule => {
      const completeRule: PolicyRule = {
        id: rule.id!,
        name: rule.name!,
        category: rule.category!,
        severity: rule.severity!,
        description: rule.description!,
        pattern: rule.pattern,
        condition: rule.condition!,
        message: rule.message!,
        suggestion: rule.suggestion,
        enabled: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      this.rules.set(completeRule.id, completeRule);
    });
  }

  // 評估策略
  async evaluatePolicies(request: EvaluationRequest): Promise<EvaluationResult> {
    const startTime = Date.now();
    const evaluationId = uuidv4();

    const violations: PolicyViolation[] = [];
    const suggestions: string[] = [];

    // 獲取要檢查的規則
    const rulesToCheck = request.rules
      ? (request.rules.map(id => this.rules.get(id)).filter(Boolean) as PolicyRule[])
      : Array.from(this.rules.values()).filter(rule => rule.enabled);

    // 執行每個規則的檢查
    for (const rule of rulesToCheck) {
      const ruleViolations = await this.checkRule(rule, request);
      violations.push(...ruleViolations);
    }

    // 計算合規分數
    const totalRules = rulesToCheck.length;
    const violationCount = violations.length;
    const complianceScore =
      totalRules > 0 ? Math.round(((totalRules - violationCount) / totalRules) * 100) : 100;

    // 生成建議
    const uniqueSuggestions = new Set<string>();
    violations.forEach(v => {
      if (v.suggestion) uniqueSuggestions.add(v.suggestion);
    });
    suggestions.push(...Array.from(uniqueSuggestions));

    // 統計違規嚴重性
    const criticalCount = violations.filter(v => v.severity === 'critical').length;
    const highCount = violations.filter(v => v.severity === 'high').length;
    const mediumCount = violations.filter(v => v.severity === 'medium').length;
    const lowCount = violations.filter(v => v.severity === 'low').length;

    const result: EvaluationResult = {
      id: evaluationId,
      target: request.target,
      summary: {
        totalRules,
        violationsFound: violationCount,
        criticalCount,
        highCount,
        mediumCount,
        lowCount,
        complianceScore,
      },
      violations,
      suggestions: suggestions.slice(0, 10), // 最多10條建議
      passed: criticalCount === 0 && highCount === 0, // 無嚴重違規才算通過
      evaluatedAt: new Date(),
      duration: Date.now() - startTime,
    };

    this.evaluations.set(evaluationId, result);
    return result;
  }

  // 檢查單個規則
  private async checkRule(
    rule: PolicyRule,
    request: EvaluationRequest
  ): Promise<PolicyViolation[]> {
    const violations: PolicyViolation[] = [];

    try {
      switch (rule.condition) {
        case 'contains_pattern':
          if (request.target.content && rule.pattern) {
            const matches = this.findPatternMatches(request.target.content, rule.pattern);
            matches.forEach((match, index) => {
              violations.push(this.createViolation(rule, match, request));
            });
          }
          break;

        case 'filename_matches':
          if (request.target.path && rule.pattern) {
            const filename = request.target.path.split('/').pop() || '';
            if (!new RegExp(rule.pattern).test(filename)) {
              violations.push(
                this.createViolation(
                  rule,
                  {
                    text: filename,
                    line: 0,
                    column: 0,
                  },
                  request
                )
              );
            }
          }
          break;

        case 'moduleId_matches':
          if (request.target.metadata?.moduleId && rule.pattern) {
            if (!new RegExp(rule.pattern).test(request.target.metadata.moduleId)) {
              violations.push(
                this.createViolation(
                  rule,
                  {
                    text: request.target.metadata.moduleId,
                    line: 0,
                    column: 0,
                  },
                  request
                )
              );
            }
          }
          break;

        case 'has_tier_structure':
          // 檢查是否有L1-L5目錄結構
          if (request.target.type === 'module') {
            // 模擬檢查 - 實際實現需要檢查文件系統
            const hasTierStructure = request.target.metadata?.hasTierStructure ?? false;
            if (!hasTierStructure) {
              violations.push(
                this.createViolation(
                  rule,
                  {
                    text: 'missing tier structure',
                    line: 0,
                    column: 0,
                  },
                  request
                )
              );
            }
          }
          break;

        case 'has_license_header':
          if (request.target.content) {
            const hasLicense =
              request.target.content.includes('Licensed under') ||
              request.target.content.includes('Apache License') ||
              request.target.content.includes('MIT License');
            if (!hasLicense) {
              violations.push(
                this.createViolation(
                  rule,
                  {
                    text: 'no license header',
                    line: 1,
                    column: 1,
                  },
                  request
                )
              );
            }
          }
          break;
      }
    } catch (error) {
      console.error(`Error checking rule ${rule.id}:`, error);
    }

    return violations;
  }

  // 查找模式匹配
  private findPatternMatches(
    content: string,
    pattern: string
  ): Array<{ text: string; line: number; column: number }> {
    const matches: Array<{ text: string; line: number; column: number }> = [];
    const lines = content.split('\n');
    const regex = new RegExp(pattern, 'gi');

    lines.forEach((line, lineIndex) => {
      let match;
      while ((match = regex.exec(line)) !== null) {
        matches.push({
          text: match[0],
          line: lineIndex + 1,
          column: match.index + 1,
        });
      }
      regex.lastIndex = 0; // 重置regex狀態
    });

    return matches;
  }

  // 創建違規記錄
  private createViolation(
    rule: PolicyRule,
    match: { text: string; line: number; column: number },
    request: EvaluationRequest
  ): PolicyViolation {
    return {
      id: uuidv4(),
      ruleId: rule.id,
      ruleName: rule.name,
      category: rule.category,
      severity: rule.severity,
      message: rule.message,
      suggestion: rule.suggestion,
      location: {
        file: request.target.path,
        line: match.line,
        column: match.column,
        path: request.target.path,
      },
      evidence: {
        text: match.text,
        context: request.target.type,
      },
      confidence: 0.9, // 基於模式匹配的高信心度
      timestamp: new Date(),
    };
  }

  // 獲取所有規則
  getAllRules(): PolicyRule[] {
    return Array.from(this.rules.values());
  }

  // 獲取規則按類別
  getRulesByCategory(category: string): PolicyRule[] {
    return Array.from(this.rules.values()).filter(rule => rule.category === category);
  }

  // 獲取評估結果
  getEvaluation(evaluationId: string): EvaluationResult | undefined {
    return this.evaluations.get(evaluationId);
  }

  // 創建新規則
  createRule(rule: Partial<PolicyRule>): PolicyRule {
    const newRule: PolicyRule = {
      id: rule.id || uuidv4(),
      name: rule.name || 'Unnamed Rule',
      category: rule.category || 'quality',
      severity: rule.severity || 'medium',
      description: rule.description || '',
      pattern: rule.pattern,
      condition: rule.condition || 'contains_pattern',
      message: rule.message || 'Policy violation detected',
      suggestion: rule.suggestion,
      enabled: rule.enabled ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.rules.set(newRule.id, newRule);
    return newRule;
  }

  // 更新規則
  updateRule(ruleId: string, updates: Partial<PolicyRule>): PolicyRule | null {
    const rule = this.rules.get(ruleId);
    if (!rule) return null;

    const updatedRule = {
      ...rule,
      ...updates,
      id: rule.id, // 不允許修改ID
      updatedAt: new Date(),
    };

    this.rules.set(ruleId, updatedRule);
    return updatedRule;
  }

  // 獲取統計信息
  getStats() {
    const rules = Array.from(this.rules.values());
    const evaluations = Array.from(this.evaluations.values());

    const rulesByCategory = rules.reduce(
      (acc, rule) => {
        acc[rule.category] = (acc[rule.category] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    const rulesBySeverity = rules.reduce(
      (acc, rule) => {
        acc[rule.severity] = (acc[rule.severity] || 0) + 1;
        return acc;
      },
      {} as Record<string, number>
    );

    return {
      totalRules: rules.length,
      enabledRules: rules.filter(r => r.enabled).length,
      totalEvaluations: evaluations.length,
      rulesByCategory,
      rulesBySeverity,
      averageComplianceScore: this.calculateAverageComplianceScore(evaluations),
      timestamp: new Date().toISOString(),
    };
  }

  private calculateAverageComplianceScore(evaluations: EvaluationResult[]): number {
    if (evaluations.length === 0) return 100;

    const totalScore = evaluations.reduce((sum, eval) => sum + eval.summary.complianceScore, 0);
    return Math.round(totalScore / evaluations.length);
  }
}

// ==================== 路由設置 ====================

const policyService = new PolicyEvaluatorService();

// 健康檢查
app.get('/health', (req, res) => {
  const stats = policyService.getStats();
  res.json({
    status: 'healthy',
    service: 'Policy Evaluator',
    port: PORT,
    stats,
    timestamp: new Date().toISOString(),
  });
});

// 策略評估
app.post('/evaluate', async (req, res) => {
  try {
    const request: EvaluationRequest = req.body;
    const result = await policyService.evaluatePolicies(request);
    res.json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 快速代碼檢查
app.post('/check/code', async (req, res) => {
  try {
    const { content, filename } = req.body;
    const request: EvaluationRequest = {
      target: {
        type: 'file',
        path: filename || 'unknown.ts',
        content,
      },
      rules: ['sec-001', 'sec-002', 'quality-001', 'quality-002'], // 基本代碼檢查規則
    };

    const result = await policyService.evaluatePolicies(request);
    res.json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 模組檢查
app.post('/check/module', async (req, res) => {
  try {
    const { moduleId, path, hasTierStructure } = req.body;
    const request: EvaluationRequest = {
      target: {
        type: 'module',
        path,
        metadata: { moduleId, hasTierStructure },
      },
      rules: ['arch-001', 'arch-002'], // 架構規則
    };

    const result = await policyService.evaluatePolicies(request);
    res.json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 文件名檢查
app.post('/check/filename', async (req, res) => {
  try {
    const { filepath } = req.body;
    const request: EvaluationRequest = {
      target: {
        type: 'file',
        path: filepath,
      },
      rules: ['naming-001'], // 命名規則
    };

    const result = await policyService.evaluatePolicies(request);
    res.json({ result });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 規則管理
app.get('/rules', (req, res) => {
  const { category, severity, enabled } = req.query;
  let rules = policyService.getAllRules();

  // 過濾
  if (category) rules = rules.filter(r => r.category === category);
  if (severity) rules = rules.filter(r => r.severity === severity);
  if (enabled !== undefined) rules = rules.filter(r => r.enabled === (enabled === 'true'));

  res.json({ rules, count: rules.length });
});

app.get('/rules/:ruleId', (req, res) => {
  const rule = policyService.getAllRules().find(r => r.id === req.params.ruleId);
  if (!rule) {
    return res.status(404).json({ error: 'Rule not found' });
  }
  res.json({ rule });
});

app.post('/rules', (req, res) => {
  try {
    const rule = policyService.createRule(req.body);
    res.status(201).json({ rule });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.put('/rules/:ruleId', (req, res) => {
  try {
    const rule = policyService.updateRule(req.params.ruleId, req.body);
    if (!rule) {
      return res.status(404).json({ error: 'Rule not found' });
    }
    res.json({ rule });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// 評估結果
app.get('/evaluations/:evaluationId', (req, res) => {
  const evaluation = policyService.getEvaluation(req.params.evaluationId);
  if (!evaluation) {
    return res.status(404).json({ error: 'Evaluation not found' });
  }
  res.json({ evaluation });
});

// 統計信息
app.get('/stats', (req, res) => {
  const stats = policyService.getStats();
  res.json({ stats });
});

// 規則類別
app.get('/categories', (req, res) => {
  const rules = policyService.getAllRules();
  const categories = Array.from(new Set(rules.map(r => r.category)));
  res.json({ categories });
});

// ==================== 服務器啟動 ====================

const server = app.listen(PORT, () => {
  console.log(`🛡️  Policy Evaluator Service running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
  console.log(`🔍 Evaluate API: http://localhost:${PORT}/evaluate`);
  console.log(`📋 Rules API: http://localhost:${PORT}/rules`);
  console.log(`📈 Stats: http://localhost:${PORT}/stats`);
});

// 優雅關閉
process.on('SIGTERM', () => {
  console.log('🛑 Policy Evaluator Service shutting down...');
  server.close(() => {
    console.log('✅ Policy Evaluator Service stopped');
    process.exit(0);
  });
});

export default app;
