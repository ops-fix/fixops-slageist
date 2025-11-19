/**
 * Architect Observation Interface
 * 
 * This is a read-only monitoring interface for architects.
 * No commands, no triggers, no manual intervention.
 * Just observation of auto-evolving governance systems.
 */

import { BrowserRouter, Routes, Route } from 'react-router';
import HomePage from './pages/Home';
import DashboardPage from './pages/Dashboard';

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