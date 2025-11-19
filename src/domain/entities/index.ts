/**
 * Domain Entities
 * Core business entities used across the application
 */

/**
 * User entity interface
 */
export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  preferences?: Record<string, any>;
  createdAt?: string;
  updatedAt?: string;
}

/**
 * Canonical data entity interface
 */
export interface CanonicalData {
  id: string;
  schema: string;
  data: any;
  transformed: boolean;
  timestamp: string;
  version?: string;
}

/**
 * Marketplace item entity interface
 */
export interface MarketplaceItem {
  id: string;
  name: string;
  description: string;
  category: string;
  price?: number;
  tags?: string[];
  author?: string;
  rating?: number;
  downloads?: number;
  version?: string;
  createdAt?: string;
  updatedAt?: string;
}