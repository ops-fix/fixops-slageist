/**
 * 治理平台 API 客戶端
 * 提供統一的 HTTP 請求客戶端和認證令牌管理
 * 使用瀏覽器內置的 fetch API
 */

import { governanceLogger } from '../../../observability/governanceLogger';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * API 客戶端配置
 */
export interface ApiClientConfig {
  baseURL: string;
  timeout: number;
  headers?: Record<string, string>;
}

/**
 * API 響應包裝器
 */
export interface ApiResponse<T = any> {
  data: T;
  message?: string;
  success: boolean;
  timestamp: string;
  traceId?: string;
}

/**
 * API 錯誤接口
 */
export interface ApiError {
  message: string;
  code?: string;
  status?: number;
  details?: any;
  timestamp: string;
}

/**
 * 認證令牌管理
 */
class AuthTokenManager {
  private token: string | null = null;

  setToken(token?: string | null): void {
    this.token = token || null;

    if (token) {
      governanceLogger.debug('認證令牌已設置');
    } else {
      governanceLogger.debug('認證令牌已清除');
    }
  }

  getToken(): string | null {
    return this.token;
  }

  clearToken(): void {
    this.token = null;
    governanceLogger.debug('認證令牌已清除');
  }

  hasToken(): boolean {
    return this.token !== null && this.token.length > 0;
  }
}

export const authTokenManager = new AuthTokenManager();

/**
 * API 客戶端類
 */
export class GovernanceApiClient {
  private config: ApiClientConfig;

  constructor(config: Partial<ApiClientConfig> = {}) {
    this.config = {
      baseURL: config.baseURL || '/api',
      timeout: config.timeout || 15000,
      headers: config.headers || {},
    };

    governanceLogger.info('治理 API 客戶端已初始化', {
      baseURL: this.config.baseURL,
      timeout: this.config.timeout,
    });
  }

  /**
   * 執行 HTTP 請求
   */
  private async request<T>(
    method: string,
    url: string,
    data?: any,
    options: RequestInit = {}
  ): Promise<ApiResponse<T>> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.config.timeout);

    try {
      const headers: HeadersInit = {
        'Content-Type': 'application/json',
        ...this.config.headers,
        ...options.headers,
      };

      const token = authTokenManager.getToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const requestConfig: RequestInit = {
        method,
        headers,
        signal: controller.signal,
        ...options,
      };

      if (data && method !== 'GET') {
        requestConfig.body = JSON.stringify(data);
      }

      const fullUrl = url.startsWith('http') ? url : `${this.config.baseURL}${url}`;

      const startTime = Date.now();
      const response = await fetch(fullUrl, requestConfig);
      const duration = Date.now() - startTime;

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw this.createError(
          errorData.message || `HTTP error! status: ${response.status}`,
          errorData.code || `HTTP_${response.status}`,
          response.status,
          errorData
        );
      }

      const responseData = await response.json();
      return this.createResponse(responseData);
    } catch (error) {
      clearTimeout(timeoutId);

      if (error instanceof Error && error.name === 'AbortError') {
        throw this.createError('請求超時', 'TIMEOUT');
      }

      throw error;
    }
  }

  private createResponse<T>(data: any): ApiResponse<T> {
    if (data && typeof data === 'object' && 'success' in data) {
      return data as ApiResponse<T>;
    }

    return {
      data,
      success: true,
      timestamp: new Date().toISOString(),
    };
  }

  private createError(message: string, code?: string, status?: number, details?: any): ApiError {
    return {
      message,
      code,
      status,
      details,
      timestamp: new Date().toISOString(),
    };
  }

  async get<T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('GET', url, undefined, options);
  }

  async post<T>(url: string, data?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('POST', url, data, options);
  }

  async put<T>(url: string, data?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('PUT', url, data, options);
  }

  async patch<T>(url: string, data?: any, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('PATCH', url, data, options);
  }

  async delete<T>(url: string, options?: RequestInit): Promise<ApiResponse<T>> {
    return this.request<T>('DELETE', url, undefined, options);
  }

  updateConfig(config: Partial<ApiClientConfig>): void {
    this.config = { ...this.config, ...config };
  }

  getConfig(): ApiClientConfig {
    return { ...this.config };
  }
}

export const governanceApi = new GovernanceApiClient();

export const setAuthToken = (token?: string | null): void => {
  authTokenManager.setToken(token);
};

export const getAuthToken = (): string | null => {
  return authTokenManager.getToken();
};

export const clearAuthToken = (): void => {
  authTokenManager.clearToken();
};

export default governanceApi;
