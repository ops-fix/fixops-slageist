/**
 * Identity Service L1 - Standalone Implementation
 * 身份認證服務 L1 層 - 獨立實現
 *
 * 提供基礎的身份認證和授權功能
 */

import express, { Request, Response, NextFunction, Express } from 'express';
import * as jwt from 'jsonwebtoken';
import * as bcrypt from 'bcryptjs';
import crypto from 'crypto';

// UUID生成函數
const generateUUID = (): string => {
  return crypto.randomUUID();
};

// 擴展 Express Request 類型
declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

// Types
interface User {
  id: string;
  username: string;
  email: string;
  passwordHash: string;
  roles: string[];
  createdAt: Date;
  updatedAt: Date;
}

interface JWTPayload {
  userId: string;
  username: string;
  roles: string[];
}

interface LoginRequest {
  username: string;
  password: string;
}

interface CreateUserRequest {
  username: string;
  email: string;
  password: string;
  roles?: string[];
}

// Configuration
const config = {
  port: parseInt(process.env.IDENTITY_SERVICE_PORT || '3001', 10),
  jwtSecret: process.env.JWT_SECRET || 'your-secret-key-change-this',
  jwtExpiration: process.env.JWT_EXPIRATION || '24h',
  hashRounds: 10,
};

// In-memory storage for L1 (替換為實際數據庫在更高層級)
const users: Map<string, User> = new Map();
const refreshTokens: Set<string> = new Set();

// Express app
const app: Express = express();
app.use(express.json());

// Middleware
const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(
    token,
    config.jwtSecret,
    (err: jwt.VerifyErrors | null, payload: string | jwt.JwtPayload | undefined) => {
      if (err) {
        return res.status(403).json({ error: 'Invalid token' });
      }
      req.user = payload as JWTPayload;
      next();
    }
  );
};

const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    const hasRole = roles.some(role => req.user.roles.includes(role));
    if (!hasRole) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

// Utility functions
const generateTokens = (user: User) => {
  const payload: JWTPayload = {
    userId: user.id,
    username: user.username,
    roles: user.roles,
  };

  const accessToken = jwt.sign(payload, config.jwtSecret, {
    expiresIn: config.jwtExpiration,
  } as jwt.SignOptions);

  const refreshToken = jwt.sign({ userId: user.id, type: 'refresh' }, config.jwtSecret, {
    expiresIn: '7d',
  } as jwt.SignOptions);

  refreshTokens.add(refreshToken);

  return { accessToken, refreshToken };
};

const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, config.hashRounds);
};

const verifyPassword = async (password: string, hash: string): Promise<boolean> => {
  return bcrypt.compare(password, hash);
};

// Routes

/**
 * Health check endpoint
 */
app.get('/health', (req: Request, res: Response) => {
  res.json({
    status: 'healthy',
    timestamp: new Date().toISOString(),
    service: 'identity-service-L1',
    version: '1.0.0',
  });
});

/**
 * User login
 */
app.post('/api/v1/auth/login', async (req: Request, res: Response) => {
  try {
    const { username, password }: LoginRequest = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password required' });
    }

    // Find user by username or email
    const user = Array.from(users.values()).find(
      u => u.username === username || u.email === username
    );

    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await verifyPassword(password, user.passwordHash);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const tokens = generateTokens(user);

    res.json({
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        roles: user.roles,
      },
      ...tokens,
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * Token refresh
 */
app.post('/api/v1/auth/refresh', (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken || !refreshTokens.has(refreshToken)) {
    return res.status(403).json({ error: 'Invalid refresh token' });
  }

  try {
    const decoded = jwt.verify(refreshToken, config.jwtSecret) as jwt.JwtPayload & {
      type: string;
      userId: string;
    };

    if (decoded.type !== 'refresh') {
      return res.status(403).json({ error: 'Invalid token type' });
    }

    const user = users.get(decoded.userId);
    if (!user) {
      return res.status(403).json({ error: 'User not found' });
    }

    // Remove old refresh token
    refreshTokens.delete(refreshToken);

    // Generate new tokens
    const tokens = generateTokens(user);

    res.json({
      message: 'Token refreshed successfully',
      ...tokens,
    });
  } catch {
    res.status(403).json({ error: 'Invalid refresh token' });
  }
});

/**
 * Token verification
 */
app.get('/api/v1/auth/verify', authenticateToken, (req, res) => {
  res.json({
    valid: true,
    user: req.user,
  });
});

/**
 * User logout
 */
app.post('/api/v1/auth/logout', (req, res) => {
  const { refreshToken } = req.body;

  if (refreshToken) {
    refreshTokens.delete(refreshToken);
  }

  res.json({ message: 'Logout successful' });
});

/**
 * Create user (admin only)
 */
app.post('/api/v1/users', authenticateToken, requireRole(['admin']), async (req, res) => {
  try {
    const { username, email, password, roles = ['user'] }: CreateUserRequest = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'Username, email, and password required' });
    }

    // Check if user already exists
    const existingUser = Array.from(users.values()).find(
      u => u.username === username || u.email === email
    );

    if (existingUser) {
      return res.status(409).json({ error: 'User already exists' });
    }

    const userId = generateUUID();
    const passwordHash = await hashPassword(password);

    const newUser: User = {
      id: userId,
      username,
      email,
      passwordHash,
      roles,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    users.set(userId, newUser);

    res.status(201).json({
      message: 'User created successfully',
      user: {
        id: newUser.id,
        username: newUser.username,
        email: newUser.email,
        roles: newUser.roles,
        createdAt: newUser.createdAt,
      },
    });
  } catch (error) {
    console.error('Create user error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * List users (admin only)
 */
app.get('/api/v1/users', authenticateToken, requireRole(['admin']), (req, res) => {
  const userList = Array.from(users.values()).map(user => ({
    id: user.id,
    username: user.username,
    email: user.email,
    roles: user.roles,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }));

  res.json({
    users: userList,
    total: userList.length,
  });
});

/**
 * Get current user profile
 */
app.get('/api/v1/profile', authenticateToken, (req, res) => {
  const user = users.get(req.user.userId);

  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    username: user.username,
    email: user.email,
    roles: user.roles,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  });
});

// Initialize default admin user
const initializeDefaultUser = async () => {
  const adminId = generateUUID();
  const defaultAdmin: User = {
    id: adminId,
    username: 'admin',
    email: 'admin@ops-core.local',
    passwordHash: await hashPassword('admin123'), // 預設密碼，生產環境需要修改
    roles: ['admin', 'user'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  users.set(adminId, defaultAdmin);
  console.log('Default admin user created:', defaultAdmin.username);
};

// Start server
const startServer = async () => {
  try {
    await initializeDefaultUser();

    app.listen(config.port, '0.0.0.0', () => {
      console.log(`Identity Service L1 running on port ${config.port}`);
      console.log(`Health check: http://localhost:${config.port}/health`);
      console.log('Default admin credentials: admin / admin123');
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
};

// Export for testing
export {
  app,
  config,
  users,
  generateTokens,
  hashPassword,
  verifyPassword,
  authenticateToken,
  requireRole,
};

// Start server if this file is run directly
if (require.main === module) {
  startServer();
}
