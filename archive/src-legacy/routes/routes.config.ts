/**
 * 路由配置定义
 * 集中管理所有路由路径和组件映射
 */
import { lazy } from 'react';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 路由配置接口
 */
export interface RouteItem {
  path: string;
  component: React.ComponentType;
  label?: string;
  requiresAuth?: boolean;
}

/**
 * 懒加载路由组件
 */
const HomePage = lazy(() => import('@/pages/Home'));
const DashboardPage = lazy(() => import('@/pages/Dashboard'));
const AIArchitectDemo = lazy(() => import('@/pages/AIArchitectDemo'));
const NotFoundPage = lazy(() => import('@/pages/NotFound'));

/**
 * 路由配置数组
 */
export const RouteConfig: RouteItem[] = [
  {
    path: '/home',
    component: HomePage,
    label: '首页',
    requiresAuth: false,
  },
  {
    path: '/dashboard',
    component: DashboardPage,
    label: '仪表板',
    requiresAuth: true,
  },
  {
    path: '/ai-architect',
    component: AIArchitectDemo,
    label: 'AI架构师',
    requiresAuth: true,
  },
  {
    path: '/404',
    component: NotFoundPage,
    label: '页面未找到',
    requiresAuth: false,
  },
];

/**
 * 获取需要认证的路由
 */
export const getAuthRoutes = (): RouteItem[] => RouteConfig.filter(route => route.requiresAuth);

/**
 * 获取公共路由
 */
export const getPublicRoutes = (): RouteItem[] => RouteConfig.filter(route => !route.requiresAuth);
