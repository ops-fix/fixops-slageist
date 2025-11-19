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
 * API 响应类型
 */
export type ApiResponse<T> = {
  data: T;
  success: boolean;
  message?: string;
  traceId?: string;
  timestamp?: string;
};

/**
 * 登录请求接口
 */
export type LoginRequest = {
  username: string;
  password: string;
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
 * 刷新令牌请求接口
 */
export type RefreshTokenRequest = {
  refreshToken: string;
};

/**
 * 刷新令牌响应接口
 */
export type RefreshTokenResponse = {
  token: string;
  expiresAt: string;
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

/**
 * 更新用户资料请求接口
 */
export type UpdateProfileRequest = Partial<Omit<UserProfile, 'id'>>;

/**
 * 分页参数接口
 */
export type PaginationParams = {
  page?: number;
  limit?: number;
  sort?: string;
  order?: 'asc' | 'desc';
};

/**
 * 分页响应接口
 */
export type PaginatedResponse<T> = {
  data: T[];
  success: boolean;
  message?: string;
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
};