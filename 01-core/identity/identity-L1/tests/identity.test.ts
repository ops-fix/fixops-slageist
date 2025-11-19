/**
 * Identity Service L1 Tests
 * 身份認證服務 L1 層測試
 */

import { describe, it, expect, beforeEach, afterAll } from 'vitest';
import request from 'supertest';
import { app, users } from '../src/index';

describe('Identity Service L1', () => {
  let server: any;
  let adminToken: string;

  beforeEach(() => {
    users.clear();
  });

  afterAll(() => {
    if (server) {
      server.close();
    }
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'healthy',
        service: 'identity-service-L1',
        version: '1.0.0',
      });
      expect(response.body.timestamp).toBeDefined();
    });
  });

  describe('Authentication', () => {
    beforeEach(async () => {
      // Create admin user for testing
      const adminResponse = await request(app)
        .post('/api/v1/users')
        .send({
          username: 'admin',
          email: 'admin@test.com',
          password: 'admin123',
          roles: ['admin'],
        });

      if (adminResponse.status === 401) {
        // If no admin exists, create one directly for testing
        const { hashPassword } = await import('../src/index');
        const { v4: uuidv4 } = await import('uuid');
        
        const adminId = uuidv4();
        users.set(adminId, {
          id: adminId,
          username: 'admin',
          email: 'admin@test.com',
          passwordHash: await hashPassword('admin123'),
          roles: ['admin'],
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      // Login to get token
      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'admin123',
        })
        .expect(200);

      adminToken = loginResponse.body.accessToken;
    });

    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'admin123',
        })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
      expect(response.body.user).toMatchObject({
        username: 'admin',
        email: 'admin@test.com',
        roles: ['admin'],
      });
    });

    it('should reject invalid credentials', async () => {
      const response = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'wrongpassword',
        })
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Invalid credentials');
    });

    it('should verify valid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/verify')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toHaveProperty('valid', true);
      expect(response.body.user).toHaveProperty('username', 'admin');
    });

    it('should reject invalid token', async () => {
      const response = await request(app)
        .get('/api/v1/auth/verify')
        .set('Authorization', 'Bearer invalid-token')
        .expect(403);

      expect(response.body).toHaveProperty('error', 'Invalid token');
    });

    it('should refresh token successfully', async () => {
      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'admin123',
        })
        .expect(200);

      const refreshToken = loginResponse.body.refreshToken;

      const response = await request(app)
        .post('/api/v1/auth/refresh')
        .send({
          refreshToken,
        })
        .expect(200);

      expect(response.body).toHaveProperty('accessToken');
      expect(response.body).toHaveProperty('refreshToken');
    });
  });

  describe('User Management', () => {
    beforeEach(async () => {
      // Setup admin user and token
      const { hashPassword } = await import('../src/index');
      const { v4: uuidv4 } = await import('uuid');
      
      const adminId = uuidv4();
      users.set(adminId, {
        id: adminId,
        username: 'admin',
        email: 'admin@test.com',
        passwordHash: await hashPassword('admin123'),
        roles: ['admin'],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'admin123',
        });

      adminToken = loginResponse.body.accessToken;
    });

    it('should create new user as admin', async () => {
      const response = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'testuser',
          email: 'test@test.com',
          password: 'password123',
          roles: ['user'],
        })
        .expect(201);

      expect(response.body.user).toMatchObject({
        username: 'testuser',
        email: 'test@test.com',
        roles: ['user'],
      });
    });

    it('should not create user without admin role', async () => {
      // Create regular user first
      await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'regularuser',
          email: 'regular@test.com',
          password: 'password123',
          roles: ['user'],
        });

      // Login as regular user
      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'regularuser',
          password: 'password123',
        });

      const userToken = loginResponse.body.accessToken;

      // Try to create user without admin role
      const response = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          username: 'unauthorized',
          email: 'unauth@test.com',
          password: 'password123',
        })
        .expect(403);

      expect(response.body).toHaveProperty('error', 'Insufficient permissions');
    });

    it('should list users as admin', async () => {
      // Create test user
      await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          username: 'testuser',
          email: 'test@test.com',
          password: 'password123',
        });

      const response = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body.users).toHaveLength(2); // admin + testuser
      expect(response.body.total).toBe(2);
    });

    it('should get user profile', async () => {
      const response = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', `Bearer ${adminToken}`)
        .expect(200);

      expect(response.body).toMatchObject({
        username: 'admin',
        email: 'admin@test.com',
        roles: ['admin'],
      });
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing authorization header', async () => {
      const response = await request(app)
        .get('/api/v1/profile')
        .expect(401);

      expect(response.body).toHaveProperty('error', 'Access token required');
    });

    it('should handle malformed token', async () => {
      const response = await request(app)
        .get('/api/v1/profile')
        .set('Authorization', 'Bearer malformed.token.here')
        .expect(403);

      expect(response.body).toHaveProperty('error', 'Invalid token');
    });

    it('should handle duplicate user creation', async () => {
      const { hashPassword } = await import('../src/index');
      const { v4: uuidv4 } = await import('uuid');
      
      const adminId = uuidv4();
      users.set(adminId, {
        id: adminId,
        username: 'admin',
        email: 'admin@test.com',
        passwordHash: await hashPassword('admin123'),
        roles: ['admin'],
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const loginResponse = await request(app)
        .post('/api/v1/auth/login')
        .send({
          username: 'admin',
          password: 'admin123',
        });

      const token = loginResponse.body.accessToken;

      // Create user first time
      await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${token}`)
        .send({
          username: 'duplicate',
          email: 'dup@test.com',
          password: 'password123',
        })
        .expect(201);

      // Try to create same user again
      const response = await request(app)
        .post('/api/v1/users')
        .set('Authorization', `Bearer ${token}`)
        .send({
          username: 'duplicate',
          email: 'dup@test.com',
          password: 'password123',
        })
        .expect(409);

      expect(response.body).toHaveProperty('error', 'User already exists');
    });
  });
});