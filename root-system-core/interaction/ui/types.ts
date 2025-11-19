/**
 * UI Component Types
 * 治理平台 UI 組件類型定義
 */

import type { GovernancePrompt, PromptAction } from '../../governance/meta/governanceMeta';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 增強型治理提示組件屬性
 */
export interface EnhancedGovernancePromptProps {
  prompt: GovernancePrompt;
  context: Record<string, any>;
  onActionExecuted?: (action: PromptAction, result: any) => void;
  onPromptDismissed?: (promptId: string) => void;
  autoTrack?: boolean;
}

/**
 * 治理提示容器屬性
 */
export interface GovernancePromptContainerProps {
  prompts: GovernancePrompt[];
  context: Record<string, any>;
  maxDisplay?: number;
  autoTrack?: boolean;
}

/**
 * 執行狀態
 */
export type ExecutionState = 'idle' | 'executing' | 'completed' | 'failed';

/**
 * 動作執行結果
 */
export interface ActionExecutionResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
}
