/**
 * Core Interaction UI Components
 * 治理平台核心交互 UI 組件
 */

// UI Components
export { GovernanceDashboard } from './governanceDashboard';
export type { GovernanceDashboardProps, GovernanceMetrics } from './governanceDashboard';

export { 
  EnhancedGovernancePrompt, 
  GovernancePromptContainer 
} from './governancePromptPanel';

export type { 
  EnhancedGovernancePromptProps 
} from './types';

// API Client
export {
  governanceApi,
  authTokenManager,
  setAuthToken,
  getAuthToken,
  clearAuthToken,
  API_ENDPOINTS
} from './api';
