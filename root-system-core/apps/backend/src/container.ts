/**
 * Dependency Injection Container
 * TypeDI container configuration
 */

import { Container } from 'typedi';

// Export the container instance
export default Container;

// Export container utilities
export { Service, Inject } from 'typedi';

// Define interfaces for services
export interface IDatabase {
  healthCheck(): Promise<{ status: string; details: any }>;
  query(sql: string, params?: any[]): Promise<any>;
}

export interface IEventBus {
  healthCheck(): Promise<{ status: string; details: any }>;
  publish(channel: string, message: any): Promise<void>;
  subscribe(channel: string, handler: (message: any) => void): Promise<void>;
}

export interface ILogger {
  info(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
  debug(message: string, meta?: any): void;
}

// Stub service implementations
export class DatabaseService implements IDatabase {
  async healthCheck() {
    return { status: 'healthy', details: {} };
  }
  async query(_sql: string, _params?: any[]) {
    return { rows: [] };
  }
}

export class EventBusService implements IEventBus {
  async healthCheck() {
    return { status: 'healthy', details: {} };
  }
  async publish(_channel: string, _message: any) {
    // Stub implementation
  }
  async subscribe(_channel: string, _handler: (message: any) => void) {
    // Stub implementation
  }
}

export class LoggerService implements ILogger {
  info(message: string, meta?: any) {
    console.log(message, meta);
  }
  error(message: string, meta?: any) {
    console.error(message, meta);
  }
  warn(message: string, meta?: any) {
    console.warn(message, meta);
  }
  debug(message: string, meta?: any) {
    console.debug(message, meta);
  }
}
