/**
 * API 类型定义
 * 统一的请求/响应类型
 */

/**
 * API 响应包装器
 */
export type ApiResult<T> = { 
  data: T; 
  traceId?: string;
  message?: string;
  success: boolean;
  timestamp: string;
};

/**
 * 登录响应接口
 */
export type LoginResponse = { 
  token: string; 
  expiresAt: string;
  user?: UserProfile;
};

/**
 * 用户资料接口
 */
export type UserProfile = { 
  id: string; 
  name: string; 
  email: string; 
  role: string;
  avatar?: string;
  preferences?: Record<string, any>;
};