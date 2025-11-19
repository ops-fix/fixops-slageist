/**
 * GitHub Event Handler
 * 處理來自 GitHub 的事件並觸發治理流程
 * 整合 AI 自動評論功能
 */

import { BaseEventHandler } from '../../governance/pipelines/eventBus'; // TODO: Check if this import is used
import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import {
  governanceTrigger,
  GovernanceEventType,
} from '../../governance/triggers/governanceTrigger';
import {
  GitHubEventType,
  GitHubWebhookEvent,
  GitHubPushEvent,
  GitHubPullRequestEvent,
} from './types';
import { aiCommentPublisher } from './aiCommentPublisher';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * GitHub 事件處理器
 * 將 GitHub 事件轉換為治理事件
 */
export class GitHubEventHandler extends BaseEventHandler {
  protected supportedEventTypes = [
    'github:push',
    'github:pull_request',
    'github:pull_request_review',
    'github:issue_comment',
    'github:workflow_run',
    'github:check_run',
    'github:commit_comment',
  ];
  protected priority = 100;
  protected name = 'GitHubEventHandler';

  /**
   * 處理 GitHub 事件
   */
  async handle(event: any): Promise<void> {
    const githubEvent = event as GitHubWebhookEvent;

    governanceLogger.info('處理 GitHub 事件', {
      eventType: githubEvent.type,
      repository: githubEvent.repository.full_name,
      sender: githubEvent.sender.login,
      action: githubEvent.action,
    });

    try {
      switch (githubEvent.type) {
        case GitHubEventType.PUSH:
          await this.handlePushEvent(githubEvent as GitHubPushEvent);
          break;

        case GitHubEventType.PULL_REQUEST:
          await this.handlePullRequestEvent(githubEvent as GitHubPullRequestEvent);
          break;

        case GitHubEventType.ISSUE_COMMENT:
          await this.handleIssueCommentEvent(githubEvent);
          break;

        case GitHubEventType.WORKFLOW_RUN:
          await this.handleWorkflowRunEvent(githubEvent);
          break;

        case GitHubEventType.CHECK_RUN:
          await this.handleCheckRunEvent(githubEvent);
          break;

        default:
          governanceLogger.debug('GitHub 事件類型暫不處理', {
            type: githubEvent.type,
          });
      }
    } catch (error) {
      governanceLogger.error('處理 GitHub 事件失敗', {
        eventType: githubEvent.type,
        error: (error as Error).message,
      });
      throw error;
    }
  }

  /**
   * 處理 Push 事件
   */
  private async handlePushEvent(event: GitHubPushEvent): Promise<void> {
    governanceLogger.info('處理 Push 事件', {
      ref: event.payload.ref,
      commits: event.payload.commits.length,
      repository: event.repository.full_name,
    });

    // 觸發治理檢查
    await governanceTrigger.triggerGovernanceEvent({
      type: GovernanceEventType.COMPLIANCE_FAILED,
      severity: 'medium',
      source: 'github-push',
      resource: event.repository.full_name,
      details: {
        ref: event.payload.ref,
        commits: event.payload.commits,
        before: event.payload.before,
        after: event.payload.after,
      },
      autoRepair: true,
    });

    // 如果有程式碼變更，檢查命名規範和安全性
    if (event.payload.commits.length > 0) {
      const hasCodeChanges = event.payload.commits.some(
        commit => commit.modified.length > 0 || commit.added.length > 0
      );

      if (hasCodeChanges) {
        await governanceTrigger.triggerGovernanceEvent({
          type: GovernanceEventType.SECURITY_ISSUE,
          severity: 'medium',
          source: 'github-push',
          resource: event.repository.full_name,
          details: {
            commits: event.payload.commits,
            checkType: 'security_scan',
          },
          autoRepair: false,
        });
      }
    }
  }

  /**
   * 處理 Pull Request 事件
   */
  private async handlePullRequestEvent(event: GitHubPullRequestEvent): Promise<void> {
    governanceLogger.info('處理 Pull Request 事件', {
      action: event.action,
      pr_number: event.payload.number,
      repository: event.repository.full_name,
      user: event.payload.pull_request.user.login,
    });

    // PR 開啟或同步時觸發治理檢查
    if (event.action === 'opened' || event.action === 'synchronize') {
      // 🤖 自動生成並發布 AI 評論
      try {
        await aiCommentPublisher.publishPRComment(event);
        governanceLogger.info('AI 評論已自動發布到 PR', {
          pr_number: event.payload.number,
        });
      } catch (error) {
        governanceLogger.error('發布 AI 評論失敗，但繼續處理其他治理流程', {
          pr_number: event.payload.number,
          error: (error as Error).message,
        });
      }

      // 觸發合規檢查
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.COMPLIANCE_FAILED,
        severity: 'medium',
        source: 'github-pr',
        resource: `${event.repository.full_name}#${event.payload.number}`,
        details: {
          pr_number: event.payload.number,
          title: event.payload.pull_request.title,
          head: event.payload.pull_request.head,
          base: event.payload.pull_request.base,
          changed_files: event.payload.pull_request.changed_files,
        },
        autoRepair: true,
      });

      // 觸發安全掃描
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.SECURITY_ISSUE,
        severity: 'high',
        source: 'github-pr',
        resource: `${event.repository.full_name}#${event.payload.number}`,
        details: {
          pr_number: event.payload.number,
          checkType: 'pr_security_scan',
          additions: event.payload.pull_request.additions,
          deletions: event.payload.pull_request.deletions,
        },
        autoRepair: false,
      });
    }

    // PR 合併時觸發演化檢查
    if (event.action === 'closed' && event.payload.pull_request.merged) {
      governanceLogger.info('PR 已合併，觸發演化檢查', {
        pr_number: event.payload.number,
        base_branch: event.payload.pull_request.base.ref,
      });

      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.MODULE_CONFLICT,
        severity: 'low',
        source: 'github-pr-merged',
        resource: event.repository.full_name,
        details: {
          pr_number: event.payload.number,
          merged_to: event.payload.pull_request.base.ref,
        },
        autoRepair: true,
      });
    }
  }

  /**
   * 處理 Issue Comment 事件
   */
  private async handleIssueCommentEvent(event: GitHubWebhookEvent): Promise<void> {
    const issue = event.payload.issue;
    const comment = event.payload.comment;

    governanceLogger.info('處理 Issue Comment 事件', {
      action: event.action,
      issue_number: issue?.number,
      comment_id: comment?.id,
      comment_user: comment?.user?.login,
      is_pr_comment: !!issue?.pull_request,
    });

    // 記錄觸發評論資訊
    governanceLogger.info('成功獲取觸發評論', {
      repository: event.repository.full_name,
      issue_number: issue?.number,
      comment_body: comment?.body?.substring(0, 200),
      comment_created_at: comment?.created_at,
    });

    // 如果是在 PR 上的評論且是新建的評論
    if (issue?.pull_request && event.action === 'created') {
      governanceLogger.info('PR 評論觸發，準備處理', {
        pr_number: issue.number,
        comment_user: comment?.user?.login,
      });

      // 可以在這裡添加特定的觸發邏輯，例如：
      // - 檢查評論內容是否包含特定命令（如 /review, /test 等）
      // - 觸發相應的治理流程或自動化操作

      // 觸發治理事件以記錄此評論
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.COMPLIANCE_FAILED,
        severity: 'low',
        source: 'github-issue-comment',
        resource: `${event.repository.full_name}#${issue.number}`,
        details: {
          event: 'issue_comment',
          action: event.action,
          issue_number: issue.number,
          comment: {
            id: comment?.id,
            body: comment?.body,
            user: comment?.user?.login,
            created_at: comment?.created_at,
          },
        },
        autoRepair: false,
      });
    }
  }

  /**
   * 處理 Workflow Run 事件
   */
  private async handleWorkflowRunEvent(event: GitHubWebhookEvent): Promise<void> {
    const workflowRun = event.payload.workflow_run;

    governanceLogger.info('處理 Workflow Run 事件', {
      workflow: workflowRun?.name,
      status: workflowRun?.status,
      conclusion: workflowRun?.conclusion,
    });

    // 如果 workflow 失敗，觸發治理事件
    if (workflowRun?.conclusion === 'failure') {
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.COMPLIANCE_FAILED,
        severity: 'high',
        source: 'github-workflow',
        resource: event.repository.full_name,
        details: {
          workflow: workflowRun.name,
          run_id: workflowRun.id,
          conclusion: workflowRun.conclusion,
        },
        autoRepair: false,
      });
    }
  }

  /**
   * 處理 Check Run 事件
   */
  private async handleCheckRunEvent(event: GitHubWebhookEvent): Promise<void> {
    const checkRun = event.payload.check_run;

    governanceLogger.info('處理 Check Run 事件', {
      name: checkRun?.name,
      status: checkRun?.status,
      conclusion: checkRun?.conclusion,
    });

    // 如果檢查失敗，記錄並觸發治理
    if (checkRun?.conclusion === 'failure') {
      await governanceTrigger.triggerGovernanceEvent({
        type: GovernanceEventType.POLICY_VIOLATION,
        severity: 'medium',
        source: 'github-check',
        resource: event.repository.full_name,
        details: {
          check_name: checkRun.name,
          check_id: checkRun.id,
          conclusion: checkRun.conclusion,
        },
        autoRepair: false,
      });
    }
  }
}
