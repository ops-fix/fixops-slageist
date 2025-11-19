/**
 * 全自動化 GitOps 引擎
 * 實現端到端的自動化工作流：掃描 → 分析 → 修復 → 部署 → 驗證
 */

import { Pool } from 'pg';
import { Octokit } from '@octokit/rest';

export interface AutomationRule {
  id: string;
  name: string;
  trigger: 'code_change' | 'schedule' | 'security_alert' | 'quality_threshold' | 'manual';
  conditions: AutomationCondition[];
  actions: AutomationAction[];
  enabled: boolean;
  priority: number;
}

export interface AutomationCondition {
  type: 'security_score' | 'quality_grade' | 'file_pattern' | 'branch_name' | 'author';
  operator: 'less_than' | 'greater_than' | 'equals' | 'contains' | 'matches';
  value: string | number;
}

export interface AutomationAction {
  type: 'scan' | 'fix' | 'test' | 'deploy' | 'notify' | 'create_issue' | 'create_pr';
  config: ActionConfig;
  retries?: number;
  timeout?: number;
}

export interface ActionConfig {
  repository?: string;
  branch?: string;
  title?: string;
  body?: string;
  reviewers?: string[];
  labels?: string[];
  files?: string[];
  command?: string;
  environment?: string;
  [key: string]: unknown;
}

export interface EventData {
  type: string;
  repository: string;
  branch: string;
  author: string;
  timestamp: string;
  files?: string[];
  data: Record<string, unknown>;
}

export interface ScanResult {
  type: 'security' | 'quality' | 'dependency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line?: number;
  message: string;
  rule?: string;
  data?: Record<string, unknown>;
}

export interface SecurityIssue {
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  file: string;
  line?: number;
  message: string;
  cwe?: string;
  rule?: string;
  code?: string; // 問題代碼片段
}

export interface QualityMetrics {
  complexity: number;
  duplication: number;
  coverage: number;
  maintainability: string;
  grade: string;
}

export interface ScanSummary {
  score: number;
  grade: string;
  totalIssues: number;
  criticalIssues: number;
}

export interface AutoFixConfig {
  fixType: 'security' | 'style' | 'dependencies';
  autoCommit?: boolean;
  strategy?: string;
}

export interface PullRequestConfig {
  title: string;
  body: string;
  reviewers?: string[];
  labels?: string[];
}

export interface ScanConfig {
  scanType: 'security' | 'quality' | 'dependency' | 'all';
  includeFiles?: string[];
  excludeFiles?: string[];
}

export interface TestConfig {
  testType: 'unit' | 'integration' | 'security' | 'all';
  coverage?: boolean;
}

export interface DeployConfig {
  environment: 'staging' | 'production';
  strategy?: 'blue-green' | 'canary' | 'rolling';
}

export interface IssueConfig {
  title: string;
  body: string;
  labels?: string[];
  assignees?: string[];
}

export interface ComprehensiveScanResult {
  summary: ScanSummary;
  security: SecurityIssue[];
  quality: QualityMetrics;
  issues: ScanResult[];
}

export type NewActionConfig =
  | AutoFixConfig
  | PullRequestConfig
  | ScanConfig
  | TestConfig
  | DeployConfig
  | IssueConfig;

export interface AutoFixSuggestion {
  file: string;
  line: number;
  original: string;
  fixed: string;
  confidence: number;
  reasoning: string;
  type: 'security' | 'performance' | 'style' | 'bug' | 'refactor';
}

export interface AutomationExecution {
  id: string;
  rule_id: string;
  ruleId?: string; // 兼容性別名
  event_id: string;
  repository: string;
  branch: string;
  trigger: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'cancelled' | 'completed';
  started_at: Date;
  completed_at?: Date;
  startTime?: Date;
  endTime?: Date;
  output?: ExecutionOutput;
  error?: string;
  retries: number;
  scanResults?: ScanResult[];
  steps?: ExecutionStep[];
  results?: ExecutionResults;
}

export interface ExecutionStep {
  name: string;
  action?: string;
  status: 'pending' | 'running' | 'success' | 'failed' | 'completed';
  startTime?: Date;
  endTime?: Date;
  output?: string;
  error?: string;
}

export interface ExecutionResults {
  scanResults?: ComprehensiveScanResult | Record<string, unknown>;
  fixesApplied?: AutoFixSuggestion[];
  prCreated?: string;
  [key: string]: unknown;
}

export interface ExecutionOutput {
  message: string;
  details?: Record<string, unknown>;
  artifacts?: string[];
}

export interface AutomationResults {
  scanResults?: Record<string, unknown>;
  fixesApplied?: AutoFixSuggestion[];
  testsRun?: number;
  testsPassed?: number;
  deploymentStatus?: string;
  prCreated?: string;
  issuesCreated?: string[];
}

export class AutomationEngine {
  private pool: Pool;
  private github: Octokit;
  private redis: {
    get: (key: string) => Promise<string | null>;
    set: (key: string, value: string) => Promise<void>;
    publish: (channel: string, message: string) => Promise<void>;
  };
  private rules: Map<string, AutomationRule>;

  constructor(
    pool: Pool,
    redis: {
      get: (key: string) => Promise<string | null>;
      set: (key: string, value: string) => Promise<void>;
      publish: (channel: string, message: string) => Promise<void>;
    },
    githubToken: string
  ) {
    this.pool = pool;
    this.redis = redis;
    this.github = new Octokit({ auth: githubToken });
    this.rules = new Map();
  }

  private async initDatabase() {
    // 創建自動化相關表
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS automation_rules (
        id VARCHAR(36) PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        trigger VARCHAR(50) NOT NULL,
        conditions JSONB NOT NULL,
        actions JSONB NOT NULL,
        enabled BOOLEAN DEFAULT true,
        priority INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS automation_executions (
        id VARCHAR(36) PRIMARY KEY,
        rule_id VARCHAR(36) NOT NULL,
        repository VARCHAR(255) NOT NULL,
        branch VARCHAR(255) NOT NULL,
        trigger_event VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        steps JSONB NOT NULL DEFAULT '[]',
        results JSONB NOT NULL DEFAULT '{}',
        start_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        end_time TIMESTAMP,
        FOREIGN KEY (rule_id) REFERENCES automation_rules(id)
      )
    `);
  }

  private async loadRules() {
    // 載入默認自動化規則
    const defaultRules: AutomationRule[] = [
      {
        id: 'auto-security-fix',
        name: '自動安全修復',
        trigger: 'code_change',
        conditions: [{ type: 'security_score', operator: 'less_than', value: 70 }],
        actions: [
          { type: 'scan', config: { scanType: 'security' } },
          { type: 'fix', config: { fixType: 'security', autoCommit: true } },
          { type: 'test', config: { testType: 'security' } },
          { type: 'create_pr', config: { title: '🔒 自動安全修復', reviewers: ['security-team'] } },
        ],
        enabled: true,
        priority: 1,
      },
      {
        id: 'auto-quality-improvement',
        name: '代碼質量自動改善',
        trigger: 'code_change',
        conditions: [{ type: 'quality_grade', operator: 'less_than', value: 'C' }],
        actions: [
          { type: 'scan', config: { scanType: 'quality' } },
          { type: 'fix', config: { fixType: 'style', autoCommit: false } },
          {
            type: 'create_issue',
            config: { title: '代碼質量改善建議', labels: ['quality', 'enhancement'] },
          },
        ],
        enabled: true,
        priority: 2,
      },
      {
        id: 'auto-dependency-update',
        name: '依賴自動更新',
        trigger: 'schedule',
        conditions: [],
        actions: [
          { type: 'scan', config: { scanType: 'dependencies' } },
          { type: 'fix', config: { fixType: 'dependencies', autoCommit: true } },
          { type: 'test', config: { testType: 'integration' } },
          { type: 'create_pr', config: { title: '📦 依賴版本更新', reviewers: ['maintainers'] } },
        ],
        enabled: true,
        priority: 3,
      },
    ];

    for (const rule of defaultRules) {
      await this.saveRule(rule);
      this.rules.set(rule.id, rule);
    }
  }

  private async startEventListener() {
    // 監聽 Redis 事件
    // 注意：簡化版 redis 客戶端不支持 subscriber 模式
    // 使用輪詢方式監聽事件
    setInterval(async () => {
      try {
        const events = await this.redis.get('github-events');
        if (events) {
          const eventList = JSON.parse(events);
          for (const event of eventList) {
            await this.processEvent(event);
          }
          // 清空已處理的事件
          await this.redis.set('github-events', JSON.stringify([]));
        }
      } catch (error) {
        console.error('事件監聽錯誤:', error);
      }
    }, 5000); // 每 5 秒檢查一次

    // 同時監聽掃描完成事件
    setInterval(async () => {
      try {
        const scanEvents = await this.redis.get('code-scan-events');
        if (scanEvents) {
          const eventList = JSON.parse(scanEvents);
          for (const event of eventList) {
            if (event.type === 'scan_completed') {
              await this.processScanResults(event);
            }
          }
          // 清空已處理的事件
          await this.redis.set('code-scan-events', JSON.stringify([]));
        }
      } catch (error) {
        console.error('掃描事件監聽錯誤:', error);
      }
    }, 5000);

    // 定時任務（每小時檢查一次）
    setInterval(
      () => {
        this.executeScheduledTasks();
      },
      60 * 60 * 1000
    );
  }

  /**
   * 處理觸發事件
   */
  private async processEvent(event: EventData): Promise<void> {
    console.log(`🎯 處理事件: ${event.type} for ${event.repository}`);

    // 根據事件類型找到匹配的規則
    const matchingRules = Array.from(this.rules.values())
      .filter(rule => rule.enabled && this.matchesTrigger(rule, event))
      .sort((a, b) => a.priority - b.priority);

    for (const rule of matchingRules) {
      if (await this.evaluateConditions(rule, event)) {
        await this.executeRule(rule, event);
      }
    }
  }

  private matchesTrigger(rule: AutomationRule, event: EventData): boolean {
    switch (rule.trigger) {
      case 'code_change':
        return ['push', 'pull_request'].includes(event.type);
      case 'security_alert':
        return event.type === 'security_alert';
      default:
        return false;
    }
  }

  private async evaluateConditions(rule: AutomationRule, event: EventData): Promise<boolean> {
    for (const condition of rule.conditions) {
      if (!(await this.evaluateCondition(condition, event))) {
        return false;
      }
    }
    return true;
  }

  private async evaluateCondition(
    condition: AutomationCondition,
    event: EventData
  ): Promise<boolean> {
    // 獲取相關數據來評估條件
    switch (condition.type) {
      case 'security_score': {
        const securityScore = await this.getSecurityScore(event.repository);
        return this.compareValues(securityScore, condition.operator, condition.value);
      }

      case 'quality_grade': {
        const qualityGrade = await this.getQualityGrade(event.repository);
        return this.compareGrades(qualityGrade, condition.operator, condition.value);
      }

      case 'file_pattern':
        return event.files?.some((file: string) =>
          this.matchPattern(file, condition.value as string)
        );

      default:
        return true;
    }
  }

  /**
   * 執行自動化規則
   */
  private async executeRule(rule: AutomationRule, event: EventData): Promise<string> {
    const executionId = this.generateId();
    const execution: AutomationExecution = {
      id: executionId,
      rule_id: rule.id,
      ruleId: rule.id,
      event_id: `event_${Date.now()}`,
      repository: event.repository,
      branch: event.branch || 'main',
      trigger: event.type,
      status: 'pending',
      started_at: new Date(),
      startTime: new Date(),
      retries: 0,
      steps: [],
      results: {},
    };

    console.log(`🚀 執行自動化規則: ${rule.name} (${executionId})`);

    try {
      execution.status = 'running';
      await this.saveExecution(execution);

      // 依序執行所有動作
      for (const action of rule.actions) {
        const step = await this.executeAction(action, execution);
        execution.steps.push(step);

        if (step.status === 'failed') {
          execution.status = 'failed';
          break;
        }
      }

      if (execution.status === 'running') {
        execution.status = 'completed';
      }
    } catch (error) {
      execution.status = 'failed';
      console.error(`❌ 規則執行失敗: ${rule.name}`, error);
    } finally {
      execution.endTime = new Date();
      await this.saveExecution(execution);
    }

    return executionId;
  }

  /**
   * 執行單個動作
   */
  private async executeAction(
    action: AutomationAction,
    execution: AutomationExecution
  ): Promise<ExecutionStep> {
    const step: ExecutionStep = {
      name: action.type,
      action: action.type,
      status: 'running',
      startTime: new Date(),
    };

    try {
      console.log(`  🔧 執行動作: ${action.type}`);

      switch (action.type) {
        case 'scan':
          step.output = await this.executeScan(action.config, execution);
          break;

        case 'fix': {
          const config = action.config as Record<string, unknown>;
          if (config.fixType) {
            step.output = JSON.stringify(
              await this.executeAutoFix(config as unknown as AutoFixConfig, execution)
            );
          } else {
            step.output = 'Invalid auto-fix configuration';
          }
          break;
        }

        case 'test':
          step.output = await this.executeTests(action.config, execution);
          break;

        case 'deploy':
          step.output = await this.executeDeploy(action.config, execution);
          break;

        case 'create_pr': {
          const prConfig = action.config as Record<string, unknown>;
          if (prConfig.title && prConfig.body) {
            step.output = await this.createPullRequest(
              prConfig as unknown as PullRequestConfig,
              execution
            );
          } else {
            step.output = 'Invalid PR configuration';
          }
          break;
        }

        case 'create_issue':
          step.output = await this.createIssue(action.config, execution);
          break;

        case 'notify':
          step.output = await this.sendNotification(action.config, execution);
          break;
      }

      step.status = 'completed';
    } catch (error) {
      step.status = 'failed';
      step.error = error instanceof Error ? error.message : String(error);
      console.error(`  ❌ 動作執行失敗: ${action.type}`, error);
    } finally {
      step.endTime = new Date();
    }

    return step;
  }

  /**
   * 自動修復實現
   */
  private async executeAutoFix(
    config: AutoFixConfig,
    execution: AutomationExecution
  ): Promise<AutoFixSuggestion[]> {
    const { fixType, autoCommit = false } = config;
    const fixes: AutoFixSuggestion[] = [];

    console.log(`    🔨 開始自動修復: ${fixType}`);

    // 獲取掃描結果
    const scanResults = execution.results.scanResults;
    if (!scanResults) {
      throw new Error('No scan results available for auto-fix');
    }

    // 類型保護檢查：確保 scanResults 是 ComprehensiveScanResult
    const isComprehensiveScanResult = (obj: unknown): obj is ComprehensiveScanResult => {
      return (
        typeof obj === 'object' &&
        obj !== null &&
        'summary' in obj &&
        'security' in obj &&
        'quality' in obj
      );
    };

    const comprehensiveScanResults = isComprehensiveScanResult(scanResults) ? scanResults : null;

    switch (fixType) {
      case 'security':
        if (comprehensiveScanResults?.security) {
          fixes.push(...(await this.generateSecurityFixes(comprehensiveScanResults.security)));
        }
        break;

      case 'style':
        if (comprehensiveScanResults?.quality) {
          fixes.push(...(await this.generateStyleFixes(comprehensiveScanResults.quality)));
        }
        break;

      case 'dependencies':
        fixes.push(...(await this.generateDependencyFixes()));
        break;
    }

    // 應用修復
    const appliedFixes = [];
    for (const fix of fixes) {
      if (fix.confidence > 0.8) {
        // 只應用高信心度的修復
        await this.applyFix(fix, execution);
        appliedFixes.push(fix);
      }
    }

    // 自動提交（如果啟用）
    if (autoCommit && appliedFixes.length > 0) {
      await this.commitFixes(appliedFixes, execution);
    }

    execution.results.fixesApplied = appliedFixes;

    return appliedFixes;
  }

  /**
   * 生成安全修復建議
   */
  private async generateSecurityFixes(
    securityIssues: SecurityIssue[]
  ): Promise<AutoFixSuggestion[]> {
    const fixes: AutoFixSuggestion[] = [];

    for (const issue of securityIssues) {
      switch (issue.type) {
        case 'SQL Injection':
          fixes.push({
            file: issue.file,
            line: issue.line,
            original: issue.code,
            fixed: this.fixSqlInjection(issue.code),
            confidence: 0.9,
            reasoning: '使用參數化查詢防止 SQL 注入',
            type: 'security',
          });
          break;

        case 'Hardcoded Secret':
          fixes.push({
            file: issue.file,
            line: issue.line,
            original: issue.code,
            fixed: this.fixHardcodedSecret(issue.code),
            confidence: 0.95,
            reasoning: '將硬編碼敏感資訊移至環境變數',
            type: 'security',
          });
          break;
      }
    }

    return fixes;
  }

  private fixSqlInjection(code: string): string {
    // 簡單的 SQL 注入修復範例
    return code
      .replace(/query\(`([^`]+)\${([^}]+)}/g, 'query(`$1$${$2 + 1}`, [$2')
      .replace(/query\('([^']+)' \+ /g, "query('$1$1', [");
  }

  private fixHardcodedSecret(code: string): string {
    // 硬編碼敏感資訊修復
    return code.replace(
      /(password|secret|key|token)\s*[:=]\s*['"`]([^'"`]+)['"`]/gi,
      '$1: process.env.$1.toUpperCase()'
    );
  }

  /**
   * 創建 Pull Request
   */
  private async createPullRequest(
    config: PullRequestConfig,
    execution: AutomationExecution
  ): Promise<string> {
    const { title, body, reviewers = [] } = config;
    const [owner, repo] = execution.repository.split('/');

    const branchName = `auto-fix/${execution.id}`;
    const defaultBody = this.generatePRDescription(execution);

    const pr = await this.github.rest.pulls.create({
      owner,
      repo,
      title: title || '🤖 自動化修復',
      body: body || defaultBody,
      head: branchName,
      base: execution.branch,
    });

    // 添加審核者
    if (reviewers.length > 0) {
      await this.github.rest.pulls.requestReviewers({
        owner,
        repo,
        pull_number: pr.data.number,
        reviewers,
      });
    }

    execution.results.prCreated = pr.data.html_url;

    return pr.data.html_url;
  }

  private generatePRDescription(execution: AutomationExecution): string {
    const fixes = execution.results.fixesApplied || [];
    const scanResults = execution.results.scanResults || {};

    // 類型保護檢查
    const isComprehensiveScanResult = (obj: unknown): obj is ComprehensiveScanResult => {
      return (
        typeof obj === 'object' &&
        obj !== null &&
        'summary' in obj &&
        'security' in obj &&
        'quality' in obj
      );
    };

    const comprehensiveScanResults = isComprehensiveScanResult(scanResults) ? scanResults : null;

    return `
## 🤖 自動化修復報告

**執行 ID**: ${execution.id}  
**觸發事件**: ${execution.trigger}  
**執行時間**: ${execution.startTime.toISOString()}

### 📊 掃描結果
- **安全評分**: ${comprehensiveScanResults?.summary?.score || 'N/A'}/100
- **質量等級**: ${comprehensiveScanResults?.summary?.grade || 'N/A'}

### 🔧 應用的修復 (${fixes.length})
${fixes
  .map(
    fix => `
- **${fix.type}**: ${fix.reasoning}
  - 文件: \`${fix.file}\`
  - 行數: ${fix.line}
  - 信心度: ${(fix.confidence * 100).toFixed(1)}%
`
  )
  .join('')}

### ✅ 自動化步驟
${execution.steps
  .map(
    step => `
- [${step.status === 'completed' ? 'x' : ' '}] ${step.action}
`
  )
  .join('')}

---
*此 PR 由 GitOps Autopilot 自動生成*
    `.trim();
  }

  // 輔助方法
  private async saveRule(rule: AutomationRule) {
    await this.pool.query(
      'INSERT INTO automation_rules (id, name, trigger, conditions, actions, enabled, priority) VALUES ($1, $2, $3, $4, $5, $6, $7) ON CONFLICT (id) DO UPDATE SET name = $2, trigger = $3, conditions = $4, actions = $5, enabled = $6, priority = $7',
      [
        rule.id,
        rule.name,
        rule.trigger,
        JSON.stringify(rule.conditions),
        JSON.stringify(rule.actions),
        rule.enabled,
        rule.priority,
      ]
    );
  }

  private async saveExecution(execution: AutomationExecution) {
    await this.pool.query(
      'INSERT INTO automation_executions (id, rule_id, repository, branch, trigger_event, status, steps, results, start_time, end_time) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) ON CONFLICT (id) DO UPDATE SET status = $6, steps = $7, results = $8, end_time = $10',
      [
        execution.id,
        execution.ruleId,
        execution.repository,
        execution.branch,
        execution.trigger,
        execution.status,
        JSON.stringify(execution.steps),
        JSON.stringify(execution.results),
        execution.startTime,
        execution.endTime,
      ]
    );
  }

  private generateId(): string {
    return 'auto_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
  }

  // 占位符方法 - 需要具體實現
  private async getSecurityScore(_repository: string): Promise<number> {
    return 85;
  }
  private async getQualityGrade(_repository: string): Promise<string> {
    return 'B';
  }
  private async executeScan(_config: unknown, _execution: unknown): Promise<string> {
    return JSON.stringify({});
  }
  private async executeTests(_config: unknown, _execution: unknown): Promise<string> {
    return JSON.stringify({});
  }
  private async executeDeploy(_config: unknown, _execution: unknown): Promise<string> {
    return JSON.stringify({});
  }
  private async createIssue(_config: unknown, _execution: unknown): Promise<string> {
    return JSON.stringify({});
  }
  private async sendNotification(_config: unknown, _execution: unknown): Promise<string> {
    return JSON.stringify({});
  }
  private async generateStyleFixes(_quality: unknown): Promise<AutoFixSuggestion[]> {
    return [];
  }
  private async generateDependencyFixes(): Promise<AutoFixSuggestion[]> {
    return [];
  }
  private async applyFix(_fix: AutoFixSuggestion, _execution: unknown): Promise<void> {}
  private async commitFixes(_fixes: AutoFixSuggestion[], _execution: unknown): Promise<void> {}
  private async processScanResults(_event: Record<string, unknown>): Promise<void> {}
  private async executeScheduledTasks(): Promise<void> {}
  private compareValues(_a: number, _op: string, _b: unknown): boolean {
    return true;
  }
  private compareGrades(_a: string, _op: string, _b: unknown): boolean {
    return true;
  }
  private matchPattern(_str: string, _pattern: string): boolean {
    return true;
  }
}
