/**
 * API 端點定義
 */

export const AUTH_ENDPOINTS = {
  LOGIN: '/auth/login',
  LOGOUT: '/auth/logout',
  REFRESH: '/auth/refresh',
  ME: '/auth/me',
} as const;

export const GOVERNANCE_ENDPOINTS = {
  MODULES: '/governance/modules',
  MODULE_BY_ID: (id: string) => `/governance/modules/${id}`,
  EVENTS: '/governance/events',
} as const;

export const SYSTEM_ENDPOINTS = {
  STATUS: '/system/status',
  HEALTH: '/system/health',
  METRICS: '/system/metrics',
} as const;

export const API_ENDPOINTS = {
  AUTH: AUTH_ENDPOINTS,
  GOVERNANCE: GOVERNANCE_ENDPOINTS,
  SYSTEM: SYSTEM_ENDPOINTS,
} as const;

export default API_ENDPOINTS;
