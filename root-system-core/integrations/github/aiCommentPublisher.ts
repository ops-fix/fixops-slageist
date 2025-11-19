/**
 * AI Comment Publisher - 自動發布評論到 GitHub
 *
 * 這個模組負責將生成的 AI 評論實際發布到 GitHub PR 和 Issue
 * 支持：
 * 1. PR 評論自動發布
 * 2. Issue 回覆自動發布
 * 3. 評論更新和追蹤
 * 4. 批次評論管理
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { aiCommentGenerator, GeneratedComment, CommentType } from './aiCommentGenerator'; // TODO: Check if this import is used
import { GitHubPullRequestEvent, GitHubWebhookEvent } from './types';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 評論發布狀態
 */
export enum PublishStatus {
  PENDING = 'pending',
  PUBLISHED = 'published',
  FAILED = 'failed',
  UPDATED = 'updated',
}

/**
 * 發布結果
 */
export interface PublishResult {
  success: boolean;
  commentId?: string;
  url?: string;
  error?: string;
  status: PublishStatus;
  timestamp: string;
}

/**
 * 評論記錄
 */
interface CommentRecord {
  id: string;
  type: CommentType;
  resource: string;
  commentId?: string;
  url?: string;
  status: PublishStatus;
  createdAt: string;
  updatedAt: string;
  retries: number;
}

/**
 * AI 評論發布器
 */
export class AICommentPublisher {
  private commentHistory: Map<string, CommentRecord> = new Map();
  private maxRetries = 3;
  private retryDelay = 5000; // 5 seconds

  /**
   * 自動為 PR 生成並發布評論
   */
  async publishPRComment(event: GitHubPullRequestEvent): Promise<PublishResult> {
    try {
      governanceLogger.info('準備為 PR 發布 AI 評論', {
        pr_number: event.payload.number,
        repository: event.repository.full_name,
        action: event.action,
      });

      // 生成評論
      const comment = await aiCommentGenerator.generatePRComment(event);

      // 發布評論
      const result = await this.publishComment(
        comment,
        `${event.repository.full_name}/pull/${event.payload.number}`,
        event.payload.number,
        'pr'
      );

      if (result.success) {
        governanceLogger.info('PR 評論發布成功', {
          pr_number: event.payload.number,
          comment_url: result.url,
        });
      } else {
        governanceLogger.error('PR 評論發布失敗', {
          pr_number: event.payload.number,
          error: result.error,
        });
      }

      return result;
    } catch (error) {
      governanceLogger.error('發布 PR 評論時發生錯誤', {
        pr_number: event.payload.number,
        error: (error as Error).message,
      });

      return {
        success: false,
        error: (error as Error).message,
        status: PublishStatus.FAILED,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * 自動為 Issue 生成並發布回覆
   */
  async publishIssueReply(event: GitHubWebhookEvent): Promise<PublishResult> {
    try {
      const issueNumber = event.payload.issue?.number;
      if (!issueNumber) {
        throw new Error('Issue number not found in event payload');
      }

      governanceLogger.info('準備為 Issue 發布 AI 回覆', {
        issue_number: issueNumber,
        repository: event.repository.full_name,
      });

      // 生成回覆
      const comment = await aiCommentGenerator.generateIssueReply(event);

      // 發布回覆
      const result = await this.publishComment(
        comment,
        `${event.repository.full_name}/issues/${issueNumber}`,
        issueNumber,
        'issue'
      );

      if (result.success) {
        governanceLogger.info('Issue 回覆發布成功', {
          issue_number: issueNumber,
          comment_url: result.url,
        });
      } else {
        governanceLogger.error('Issue 回覆發布失敗', {
          issue_number: issueNumber,
          error: result.error,
        });
      }

      return result;
    } catch (error) {
      governanceLogger.error('發布 Issue 回覆時發生錯誤', {
        error: (error as Error).message,
      });

      return {
        success: false,
        error: (error as Error).message,
        status: PublishStatus.FAILED,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * 發布合規性報告評論
   */
  async publishComplianceReport(resource: string, violations: any[]): Promise<PublishResult> {
    try {
      governanceLogger.info('準備發布合規性報告', {
        resource,
        violations_count: violations.length,
      });

      const comment = await aiCommentGenerator.generateComplianceComment(resource, violations);

      return await this.publishComment(comment, resource, undefined, 'compliance');
    } catch (error) {
      governanceLogger.error('發布合規性報告失敗', {
        resource,
        error: (error as Error).message,
      });

      return {
        success: false,
        error: (error as Error).message,
        status: PublishStatus.FAILED,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * 發布安全警報評論
   */
  async publishSecurityAlert(resource: string, alerts: any[]): Promise<PublishResult> {
    try {
      governanceLogger.info('準備發布安全警報', {
        resource,
        alerts_count: alerts.length,
      });

      const comment = await aiCommentGenerator.generateSecurityAlertComment(resource, alerts);

      return await this.publishComment(comment, resource, undefined, 'security');
    } catch (error) {
      governanceLogger.error('發布安全警報失敗', {
        resource,
        error: (error as Error).message,
      });

      return {
        success: false,
        error: (error as Error).message,
        status: PublishStatus.FAILED,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * 實際發布評論的核心方法
   *
   * 注意：這裡模擬發布過程。在生產環境中，需要實際調用 GitHub API
   * 使用 @octokit/rest 或 GitHub GraphQL API
   */
  private async publishComment(
    comment: GeneratedComment,
    resource: string,
    resourceNumber?: number,
    resourceType?: string
  ): Promise<PublishResult> {
    const recordId = `${resource}-${comment.id}`;

    try {
      // 檢查是否已發布過
      const existing = this.commentHistory.get(recordId);
      if (existing && existing.status === PublishStatus.PUBLISHED) {
        governanceLogger.info('評論已存在，跳過重複發布', {
          resource,
          comment_id: existing.commentId,
        });

        return {
          success: true,
          commentId: existing.commentId,
          url: existing.url,
          status: PublishStatus.PUBLISHED,
          timestamp: existing.createdAt,
        };
      }

      // 創建評論記錄
      const record: CommentRecord = {
        id: recordId,
        type: comment.type,
        resource,
        status: PublishStatus.PENDING,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        retries: 0,
      };

      this.commentHistory.set(recordId, record);

      // 模擬發布過程
      // TODO: 在生產環境中，這裡應該實際調用 GitHub API
      //
      // 示例代碼：
      // const octokit = new Octokit({ auth: process.env.GITHUB_TOKEN });
      // const [owner, repo] = resource.split('/');
      //
      // if (resourceType === 'pr') {
      //   const response = await octokit.issues.createComment({
      //     owner,
      //     repo,
      //     issue_number: resourceNumber,
      //     body: comment.content
      //   });
      //   commentId = response.data.id.toString();
      //   url = response.data.html_url;
      // }

      await this.simulateAPICall();

      // 模擬生成的 comment ID 和 URL
      const commentId = `comment-${Date.now()}`;
      const url = this.generateCommentURL(resource, resourceNumber, resourceType);

      // 更新記錄
      record.commentId = commentId;
      record.url = url;
      record.status = PublishStatus.PUBLISHED;
      record.updatedAt = new Date().toISOString();
      this.commentHistory.set(recordId, record);

      // 保存評論內容到本地（用於調試和審計）
      await this.saveCommentLocally(comment, record);

      governanceLogger.info('評論發布成功', {
        resource,
        comment_id: commentId,
        url,
      });

      return {
        success: true,
        commentId,
        url,
        status: PublishStatus.PUBLISHED,
        timestamp: record.updatedAt,
      };
    } catch (error) {
      const record = this.commentHistory.get(recordId);
      if (record) {
        record.status = PublishStatus.FAILED;
        record.retries++;
        record.updatedAt = new Date().toISOString();

        // 如果還沒超過重試次數，嘗試重試
        if (record.retries < this.maxRetries) {
          governanceLogger.warn('評論發布失敗，將重試', {
            resource,
            retry: record.retries,
            max_retries: this.maxRetries,
          });

          await this.delay(this.retryDelay);
          return this.publishComment(comment, resource, resourceNumber, resourceType);
        }
      }

      return {
        success: false,
        error: (error as Error).message,
        status: PublishStatus.FAILED,
        timestamp: new Date().toISOString(),
      };
    }
  }

  /**
   * 保存評論到本地檔案系統（用於調試和審計）
   */
  private async saveCommentLocally(
    comment: GeneratedComment,
    record: CommentRecord
  ): Promise<void> {
    try {
      const fs = require('fs');
      const path = require('path');

      const outputDir = path.join(__dirname, '../../../output/ai-comments');
      if (!fs.existsSync(outputDir)) {
        fs.mkdirSync(outputDir, { recursive: true });
      }

      const filename = `${comment.type}-${Date.now()}.json`;
      const filepath = path.join(outputDir, filename);

      const data = {
        comment,
        record,
        savedAt: new Date().toISOString(),
      };

      fs.writeFileSync(filepath, JSON.stringify(data, null, 2), 'utf8');

      // 同時保存 markdown 版本
      const mdFilename = `${comment.type}-${Date.now()}.md`;
      const mdFilepath = path.join(outputDir, mdFilename);
      fs.writeFileSync(mdFilepath, comment.content, 'utf8');

      governanceLogger.debug('評論已保存到本地', {
        filepath,
        md_filepath: mdFilepath,
      });
    } catch (error) {
      governanceLogger.warn('保存評論到本地失敗', {
        error: (error as Error).message,
      });
    }
  }

  /**
   * 生成評論 URL
   */
  private generateCommentURL(
    resource: string,
    resourceNumber?: number,
    resourceType?: string
  ): string {
    const baseURL = 'https://github.com';

    if (resourceType === 'pr' && resourceNumber) {
      return `${baseURL}/${resource}/pull/${resourceNumber}#issuecomment-${Date.now()}`;
    } else if (resourceType === 'issue' && resourceNumber) {
      return `${baseURL}/${resource}/issues/${resourceNumber}#issuecomment-${Date.now()}`;
    }

    return `${baseURL}/${resource}#comment-${Date.now()}`;
  }

  /**
   * 模擬 API 調用（用於測試）
   */
  private async simulateAPICall(): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, 100));
  }

  /**
   * 延遲函數
   */
  private async delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * 獲取評論歷史
   */
  getCommentHistory(resource?: string): CommentRecord[] {
    if (resource) {
      return Array.from(this.commentHistory.values()).filter(record =>
        record.resource.includes(resource)
      );
    }
    return Array.from(this.commentHistory.values());
  }

  /**
   * 獲取統計資訊
   */
  getStatistics(): {
    total: number;
    published: number;
    failed: number;
    pending: number;
    byType: Record<CommentType, number>;
  } {
    const records = Array.from(this.commentHistory.values());

    const stats = {
      total: records.length,
      published: records.filter(r => r.status === PublishStatus.PUBLISHED).length,
      failed: records.filter(r => r.status === PublishStatus.FAILED).length,
      pending: records.filter(r => r.status === PublishStatus.PENDING).length,
      byType: {} as Record<CommentType, number>,
    };

    // 按類型統計
    for (const type of Object.values(CommentType)) {
      stats.byType[type] = records.filter(r => r.type === type).length;
    }

    return stats;
  }

  /**
   * 清理舊的評論記錄
   */
  cleanupOldRecords(daysToKeep: number = 30): number {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    const cutoffTime = cutoffDate.toISOString();

    let cleaned = 0;
    const entriesToDelete: string[] = [];

    this.commentHistory.forEach((record, id) => {
      if (record.createdAt < cutoffTime) {
        entriesToDelete.push(id);
      }
    });

    entriesToDelete.forEach(id => {
      this.commentHistory.delete(id);
      cleaned++;
    });

    governanceLogger.info('清理舊評論記錄', {
      cleaned,
      cutoff_date: cutoffDate.toISOString(),
    });

    return cleaned;
  }
}

/**
 * 單例實例
 */
export const aiCommentPublisher = new AICommentPublisher();
