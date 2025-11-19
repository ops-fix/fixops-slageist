/**
 * Authentication Module Tests
 * 
 * These tests validate the core authentication functionality including:
 * - User registration
 * - User login
 * - Token validation
 * - Session management
 * - Role-based access control
 */

import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { Pool } from 'pg';
import { createClient } from 'redis';
import express from 'express';
import { IdentityModule } from '../src/modules/01-core-identity';

describe('Authentication Module', () => {
  let app: express.Application;
  let pool: Pool;
  let redis: any;
  let identityModule: IdentityModule;
  let testUser = {
    username: 'testuser',
    email: 'test@example.com',
    password: 'TestPassword123!'
  };
  let authToken: string;

  beforeAll(async () => {
    // Initialize test database and Redis
    pool = new Pool({
      connectionString: process.env.TEST_DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/gitops_test'
    });
    
    redis = createClient({
      url: process.env.TEST_REDIS_URL || 'redis://localhost:6379'
    });
    await redis.connect();

    // Create identity module
    identityModule = new IdentityModule(pool, redis);

    // Set up Express app
    app = express();
    app.use(express.json());
    app.use('/api/core/identity', identityModule.getRouter());
  });

  afterAll(async () => {
    // Clean up test data
    await pool.query('DELETE FROM users WHERE email = $1', [testUser.email]);
    await pool.end();
    await redis.quit();
  });

  describe('User Registration', () => {
    it('should register a new user successfully', async () => {
      const response = await request(app)
        .post('/api/core/identity/register')
        .send(testUser)
        .expect(201);

      expect(response.body.user).toBeDefined();
      expect(response.body.user.username).toBe(testUser.username);
      expect(response.body.user.email).toBe(testUser.email);
      expect(response.body.user.password_hash).toBeUndefined(); // Should not return password
      expect(response.body.user.roles).toEqual(['user']);
    });

    it('should fail to register with duplicate username', async () => {
      const response = await request(app)
        .post('/api/core/identity/register')
        .send(testUser)
        .expect(400);

      expect(response.body.error).toBeDefined();
    });

    it('should fail to register without required fields', async () => {
      const response = await request(app)
        .post('/api/core/identity/register')
        .send({ username: 'incomplete' })
        .expect(400);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('User Login', () => {
    it('should login with valid credentials', async () => {
      const response = await request(app)
        .post('/api/core/identity/login')
        .send({
          username: testUser.username,
          password: testUser.password
        })
        .expect(200);

      expect(response.body.user).toBeDefined();
      expect(response.body.token).toBeDefined();
      expect(response.body.user.username).toBe(testUser.username);
      
      // Save token for subsequent tests
      authToken = response.body.token;
    });

    it('should fail login with invalid password', async () => {
      const response = await request(app)
        .post('/api/core/identity/login')
        .send({
          username: testUser.username,
          password: 'WrongPassword123!'
        })
        .expect(401);

      expect(response.body.error).toBeDefined();
    });

    it('should fail login with non-existent user', async () => {
      const response = await request(app)
        .post('/api/core/identity/login')
        .send({
          username: 'nonexistent',
          password: 'SomePassword123!'
        })
        .expect(401);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('Token Validation', () => {
    it('should access protected route with valid token', async () => {
      const response = await request(app)
        .get('/api/core/identity/me')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.user).toBeDefined();
      expect(response.body.user.username).toBe(testUser.username);
    });

    it('should fail to access protected route without token', async () => {
      const response = await request(app)
        .get('/api/core/identity/me')
        .expect(401);

      expect(response.body.error).toBeDefined();
    });

    it('should fail to access protected route with invalid token', async () => {
      const response = await request(app)
        .get('/api/core/identity/me')
        .set('Authorization', 'Bearer invalid-token')
        .expect(401);

      expect(response.body.error).toBeDefined();
    });
  });

  describe('User Logout', () => {
    it('should logout successfully', async () => {
      const response = await request(app)
        .post('/api/core/identity/logout')
        .set('Authorization', `Bearer ${authToken}`)
        .expect(200);

      expect(response.body.message).toBe('Logged out successfully');
    });
  });

  describe('Health Check', () => {
    it('should return healthy status', async () => {
      const response = await request(app)
        .get('/api/core/identity/health')
        .expect(200);

      expect(response.body.module).toBe('01-core/identity');
      expect(response.body.status).toBe('healthy');
    });
  });
});

// Export for integration with test runner
export default describe;
