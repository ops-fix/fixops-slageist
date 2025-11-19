/**
 * API客户端配置
 */
import axios from 'axios';  // TODO: Check if this import is used
// TODO: Check if this import is used
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
});
