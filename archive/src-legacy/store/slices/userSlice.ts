/**
 * 用户状态管理切片
 * 处理用户资料、偏好设置等用户相关状态
 */
import { createSlice, createAsyncThunk, PayloadAction } from '@reduxjs/toolkit'; // TODO: Check if this import is used
import { userService } from '@/services/api/modules/user';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 用户资料接口
 */
export interface UserProfile {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  preferences?: Record<string, any>;
}

/**
 * 用户状态接口
 */
interface UserState {
  profile: UserProfile | null;
  loading: boolean;
  error?: string;
}

/**
 * 初始状态
 */
const initialState: UserState = {
  profile: null,
  loading: false,
};

/**
 * 异步获取用户资料操作
 */
export const fetchUserProfile = createAsyncThunk(
  'user/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const profile = await userService.me();
      return profile;
    } catch (error: any) {
      return rejectWithValue(error.message || '获取用户资料失败');
    }
  }
);

/**
 * 异步更新用户资料操作
 */
export const updateUserProfile = createAsyncThunk(
  'user/updateProfile',
  async (profile: Partial<UserProfile>, { rejectWithValue }) => {
    try {
      // 这里调用更新用户资料的API
      // const updatedProfile = await userService.update(profile);
      // return updatedProfile;
      return profile;
    } catch (error: any) {
      return rejectWithValue(error.message || '更新用户资料失败');
    }
  }
);

/**
 * 用户切片
 */
const userSlice = createSlice({
  name: 'user',
  initialState,
  reducers: {
    /**
     * 清除错误
     */
    clearError: state => {
      state.error = undefined;
    },

    /**
     * 更新用户偏好设置
     */
    updatePreferences: (state, action: PayloadAction<Record<string, any>>) => {
      if (state.profile) {
        state.profile.preferences = {
          ...state.profile.preferences,
          ...action.payload,
        };
      }
    },

    /**
     * 重置用户状态
     */
    resetUser: state => {
      state.profile = null;
      state.loading = false;
      state.error = undefined;
    },
  },
  extraReducers: builder => {
    builder
      // 获取用户资料处理
      .addCase(fetchUserProfile.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        state.profile = action.payload;
        state.error = undefined;
      })
      .addCase(fetchUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      })

      // 更新用户资料处理
      .addCase(updateUserProfile.pending, state => {
        state.loading = true;
        state.error = undefined;
      })
      .addCase(updateUserProfile.fulfilled, (state, action) => {
        state.loading = false;
        if (state.profile) {
          state.profile = { ...state.profile, ...action.payload };
        }
        state.error = undefined;
      })
      .addCase(updateUserProfile.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

/**
 * 导出 actions
 */
export const { clearError, updatePreferences, resetUser } = userSlice.actions;

/**
 * 导出 reducer
 */
export default userSlice.reducer;
