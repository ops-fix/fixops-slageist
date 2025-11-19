/**
 * GitHub Integration Initialization
 * 初始化 GitHub 整合功能
 */

import { governanceLogger } from '../../observability/governanceLogger'; // TODO: Check if this import is used
import { globalEventBus } from '../../governance/pipelines/eventBus'; // TODO: Check if this import is used
import { GitHubEventHandler } from './githubEventHandler'; // TODO: Check if this import is used
import { githubWebhookReceiver } from './webhookReceiver'; // TODO: Check if this import is used
import { GitHubGovernanceConfig, GitHubAPIConfig } from './types';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * GitHub 整合配置
 */
export interface GitHubIntegrationConfig {
  governance: Partial<GitHubGovernanceConfig>;
  api: GitHubAPIConfig;
}

/**
 * 初始化 GitHub 整合
 */
export function initializeGitHubIntegration(config: GitHubIntegrationConfig): void {
  governanceLogger.info('初始化 GitHub 整合', {
    owner: config.api.owner,
    repo: config.api.repo,
  });

  // 更新 Webhook 接收器配置
  githubWebhookReceiver.updateConfig(config.governance);

  // 註冊 GitHub 事件處理器到事件總線
  const githubEventHandler = new GitHubEventHandler();
  globalEventBus.subscribe(githubEventHandler);

  governanceLogger.info('GitHub 整合已初始化', {
    handlerRegistered: githubEventHandler.getName(),
    webhookEnabled: githubWebhookReceiver.getConfig().enabled,
  });
}

/**
 * 獲取預設配置
 */
export function getDefaultGitHubConfig(): GitHubIntegrationConfig {
  return {
    governance: {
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
    },
    api: {
      apiUrl: process.env.GITHUB_API_URL || 'https://api.github.com',
      owner: process.env.GITHUB_OWNER || 'root-gov-dev',
      repo: process.env.GITHUB_REPO || 'ArchitectSparkPrototypeDev',
      token: process.env.GITHUB_TOKEN,
      webhookSecret: process.env.GITHUB_WEBHOOK_SECRET,
    },
  };
}
