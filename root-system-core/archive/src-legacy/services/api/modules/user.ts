/**
 * 用户服务模块
 * 处理用户资料、偏好设置、权限管理等用户相关API调用
 */
import { api } from '../client'; // TODO: Check if this import is used
import type {
  ApiResponse,
  UserProfile,
  UpdateProfileRequest,
  PaginatedResponse,
  PaginationParams,
} from '../types';

/**
 * 用户服务
 */
export const userService = {
  /**
   * 获取当前用户资料
   */
  async me(): Promise<UserProfile> {
    const { data } = await api.get<ApiResponse<UserProfile>>('/users/me');

    if (!data.success) {
      throw new Error(data.message || '获取用户资料失败');
    }

    // 缓存用户资料到本地存储
    localStorage.setItem('user_profile', JSON.stringify(data.data));

    return data.data;
  },

  /**
   * 更新用户资料
   */
  async updateProfile(profileData: UpdateProfileRequest): Promise<UserProfile> {
    const { data } = await api.patch<ApiResponse<UserProfile>>('/users/me', profileData);

    if (!data.success) {
      throw new Error(data.message || '更新用户资料失败');
    }

    // 更新本地存储的用户资料
    localStorage.setItem('user_profile', JSON.stringify(data.data));

    return data.data;
  },

  /**
   * 更新用户偏好设置
   */
  async updatePreferences(preferences: Record<string, any>): Promise<UserProfile> {
    const { data } = await api.patch<ApiResponse<UserProfile>>('/users/me/preferences', {
      preferences,
    });

    if (!data.success) {
      throw new Error(data.message || '更新用户偏好设置失败');
    }

    // 更新本地存储的用户资料
    localStorage.setItem('user_profile', JSON.stringify(data.data));

    return data.data;
  },

  /**
   * 更改密码
   */
  async changePassword(currentPassword: string, newPassword: string): Promise<void> {
    const { data } = await api.post<ApiResponse<void>>('/users/me/change-password', {
      currentPassword,
      newPassword,
    });

    if (!data.success) {
      throw new Error(data.message || '更改密码失败');
    }
  },

  /**
   * 上传用户头像
   */
  async uploadAvatar(file: File): Promise<UserProfile> {
    const formData = new FormData();
    formData.append('avatar', file);

    const { data } = await api.post<ApiResponse<UserProfile>>('/users/me/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    if (!data.success) {
      throw new Error(data.message || '上传头像失败');
    }

    // 更新本地存储的用户资料
    localStorage.setItem('user_profile', JSON.stringify(data.data));

    return data.data;
  },

  /**
   * 获取用户列表（管理员权限）
   */
  async getUsers(
    params?: PaginationParams & { search?: string }
  ): Promise<PaginatedResponse<UserProfile>> {
    const { data } = await api.get<PaginatedResponse<UserProfile>>('/users', { params });

    if (!data.success) {
      throw new Error(data.message || '获取用户列表失败');
    }

    return data;
  },

  /**
   * 获取指定用户资料
   */
  async getUserById(userId: string): Promise<UserProfile> {
    const { data } = await api.get<ApiResponse<UserProfile>>(`/users/${userId}`);

    if (!data.success) {
      throw new Error(data.message || '获取用户资料失败');
    }

    return data.data;
  },

  /**
   * 更新指定用户资料（管理员权限）
   */
  async updateUser(userId: string, userData: Partial<UserProfile>): Promise<UserProfile> {
    const { data } = await api.patch<ApiResponse<UserProfile>>(`/users/${userId}`, userData);

    if (!data.success) {
      throw new Error(data.message || '更新用户资料失败');
    }

    return data.data;
  },

  /**
   * 删除用户（管理员权限）
   */
  async deleteUser(userId: string): Promise<void> {
    const { data } = await api.delete<ApiResponse<void>>(`/users/${userId}`);

    if (!data.success) {
      throw new Error(data.message || '删除用户失败');
    }
  },

  /**
   * 获取用户统计信息
   */
  async getStats(): Promise<{
    totalUsers: number;
    activeUsers: number;
    newUsersToday: number;
    userGrowth: number;
  }> {
    const { data } = await api.get<ApiResponse<any>>('/users/stats');

    if (!data.success) {
      throw new Error(data.message || '获取用户统计信息失败');
    }

    return data.data;
  },
};

export default userService;
