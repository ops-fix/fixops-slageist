/**
 * 认证状态管理切片
 * 处理用户认证、令牌管理等认证相关状态
 * 
 * ⚠️ SECURITY NOTE: This implementation uses localStorage for token storage.
 * For production environments, consider:
 * - Using httpOnly cookies for token storage
 * - Implementing secure storage mechanisms
 * - Adding token encryption
 * - Using short-lived tokens with refresh mechanism
 */
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit';
import { authService } from '@/services/api/modules/auth';
import type { UserProfile } from '@/services/api/types';

/**
 * 认证状态接口
 */
interface AuthState {
  token: string | null;
  refreshToken: string | null;
  user: UserProfile | null;
  isAuthenticated: boolean;
  loading: boolean;
  error?: string;
}

/**
 * 初始状态
 */
const initialState: AuthState = {
  token: localStorage.getItem('auth_token'),
  refreshToken: localStorage.getItem('refresh_token'),
  user: null,
  isAuthenticated: !!localStorage.getItem('auth_token'),
  loading: false,
};

/**
 * Sanitize error message to avoid exposing sensitive information
 */
const sanitizeErrorMessage = (error: any, defaultMessage: string): string => {
  if (!error) return defaultMessage;
  // Only expose safe error messages, avoid stack traces and system details
  const message = typeof error === 'string' ? error : error.message || defaultMessage;
  return message.length > 200 ? defaultMessage : message;
};

/**
 * 异步登录操作
 */
export const login = createAsyncThunk(
  'auth/login',
  async ({ username, password }: { username: string; password: string }, { rejectWithValue }) => {
    try {
      const response = await authService.login(username, password);
      // 保存令牌到本地存储
      localStorage.setItem('auth_token', response.token);
      if (response.user) {
        localStorage.setItem('user_profile', JSON.stringify(response.user));
      }
      return response;
    } catch (error: any) {
      return rejectWithValue(sanitizeErrorMessage(error, '登录失败'));
    }
  }
);

/**
 * 异步登出操作
 */
export const logout = createAsyncThunk(
  'auth/logout',
  async (_, { rejectWithValue }) => {
    try {
      await authService.logout();
    } catch (error: any) {
      return rejectWithValue(sanitizeErrorMessage(error, '登出失败'));
    }
  }
);

/**
 * 异步刷新令牌操作
 */
export const refreshToken = createAsyncThunk(
  'auth/refresh',
  async (_, { rejectWithValue, getState }) => {
    try {
      const state = getState() as { auth: AuthState };
      const response = await authService.refresh(state.auth.refreshToken || undefined);
      localStorage.setItem('auth_token', response.token);
      return response;
    } catch (error: any) {
      return rejectWithValue(sanitizeErrorMessage(error, '令牌刷新失败'));
    }
  }
);

/**
 * 认证切片
 */
const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    /**
     * 设置用户信息
     */
    setUser: (state, action: PayloadAction<UserProfile>) => {
      state.user = action.payload;
    },
    
    /**
     * 清除错误
     */
    clearError: (state) => {
      state.error = undefined;
    },
    
    /**
     * 设置令牌
     */
    setToken: (state, action: PayloadAction<{ token: string; refreshToken?: string }>) => {
      state.token = action.payload.token;
      if (action.payload.refreshToken) {
        state.refreshToken = action.payload.refreshToken;
      }
      state.isAuthenticated = true;
      localStorage.setItem('auth_token', action.payload.token);
      if (action.payload.refreshToken) {
        localStorage.setItem('refresh_token', action.payload.refreshToken);
      }
    },
  },
  extraReducers: (builder) => {
    builder
      // 登录处理
      .addCase(login.pending, (state) => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.user = action.payload.user || null;
        state.isAuthenticated = true;
        state.error = undefined;
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.isAuthenticated = false;
      })
      
      // 登出处理
      .addCase(logout.pending, (state) => {
        state.loading = true;
      })
      .addCase(logout.fulfilled, (state) => {
        state.loading = false;
        state.token = null;
        state.refreshToken = null;
        state.user = null;
        state.isAuthenticated = false;
        state.error = undefined;
      })
      .addCase(logout.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        // 即使登出失败也清理本地状态
        state.token = null;
        state.refreshToken = null;
        state.user = null;
        state.isAuthenticated = false;
      })
      
      // 刷新令牌处理
      .addCase(refreshToken.pending, (state) => {
        state.loading = true;
      })
      .addCase(refreshToken.fulfilled, (state, action) => {
        state.loading = false;
        state.token = action.payload.token;
        state.error = undefined;
      })
      .addCase(refreshToken.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
        state.token = null;
        state.refreshToken = null;
        state.user = null;
        state.isAuthenticated = false;
      });
  },
});

/**
 * 导出 actions
 */
export const { setUser, clearError, setToken } = authSlice.actions;

/**
 * 导出 reducer
 */
export default authSlice.reducer;
