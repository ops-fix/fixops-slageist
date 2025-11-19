/**
 * Eventing Service L1 Tests
 * 事件總線服務 L1 層測試
 */

import { describe, it, expect, beforeEach, afterAll, vi } from 'vitest';
import request from 'supertest';
import { app, eventBus, EventBus } from '../src/index';

describe('Eventing Service L1', () => {
  let server: any;
  let testEventBus: EventBus;

  beforeEach(() => {
    testEventBus = new EventBus();
  });

  afterAll(async () => {
    if (server) {
      server.close();
    }
    await eventBus.close();
  });

  describe('Health Check', () => {
    it('should return health status', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);

      expect(response.body).toMatchObject({
        status: 'healthy',
        service: 'eventing-service-L1',
        version: '1.0.0',
      });
      expect(response.body.timestamp).toBeDefined();
      expect(response.body.redis).toBeDefined();
    });
  });

  describe('Event Publishing', () => {
    it('should publish event successfully', async () => {
      const eventData = {
        type: 'test.event',
        source: 'test-service',
        data: { message: 'Hello, World!' },
        correlationId: 'test-correlation-123',
      };

      const response = await request(app)
        .post('/api/v1/events')
        .send(eventData)
        .expect(201);

      expect(response.body).toMatchObject({
        message: 'Event published successfully',
      });
      expect(response.body.eventId).toBeDefined();
      expect(response.body.timestamp).toBeDefined();
    });

    it('should reject incomplete event data', async () => {
      const incompleteEvent = {
        type: 'test.event',
        // missing source and data
      };

      const response = await request(app)
        .post('/api/v1/events')
        .send(incompleteEvent)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'type, source, and data are required');
    });

    it('should handle event with minimal required fields', async () => {
      const minimalEvent = {
        type: 'minimal.event',
        source: 'test-service',
        data: null, // null is allowed
      };

      const response = await request(app)
        .post('/api/v1/events')
        .send(minimalEvent)
        .expect(201);

      expect(response.body.eventId).toBeDefined();
    });
  });

  describe('Event Subscriptions', () => {
    it('should create subscription successfully', async () => {
      const subscriptionData = {
        eventType: 'test.subscription',
        webhookUrl: 'https://example.com/webhook',
      };

      const response = await request(app)
        .post('/api/v1/subscriptions')
        .send(subscriptionData)
        .expect(201);

      expect(response.body).toMatchObject({
        message: 'Subscription created successfully',
        eventType: 'test.subscription',
        webhookUrl: 'https://example.com/webhook',
      });
      expect(response.body.subscriptionId).toBeDefined();
    });

    it('should reject subscription without eventType', async () => {
      const incompleteSubscription = {
        webhookUrl: 'https://example.com/webhook',
        // missing eventType
      };

      const response = await request(app)
        .post('/api/v1/subscriptions')
        .send(incompleteSubscription)
        .expect(400);

      expect(response.body).toHaveProperty('error', 'eventType is required');
    });

    it('should remove subscription successfully', async () => {
      // First create a subscription
      const subscriptionResponse = await request(app)
        .post('/api/v1/subscriptions')
        .send({
          eventType: 'test.removal',
          webhookUrl: 'https://example.com/webhook',
        })
        .expect(201);

      const subscriptionId = subscriptionResponse.body.subscriptionId;

      // Then remove it
      const response = await request(app)
        .delete(`/api/v1/subscriptions/${subscriptionId}`)
        .expect(200);

      expect(response.body).toHaveProperty('message', 'Subscription removed successfully');
    });

    it('should handle removal of non-existent subscription', async () => {
      const response = await request(app)
        .delete('/api/v1/subscriptions/non-existent-id')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Subscription not found');
    });
  });

  describe('Event Retrieval', () => {
    it('should retrieve published event by ID', async () => {
      // First publish an event
      const eventData = {
        type: 'retrieval.test',
        source: 'test-service',
        data: { test: 'data' },
      };

      const publishResponse = await request(app)
        .post('/api/v1/events')
        .send(eventData)
        .expect(201);

      const eventId = publishResponse.body.eventId;

      // Wait a moment for event to be stored
      await new Promise(resolve => setTimeout(resolve, 100));

      // Then retrieve it
      const response = await request(app)
        .get(`/api/v1/events/${eventId}`)
        .expect(200);

      expect(response.body).toMatchObject({
        id: eventId,
        type: 'retrieval.test',
        source: 'test-service',
        data: { test: 'data' },
      });
      expect(response.body.timestamp).toBeDefined();
    });

    it('should return 404 for non-existent event', async () => {
      const response = await request(app)
        .get('/api/v1/events/non-existent-event-id')
        .expect(404);

      expect(response.body).toHaveProperty('error', 'Event not found');
    });

    it('should retrieve event history', async () => {
      // Publish a few events first
      await request(app)
        .post('/api/v1/events')
        .send({
          type: 'history.test.1',
          source: 'test-service',
          data: { seq: 1 },
        });

      await request(app)
        .post('/api/v1/events')
        .send({
          type: 'history.test.2',
          source: 'test-service',
          data: { seq: 2 },
        });

      // Wait for events to be logged
      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await request(app)
        .get('/api/v1/events')
        .expect(200);

      expect(response.body).toHaveProperty('events');
      expect(response.body).toHaveProperty('total');
      expect(Array.isArray(response.body.events)).toBe(true);
    });

    it('should filter event history by type', async () => {
      // Publish events of different types
      await request(app)
        .post('/api/v1/events')
        .send({
          type: 'filter.test.a',
          source: 'test-service',
          data: { type: 'A' },
        });

      await request(app)
        .post('/api/v1/events')
        .send({
          type: 'filter.test.b',
          source: 'test-service',
          data: { type: 'B' },
        });

      // Wait for events to be logged
      await new Promise(resolve => setTimeout(resolve, 100));

      const response = await request(app)
        .get('/api/v1/events?type=filter.test.a')
        .expect(200);

      expect(response.body.events.every(event => event.type === 'filter.test.a')).toBe(true);
    });
  });

  describe('Subscription Statistics', () => {
    it('should return subscription count', async () => {
      const response = await request(app)
        .get('/api/v1/subscriptions')
        .expect(200);

      expect(response.body).toHaveProperty('subscriptionCount');
      expect(response.body).toHaveProperty('eventType', 'all');
      expect(typeof response.body.subscriptionCount).toBe('number');
    });

    it('should return subscription count for specific event type', async () => {
      // Create a subscription first
      await request(app)
        .post('/api/v1/subscriptions')
        .send({
          eventType: 'stats.test',
          webhookUrl: 'https://example.com/webhook',
        });

      const response = await request(app)
        .get('/api/v1/subscriptions?eventType=stats.test')
        .expect(200);

      expect(response.body).toMatchObject({
        eventType: 'stats.test',
      });
      expect(response.body.subscriptionCount).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Event Bus Functionality', () => {
    it('should publish and subscribe to events', async () => {
      const receivedEvents: any[] = [];
      
      // Subscribe to events
      const subscriptionId = await testEventBus.subscribe('unit.test', (event) => {
        receivedEvents.push(event);
      });

      // Publish an event
      const testEvent = {
        id: 'test-event-123',
        type: 'unit.test',
        source: 'unit-test',
        data: { message: 'test message' },
        timestamp: new Date(),
      };

      await testEventBus.publish(testEvent);

      // Wait for event processing
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(receivedEvents).toHaveLength(1);
      expect(receivedEvents[0]).toMatchObject({
        id: 'test-event-123',
        type: 'unit.test',
        source: 'unit-test',
        data: { message: 'test message' },
      });

      // Cleanup
      await testEventBus.unsubscribe(subscriptionId);
    });

    it('should handle event filters', async () => {
      const receivedEvents: any[] = [];
      
      // Subscribe with filter
      const subscriptionId = await testEventBus.subscribe(
        'filter.test',
        (event) => {
          receivedEvents.push(event);
        },
        (event) => event.data.include === true
      );

      // Publish events (one should be filtered out)
      await testEventBus.publish({
        id: 'filter-test-1',
        type: 'filter.test',
        source: 'unit-test',
        data: { include: true },
        timestamp: new Date(),
      });

      await testEventBus.publish({
        id: 'filter-test-2',
        type: 'filter.test',
        source: 'unit-test',
        data: { include: false },
        timestamp: new Date(),
      });

      // Wait for event processing
      await new Promise(resolve => setTimeout(resolve, 100));

      expect(receivedEvents).toHaveLength(1);
      expect(receivedEvents[0].id).toBe('filter-test-1');

      // Cleanup
      await testEventBus.unsubscribe(subscriptionId);
    });

    it('should track subscription counts correctly', async () => {
      const initialCount = testEventBus.getSubscriptionCount();

      const sub1 = await testEventBus.subscribe('count.test', () => {});
      expect(testEventBus.getSubscriptionCount()).toBe(initialCount + 1);

      const sub2 = await testEventBus.subscribe('count.test', () => {});
      expect(testEventBus.getSubscriptionCount()).toBe(initialCount + 2);

      const sub3 = await testEventBus.subscribe('other.test', () => {});
      expect(testEventBus.getSubscriptionCount()).toBe(initialCount + 3);

      // Test specific event type count
      expect(testEventBus.getSubscriptionCount('count.test')).toBe(2);
      expect(testEventBus.getSubscriptionCount('other.test')).toBe(1);

      // Cleanup
      await testEventBus.unsubscribe(sub1);
      await testEventBus.unsubscribe(sub2);
      await testEventBus.unsubscribe(sub3);
    });
  });

  describe('Error Handling', () => {
    it('should handle Redis connection errors gracefully', async () => {
      const response = await request(app)
        .get('/health');

      // Response should include Redis status
      if (response.status === 200) {
        expect(response.body.redis).toBeDefined();
      } else {
        expect(response.status).toBe(503);
        expect(response.body).toHaveProperty('error');
      }
    });

    it('should handle malformed JSON in event data', async () => {
      const response = await request(app)
        .post('/api/v1/events')
        .send('invalid-json')
        .expect(400);

      // Express should handle this automatically
    });
  });
});