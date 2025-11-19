/**
 * Core Interaction UI API Module
 */

export { 
  governanceApi,
  GovernanceApiClient,
  authTokenManager,
  setAuthToken,
  getAuthToken,
  clearAuthToken
} from './client';

export type {
  ApiClientConfig,
  ApiResponse,
  ApiError
} from './client';

export type {
  ApiResult,
  LoginResponse,
  UserProfile
} from './types';

export { API_ENDPOINTS } from './endpoints';
