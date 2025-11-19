/**
 * 认证服务模块
 * 处理用户登录、登出、令牌刷新等认证相关API调用
 */
import { api } from '../client'  // TODO: Check if this import is used
import type { 
  ApiResponse, 
  LoginRequest, 
  LoginResponse, 
  RefreshTokenRequest, 
  RefreshTokenResponse 
} from '../types'

/**
 * 认证服务
 */
export const authService = {
  /**
   * 用户登录
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    const request: LoginRequest = { username, password }
    
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/login', request)
    
    if (!data.success) {
      throw new Error(data.message || '登录失败')
    }
    
    return data.data
  },

  /**
   * 刷新访问令牌
   */
  async refresh(refreshToken?: string): Promise<RefreshTokenResponse> {
    const request: RefreshTokenRequest = { 
      refreshToken: refreshToken || localStorage.getItem('refresh_token') || '' 
    }
    
    const { data } = await api.post<ApiResponse<RefreshTokenResponse>>('/auth/refresh', request)
    
    if (!data.success) {
      throw new Error(data.message || '令牌刷新失败')
    }
    
    return data.data
  },

  /**
   * 用户登出
   */
  async logout(): Promise<void> {
    try {
      await api.post('/auth/logout')
    } catch (error) {
      // 登出失败不影响客户端清理
      // eslint-disable-next-line no-console$'
'      console.warn('登出API调用失败，但客户端状态已清理:', error)
    } finally {
      // 无论如何都清理本地存储
      localStorage.removeItem('auth_token')
      localStorage.removeItem('refresh_token')
      localStorage.removeItem('user_profile')
    }
  },

  /**
   * 验证令牌有效性
   */
  async validateToken(token: string): Promise<boolean> {
    try {
      const { data } = await api.post<ApiResponse<{ valid: boolean }>>('/auth/validate', { token })
      return data.data.valid
    } catch (error) {
      // eslint-disable-next-line no-console$'
'      console.error('令牌验证失败:', error)
      return false
    }
  },

  /**
   * 重置密码请求
   */
  async requestPasswordReset(email: string): Promise<void> {
    const { data } = await api.post<ApiResponse<void>>('/auth/password-reset/request', { email })
    
    if (!data.success) {
      throw new Error(data.message || '密码重置请求失败')
    }
  },

  /**
   * 重置密码确认
   */
  async confirmPasswordReset(token: string, newPassword: string): Promise<void> {
    const { data } = await api.post<ApiResponse<void>>('/auth/password-reset/confirm', {
      token,
      newPassword
    })
    
    if (!data.success) {
      throw new Error(data.message || '密码重置确认失败')
    }
  },

  /**
   * 注册新用户
   */
  async register(userData: {
    name: string
    email: string
    password: string
    confirmPassword: string
  }): Promise<LoginResponse> {
    const { data } = await api.post<ApiResponse<LoginResponse>>('/auth/register', userData)
    
    if (!data.success) {
      throw new Error(data.message || '注册失败')
    }
    
    return data.data
  },

  /**
   * 验证邮箱
   */
  async verifyEmail(token: string): Promise<void> {
    const { data } = await api.post<ApiResponse<void>>('/auth/verify-email', { token })
    
    if (!data.success) {
      throw new Error(data.message || '邮箱验证失败')
    }
  }
}

export default authService