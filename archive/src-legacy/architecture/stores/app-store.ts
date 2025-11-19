/**
 * 应用状态存储配置
 */
import { configureStore } from '@reduxjs/toolkit';  // TODO: Check if this import is used
// TODO: Check if this import is used
export const store = configureStore({
  reducer: {
    // 这里可以添加更多的reducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
