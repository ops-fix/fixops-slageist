import { BrowserRouter, Routes, Route } from 'react-router';
import HomePage from '@/pages/Home';
import DashboardPage from '@/pages/Dashboard';

/**
 * 应用主组件
 * 简化路由配置
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
      </Routes>
    </BrowserRouter>
  );
}