/**
 * GitHub Integration Types
 * GitHub 整合相關的型別定義
 */

/**
 * GitHub 事件類型
 */
export enum GitHubEventType {
  PUSH = 'push',
  PULL_REQUEST = 'pull_request',
  PULL_REQUEST_REVIEW = 'pull_request_review',
  COMMIT_COMMENT = 'commit_comment',
  ISSUE_COMMENT = 'issue_comment',
  CREATE = 'create',
  DELETE = 'delete',
  RELEASE = 'release',
  WORKFLOW_RUN = 'workflow_run',
  CHECK_RUN = 'check_run',
  CHECK_SUITE = 'check_suite',
  STATUS = 'status',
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
    full_name: string;
    owner: {
      login: string;
      type: string;
    };
    default_branch: string;
  };
  sender: {
    login: string;
    type: string;
  };
  payload: any;
  timestamp: number;
}

/**
 * GitHub Push 事件
 */
export interface GitHubPushEvent extends GitHubWebhookEvent {
  type: GitHubEventType.PUSH;
  payload: {
    ref: string;
    before: string;
    after: string;
    commits: Array<{
      id: string;
      message: string;
      author: {
        name: string;
        email: string;
      };
      added: string[];
      modified: string[];
      removed: string[];
    }>;
    head_commit: any;
  };
}

/**
 * GitHub Pull Request 事件
 */
export interface GitHubPullRequestEvent extends GitHubWebhookEvent {
  type: GitHubEventType.PULL_REQUEST;
  action: 'opened' | 'closed' | 'reopened' | 'synchronize' | 'edited';
  payload: {
    number: number;
    pull_request: {
      id: number;
      number: number;
      state: string;
      title: string;
      body: string;
      user: {
        login: string;
      };
      head: {
        ref: string;
        sha: string;
      };
      base: {
        ref: string;
        sha: string;
      };
      merged: boolean;
      mergeable: boolean | null;
      changed_files: number;
      additions: number;
      deletions: number;
    };
  };
}

/**
 * GitHub Issue Comment 事件
 */
export interface GitHubIssueCommentEvent extends GitHubWebhookEvent {
  type: GitHubEventType.ISSUE_COMMENT;
  action: 'created' | 'edited' | 'deleted';
  payload: {
    issue: {
      number: number;
      title: string;
      body: string;
      state: string;
      user: {
        login: string;
      };
      pull_request?: {
        url: string;
      };
    };
    comment: {
      id: number;
      body: string;
      user: {
        login: string;
      };
      created_at: string;
      updated_at: string;
    };
  };
}

/**
 * GitHub 狀態檢查結果
 */
export interface GitHubStatusCheckResult {
  context: string;
  state: 'pending' | 'success' | 'failure' | 'error';
  description: string;
  target_url?: string;
  details_url?: string;
}

/**
 * GitHub 治理配置
 */
export interface GitHubGovernanceConfig {
  enabled: boolean;
  autoTriggerOnPush: boolean;
  autoTriggerOnPR: boolean;
  requireStatusCheck: boolean;
  statusCheckContext: string;
  autoCommentOnPR: boolean;
  autoLabelOnIssues: boolean;
  governanceRules: {
    enforceNamingConventions: boolean;
    enforceCodeOwnership: boolean;
    enforceSecurityScans: boolean;
    enforceComplianceChecks: boolean;
  };
}

/**
 * GitHub API 配置
 */
export interface GitHubAPIConfig {
  token?: string;
  apiUrl: string;
  webhookSecret?: string;
  owner: string;
  repo: string;
}
