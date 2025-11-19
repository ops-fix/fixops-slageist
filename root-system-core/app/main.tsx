/**
 * Application Entry Point
 *
 * Architect observation interface for governance platform
 * This is NOT a control interface - it's for monitoring and observation only
 */

import React from 'react'; // TODO: Check if this import is used
import ReactDOM from 'react-dom/client'; // TODO: Check if this import is used
import App from './App';  // TODO: Check if this import is used
// TODO: Check if this import is used
// Auto-initialize governance platform (configuration-driven)
import '..';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
