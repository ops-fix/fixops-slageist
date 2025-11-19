/**
 * 应用提供者包装器
 */
import React from 'react';  // TODO: Check if this import is used
// TODO: Check if this import is used
interface AppProvidersProps {
  children: React.ReactNode;
}

export const AppProviders: React.FC<AppProvidersProps> = ({ children }) => {
  return <React.StrictMode>{children}</React.StrictMode>;
};
