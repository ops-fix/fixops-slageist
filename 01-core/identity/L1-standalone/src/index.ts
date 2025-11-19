/**
 * 01-core/identity - 用戶認證系統
 * L1: 本地 CLI 工具
 * 
 * 功能：JWT token 生成、RBAC 權限檢查
 */

import * as crypto from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

// 配置
interface IdentityConfig {
  jwtSecret: string;
  tokenExpiry: number; // 秒
  storePath: string;
}

// 用戶
interface User {
  id: string;
  email: string;
  roles: string[];
  createdAt: string;
}

// Token
interface JWTPayload {
  userId: string;
  email: string;
  roles: string[];
  exp: number;
}

export class IdentityService {
  private config: IdentityConfig;
  private users: Map<string, User>;

  constructor(config?: Partial<IdentityConfig>) {
    this.config = {
      jwtSecret: config?.jwtSecret || process.env.JWT_SECRET || 'dev-secret-change-in-prod',
      tokenExpiry: config?.tokenExpiry || 3600,
      storePath: config?.storePath || path.join(process.cwd(), '.identity-store.json'),
    };
    this.users = new Map();
    this.loadUsers();
  }

  // 創建用戶
  createUser(email: string, roles: string[] = ['user']): User {
    const user: User = {
      id: crypto.randomUUID(),
      email,
      roles,
      createdAt: new Date().toISOString(),
    };
    this.users.set(user.id, user);
    this.saveUsers();
    return user;
  }

  // 生成 JWT
  generateToken(userId: string): string {
    const user = this.users.get(userId);
    if (!user) throw new Error('User not found');

    const payload: JWTPayload = {
      userId: user.id,
      email: user.email,
      roles: user.roles,
      exp: Math.floor(Date.now() / 1000) + this.config.tokenExpiry,
    };

    const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
    const body = Buffer.from(JSON.stringify(payload)).toString('base64url');
    const signature = crypto
      .createHmac('sha256', this.config.jwtSecret)
      .update(`${header}.${body}`)
      .digest('base64url');

    return `${header}.${body}.${signature}`;
  }

  // 驗證 Token
  verifyToken(token: string): JWTPayload | null {
    try {
      const [header, body, signature] = token.split('.');
      const expectedSignature = crypto
        .createHmac('sha256', this.config.jwtSecret)
        .update(`${header}.${body}`)
        .digest('base64url');

      if (signature !== expectedSignature) return null;

      const payload: JWTPayload = JSON.parse(Buffer.from(body, 'base64url').toString());
      if (payload.exp < Math.floor(Date.now() / 1000)) return null;

      return payload;
    } catch {
      return null;
    }
  }

  // RBAC 權限檢查
  hasPermission(token: string, requiredRole: string): boolean {
    const payload = this.verifyToken(token);
    if (!payload) return false;
    return payload.roles.includes(requiredRole) || payload.roles.includes('admin');
  }

  // 持久化
  private saveUsers(): void {
    const data = Array.from(this.users.values());
    fs.writeFileSync(this.config.storePath, JSON.stringify(data, null, 2));
  }

  private loadUsers(): void {
    try {
      const data = JSON.parse(fs.readFileSync(this.config.storePath, 'utf8'));
      data.forEach((user: User) => this.users.set(user.id, user));
    } catch {
      // 文件不存在，使用空 Map
    }
  }
}

// CLI 入口
if (require.main === module) {
  const service = new IdentityService();
  const args = process.argv.slice(2);
  const command = args[0];

  switch (command) {
    case 'create-user': {
      const email = args[1];
      const roles = args.slice(2);
      const user = service.createUser(email, roles.length > 0 ? roles : undefined);
      console.log('✅ User created:', user);
      break;
    }
    case 'generate-token': {
      const userId = args[1];
      const token = service.generateToken(userId);
      console.log('🔑 Token:', token);
      break;
    }
    case 'verify-token': {
      const token = args[1];
      const payload = service.verifyToken(token);
      console.log(payload ? '✅ Valid token:' : '❌ Invalid token', payload);
      break;
    }
    case 'check-permission': {
      const token = args[1];
      const role = args[2];
      const hasPermission = service.hasPermission(token, role);
      console.log(hasPermission ? `✅ Has ${role} permission` : `❌ No ${role} permission`);
      break;
    }
    default:
      console.log(`
Usage:
  node index.js create-user <email> [roles...]
  node index.js generate-token <userId>
  node index.js verify-token <token>
  node index.js check-permission <token> <role>

Examples:
  node index.js create-user admin@example.com admin
  node index.js create-user dev@example.com developer reviewer
  node index.js generate-token <user-id>
      `.trim());
  }
}
