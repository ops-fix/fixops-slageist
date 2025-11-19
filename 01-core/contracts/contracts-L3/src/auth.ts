/**
 * Authentication Service - JWT-based Authentication
 *
 * Provides JWT token generation, validation, and user authentication
 * with bcrypt password hashing.
 */

import * as jwt from 'jsonwebtoken';
import * as bcrypt from 'bcrypt';
import { EventEmitter } from 'events';

export interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  tenantId: string;
  roles: string[];
  active: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface TokenPayload {
  userId: string;
  username: string;
  tenantId: string;
  roles: string[];
}

export interface LoginResult {
  success: boolean;
  token?: string;
  refreshToken?: string;
  expiresIn?: number;
  user?: Omit<User, 'passwordHash'>;
}

export interface AuthConfig {
  jwtSecret: string;
  jwtExpiresIn?: string;
  refreshTokenExpiresIn?: string;
  bcryptRounds?: number;
}

/**
 * AuthService class
 *
 * Handles user authentication, token management, and password hashing.
 */
export class AuthService extends EventEmitter {
  private jwtSecret: string;
  private jwtExpiresIn: string;
  private refreshTokenExpiresIn: string;
  private bcryptRounds: number;
  private users: Map<string, User>;

  constructor(config: AuthConfig) {
    super();
    this.jwtSecret = config.jwtSecret;
    this.jwtExpiresIn = config.jwtExpiresIn || '1h';
    this.refreshTokenExpiresIn = config.refreshTokenExpiresIn || '7d';
    this.bcryptRounds = config.bcryptRounds || 10;
    this.users = new Map();
  }

  async initialize(): Promise<void> {
    console.log('[AUTH] Initialized');
  }

  /**
   * Register a new user
   */
  async register(
    username: string,
    email: string,
    password: string,
    tenantId: string,
    roles: string[] = ['user']
  ): Promise<User> {
    // Hash password
    const passwordHash = await bcrypt.hash(password, this.bcryptRounds);

    const user: User = {
      id: this.generateId(),
      username,
      email,
      passwordHash,
      tenantId,
      roles,
      active: true,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    this.users.set(user.id, user);

    this.emit('user:registered', {
      userId: user.id,
      username: user.username,
      tenantId: user.tenantId,
    });

    return user;
  }

  /**
   * Login user and generate tokens
   */
  async login(username: string, password: string, tenantId: string): Promise<LoginResult> {
    // Find user
    const user = Array.from(this.users.values()).find(
      u => u.username === username && u.tenantId === tenantId
    );

    if (!user) {
      this.emit('auth:failed', { username, tenantId, reason: 'user_not_found' });
      return { success: false };
    }

    if (!user.active) {
      this.emit('auth:failed', { username, tenantId, reason: 'user_inactive' });
      return { success: false };
    }

    // Verify password
    const validPassword = await bcrypt.compare(password, user.passwordHash);
    if (!validPassword) {
      this.emit('auth:failed', { username, tenantId, reason: 'invalid_password' });
      return { success: false };
    }

    // Generate tokens
    const payload: TokenPayload = {
      userId: user.id,
      username: user.username,
      tenantId: user.tenantId,
      roles: user.roles,
    };

    const token = this.generateAccessToken(payload);
    const refreshToken = this.generateRefreshToken(payload);

    this.emit('auth:success', {
      userId: user.id,
      username: user.username,
      tenantId: user.tenantId,
    });

    return {
      success: true,
      token,
      refreshToken,
      expiresIn: this.parseExpiry(this.jwtExpiresIn),
      user: this.sanitizeUser(user),
    };
  }

  /**
   * Verify and decode JWT token
   */
  verifyToken(token: string): TokenPayload {
    try {
      const decoded = jwt.verify(token, this.jwtSecret) as TokenPayload;
      return decoded;
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  /**
   * Refresh access token
   */
  async refreshAccessToken(refreshToken: string): Promise<{ token: string; expiresIn: number }> {
    const payload = this.verifyToken(refreshToken);
    const newToken = this.generateAccessToken(payload);

    return {
      token: newToken,
      expiresIn: this.parseExpiry(this.jwtExpiresIn),
    };
  }

  /**
   * Get user by ID
   */
  async getUser(userId: string): Promise<User | null> {
    return this.users.get(userId) || null;
  }

  /**
   * Update user
   */
  async updateUser(userId: string, updates: Partial<User>): Promise<void> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error(`User not found: ${userId}`);
    }

    Object.assign(user, updates, { updatedAt: new Date() });
    this.users.set(userId, user);

    this.emit('user:updated', { userId });
  }

  /**
   * Change password
   */
  async changePassword(userId: string, oldPassword: string, newPassword: string): Promise<void> {
    const user = this.users.get(userId);
    if (!user) {
      throw new Error(`User not found: ${userId}`);
    }

    const validPassword = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!validPassword) {
      throw new Error('Invalid current password');
    }

    user.passwordHash = await bcrypt.hash(newPassword, this.bcryptRounds);
    user.updatedAt = new Date();
    this.users.set(userId, user);

    this.emit('password:changed', { userId });
  }

  /**
   * Deactivate user
   */
  async deactivateUser(userId: string): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.active = false;
      user.updatedAt = new Date();
      this.users.set(userId, user);
      this.emit('user:deactivated', { userId });
    }
  }

  /**
   * Generate access token
   */
  generateAccessToken(payload: TokenPayload): string {
    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn,
    });
  }

  /**
   * Generate refresh token
   */
  private generateRefreshToken(payload: TokenPayload): string {
    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.refreshTokenExpiresIn,
    });
  }

  /**
   * Remove sensitive data from user object
   */
  private sanitizeUser(user: User): Omit<User, 'passwordHash'> {
    const { passwordHash, ...sanitized } = user;
    return sanitized;
  }

  /**
   * Parse expiry string to seconds
   */
  private parseExpiry(expiry: string): number {
    const match = expiry.match(/^(\d+)([smhd])$/);
    if (!match) return 3600;

    const value = parseInt(match[1], 10);
    const unit = match[2];

    const multipliers = { s: 1, m: 60, h: 3600, d: 86400 };
    return value * multipliers[unit];
  }

  /**
   * Generate unique ID
   */
  private generateId(): string {
    return `user_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}
