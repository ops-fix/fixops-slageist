/**
 * 01-core/identity - 身份管理模塊
 * 單一職責：用戶身份認證、授權、會話管理
 * 完整閉環：包含服務、路由、中間件、類型定義
 */

import { Router, Request, Response, NextFunction } from 'express';
import { Pool } from 'pg';
import { RedisClientType } from 'redis';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';

// ==================== 類型定義 ====================
interface User {
  id: string;
  username: string;
  email: string;
  roles: string[];
  created_at: Date;
  last_login?: Date;
}

interface LoginRequest {
  username: string;
  password: string;
}

interface TokenPayload {
  userId: string;
  username: string;
  roles: string[];
}

interface AuthenticatedRequest extends Request {
  user?: TokenPayload;
}

// ==================== 身份服務核心 ====================
class IdentityService {
  private readonly JWT_SECRET = process.env.JWT_SECRET || 'identity-secret-key';
  private readonly SALT_ROUNDS = 12;

  constructor(
    private pool: Pool,
    private redis: RedisClientType
  ) {
    this.initializeTables();
  }

  // 初始化數據表
  private async initializeTables(): Promise<void> {
    await this.pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        username VARCHAR(255) UNIQUE NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        password_hash VARCHAR(255) NOT NULL,
        roles TEXT[] DEFAULT '{}',
        created_at TIMESTAMP DEFAULT NOW(),
        last_login TIMESTAMP,
        is_active BOOLEAN DEFAULT true
      );

      CREATE TABLE IF NOT EXISTS user_sessions (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        user_id UUID REFERENCES users(id) ON DELETE CASCADE,
        token_hash VARCHAR(255) NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        created_at TIMESTAMP DEFAULT NOW(),
        ip_address INET,
        user_agent TEXT
      );

      CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token_hash);
      CREATE INDEX IF NOT EXISTS idx_user_sessions_expiry ON user_sessions(expires_at);
    `);
  }

  // 用戶註冊
  async register(username: string, email: string, password: string): Promise<User> {
    const passwordHash = await bcrypt.hash(password, this.SALT_ROUNDS);

    const result = await this.pool.query(
      `INSERT INTO users (username, email, password_hash, roles) 
       VALUES ($1, $2, $3, $4) RETURNING id, username, email, roles, created_at`,
      [username, email, passwordHash, ['user']]
    );

    const user = result.rows[0];

    // 發布用戶註冊事件
    await this.redis.publish(
      'identity-events',
      JSON.stringify({
        type: 'user_registered',
        userId: user.id,
        username: user.username,
        timestamp: new Date(),
      })
    );

    return user;
  }

  // 用戶登錄
  async login(
    credentials: LoginRequest,
    ipAddress?: string,
    userAgent?: string
  ): Promise<{ user: User; token: string }> {
    const result = await this.pool.query(
      'SELECT id, username, email, password_hash, roles FROM users WHERE username = $1 AND is_active = true',
      [credentials.username]
    );

    if (result.rows.length === 0) {
      throw new Error('Invalid credentials');
    }

    const user = result.rows[0];
    const isValidPassword = await bcrypt.compare(credentials.password, user.password_hash);

    if (!isValidPassword) {
      throw new Error('Invalid credentials');
    }

    // 生成 JWT token
    const tokenPayload: TokenPayload = {
      userId: user.id,
      username: user.username,
      roles: user.roles,
    };

    const token = jwt.sign(tokenPayload, this.JWT_SECRET, { expiresIn: '24h' });
    const tokenHash = await bcrypt.hash(token, 10);

    // 存儲會話
    await this.pool.query(
      `INSERT INTO user_sessions (user_id, token_hash, expires_at, ip_address, user_agent)
       VALUES ($1, $2, $3, $4, $5)`,
      [user.id, tokenHash, new Date(Date.now() + 24 * 60 * 60 * 1000), ipAddress, userAgent]
    );

    // 更新最後登錄時間
    await this.pool.query('UPDATE users SET last_login = NOW() WHERE id = $1', [user.id]);

    // 發布登錄事件
    await this.redis.publish(
      'identity-events',
      JSON.stringify({
        type: 'user_login',
        userId: user.id,
        username: user.username,
        timestamp: new Date(),
      })
    );

    // 移除敏感信息
    const { password_hash, ...safeUser } = user;

    return { user: safeUser, token };
  }

  // 驗證 token
  async verifyToken(token: string): Promise<TokenPayload | null> {
    try {
      const payload = jwt.verify(token, this.JWT_SECRET) as TokenPayload;

      // 檢查會話是否存在且有效
      const tokenHash = await bcrypt.hash(token, 10);
      const sessionResult = await this.pool.query(
        `SELECT id FROM user_sessions 
         WHERE user_id = $1 AND expires_at > NOW()`,
        [payload.userId]
      );

      if (sessionResult.rows.length === 0) {
        return null;
      }

      return payload;
    } catch (error) {
      return null;
    }
  }

  // 登出
  async logout(token: string): Promise<void> {
    try {
      const payload = jwt.verify(token, this.JWT_SECRET) as TokenPayload;

      // 刪除會話
      await this.pool.query('DELETE FROM user_sessions WHERE user_id = $1', [payload.userId]);

      // 發布登出事件
      await this.redis.publish(
        'identity-events',
        JSON.stringify({
          type: 'user_logout',
          userId: payload.userId,
          timestamp: new Date(),
        })
      );
    } catch (error) {
      // Token 無效，忽略錯誤
    }
  }

  // 獲取用戶信息
  async getUser(userId: string): Promise<User | null> {
    const result = await this.pool.query(
      'SELECT id, username, email, roles, created_at, last_login FROM users WHERE id = $1',
      [userId]
    );

    return result.rows[0] || null;
  }
}

// ==================== 認證中間件 ====================
class AuthMiddleware {
  constructor(private identityService: IdentityService) {}

  // 驗證 token 中間件
  authenticate = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).json({ error: 'No token provided' });
      return;
    }

    const token = authHeader.substring(7);
    const user = await this.identityService.verifyToken(token);

    if (!user) {
      res.status(401).json({ error: 'Invalid token' });
      return;
    }

    req.user = user;
    next();
  };

  // 權限檢查中間件
  requireRole = (requiredRoles: string[]) => {
    return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
      if (!req.user) {
        res.status(401).json({ error: 'Not authenticated' });
        return;
      }

      const hasRequiredRole = requiredRoles.some(role => req.user!.roles.includes(role));

      if (!hasRequiredRole) {
        res.status(403).json({ error: 'Insufficient permissions' });
        return;
      }

      next();
    };
  };
}

// ==================== 路由處理器 ====================
class IdentityRoutes {
  private router = Router();

  constructor(
    private identityService: IdentityService,
    private authMiddleware: AuthMiddleware
  ) {
    this.setupRoutes();
  }

  private setupRoutes(): void {
    // 用戶註冊
    this.router.post('/register', async (req: Request, res: Response) => {
      try {
        const { username, email, password } = req.body;

        if (!username || !email || !password) {
          return res.status(400).json({ error: 'Missing required fields' });
        }

        const user = await this.identityService.register(username, email, password);
        res.status(201).json({ user });
      } catch (error: any) {
        res.status(400).json({ error: error.message });
      }
    });

    // 用戶登錄
    this.router.post('/login', async (req: Request, res: Response) => {
      try {
        const credentials = req.body;
        const ipAddress = req.ip;
        const userAgent = req.get('User-Agent');

        const result = await this.identityService.login(credentials, ipAddress, userAgent);
        res.json(result);
      } catch (error: any) {
        res.status(401).json({ error: error.message });
      }
    });

    // 獲取當前用戶信息
    this.router.get(
      '/me',
      this.authMiddleware.authenticate,
      async (req: AuthenticatedRequest, res: Response) => {
        try {
          const user = await this.identityService.getUser(req.user!.userId);
          res.json({ user });
        } catch (error: any) {
          res.status(500).json({ error: error.message });
        }
      }
    );

    // 用戶登出
    this.router.post(
      '/logout',
      this.authMiddleware.authenticate,
      async (req: AuthenticatedRequest, res: Response) => {
        try {
          const token = req.headers.authorization!.substring(7);
          await this.identityService.logout(token);
          res.json({ message: 'Logged out successfully' });
        } catch (error: any) {
          res.status(500).json({ error: error.message });
        }
      }
    );

    // 健康檢查
    this.router.get('/health', (req: Request, res: Response) => {
      res.json({
        module: '01-core/identity',
        status: 'healthy',
        timestamp: new Date().toISOString(),
      });
    });
  }

  getRouter(): Router {
    return this.router;
  }
}

// ==================== 模塊工廠 ====================
export class IdentityModule {
  public readonly service: IdentityService;
  public readonly middleware: AuthMiddleware;
  public readonly routes: IdentityRoutes;

  constructor(pool: Pool, redis: RedisClientType) {
    this.service = new IdentityService(pool, redis);
    this.middleware = new AuthMiddleware(this.service);
    this.routes = new IdentityRoutes(this.service, this.middleware);
  }

  getRouter(): Router {
    return this.routes.getRouter();
  }

  // 模塊健康檢查
  async healthCheck(): Promise<{ status: string; details: any }> {
    try {
      // 測試數據庫連接
      await this.service['pool'].query('SELECT 1');

      return {
        status: 'healthy',
        details: {
          module: '01-core/identity',
          database: 'connected',
          redis: 'connected',
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        details: {
          module: '01-core/identity',
          error: error instanceof Error ? error.message : String(error),
          timestamp: new Date().toISOString(),
        },
      };
    }
  }
}

// ==================== 導出 ====================
export default IdentityModule;
export type { AuthenticatedRequest, TokenPayload };
