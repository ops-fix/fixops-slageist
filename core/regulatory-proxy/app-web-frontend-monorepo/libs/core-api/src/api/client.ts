/**
 * API 客户端配置
 * 提供统一的 HTTP 请求客户端和认证令牌管理
 * 使用浏览器内置的 fetch API 替代 axios
 */

/**
 * API 客户端配置
 */
const API_CONFIG = {
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
};

/**
 * 认证令牌管理
 */
let authToken: string | null = null;

/**
 * 设置认证令牌
 */
export const setAuthToken = (token?: string | null) => {
  authToken = token || null;
};

/**
 * 获取当前认证令牌
 */
export const getAuthToken = (): string | null => {
  return authToken;
};

/**
 * 清除认证令牌
 */
export const clearAuthToken = () => {
  authToken = null;
};

/**
 * API 响应包装器
 */
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
  timestamp: string;
}

/**
 * API 错误接口
 */
export interface ApiError {
  message: string;
  code?: string;
  details?: any;
  timestamp: string;
}

/**
 * 创建 API 响应
 */
export const createApiResponse = <T>(data: T, message?: string): ApiResponse<T> => ({
  data,
  message,
  success: true,
  timestamp: new Date().toISOString(),
});

/**
 * 创建 API 错误
 */
export const createApiError = (message: string, code?: string, details?: any): ApiError => ({
  message,
  code,
  details,
  timestamp: new Date().toISOString(),
});

/**
 * 使用 fetch 的 API 客户端
 */
class ApiClient {
  private baseURL: string;
  private timeout: number;

  constructor(config: { baseURL: string; timeout: number }) {
    this.baseURL = config.baseURL;
    this.timeout = config.timeout;
  }

  private async request<T>(
    method: string,
    url: string,
    data?: any,
    options: RequestInit = {}
  ): Promise<T> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...options.headers,
      };

      if (authToken) {
        headers['Authorization'] = `Bearer ${authToken}`;
      }

      const config: RequestInit = {
        method,
        headers,
        signal: controller.signal,
        ...options,
      };

      if (data && method !== 'GET') {
        config.body = JSON.stringify(data);
      }

      const fullUrl = url.startsWith('http') ? url : `${this.baseURL}${url}`;
      
      const response = await fetch(fullUrl, config);
      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      clearTimeout(timeoutId);
      throw error;
    }
  }

  async get<T>(url: string, options?: RequestInit): Promise<T> {
    return this.request<T>('GET', url, undefined, options);
  }

  async post<T>(url: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>('POST', url, data, options);
  }

  async put<T>(url: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>('PUT', url, data, options);
  }

  async patch<T>(url: string, data?: any, options?: RequestInit): Promise<T> {
    return this.request<T>('PATCH', url, data, options);
  }

  async delete<T>(url: string, options?: RequestInit): Promise<T> {
    return this.request<T>('DELETE', url, undefined, options);
  }
}

/**
 * 创建 API 客户端实例
 */
export const api = new ApiClient(API_CONFIG);

export default api;