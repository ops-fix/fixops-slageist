/**
 * GitHub Webhook Receiver
 * 接收並驗證 GitHub Webhook 事件
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { globalEventBus } from '../../governance/pipelines/eventBus'; // TODO: Check if this import is used
import { GitHubEventType, GitHubWebhookEvent, GitHubGovernanceConfig } from './types';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * GitHub Webhook 接收器
 */
export class GitHubWebhookReceiver {
  private config: GitHubGovernanceConfig;

  constructor(config: Partial<GitHubGovernanceConfig> = {}) {
    this.config = {
      enabled: true,
      autoTriggerOnPush: true,
      autoTriggerOnPR: true,
      requireStatusCheck: true,
      statusCheckContext: 'governance/compliance',
      autoCommentOnPR: true,
      autoLabelOnIssues: true,
      governanceRules: {
        enforceNamingConventions: true,
        enforceCodeOwnership: true,
        enforceSecurityScans: true,
        enforceComplianceChecks: true,
      },
      ...config,
    };

    governanceLogger.info('GitHub Webhook 接收器已初始化', {
      config: this.config,
    });
  }

  /**
   * 接收 Webhook 事件
   */
  async receiveWebhook(headers: Record<string, string>, payload: any): Promise<void> {
    if (!this.config.enabled) {
      governanceLogger.debug('GitHub 整合已停用，跳過 webhook');
      return;
    }

    try {
      // 驗證 webhook
      const isValid = await this.verifyWebhook(headers, payload);
      if (!isValid) {
        governanceLogger.warn('Webhook 驗證失敗');
        throw new Error('Webhook verification failed');
      }

      // 解析事件類型
      const eventType = this.parseEventType(headers);
      if (!eventType) {
        governanceLogger.warn('無法解析事件類型', { headers });
        return;
      }

      // 構建事件對象
      const githubEvent = this.buildGitHubEvent(eventType, payload);

      // 檢查是否應該處理此事件
      if (this.shouldProcessEvent(githubEvent)) {
        // 發布到事件總線
        await globalEventBus.publish({
          type: `github:${eventType}`,
          ...githubEvent,
        });

        governanceLogger.info('GitHub Webhook 事件已發布', {
          eventType,
          repository: githubEvent.repository?.full_name,
        });
      } else {
        governanceLogger.debug('事件被配置過濾', {
          eventType,
          config: this.config,
        });
      }
    } catch (error) {
      governanceLogger.error('處理 Webhook 失敗', {
        error: (error as Error).message,
      });
      throw error;
    }
  }

  /**
   * 驗證 Webhook
   */
  private async verifyWebhook(headers: Record<string, string>, payload: any): Promise<boolean> {
    // TODO: 實作 HMAC 驗證
    // const signature = headers['x-hub-signature-256'];
    // if (!signature) return false;

    // 暫時返回 true，實際應該驗證簽名
    return true;
  }

  /**
   * 解析事件類型
   */
  private parseEventType(headers: Record<string, string>): GitHubEventType | null {
    const eventHeader = headers['x-github-event'] || headers['X-GitHub-Event'];

    if (!eventHeader) {
      return null;
    }

    const eventMap: Record<string, GitHubEventType> = {
      push: GitHubEventType.PUSH,
      pull_request: GitHubEventType.PULL_REQUEST,
      pull_request_review: GitHubEventType.PULL_REQUEST_REVIEW,
      commit_comment: GitHubEventType.COMMIT_COMMENT,
      issue_comment: GitHubEventType.ISSUE_COMMENT,
      create: GitHubEventType.CREATE,
      delete: GitHubEventType.DELETE,
      release: GitHubEventType.RELEASE,
      workflow_run: GitHubEventType.WORKFLOW_RUN,
      check_run: GitHubEventType.CHECK_RUN,
      check_suite: GitHubEventType.CHECK_SUITE,
      status: GitHubEventType.STATUS,
    };

    return eventMap[eventHeader] || null;
  }

  /**
   * 構建 GitHub 事件對象
   */
  private buildGitHubEvent(eventType: GitHubEventType, payload: any): GitHubWebhookEvent {
    return {
      id: payload.delivery || this.generateEventId(),
      type: eventType,
      action: payload.action,
      repository: payload.repository || {},
      sender: payload.sender || {},
      payload,
      timestamp: Date.now(),
    };
  }

  /**
   * 判斷是否應該處理此事件
   */
  private shouldProcessEvent(event: GitHubWebhookEvent): boolean {
    // 根據配置決定是否處理事件
    if (event.type === GitHubEventType.PUSH && !this.config.autoTriggerOnPush) {
      return false;
    }

    if (event.type === GitHubEventType.PULL_REQUEST && !this.config.autoTriggerOnPR) {
      return false;
    }

    return true;
  }

  /**
   * 生成事件 ID
   */
  private generateEventId(): string {
    return `gh_event_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
  }

  /**
   * 更新配置
   */
  updateConfig(config: Partial<GitHubGovernanceConfig>): void {
    this.config = {
      ...this.config,
      ...config,
    };

    governanceLogger.info('GitHub Webhook 配置已更新', {
      config: this.config,
    });
  }

  /**
   * 獲取配置
   */
  getConfig(): GitHubGovernanceConfig {
    return { ...this.config };
  }
}

// 全局 Webhook 接收器實例
export const githubWebhookReceiver = new GitHubWebhookReceiver();
