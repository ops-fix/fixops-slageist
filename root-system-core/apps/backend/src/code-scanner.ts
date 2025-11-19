/**
 * 代碼掃描模組 - Code Scanner Module
 * 提供代碼質量分析、安全掃描、架構檢查等功能
 */

import { Pool } from 'pg';

interface RedisClient {
  isReady?: boolean;
  publish(channel: string, message: string): Promise<number>;
}

export interface ScanResult {
  id: string;
  repository: string;
  branch?: string;
  scanType: 'quality' | 'security' | 'architecture' | 'full';
  status: 'pending' | 'running' | 'completed' | 'failed';
  results: {
    quality?: QualityMetrics;
    security?: SecurityIssue[];
    architecture?: ArchitectureAnalysis;
    summary: ScanSummary;
  };
  createdAt: Date;
  completedAt?: Date;
}

export interface QualityMetrics {
  linesOfCode: number;
  complexity: number;
  maintainability: number;
  testCoverage: number;
  codeSmells: CodeSmell[];
  duplications: number;
}

export interface SecurityIssue {
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  description: string;
  file: string;
  line: number;
  suggestion: string;
}

export interface ArchitectureAnalysis {
  modules: number;
  dependencies: DependencyInfo[];
  circularDependencies: string[];
  suggestions: string[];
}

export interface DependencyInfo {
  name: string;
  version: string;
  type: 'production' | 'development';
  vulnerabilities?: number;
}

export interface CodeSmell {
  type: string;
  severity: 'minor' | 'major' | 'critical';
  file: string;
  line: number;
  description: string;
}

export interface ScanSummary {
  score: number; // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'F';
  issues: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
  recommendations: string[];
}

export class CodeScanner {
  private pool: Pool;
  private redisClient: RedisClient | null;

  constructor(pool: Pool, redisClient: RedisClient | null) {
    this.pool = pool;
    this.redisClient = redisClient;
    this.initTables();
  }

  private async initTables() {
    // 創建掃描結果表
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS code_scans (
        id VARCHAR(36) PRIMARY KEY,
        repository VARCHAR(255) NOT NULL,
        branch VARCHAR(255),
        scan_type VARCHAR(50) NOT NULL,
        status VARCHAR(50) NOT NULL DEFAULT 'pending',
        results JSONB,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        completed_at TIMESTAMP,
        github_url TEXT,
        requester VARCHAR(255)
      )
    `);
  }

  /**
   * 啟動代碼掃描
   */
  async startScan(options: {
    repository: string;
    branch?: string;
    scanType: 'quality' | 'security' | 'architecture' | 'full';
    githubUrl?: string;
    requester?: string;
  }): Promise<ScanResult> {
    const scanId = this.generateScanId();
    const scanRecord: ScanResult = {
      id: scanId,
      repository: options.repository,
      branch: options.branch || 'main',
      scanType: options.scanType,
      status: 'pending',
      results: {
        summary: {
          score: 0,
          grade: 'F',
          issues: { critical: 0, high: 0, medium: 0, low: 0 },
          recommendations: [],
        },
      },
      createdAt: new Date(),
    };

    // 保存到資料庫
    await this.pool.query(
      'INSERT INTO code_scans (id, repository, branch, scan_type, status, results, github_url, requester) VALUES ($1, $2, $3, $4, $5, $6, $7, $8)',
      [
        scanId,
        options.repository,
        options.branch,
        options.scanType,
        'pending',
        JSON.stringify(scanRecord.results),
        options.githubUrl,
        options.requester,
      ]
    );

    // 發布到事件總線，讓 FixOpsSLAgeist 感知
    if (this.redisClient?.isReady) {
      await this.redisClient.publish(
        'code-scan-events',
        JSON.stringify({
          type: 'scan_started',
          scanId,
          repository: options.repository,
          scanType: options.scanType,
        })
      );
    }

    // 異步執行掃描
    this.performScan(scanId, options).catch(error => {
      console.error(`Scan ${scanId} failed:`, error);
      this.updateScanStatus(scanId, 'failed');
    });

    return scanRecord;
  }

  /**
   * 執行實際掃描
   */
  private async performScan(
    scanId: string,
    options: { scanType: string; repository: string; branch?: string }
  ): Promise<void> {
    // 更新狀態為運行中
    await this.updateScanStatus(scanId, 'running');

    try {
      const results: {
        summary?: ScanSummary;
        quality?: QualityMetrics;
        security?: SecurityIssue[];
        architecture?: ArchitectureAnalysis;
      } = {};

      // 根據掃描類型執行不同的分析
      switch (options.scanType) {
        case 'quality':
          results.quality = await this.analyzeCodeQuality(options.repository);
          break;
        case 'security':
          results.security = await this.analyzeCodeSecurity(options.repository);
          break;
        case 'architecture':
          results.architecture = await this.analyzeArchitecture(options.repository);
          break;
        case 'full':
          results.quality = await this.analyzeCodeQuality(options.repository);
          results.security = await this.analyzeCodeSecurity(options.repository);
          results.architecture = await this.analyzeArchitecture(options.repository);
          break;
      }

      // 計算總體評分
      results.summary = this.calculateSummary(results);

      // 更新結果
      await this.pool.query(
        'UPDATE code_scans SET status = $1, results = $2, completed_at = $3 WHERE id = $4',
        ['completed', JSON.stringify(results), new Date(), scanId]
      );

      // 發布完成事件
      if (this.redisClient?.isReady) {
        await this.redisClient.publish(
          'code-scan-events',
          JSON.stringify({
            type: 'scan_completed',
            scanId,
            score: results.summary.score,
            grade: results.summary.grade,
          })
        );
      }
    } catch (error) {
      console.error(`Scan ${scanId} execution failed:`, error);
      await this.updateScanStatus(scanId, 'failed');
    }
  }

  /**
   * 代碼質量分析
   */
  private async analyzeCodeQuality(_repository: string): Promise<QualityMetrics> {
    // 這裡實現基本的代碼質量分析
    // 可以集成 ESLint, SonarJS, 等工具

    return {
      linesOfCode: Math.floor(Math.random() * 10000) + 1000,
      complexity: Math.floor(Math.random() * 20) + 5,
      maintainability: Math.floor(Math.random() * 40) + 60,
      testCoverage: Math.floor(Math.random() * 60) + 40,
      codeSmells: [
        {
          type: 'Long Method',
          severity: 'major',
          file: 'src/index.ts',
          line: 45,
          description: '方法過長，建議拆分',
        },
      ],
      duplications: Math.floor(Math.random() * 10),
    };
  }

  /**
   * 安全分析
   */
  private async analyzeCodeSecurity(_repository: string): Promise<SecurityIssue[]> {
    // 這裡可以集成 Semgrep, Bandit, 等安全掃描工具

    const mockIssues: SecurityIssue[] = [
      {
        severity: 'high',
        type: 'SQL Injection',
        description: '存在 SQL 注入風險',
        file: 'src/database.ts',
        line: 23,
        suggestion: '使用參數化查詢',
      },
      {
        severity: 'medium',
        type: 'Hardcoded Secret',
        description: '硬編碼的敏感資訊',
        file: 'src/config.ts',
        line: 12,
        suggestion: '使用環境變量',
      },
    ];

    return mockIssues;
  }

  /**
   * 架構分析
   */
  private async analyzeArchitecture(_repository: string): Promise<ArchitectureAnalysis> {
    // 分析模組結構、依賴關係等

    return {
      modules: 15,
      dependencies: [
        { name: 'express', version: '4.18.0', type: 'production' },
        { name: 'typescript', version: '5.0.0', type: 'development' },
      ],
      circularDependencies: [],
      suggestions: ['建議使用依賴注入模式', '考慮將大型模組拆分為微服務'],
    };
  }

  /**
   * 計算總體評分
   */
  private calculateSummary(results: {
    security?: SecurityIssue[];
    quality?: QualityMetrics;
    architecture?: ArchitectureAnalysis;
  }): ScanSummary {
    let score = 100;
    const issues = { critical: 0, high: 0, medium: 0, low: 0 };
    const recommendations: string[] = [];

    // 根據結果計算評分
    if (results.security) {
      results.security.forEach((issue: SecurityIssue) => {
        issues[issue.severity]++;
        if (issue.severity === 'critical') score -= 20;
        else if (issue.severity === 'high') score -= 10;
        else if (issue.severity === 'medium') score -= 5;
        else score -= 1;
      });
    }

    if (results.quality) {
      if (results.quality.maintainability < 70) score -= 10;
      if (results.quality.testCoverage < 80) score -= 15;
      issues.low += results.quality.codeSmells.length;
    }

    score = Math.max(0, score);

    let grade: 'A' | 'B' | 'C' | 'D' | 'F';
    if (score >= 90) grade = 'A';
    else if (score >= 80) grade = 'B';
    else if (score >= 70) grade = 'C';
    else if (score >= 60) grade = 'D';
    else grade = 'F';

    // 生成建議
    if (issues.critical > 0) recommendations.push('立即修復關鍵安全問題');
    if (issues.high > 0) recommendations.push('優先處理高風險問題');
    if (results.quality?.testCoverage < 80) recommendations.push('提高測試覆蓋率');

    return { score, grade, issues, recommendations };
  }

  /**
   * 獲取掃描結果
   */
  async getScanResult(scanId: string): Promise<ScanResult | null> {
    const result = await this.pool.query('SELECT * FROM code_scans WHERE id = $1', [scanId]);
    if (result.rows.length === 0) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      repository: row.repository,
      branch: row.branch,
      scanType: row.scan_type,
      status: row.status,
      results: row.results,
      createdAt: row.created_at,
      completedAt: row.completed_at,
    };
  }

  /**
   * 獲取掃描歷史
   */
  async getScanHistory(repository?: string, limit = 10): Promise<ScanResult[]> {
    let query = 'SELECT * FROM code_scans';
    const params: (string | number)[] = [];

    if (repository) {
      query += ' WHERE repository = $1';
      params.push(repository);
    }

    query += ` ORDER BY created_at DESC LIMIT $${params.length + 1}`;
    params.push(limit);

    const result = await this.pool.query(query, params);
    return result.rows.map(row => ({
      id: row.id,
      repository: row.repository,
      branch: row.branch,
      scanType: row.scan_type,
      status: row.status,
      results: row.results,
      createdAt: row.created_at,
      completedAt: row.completed_at,
    }));
  }

  private generateScanId(): string {
    return 'scan_' + Date.now() + '_' + Math.random().toString(36).substring(2, 15);
  }

  private async updateScanStatus(scanId: string, status: string): Promise<void> {
    await this.pool.query('UPDATE code_scans SET status = $1 WHERE id = $2', [status, scanId]);
  }
}
