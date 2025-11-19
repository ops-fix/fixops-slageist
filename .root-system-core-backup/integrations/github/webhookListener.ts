/**
 * GitHub Webhook 監聽器
 * 接收並處理來自 GitHub 的 webhook 事件
 * 整合到現有的事件總線系統
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { systemMetrics } from '../../observability/metricsCollector'; // TODO: Check if this import is used
import { globalEventBus } from '../../governance/pipelines/eventBus'; // TODO: Check if this import is used
import {
  governanceTrigger,
  GovernanceEventType,
} from '../../governance/triggers/governanceTrigger';

/**
 * GitHub 事件類型
 */
export enum GitHubEventType {
  PUSH = 'push',
  PULL_REQUEST = 'pull_request',
  PULL_REQUEST_REVIEW = 'pull_request_review',
  ISSUE_COMMENT = 'issue_comment',
  COMMIT = 'commit',
  MERGE = 'merge',
  WORKFLOW_RUN = 'workflow_run',
  CHECK_RUN = 'check_run',
  CHECK_SUITE = 'check_suite',
  RELEASE = 'release',
  DEPLOYMENT = 'deployment',
}

/**
 * GitHub Webhook 事件
 */
export interface GitHubWebhookEvent {
  id: string;
  type: GitHubEventType;
  action?: string;
  repository: {
    name: string;
    fullName: string;
    owner: string;
  };
  sender: {
    login: string;
    id: number;
  };
  payload: any;
  timestamp: number;
}

/**
 * Webhook 處理結果
 */
export interface WebhookProcessingResult {
  eventId: string;
  processed: boolean;
  governanceTriggered: boolean;
  actions: string[];
  error?: string;
  duration: number;
}

/**
 * GitHub Webhook 監聽器配置
 */
export interface WebhookListenerConfig {
  enabled: boolean;
  autoTriggerGovernance: boolean;
  monitoredEvents: GitHubEventType[];
  ignorePatterns: string[];
  requireSignatureVerification: boolean;
}

/**
 * GitHub Webhook 監聽器類
 */
export class GitHubWebhookListener {
  private config: WebhookListenerConfig;
  private eventHistory: WebhookProcessingResult[] = [];

  constructor(config: Partial<WebhookListenerConfig> = {}) {
    this.config = {
      enabled: true,
      autoTriggerGovernance: true,
      monitoredEvents: [
        GitHubEventType.PUSH,
        GitHubEventType.PULL_REQUEST,
        GitHubEventType.ISSUE_COMMENT,
        GitHubEventType.MERGE,
        GitHubEventType.COMMIT,
      ],
      ignorePatterns: ['dependabot', 'renovate'],
      requireSignatureVerification: true,
      ...config,
    };

    governanceLogger.info('GitHub Webhook 監聽器已初始化', { config: this.config });
  }

  /**
   * 處理 webhook 事件
   */
  async handleWebhookEvent(event: GitHubWebhookEvent): Promise<WebhookProcessingResult> {
    const startTime = Date.now();

    governanceLogger.info('收到 GitHub webhook 事件', {
      eventId: event.id,
      type: event.type,
      action: event.action,
      repository: event.repository.fullName,
    });

    // 記錄指標
    systemMetrics.recordValue('github_webhook_received', 1, {
      type: event.type,
      action: event.action || 'none',
    });

    const result: WebhookProcessingResult = {
      eventId: event.id,
      processed: false,
      governanceTriggered: false,
      actions: [],
      duration: 0,
    };

    try {
      // 檢查是否應該處理此事件
      if (!this.shouldProcessEvent(event)) {
        governanceLogger.info('跳過事件處理', {
          eventId: event.id,
          reason: '不在監控範圍',
        });
        result.actions.push('skipped');
        return result;
      }

      // 發布到事件總線
      await this.publishToEventBus(event);
      result.actions.push('published_to_event_bus');

      // 根據事件類型觸發相應處理
      await this.processEventByType(event, result);

      result.processed = true;

      governanceLogger.info('Webhook 事件處理完成', {
        eventId: event.id,
        actions: result.actions,
      });
    } catch (error) {
      governanceLogger.error('Webhook 事件處理失敗', {
        eventId: event.id,
        error: (error as Error).message,
      });
      result.error = (error as Error).message;
    } finally {
      result.duration = Date.now() - startTime;
      this.eventHistory.push(result);

      // 記錄處理指標
      systemMetrics.recordValue('github_webhook_processed', 1, {
        type: event.type,
        success: result.processed,
        duration: result.duration,
      });
    }

    return result;
  }

  /**
   * 處理 Push 事件
   */
  async handlePushEvent(event: GitHubWebhookEvent): Promise<void> {
    governanceLogger.info('處理 Push 事件', {
      eventId: event.id,
      repository: event.repository.fullName,
      commits: event.payload.commits?.length || 0,
    });

    // 觸發治理檢查
    if (this.config.autoTriggerGovernance) {
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.MODULE_CONFLICT,
        severity: 'medium',
        source: 'github-webhook',
        resource: event.repository.fullName,
        details: {
          event: 'push',
          commits: event.payload.commits,
          ref: event.payload.ref,
        },
        autoRepair: true,
      });
    }
  }

  /**
   * 處理 Pull Request 事件
   */
  async handlePullRequestEvent(event: GitHubWebhookEvent): Promise<void> {
    governanceLogger.info('處理 Pull Request 事件', {
      eventId: event.id,
      action: event.action,
      prNumber: event.payload.pull_request?.number,
    });

    const pr = event.payload.pull_request;

    // 對於 opened, synchronize, reopened 觸發治理檢查
    if (['opened', 'synchronize', 'reopened'].includes(event.action || '')) {
      if (this.config.autoTriggerGovernance) {
        await governanceTrigger.triggerGovernanceEvent({
          type: GovernanceEventType.COMPLIANCE_FAILED,
          severity: 'high',
          source: 'github-webhook',
          resource: `${event.repository.fullName}#${pr?.number}`,
          details: {
            event: 'pull_request',
            action: event.action,
            pr: {
              number: pr?.number,
              title: pr?.title,
              base: pr?.base?.ref,
              head: pr?.head?.ref,
            },
          },
          autoRepair: true,
        });
      }
    }
  }

  /**
   * 處理 Issue Comment 事件
   */
  async handleIssueCommentEvent(event: GitHubWebhookEvent): Promise<void> {
    governanceLogger.info('處理 Issue Comment 事件', {
      eventId: event.id,
      action: event.action,
      issueNumber: event.payload.issue?.number,
      commentBody: event.payload.comment?.body?.substring(0, 100),
    });

    const issue = event.payload.issue;
    const comment = event.payload.comment;

    // 記錄觸發評論資訊，供後續處理使用
    governanceLogger.info('觸發評論已獲取', {
      issueNumber: issue?.number,
      commentId: comment?.id,
      commentUser: comment?.user?.login,
      isPullRequest: !!issue?.pull_request,
    });

    // 如果評論是在 PR 上，觸發 PR 相關治理
    if (issue?.pull_request && event.action === 'created') {
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.COMPLIANCE_FAILED,
        severity: 'low',
        source: 'github-webhook',
        resource: `${event.repository.fullName}#${issue.number}`,
        details: {
          event: 'issue_comment',
          action: event.action,
          comment: {
            id: comment?.id,
            body: comment?.body,
            user: comment?.user?.login,
          },
          issue: {
            number: issue.number,
            title: issue.title,
          },
        },
        autoRepair: false,
      });
    }
  }

  /**
   * 處理 Workflow Run 事件
   */
  async handleWorkflowRunEvent(event: GitHubWebhookEvent): Promise<void> {
    governanceLogger.info('處理 Workflow Run 事件', {
      eventId: event.id,
      action: event.action,
      workflowName: event.payload.workflow_run?.name,
      conclusion: event.payload.workflow_run?.conclusion,
    });

    const workflowRun = event.payload.workflow_run;

    // 如果工作流失敗，觸發治理事件
    if (workflowRun?.conclusion === 'failure') {
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.POLICY_VIOLATION,
        severity: 'high',
        source: 'github-webhook',
        resource: event.repository.fullName,
        details: {
          event: 'workflow_run',
          workflow: workflowRun.name,
          conclusion: workflowRun.conclusion,
          runId: workflowRun.id,
        },
        autoRepair: false,
      });
    }
  }

  /**
   * 根據事件類型處理
   */
  private async processEventByType(
    event: GitHubWebhookEvent,
    result: WebhookProcessingResult
  ): Promise<void> {
    switch (event.type) {
      case GitHubEventType.PUSH:
        await this.handlePushEvent(event);
        result.actions.push('handled_push');
        result.governanceTriggered = true;
        break;

      case GitHubEventType.PULL_REQUEST:
        await this.handlePullRequestEvent(event);
        result.actions.push('handled_pull_request');
        result.governanceTriggered = true;
        break;

      case GitHubEventType.ISSUE_COMMENT:
        await this.handleIssueCommentEvent(event);
        result.actions.push('handled_issue_comment');
        result.governanceTriggered = true;
        break;

      case GitHubEventType.WORKFLOW_RUN:
        await this.handleWorkflowRunEvent(event);
        result.actions.push('handled_workflow_run');
        result.governanceTriggered = true;
        break;

      default:
        governanceLogger.debug('未處理的事件類型', {
          eventId: event.id,
          type: event.type,
        });
        result.actions.push('unhandled_event_type');
    }
  }

  /**
   * 發布到事件總線
   */
  private async publishToEventBus(event: GitHubWebhookEvent): Promise<void> {
    await globalEventBus.publish({
      id: event.id,
      type: `github:${event.type}`,
      source: 'github-webhook',
      timestamp: event.timestamp,
      data: event,
    });
  }

  /**
   * 檢查是否應該處理事件
   */
  private shouldProcessEvent(event: GitHubWebhookEvent): boolean {
    // 檢查是否啟用
    if (!this.config.enabled) {
      return false;
    }

    // 檢查事件類型是否在監控列表中
    if (!this.config.monitoredEvents.includes(event.type)) {
      return false;
    }

    // 檢查發送者是否在忽略列表中
    const senderLogin = event.sender.login.toLowerCase();
    if (this.config.ignorePatterns.some(pattern => senderLogin.includes(pattern.toLowerCase()))) {
      return false;
    }

    return true;
  }

  /**
   * 獲取事件歷史
   */
  getEventHistory(limit?: number): WebhookProcessingResult[] {
    if (limit) {
      return this.eventHistory.slice(-limit);
    }
    return [...this.eventHistory];
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<WebhookListenerConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };
    governanceLogger.info('Webhook 監聽器配置已更新', { config: this.config });
  }

  /**
   * 獲取統計信息
   */
  getStats(): {
    totalEvents: number;
    processedEvents: number;
    failedEvents: number;
    governanceTriggered: number;
    averageDuration: number;
  } {
    const totalEvents = this.eventHistory.length;
    const processedEvents = this.eventHistory.filter(e => e.processed).length;
    const failedEvents = this.eventHistory.filter(e => e.error).length;
    const governanceTriggered = this.eventHistory.filter(e => e.governanceTriggered).length;
    const averageDuration =
      this.eventHistory.length > 0
        ? this.eventHistory.reduce((sum, e) => sum + e.duration, 0) / this.eventHistory.length
        : 0;

    return {
      totalEvents,
      processedEvents,
      failedEvents,
      governanceTriggered,
      averageDuration,
    };
  }
}

// 全局實例
export const githubWebhookListener = new GitHubWebhookListener();
