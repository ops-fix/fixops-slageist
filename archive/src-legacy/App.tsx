import { BrowserRouter, Routes, Route } from 'react-router'; // TODO: Check if this import is used
import HomePage from '@/pages/Home'; // TODO: Check if this import is used
import DashboardPage from '@/pages/Dashboard';  // TODO: Check if this import is used
// TODO: Check if this import is used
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
