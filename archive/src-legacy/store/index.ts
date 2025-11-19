/**
 * Redux Store 配置
 * 集成所有状态切片和中间件
 */
import { configureStore } from '@reduxjs/toolkit'; // TODO: Check if this import is used
import authReducer from './slices/authSlice';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 应用状态存储配置
 */
export const store = configureStore({
  reducer: {
    auth: authReducer,
  },
  middleware: getDefaultMiddleware =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ['persist/PERSIST'],
      },
      immutableCheck: true,
    }),
  devTools: process.env.NODE_ENV !== 'production',
});

/**
 * 根状态类型
 */
export type RootState = ReturnType<typeof store.getState>;

/**
 * 应用分发类型
 */
export type AppDispatch = typeof store.dispatch;

/**
 * Store 实例导出
 */
export default store;
