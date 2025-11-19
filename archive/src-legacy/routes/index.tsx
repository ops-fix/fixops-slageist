/**
 * 应用路由配置
 * 提供完整的路由结构和懒加载支持
 */
import { Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router';
import HomePage from '@/pages/Home';
import DashboardPage from '@/pages/Dashboard';
import NotFoundPage from '@/pages/NotFound';

/**
 * 路由组件
 */
export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Suspense fallback={<div className="flex justify-center items-center min-h-screen">Loading...</div>}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard/*" element={<DashboardPage />} />
          <Route path="/404" element={<NotFoundPage />} />
          <Route path="*" element={<Navigate to="/404" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}