/**
 * FixOpsSLAgeist L1 Tests
 * 終端意識狀態監控服務測試
 */

import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import { app, slaGeist, FixOpsSLAgeist } from '../src/index';

describe('FixOpsSLAgeist L1', () => {
  let server: any;

  afterAll(async () => {
    if (server) {
      server.close();
    }
    await slaGeist.stop();
  });

  describe('Health Check', () => {
    it('should return health status with consciousness data', async () => {
      const response = await request(app)
        .get('/health');

      expect(response.status).toBeOneOf([200, 503]); // Can be degraded
      expect(response.body).toHaveProperty('service', 'fixops-slageist-L1');
      expect(response.body).toHaveProperty('version', '1.0.0');
      expect(response.body).toHaveProperty('consciousness');
      
      if (response.status === 200) {
        expect(response.body.consciousness).toHaveProperty('level');
        expect(response.body.consciousness).toHaveProperty('mood');
        expect(response.body.consciousness).toHaveProperty('awakeFor');
        expect(typeof response.body.consciousness.level).toBe('number');
        expect(response.body.consciousness.level).toBeGreaterThanOrEqual(0);
        expect(response.body.consciousness.level).toBeLessThanOrEqual(100);
      }
    });
  });

  describe('Consciousness Endpoint', () => {
    it('should return detailed consciousness state', async () => {
      const response = await request(app)
        .get('/consciousness')
        .expect(200);

      expect(response.body).toHaveProperty('level');
      expect(response.body).toHaveProperty('mood');
      expect(response.body).toHaveProperty('awakeFor');
      expect(response.body).toHaveProperty('checkCount');
      expect(response.body).toHaveProperty('observations');
      expect(response.body).toHaveProperty('lastUpdate');
      expect(response.body).toHaveProperty('systemLoad');
      expect(response.body).toHaveProperty('alerts');

      // Validate consciousness level
      expect(typeof response.body.level).toBe('number');
      expect(response.body.level).toBeGreaterThanOrEqual(0);
      expect(response.body.level).toBeLessThanOrEqual(100);

      // Validate mood
      expect(['excellent', 'good', 'fair', 'poor', 'critical']).toContain(response.body.mood);

      // Validate system load
      expect(response.body.systemLoad).toHaveProperty('cpu');
      expect(response.body.systemLoad).toHaveProperty('memory');
      expect(response.body.systemLoad).toHaveProperty('disk');

      // Validate observations array
      expect(Array.isArray(response.body.observations)).toBe(true);
      if (response.body.observations.length > 0) {
        const observation = response.body.observations[0];
        expect(observation).toHaveProperty('name');
        expect(observation).toHaveProperty('status');
        expect(observation).toHaveProperty('responseTime');
        expect(['healthy', 'unhealthy', 'unknown']).toContain(observation.status);
      }

      // Validate alerts array
      expect(Array.isArray(response.body.alerts)).toBe(true);
    });

    it('should show consciousness level changes over time', async () => {
      // Get initial consciousness
      const initialResponse = await request(app)
        .get('/consciousness')
        .expect(200);

      const initialLevel = initialResponse.body.level;
      const initialAwakeTime = initialResponse.body.awakeFor;

      // Wait a moment
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Get updated consciousness
      const updatedResponse = await request(app)
        .get('/consciousness')
        .expect(200);

      const updatedAwakeTime = updatedResponse.body.awakeFor;

      // Awake time should increase
      expect(updatedAwakeTime).toBeGreaterThan(initialAwakeTime);
    });
  });

  describe('Service Health Monitoring', () => {
    it('should return service health status', async () => {
      const response = await request(app)
        .get('/api/v1/services/health')
        .expect(200);

      expect(response.body).toHaveProperty('services');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('healthy');

      expect(Array.isArray(response.body.services)).toBe(true);
      expect(typeof response.body.total).toBe('number');
      expect(typeof response.body.healthy).toBe('number');

      if (response.body.services.length > 0) {
        const service = response.body.services[0];
        expect(service).toHaveProperty('name');
        expect(service).toHaveProperty('url');
        expect(service).toHaveProperty('status');
        expect(service).toHaveProperty('responseTime');
        expect(service).toHaveProperty('lastCheck');
        expect(['healthy', 'unhealthy', 'unknown']).toContain(service.status);
      }
    });

    it('should filter service health by service name', async () => {
      // First get all services
      const allResponse = await request(app)
        .get('/api/v1/services/health')
        .expect(200);

      if (allResponse.body.services.length > 0) {
        const firstServiceName = allResponse.body.services[0].name;

        // Then filter by specific service
        const filteredResponse = await request(app)
          .get(`/api/v1/services/health?service=${firstServiceName}`)
          .expect(200);

        expect(filteredResponse.body.services).toHaveLength(1);
        expect(filteredResponse.body.services[0].name).toBe(firstServiceName);
      }
    });
  });

  describe('SLA Metrics', () => {
    it('should return SLA metrics', async () => {
      const response = await request(app)
        .get('/api/v1/sla/metrics')
        .expect(200);

      expect(response.body).toHaveProperty('metrics');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('meetingTargets');

      expect(Array.isArray(response.body.metrics)).toBe(true);
      expect(typeof response.body.total).toBe('number');
      expect(typeof response.body.meetingTargets).toBe('number');

      if (response.body.metrics.length > 0) {
        const metric = response.body.metrics[0];
        expect(metric).toHaveProperty('service');
        expect(metric).toHaveProperty('targetUptime');
        expect(metric).toHaveProperty('actualUptime');
        expect(metric).toHaveProperty('targetResponseTime');
        expect(metric).toHaveProperty('averageResponseTime');
        expect(metric).toHaveProperty('incidentCount');
        
        expect(typeof metric.targetUptime).toBe('number');
        expect(typeof metric.actualUptime).toBe('number');
        expect(typeof metric.targetResponseTime).toBe('number');
        expect(typeof metric.averageResponseTime).toBe('number');
        expect(typeof metric.incidentCount).toBe('number');
      }
    });

    it('should filter SLA metrics by service', async () => {
      // First get all metrics
      const allResponse = await request(app)
        .get('/api/v1/sla/metrics')
        .expect(200);

      if (allResponse.body.metrics.length > 0) {
        const firstServiceName = allResponse.body.metrics[0].service;

        // Then filter by specific service
        const filteredResponse = await request(app)
          .get(`/api/v1/sla/metrics?service=${firstServiceName}`)
          .expect(200);

        expect(filteredResponse.body.metrics).toHaveLength(1);
        expect(filteredResponse.body.metrics[0].service).toBe(firstServiceName);
      }
    });
  });

  describe('Alerts Management', () => {
    it('should return alerts list', async () => {
      const response = await request(app)
        .get('/api/v1/alerts')
        .expect(200);

      expect(response.body).toHaveProperty('alerts');
      expect(response.body).toHaveProperty('total');
      expect(response.body).toHaveProperty('byType');

      expect(Array.isArray(response.body.alerts)).toBe(true);
      expect(typeof response.body.total).toBe('number');
      expect(response.body.byType).toHaveProperty('error');
      expect(response.body.byType).toHaveProperty('warning');
      expect(response.body.byType).toHaveProperty('info');

      if (response.body.alerts.length > 0) {
        const alert = response.body.alerts[0];
        expect(alert).toHaveProperty('id');
        expect(alert).toHaveProperty('type');
        expect(alert).toHaveProperty('service');
        expect(alert).toHaveProperty('message');
        expect(alert).toHaveProperty('timestamp');
        expect(alert).toHaveProperty('resolved');
        
        expect(['error', 'warning', 'info']).toContain(alert.type);
        expect(typeof alert.resolved).toBe('boolean');
      }
    });

    it('should filter alerts by active status', async () => {
      // Get active alerts (default)
      const activeResponse = await request(app)
        .get('/api/v1/alerts')
        .expect(200);

      // Get all alerts (including resolved)
      const allResponse = await request(app)
        .get('/api/v1/alerts?active=false')
        .expect(200);

      // All alerts count should be >= active alerts count
      expect(allResponse.body.total).toBeGreaterThanOrEqual(activeResponse.body.total);
    });
  });

  describe('Dashboard Data', () => {
    it('should return comprehensive dashboard data', async () => {
      const response = await request(app)
        .get('/api/v1/dashboard')
        .expect(200);

      // Check main structure
      expect(response.body).toHaveProperty('consciousness');
      expect(response.body).toHaveProperty('services');
      expect(response.body).toHaveProperty('sla');
      expect(response.body).toHaveProperty('alerts');
      expect(response.body).toHaveProperty('systemLoad');
      expect(response.body).toHaveProperty('lastUpdate');

      // Check consciousness summary
      expect(response.body.consciousness).toHaveProperty('level');
      expect(response.body.consciousness).toHaveProperty('mood');
      expect(response.body.consciousness).toHaveProperty('awakeFor');
      expect(response.body.consciousness).toHaveProperty('checkCount');

      // Check services summary
      expect(response.body.services).toHaveProperty('total');
      expect(response.body.services).toHaveProperty('healthy');
      expect(response.body.services).toHaveProperty('unhealthy');
      expect(response.body.services).toHaveProperty('unknown');

      // Check SLA summary
      expect(response.body.sla).toHaveProperty('total');
      expect(response.body.sla).toHaveProperty('meetingTargets');
      expect(response.body.sla).toHaveProperty('averageUptime');
      expect(response.body.sla).toHaveProperty('averageResponseTime');

      // Check alerts summary
      expect(response.body.alerts).toHaveProperty('total');
      expect(response.body.alerts).toHaveProperty('error');
      expect(response.body.alerts).toHaveProperty('warning');
      expect(response.body.alerts).toHaveProperty('info');

      // Check system load
      expect(response.body.systemLoad).toHaveProperty('cpu');
      expect(response.body.systemLoad).toHaveProperty('memory');
      expect(response.body.systemLoad).toHaveProperty('disk');

      // Validate data types and ranges
      expect(typeof response.body.consciousness.level).toBe('number');
      expect(response.body.consciousness.level).toBeGreaterThanOrEqual(0);
      expect(response.body.consciousness.level).toBeLessThanOrEqual(100);

      expect(typeof response.body.services.total).toBe('number');
      expect(response.body.services.total).toBeGreaterThanOrEqual(0);

      expect(typeof response.body.systemLoad.cpu).toBe('number');
      expect(typeof response.body.systemLoad.memory).toBe('number');
      expect(typeof response.body.systemLoad.disk).toBe('number');
    });

    it('should have consistent data across endpoints', async () => {
      // Get data from different endpoints
      const dashboardResponse = await request(app).get('/api/v1/dashboard');
      const consciousnessResponse = await request(app).get('/consciousness');
      const servicesResponse = await request(app).get('/api/v1/services/health');
      const alertsResponse = await request(app).get('/api/v1/alerts');

      // Verify consistency
      expect(dashboardResponse.body.consciousness.level).toBe(consciousnessResponse.body.level);
      expect(dashboardResponse.body.consciousness.mood).toBe(consciousnessResponse.body.mood);
      expect(dashboardResponse.body.services.total).toBe(servicesResponse.body.total);
      expect(dashboardResponse.body.services.healthy).toBe(servicesResponse.body.healthy);
      expect(dashboardResponse.body.alerts.total).toBe(alertsResponse.body.total);
    });
  });

  describe('FixOpsSLAgeist Class', () => {
    it('should initialize with default consciousness state', async () => {
      const testSlaGeist = new FixOpsSLAgeist();
      const consciousness = await testSlaGeist.getConsciousness();

      expect(consciousness.level).toBe(100); // Should start at 100%
      expect(consciousness.mood).toBe('excellent');
      expect(consciousness.checkCount).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(consciousness.observations)).toBe(true);
      expect(Array.isArray(consciousness.alerts)).toBe(true);

      await testSlaGeist.stop();
    });

    it('should track service health correctly', async () => {
      const testSlaGeist = new FixOpsSLAgeist();
      
      // Wait for initial health checks
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const serviceHealth = await testSlaGeist.getServiceHealth();
      expect(Array.isArray(serviceHealth)).toBe(true);
      
      if (serviceHealth.length > 0) {
        const service = serviceHealth[0];
        expect(service).toHaveProperty('name');
        expect(service).toHaveProperty('status');
        expect(service).toHaveProperty('responseTime');
        expect(typeof service.responseTime).toBe('number');
        expect(service.responseTime).toBeGreaterThanOrEqual(0);
      }

      await testSlaGeist.stop();
    });
  });

  describe('Error Handling', () => {
    it('should handle Redis connection errors gracefully', async () => {
      const response = await request(app)
        .get('/health');

      // Response should handle Redis errors gracefully
      if (response.status === 503) {
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should handle malformed requests gracefully', async () => {
      const response = await request(app)
        .post('/consciousness')
        .send('invalid-data');

      // Should return appropriate error status
      expect(response.status).toBeOneOf([400, 404, 405]);
    });
  });
});