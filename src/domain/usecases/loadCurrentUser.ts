/**
 * Load Current User Use Case
 * Loads the current user's profile information
 */
import type { User } from '../entities';
import type { RootState } from '@/store';

/**
 * Load current user from state or API
 * @param state - Root application state
 * @returns User profile information
 */
export async function loadCurrentUser(state: RootState): Promise<User> {
  // Check if user data is already in the store
  if (state.auth && state.auth.user) {
    return {
      id: state.auth.user.id || '',
      name: state.auth.user.name || '',
      email: state.auth.user.email || '',
      role: state.auth.user.role || 'user',
      avatar: state.auth.user.avatar,
      preferences: state.auth.user.preferences,
    };
  }

  // If not in store, try to load from localStorage
  const cachedProfile = localStorage.getItem('user_profile');
  if (cachedProfile) {
    try {
      const profile = JSON.parse(cachedProfile);
      return {
        id: profile.id || '',
        name: profile.name || '',
        email: profile.email || '',
        role: profile.role || 'user',
        avatar: profile.avatar,
        preferences: profile.preferences,
      };
    } catch (error) {
      console.error('Error parsing cached user profile:', error);
    }
  }

  // Return a default user if nothing is available
  throw new Error('用户未登录或会话已过期');
}