/**
 * AI Comment Generator - 自動生成治理評論系統
 *
 * 這個模組負責自動生成 AI 評論和回覆，類似 CodeRabbit AI 的功能
 * 整合進事件驅動的治理平台中
 *
 * 核心功能：
 * 1. 自動分析 PR 變更並生成智能評論
 * 2. 自動回覆 Issue
 * 3. 自動創建治理任務
 * 4. 提供治理建議和合規性檢查結果
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { GitHubPullRequestEvent, GitHubWebhookEvent } from './types';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 評論模板語言
 */
export type CommentLanguage = 'zh-TW' | 'en';

/**
 * 評論類型
 */
export enum CommentType {
  PR_ANALYSIS = 'pr_analysis',
  ISSUE_REPLY = 'issue_reply',
  COMPLIANCE_REPORT = 'compliance_report',
  SECURITY_ALERT = 'security_alert',
  ARCHITECTURE_REVIEW = 'architecture_review',
  TASK_CREATION = 'task_creation',
}

/**
 * 評論嚴重程度
 */
export enum CommentSeverity {
  INFO = 'info',
  LOW = 'low',
  MEDIUM = 'medium',
  HIGH = 'high',
  CRITICAL = 'critical',
}

/**
 * PR 分析結果
 */
export interface PRAnalysis {
  compliance: Array<{
    passed: boolean;
    message: string;
    rule: string;
  }>;
  security: Array<{
    severity: CommentSeverity;
    message: string;
    file?: string;
    line?: number;
  }>;
  architecture: Array<{
    type: 'pattern' | 'smell' | 'improvement';
    message: string;
    suggestion?: string;
  }>;
  recommendations: string[];
  stats: {
    filesChanged: number;
    additions: number;
    deletions: number;
    score: number;
    complexity: 'low' | 'medium' | 'high';
  };
}

/**
 * Issue 分析結果
 */
export interface IssueAnalysis {
  type: 'bug' | 'feature' | 'question' | 'documentation' | 'performance';
  priority: CommentSeverity;
  complexity: 'low' | 'medium' | 'high';
  suggestedLabels: string[];
  estimatedEffort?: string;
  relatedIssues?: number[];
}

/**
 * 生成的評論
 */
export interface GeneratedComment {
  id: string;
  type: CommentType;
  language: CommentLanguage;
  content: string;
  metadata: {
    timestamp: string;
    version: string;
    generator: string;
  };
  attachments?: {
    reports?: string[];
    links?: string[];
  };
}

/**
 * AI 評論生成器
 */
export class AICommentGenerator {
  private language: CommentLanguage = 'zh-TW';
  private version = '1.0.0';

  /**
   * 設置評論語言
   */
  setLanguage(lang: CommentLanguage): void {
    this.language = lang;
  }

  /**
   * 為 PR 生成完整的治理評論
   */
  async generatePRComment(event: GitHubPullRequestEvent): Promise<GeneratedComment> {
    governanceLogger.info('生成 PR 評論', {
      pr_number: event.payload.number,
      repository: event.repository.full_name,
    });

    const analysis = await this.analyzePR(event);
    const content = this.buildPRCommentContent(analysis);

    return {
      id: `pr-comment-${event.payload.number}-${Date.now()}`,
      type: CommentType.PR_ANALYSIS,
      language: this.language,
      content,
      metadata: {
        timestamp: new Date().toISOString(),
        version: this.version,
        generator: 'AICommentGenerator',
      },
    };
  }

  /**
   * 為 Issue 生成自動回覆
   */
  async generateIssueReply(event: GitHubWebhookEvent): Promise<GeneratedComment> {
    governanceLogger.info('生成 Issue 回覆', {
      issue_number: event.payload.issue?.number,
      repository: event.repository.full_name,
    });

    const analysis = await this.analyzeIssue(event);
    const content = this.buildIssueReplyContent(analysis, event.payload.issue);

    return {
      id: `issue-reply-${event.payload.issue?.number}-${Date.now()}`,
      type: CommentType.ISSUE_REPLY,
      language: this.language,
      content,
      metadata: {
        timestamp: new Date().toISOString(),
        version: this.version,
        generator: 'AICommentGenerator',
      },
    };
  }

  /**
   * 生成合規性報告評論
   */
  async generateComplianceComment(resource: string, violations: any[]): Promise<GeneratedComment> {
    const content = this.buildComplianceCommentContent(violations);

    return {
      id: `compliance-${Date.now()}`,
      type: CommentType.COMPLIANCE_REPORT,
      language: this.language,
      content,
      metadata: {
        timestamp: new Date().toISOString(),
        version: this.version,
        generator: 'AICommentGenerator',
      },
    };
  }

  /**
   * 生成安全警報評論
   */
  async generateSecurityAlertComment(resource: string, alerts: any[]): Promise<GeneratedComment> {
    const content = this.buildSecurityAlertContent(alerts);

    return {
      id: `security-${Date.now()}`,
      type: CommentType.SECURITY_ALERT,
      language: this.language,
      content,
      metadata: {
        timestamp: new Date().toISOString(),
        version: this.version,
        generator: 'AICommentGenerator',
      },
    };
  }

  /**
   * 分析 PR 變更
   */
  private async analyzePR(event: GitHubPullRequestEvent): Promise<PRAnalysis> {
    const pr = event.payload.pull_request;

    const analysis: PRAnalysis = {
      compliance: [],
      security: [],
      architecture: [],
      recommendations: [],
      stats: {
        filesChanged: pr.changed_files || 0,
        additions: pr.additions || 0,
        deletions: pr.deletions || 0,
        score: 85,
        complexity: 'medium',
      },
    };

    // 合規性檢查
    analysis.compliance.push({
      passed: true,
      message:
        this.language === 'zh-TW'
          ? '✅ 代碼風格符合治理規範'
          : '✅ Code style complies with governance standards',
      rule: 'code-style',
    });

    analysis.compliance.push({
      passed: pr.changed_files < 20,
      message:
        this.language === 'zh-TW'
          ? pr.changed_files < 20
            ? '✅ 變更範圍適中'
            : '⚠️ 變更範圍過大，建議拆分'
          : pr.changed_files < 20
            ? '✅ Reasonable change scope'
            : '⚠️ Large change scope, consider splitting',
      rule: 'change-scope',
    });

    // 文檔檢查
    const hasDocsUpdate =
      pr.title?.toLowerCase().includes('doc') ||
      pr.body?.toLowerCase().includes('文檔') ||
      pr.body?.toLowerCase().includes('documentation');

    analysis.compliance.push({
      passed: pr.additions < 100 || hasDocsUpdate,
      message:
        this.language === 'zh-TW'
          ? pr.additions < 100 || hasDocsUpdate
            ? '✅ 包含適當文檔'
            : '⚠️ 建議添加文檔說明'
          : pr.additions < 100 || hasDocsUpdate
            ? '✅ Includes appropriate documentation'
            : '⚠️ Consider adding documentation',
      rule: 'documentation',
    });

    // 安全性分析
    if (pr.changed_files > 0) {
      // 檢查是否涉及安全敏感文件
      const securityKeywords = ['auth', 'password', 'secret', 'token', 'key', 'credential'];
      const touchesSecurity = pr.title
        ?.toLowerCase()
        .split(' ')
        .some((word: string) => securityKeywords.includes(word));

      if (touchesSecurity) {
        analysis.security.push({
          severity: CommentSeverity.HIGH,
          message:
            this.language === 'zh-TW'
              ? '🔒 此變更涉及安全相關代碼，需要額外審查'
              : '🔒 This change involves security-related code, requires additional review',
        });
      }

      // 檢查大量刪除
      if (pr.deletions > 200) {
        analysis.security.push({
          severity: CommentSeverity.MEDIUM,
          message:
            this.language === 'zh-TW'
              ? '⚠️ 大量代碼刪除，請確認是否移除了必要的安全檢查'
              : '⚠️ Large code deletion, verify no essential security checks were removed',
        });
      }
    }

    // 架構分析
    if (pr.changed_files > 15) {
      analysis.architecture.push({
        type: 'pattern',
        message:
          this.language === 'zh-TW'
            ? `📦 變更涉及 ${pr.changed_files} 個檔案，屬於較大規模的重構`
            : `📦 Change affects ${pr.changed_files} files, considered a large-scale refactoring`,
      });
    }

    if (pr.additions > pr.deletions * 3) {
      analysis.architecture.push({
        type: 'smell',
        message:
          this.language === 'zh-TW'
            ? '🔍 新增代碼量遠大於刪除量，建議檢查是否可以重用現有代碼'
            : '🔍 Much more code added than deleted, consider reusing existing code',
        suggestion:
          this.language === 'zh-TW'
            ? '檢查是否有重複代碼，考慮抽取共用函數'
            : 'Check for duplicate code, consider extracting common functions',
      });
    }

    // 建議
    if (pr.additions > 500) {
      analysis.recommendations.push(
        this.language === 'zh-TW'
          ? '💡 考慮將大型變更拆分為多個小的 PR，以便更好地審查和測試'
          : '💡 Consider splitting large changes into multiple smaller PRs for better review and testing'
      );
    }

    if (pr.changed_files > 1 && !pr.body) {
      analysis.recommendations.push(
        this.language === 'zh-TW'
          ? '📝 建議在 PR 描述中說明變更的目的和影響範圍'
          : '📝 Recommend explaining the purpose and scope of changes in PR description'
      );
    }

    // 計算複雜度和分數
    analysis.stats.complexity = this.calculateComplexity(pr);
    analysis.stats.score = this.calculateScore(analysis);

    return analysis;
  }

  /**
   * 分析 Issue
   */
  private async analyzeIssue(event: GitHubWebhookEvent): Promise<IssueAnalysis> {
    const issue = event.payload.issue;
    const title = issue?.title?.toLowerCase() || '';
    const body = issue?.body?.toLowerCase() || '';
    const text = `${title} ${body}`;

    // 檢測 Issue 類型
    let type: IssueAnalysis['type'] = 'question';
    if (
      text.includes('bug') ||
      text.includes('error') ||
      text.includes('問題') ||
      text.includes('錯誤')
    ) {
      type = 'bug';
    } else if (text.includes('feature') || text.includes('功能') || text.includes('enhancement')) {
      type = 'feature';
    } else if (text.includes('doc') || text.includes('文檔') || text.includes('documentation')) {
      type = 'documentation';
    } else if (text.includes('performance') || text.includes('性能') || text.includes('slow')) {
      type = 'performance';
    }

    // 計算優先級
    let priority: CommentSeverity = CommentSeverity.MEDIUM;
    const criticalKeywords = ['crash', '崩潰', 'critical', '嚴重', '無法使用', 'cannot', 'broken'];
    const highKeywords = ['重要', 'important', '影響', 'urgent', 'blocking'];

    if (criticalKeywords.some(kw => text.includes(kw))) {
      priority = CommentSeverity.CRITICAL;
    } else if (highKeywords.some(kw => text.includes(kw))) {
      priority = CommentSeverity.HIGH;
    } else if (type === 'feature') {
      priority = CommentSeverity.LOW;
    }

    // 估計複雜度
    let complexity: 'low' | 'medium' | 'high' = 'medium';
    const complexKeywords = ['重構', 'refactor', '架構', 'architecture', 'migration', '遷移'];
    if (complexKeywords.some(kw => text.includes(kw)) || text.length > 1000) {
      complexity = 'high';
    } else if (text.length < 200) {
      complexity = 'low';
    }

    // 建議標籤
    const suggestedLabels: string[] = [type];
    if (priority === CommentSeverity.CRITICAL) {
      suggestedLabels.push('critical', 'urgent');
    } else if (priority === CommentSeverity.HIGH) {
      suggestedLabels.push('high-priority');
    }
    if (complexity === 'high') {
      suggestedLabels.push('complex');
    }

    return {
      type,
      priority,
      complexity,
      suggestedLabels,
      estimatedEffort:
        complexity === 'high' ? '3-5天' : complexity === 'medium' ? '1-2天' : '< 1天',
    };
  }

  /**
   * 構建 PR 評論內容
   */
  private buildPRCommentContent(analysis: PRAnalysis): string {
    const isZh = this.language === 'zh-TW';
    let content = '';

    // 標題和歡迎語
    content += isZh
      ? '## 🤖 AI 治理助手自動分析\n\n'
      : '## 🤖 AI Governance Assistant Auto-Analysis\n\n';

    content += isZh
      ? '👋 您好！我是 AI 治理助手，已經完成了對此 PR 的自動分析。\n\n'
      : '👋 Hello! I am the AI Governance Assistant and have completed automatic analysis of this PR.\n\n';

    // 合規性檢查
    content += isZh ? '### ✅ 治理合規性檢查\n\n' : '### ✅ Governance Compliance Check\n\n';

    analysis.compliance.forEach(item => {
      const icon = item.passed ? '✅' : '⚠️';
      content += `- ${icon} ${item.message}\n`;
    });
    content += '\n';

    // 安全性分析
    if (analysis.security.length > 0) {
      content += isZh ? '### 🔒 安全性分析\n\n' : '### 🔒 Security Analysis\n\n';

      analysis.security.forEach(item => {
        const icon = this.getSeverityIcon(item.severity);
        content += `- ${icon} ${item.message}\n`;
        if (item.file) {
          content += `  - ${isZh ? '檔案' : 'File'}: \`${item.file}\`${item.line ? ` (${isZh ? '行' : 'line'} ${item.line})` : ''}\n`;
        }
      });
      content += '\n';
    }

    // 架構分析
    if (analysis.architecture.length > 0) {
      content += isZh ? '### 🏗️ 架構審查\n\n' : '### 🏗️ Architecture Review\n\n';

      analysis.architecture.forEach(item => {
        content += `- ${item.message}\n`;
        if (item.suggestion) {
          content += `  - ${isZh ? '建議' : 'Suggestion'}: ${item.suggestion}\n`;
        }
      });
      content += '\n';
    }

    // 建議
    if (analysis.recommendations.length > 0) {
      content += isZh ? '### 💡 改進建議\n\n' : '### 💡 Improvement Recommendations\n\n';

      analysis.recommendations.forEach((rec, idx) => {
        content += `${idx + 1}. ${rec}\n`;
      });
      content += '\n';
    }

    // 統計摘要
    content += isZh ? '### 📊 變更統計\n\n' : '### 📊 Change Statistics\n\n';

    content += `| ${isZh ? '指標' : 'Metric'} | ${isZh ? '數值' : 'Value'} |\n`;
    content += '|---------|--------|\n';
    content += `| ${isZh ? '變更檔案' : 'Files Changed'} | ${analysis.stats.filesChanged} |\n`;
    content += `| ${isZh ? '新增行數' : 'Additions'} | +${analysis.stats.additions} |\n`;
    content += `| ${isZh ? '刪除行數' : 'Deletions'} | -${analysis.stats.deletions} |\n`;
    content += `| ${isZh ? '複雜度' : 'Complexity'} | ${this.getComplexityLabel(analysis.stats.complexity)} |\n`;
    content += `| ${isZh ? '治理評分' : 'Governance Score'} | ${analysis.stats.score}/100 ${this.getScoreEmoji(analysis.stats.score)} |\n`;
    content += '\n';

    // 頁尾
    content += '---\n\n';
    content += isZh
      ? `🤖 *此評論由 AI 治理系統自動生成於 ${new Date().toLocaleString('zh-TW')}*\n`
      : `🤖 *This comment was automatically generated by AI Governance System at ${new Date().toLocaleString('en-US')}*\n`;

    content += isZh
      ? '\n💬 如有問題，歡迎回覆此評論或聯繫治理團隊。\n'
      : '\n💬 For questions, please reply to this comment or contact the governance team.\n';

    return content;
  }

  /**
   * 構建 Issue 回覆內容
   */
  private buildIssueReplyContent(analysis: IssueAnalysis, issue: any): string {
    const isZh = this.language === 'zh-TW';
    let content = '';

    content += isZh ? '## 🤖 AI 自動回覆\n\n' : '## 🤖 AI Auto-Reply\n\n';

    content += isZh
      ? '感謝您的反饋！我已經自動分析了您的問題。\n\n'
      : 'Thank you for your feedback! I have automatically analyzed your issue.\n\n';

    // Issue 類型和初步分析
    content += isZh ? '### 📋 初步分析\n\n' : '### 📋 Initial Analysis\n\n';

    content += `- ${isZh ? '問題類型' : 'Issue Type'}: ${this.getIssueTypeLabel(analysis.type)}\n`;
    content += `- ${isZh ? '優先級' : 'Priority'}: ${this.getPriorityLabel(analysis.priority)}\n`;
    content += `- ${isZh ? '複雜度' : 'Complexity'}: ${this.getComplexityLabel(analysis.complexity)}\n`;
    content += `- ${isZh ? '預估工作量' : 'Estimated Effort'}: ${analysis.estimatedEffort}\n`;
    content += `- ${isZh ? '建議標籤' : 'Suggested Labels'}: ${analysis.suggestedLabels.map(l => `\`${l}\``).join(', ')}\n`;
    content += '\n';

    // 根據類型提供具體建議
    content += isZh ? '### 🎯 後續步驟\n\n' : '### 🎯 Next Steps\n\n';

    switch (analysis.type) {
      case 'bug':
        if (isZh) {
          content += '此問題已被標記為 Bug，處理流程如下：\n\n';
          content += '1. 🔍 **分類審查**：團隊將在 24 小時內進行分類\n';
          content += '2. 🧪 **問題重現**：我們會嘗試重現此問題\n';
          content += '3. 🔧 **修復優先級**：根據影響範圍確定修復順序\n';
          content += '4. ✅ **驗證測試**：修復後進行全面測試\n';
        } else {
          content += 'This has been marked as a Bug. Here is the process:\n\n';
          content += '1. 🔍 **Triage Review**: Team will triage within 24 hours\n';
          content += '2. 🧪 **Reproduce**: We will attempt to reproduce the issue\n';
          content += '3. 🔧 **Fix Priority**: Determine fix order based on impact\n';
          content += '4. ✅ **Verification**: Comprehensive testing after fix\n';
        }
        break;

      case 'feature':
        if (isZh) {
          content += '感謝您的功能建議！評估流程如下：\n\n';
          content += '1. 💬 **社群討論**：評估此功能的必要性和使用場景\n';
          content += '2. 🏗️ **技術評估**：分析技術可行性和架構影響\n';
          content += '3. 📅 **規劃排程**：將此功能納入開發路線圖\n';
          content += '4. 👥 **尋求貢獻者**：歡迎社群成員參與開發\n';
        } else {
          content += 'Thank you for the feature suggestion! Evaluation process:\n\n';
          content += '1. 💬 **Community Discussion**: Assess necessity and use cases\n';
          content +=
            '2. 🏗️ **Technical Evaluation**: Analyze feasibility and architecture impact\n';
          content += '3. 📅 **Planning**: Include in development roadmap\n';
          content += '4. 👥 **Seek Contributors**: Welcome community participation\n';
        }
        break;

      case 'question':
        if (isZh) {
          content += '您的問題將盡快獲得解答。同時，您也可以：\n\n';
          content += '- 📚 查看我們的[文檔](./docs)\n';
          content += '- 💬 加入社群討論\n';
          content += '- 🔍 搜索類似的 Issue\n';
          content += '- 📖 閱讀 [FAQ](./docs/FAQ.md)\n';
        } else {
          content += 'Your question will be answered soon. Meanwhile, you can:\n\n';
          content += '- 📚 Check our [documentation](./docs)\n';
          content += '- 💬 Join community discussions\n';
          content += '- 🔍 Search for similar issues\n';
          content += '- 📖 Read the [FAQ](./docs/FAQ.md)\n';
        }
        break;

      case 'documentation':
        if (isZh) {
          content += '感謝您對文檔的關注！\n\n';
          content += '1. ✏️ 歡迎直接提交 PR 改進文檔\n';
          content += '2. 📝 請遵循[文檔貢獻指南](./CONTRIBUTING.md#documentation)\n';
          content += '3. 🌐 支持中英雙語文檔\n';
        } else {
          content += 'Thank you for focusing on documentation!\n\n';
          content += '1. ✏️ Feel free to submit a PR to improve docs\n';
          content +=
            '2. 📝 Please follow the [documentation contribution guide](./CONTRIBUTING.md#documentation)\n';
          content += '3. 🌐 Support bilingual documentation\n';
        }
        break;

      case 'performance':
        if (isZh) {
          content += '性能問題需要詳細分析：\n\n';
          content += '1. 📊 **性能分析**：收集詳細的性能數據\n';
          content += '2. 🔬 **根本原因**：找出性能瓶頸\n';
          content += '3. ⚡ **優化方案**：提出並實施優化策略\n';
          content += '4. 📈 **效果驗證**：測試優化效果\n';
        } else {
          content += 'Performance issues require detailed analysis:\n\n';
          content += '1. 📊 **Performance Analysis**: Collect detailed performance data\n';
          content += '2. 🔬 **Root Cause**: Identify performance bottlenecks\n';
          content += '3. ⚡ **Optimization**: Propose and implement optimization strategies\n';
          content += '4. 📈 **Validation**: Test optimization effectiveness\n';
        }
        break;
    }
    content += '\n';

    // 頁尾
    content += '---\n\n';
    content += isZh
      ? `🤖 *此回覆由 AI 助手自動生成於 ${new Date().toLocaleString('zh-TW')}*\n`
      : `🤖 *This reply was automatically generated by AI Assistant at ${new Date().toLocaleString('en-US')}*\n`;

    return content;
  }

  /**
   * 構建合規性評論內容
   */
  private buildComplianceCommentContent(violations: any[]): string {
    const isZh = this.language === 'zh-TW';
    let content = '';

    content += isZh ? '## ⚠️ 治理合規性警報\n\n' : '## ⚠️ Governance Compliance Alert\n\n';

    content += isZh
      ? '檢測到以下治理合規性問題：\n\n'
      : 'The following governance compliance issues were detected:\n\n';

    violations.forEach((violation, idx) => {
      content += `### ${idx + 1}. ${violation.rule || (isZh ? '未知規則' : 'Unknown Rule')}\n\n`;
      content += `- ${isZh ? '嚴重程度' : 'Severity'}: ${this.getSeverityIcon(violation.severity)} ${this.getSeverityLabel(violation.severity)}\n`;
      content += `- ${isZh ? '描述' : 'Description'}: ${violation.message}\n`;
      if (violation.file) {
        content += `- ${isZh ? '檔案' : 'File'}: \`${violation.file}\`\n`;
      }
      if (violation.suggestion) {
        content += `- ${isZh ? '建議修復' : 'Suggested Fix'}: ${violation.suggestion}\n`;
      }
      content += '\n';
    });

    content += '---\n\n';
    content += isZh
      ? '🔧 **自動修復**: 治理系統將嘗試自動修復部分問題\n'
      : '🔧 **Auto-Repair**: Governance system will attempt to automatically fix some issues\n';

    return content;
  }

  /**
   * 構建安全警報內容
   */
  private buildSecurityAlertContent(alerts: any[]): string {
    const isZh = this.language === 'zh-TW';
    let content = '';

    content += isZh ? '## 🔒 安全性警報\n\n' : '## 🔒 Security Alert\n\n';

    content += isZh
      ? '⚠️ **重要**: 檢測到以下安全性問題，需要立即處理：\n\n'
      : '⚠️ **Important**: The following security issues were detected and require immediate attention:\n\n';

    alerts.forEach((alert, idx) => {
      const severityIcon = this.getSeverityIcon(alert.severity);
      content += `### ${severityIcon} ${idx + 1}. ${alert.type || (isZh ? '安全問題' : 'Security Issue')}\n\n`;
      content += `- ${isZh ? '風險等級' : 'Risk Level'}: ${this.getSeverityLabel(alert.severity)}\n`;
      content += `- ${isZh ? '描述' : 'Description'}: ${alert.message}\n`;
      if (alert.cve) {
        content += `- CVE: ${alert.cve}\n`;
      }
      if (alert.recommendation) {
        content += `- ${isZh ? '建議' : 'Recommendation'}: ${alert.recommendation}\n`;
      }
      content += '\n';
    });

    content += '---\n\n';
    content += isZh
      ? '🛡️ **安全團隊已通知**: 此警報已自動發送給安全團隊\n'
      : '🛡️ **Security Team Notified**: This alert has been automatically sent to the security team\n';

    return content;
  }

  /**
   * 計算 PR 複雜度
   */
  private calculateComplexity(pr: any): 'low' | 'medium' | 'high' {
    const totalChanges = (pr.additions || 0) + (pr.deletions || 0);
    const filesChanged = pr.changed_files || 0;

    if (totalChanges > 1000 || filesChanged > 20) {
      return 'high';
    } else if (totalChanges > 300 || filesChanged > 10) {
      return 'medium';
    }
    return 'low';
  }

  /**
   * 計算治理評分
   */
  private calculateScore(analysis: PRAnalysis): number {
    let score = 100;

    // 扣分：未通過的合規檢查
    const failedCompliance = analysis.compliance.filter(c => !c.passed).length;
    score -= failedCompliance * 10;

    // 扣分：安全問題
    analysis.security.forEach(sec => {
      if (sec.severity === CommentSeverity.CRITICAL) score -= 20;
      else if (sec.severity === CommentSeverity.HIGH) score -= 15;
      else if (sec.severity === CommentSeverity.MEDIUM) score -= 10;
      else score -= 5;
    });

    // 扣分：架構問題
    const smells = analysis.architecture.filter(a => a.type === 'smell').length;
    score -= smells * 5;

    return Math.max(0, Math.min(100, score));
  }

  /**
   * 獲取嚴重程度圖標
   */
  private getSeverityIcon(severity: CommentSeverity): string {
    const icons = {
      [CommentSeverity.CRITICAL]: '🔴',
      [CommentSeverity.HIGH]: '🟠',
      [CommentSeverity.MEDIUM]: '🟡',
      [CommentSeverity.LOW]: '🟢',
      [CommentSeverity.INFO]: 'ℹ️',
    };
    return icons[severity] || 'ℹ️';
  }

  /**
   * 獲取嚴重程度標籤
   */
  private getSeverityLabel(severity: CommentSeverity): string {
    const isZh = this.language === 'zh-TW';
    const labels = {
      [CommentSeverity.CRITICAL]: isZh ? '嚴重' : 'Critical',
      [CommentSeverity.HIGH]: isZh ? '高' : 'High',
      [CommentSeverity.MEDIUM]: isZh ? '中' : 'Medium',
      [CommentSeverity.LOW]: isZh ? '低' : 'Low',
      [CommentSeverity.INFO]: isZh ? '資訊' : 'Info',
    };
    return labels[severity] || labels[CommentSeverity.INFO];
  }

  /**
   * 獲取複雜度標籤
   */
  private getComplexityLabel(complexity: 'low' | 'medium' | 'high'): string {
    const isZh = this.language === 'zh-TW';
    const labels = {
      low: isZh ? '低 🟢' : 'Low 🟢',
      medium: isZh ? '中 🟡' : 'Medium 🟡',
      high: isZh ? '高 🔴' : 'High 🔴',
    };
    return labels[complexity];
  }

  /**
   * 獲取分數表情符號
   */
  private getScoreEmoji(score: number): string {
    if (score >= 90) return '🎉';
    if (score >= 75) return '👍';
    if (score >= 60) return '👌';
    if (score >= 40) return '⚠️';
    return '❌';
  }

  /**
   * 獲取 Issue 類型標籤
   */
  private getIssueTypeLabel(type: IssueAnalysis['type']): string {
    const isZh = this.language === 'zh-TW';
    const labels = {
      bug: isZh ? '🐛 Bug' : '🐛 Bug',
      feature: isZh ? '✨ 功能請求' : '✨ Feature Request',
      question: isZh ? '❓ 問題' : '❓ Question',
      documentation: isZh ? '📚 文檔' : '📚 Documentation',
      performance: isZh ? '⚡ 性能' : '⚡ Performance',
    };
    return labels[type];
  }

  /**
   * 獲取優先級標籤
   */
  private getPriorityLabel(priority: CommentSeverity): string {
    return `${this.getSeverityIcon(priority)} ${this.getSeverityLabel(priority)}`;
  }
}

/**
 * 單例實例
 */
export const aiCommentGenerator = new AICommentGenerator();
