/**
 * Application Entry Point
 * 
 * Architect observation interface for governance platform
 * This is NOT a control interface - it's for monitoring and observation only
 */

import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

// Import styles if needed
// import './index.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);