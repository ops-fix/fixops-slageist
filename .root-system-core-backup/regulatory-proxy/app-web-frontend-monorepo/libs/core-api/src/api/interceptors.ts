/**
 * API 拦截器配置
 * 处理请求/响应拦截、错误处理、认证令牌注入
 */
import { api } from './client'  // TODO: Check if this import is used
  // TODO: Check if this import is used
/**
 * 安装 API 拦截器
 */
export const installInterceptors = () => {
  // 请求拦截器
  api.interceptors.request.use(
    (config) => {
      // 注入平台标识和追踪ID
      config.headers['x-platform'] = 'intelligent-hyperautomation'
      config.headers['x-trace-id'] = generateTraceId()
      
      // 记录请求日志（开发环境）
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console$'
'        console.log(`🚀 API Request: ${config.method?.toUpperCase()} ${config.url}`, config.data)
      }
      
      return config
    },
    (error) => {
      // eslint-disable-next-line no-console$'
'      console.error('❌ Request Interceptor Error:', error)
      return Promise.reject(error)
    }
  )

  // 响应拦截器
  api.interceptors.response.use(
    (response) => {
      // 记录响应日志（开发环境）
      if (import.meta.env.DEV) {
        // eslint-disable-next-line no-console$'
'        console.log(`✅ API Response: ${response.status} ${response.config.url}`, response.data)
      }
      return response
    },
    (error) => {
      // 统一错误处理
      const errorMessage = getErrorMessage(error)
      
      // 记录错误日志
      // eslint-disable-next-line no-console$'
'      console.error('❌ API Error:', {
        url: error.config?.url,
        method: error.config?.method,
        status: error.response?.status,
        message: errorMessage
      })

      // 处理认证错误
      if (error.response?.status === 401) {
        handleAuthError()
      }

      // 处理网络错误
      if (!error.response) {
        handleNetworkError()
      }

      return Promise.reject(error)
    }
  )
}

/**
 * 生成追踪ID
 */
const generateTraceId = (): string => {
  return `trace-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
}

/**
 * 获取错误消息
 */
const getErrorMessage = (error: any): string => {
  if (error.response?.data?.message) {
    return error.response.data.message
  }
  if (error.message) {
    return error.message
  }
  return '网络请求失败，请稍后重试'
}

/**
 * 处理认证错误
 */
const handleAuthError = () => {
  // 清除本地存储的认证信息
  localStorage.removeItem('auth_token')
  localStorage.removeItem('user_profile')
  
  // 重定向到登录页
  if (window.location.pathname !== '/login') {
    window.location.href = '/login'
  }
}

/**
 * 处理网络错误
 */
const handleNetworkError = () => {
  // 可以在这里显示网络错误提示
  // eslint-disable-next-line no-console$'
'  console.error('网络连接异常，请检查网络设置')
}

export default installInterceptors