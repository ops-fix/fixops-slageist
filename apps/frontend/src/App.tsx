/**
 * Architect Observation Interface
 *
 * This is a read-only monitoring interface for architects.
 * No commands, no triggers, no manual intervention.
 * Just observation of auto-evolving governance systems.
 */

import { BrowserRouter, Routes, Route } from 'react-router'; // TODO: Check if this import is used
import HomePage from './pages/Home'; // TODO: Check if this import is used
import DashboardPage from './pages/Dashboard';  // TODO: Check if this import is used
// TODO: Check if this import is used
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
