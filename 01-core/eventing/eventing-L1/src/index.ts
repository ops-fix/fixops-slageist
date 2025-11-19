/**
 * Eventing Service L1 - Standalone Implementation
 * 事件總線服務 L1 層 - 獨立實現
 * 
 * 提供基於 Redis 的事件發布/訂閱功能
 */

import express, { Express } from 'express';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';
import { EventEmitter } from 'events';

// Types
interface EventData {
  [key: string]: unknown;
}

interface Event {
  id: string;
  type: string;
  source: string;
  data: EventData;
  timestamp: Date;
  correlationId?: string;
  version?: string;
}

interface EventSubscription {
  id: string;
  eventType: string;
  callback: (event: Event) => void;
  filter?: (event: Event) => boolean;
}

interface PublishRequest {
  type: string;
  source: string;
  data: EventData;
  correlationId?: string;
  version?: string;
}

interface EventFilter {
  [key: string]: unknown;
}

interface SubscribeRequest {
  eventType: string;
  webhookUrl?: string;
  filter?: EventFilter;
}

// Configuration
const config = {
  port: parseInt(process.env.EVENTING_SERVICE_PORT || '3006', 10),
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD,
    db: parseInt(process.env.REDIS_DB || '0', 10),
  },
  deadLetterQueue: {
    maxRetries: parseInt(process.env.DLQ_MAX_RETRIES || '3', 10),
    retryDelay: parseInt(process.env.DLQ_RETRY_DELAY || '5000', 10), // ms
  },
  eventTtl: parseInt(process.env.EVENT_TTL || '86400', 10), // seconds (24h)
};

// Event Bus Class
class EventBus extends EventEmitter {
  private redis: Redis;
  private subscriber: Redis;
  private subscriptions: Map<string, EventSubscription[]> = new Map();
  private deadLetterEvents: Map<string, { event: Event; retries: number; lastRetry: Date }> = new Map();

  constructor() {
    super();
    this.redis = new Redis(config.redis);
    this.subscriber = new Redis(config.redis);
    
    this.setupSubscriber();
    this.setupDeadLetterProcessor();
  }

  private setupSubscriber() {
    this.subscriber.on('message', this.handleMessage.bind(this));
    this.subscriber.on('error', (error) => {
      console.error('Redis subscriber error:', error);
    });
  }

  private setupDeadLetterProcessor() {
    // Process dead letter queue every 30 seconds
    setInterval(() => {
      this.processDeadLetterQueue();
    }, 30000);
  }

  private async handleMessage(channel: string, message: string) {
    try {
      const event: Event = JSON.parse(message);
      await this.routeEvent(event);
    } catch (error) {
      console.error('Failed to handle message:', error, message);
    }
  }

  private async routeEvent(event: Event) {
    const subscribers = this.subscriptions.get(event.type) || [];
    
    for (const subscription of subscribers) {
      try {
        // Apply filter if present
        if (subscription.filter && !subscription.filter(event)) {
          continue;
        }

        await subscription.callback(event);
      } catch (error) {
        console.error(`Error in subscription ${subscription.id}:`, error);
        await this.handleEventError(event, error);
      }
    }
  }

  private async handleEventError(event: Event, error: unknown) {
    const eventId = event.id;
    const dlqEntry = this.deadLetterEvents.get(eventId);

    if (!dlqEntry) {
      this.deadLetterEvents.set(eventId, {
        event,
        retries: 1,
        lastRetry: new Date(),
      });
    } else if (dlqEntry.retries < config.deadLetterQueue.maxRetries) {
      dlqEntry.retries++;
      dlqEntry.lastRetry = new Date();
    } else {
      // Max retries exceeded, emit dead letter event
      this.emit('deadLetter', event, error);
      this.deadLetterEvents.delete(eventId);
    }
  }

  private async processDeadLetterQueue() {
    const now = new Date();
    
    for (const [eventId, dlqEntry] of this.deadLetterEvents.entries()) {
      const timeSinceLastRetry = now.getTime() - dlqEntry.lastRetry.getTime();
      
      if (timeSinceLastRetry >= config.deadLetterQueue.retryDelay) {
        console.log(`Retrying event ${eventId} (attempt ${dlqEntry.retries + 1})`);
        await this.routeEvent(dlqEntry.event);
      }
    }
  }

  async publish(event: Event): Promise<void> {
    // Store event with TTL
    await this.redis.setex(
      `event:${event.id}`,
      config.eventTtl,
      JSON.stringify(event)
    );

    // Publish to channel
    await this.redis.publish(event.type, JSON.stringify(event));

    // Store in event log
    await this.redis.lpush('events:log', JSON.stringify({
      id: event.id,
      type: event.type,
      source: event.source,
      timestamp: event.timestamp,
    }));

    // Trim event log to last 1000 events
    await this.redis.ltrim('events:log', 0, 999);
  }

  async subscribe(eventType: string, callback: (event: Event) => void, filter?: (event: Event) => boolean): Promise<string> {
    const subscriptionId = uuidv4();
    const subscription: EventSubscription = {
      id: subscriptionId,
      eventType,
      callback,
      filter,
    };

    if (!this.subscriptions.has(eventType)) {
      this.subscriptions.set(eventType, []);
      await this.subscriber.subscribe(eventType);
    }

    this.subscriptions.get(eventType)!.push(subscription);
    return subscriptionId;
  }

  async unsubscribe(subscriptionId: string): Promise<boolean> {
    for (const [eventType, subscriptions] of this.subscriptions.entries()) {
      const index = subscriptions.findIndex(sub => sub.id === subscriptionId);
      
      if (index !== -1) {
        subscriptions.splice(index, 1);
        
        if (subscriptions.length === 0) {
          this.subscriptions.delete(eventType);
          await this.subscriber.unsubscribe(eventType);
        }
        
        return true;
      }
    }
    
    return false;
  }

  async getEvent(eventId: string): Promise<Event | null> {
    const eventData = await this.redis.get(`event:${eventId}`);
    return eventData ? JSON.parse(eventData) : null;
  }

  async getEventHistory(eventType?: string, limit: number = 100): Promise<Event[]> {
    const events = await this.redis.lrange('events:log', 0, limit - 1);
    const parsedEvents = events.map(event => JSON.parse(event));
    
    if (eventType) {
      return parsedEvents.filter(event => event.type === eventType);
    }
    
    return parsedEvents;
  }

  getSubscriptionCount(eventType?: string): number {
    if (eventType) {
      return this.subscriptions.get(eventType)?.length || 0;
    }
    
    return Array.from(this.subscriptions.values()).reduce((total, subs) => total + subs.length, 0);
  }

  async close(): Promise<void> {
    await this.redis.quit();
    await this.subscriber.quit();
  }
}

// Initialize Event Bus
const eventBus = new EventBus();

// Express app
const app: Express = express();
app.use(express.json());

// Dead letter event handler
eventBus.on('deadLetter', (event: Event, error: unknown) => {
  console.error(`Event ${event.id} moved to dead letter queue:`, error);
});

// Routes

/**
 * Health check endpoint
 */
app.get('/health', async (req, res) => {
  try {
    // Test Redis connection
    await eventBus['redis'].ping();
    
    res.json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      service: 'eventing-service-L1',
      version: '1.0.0',
      redis: {
        connected: true,
        subscriptions: eventBus.getSubscriptionCount(),
      },
    });
  } catch (error) {
    res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      service: 'eventing-service-L1',
      version: '1.0.0',
      error: error instanceof Error ? error.message : 'Unknown error',
    });
  }
});

/**
 * Publish event
 */
app.post('/api/v1/events', async (req, res) => {
  try {
    const { type, source, data, correlationId, version }: PublishRequest = req.body;

    if (!type || !source || data === undefined) {
      return res.status(400).json({ error: 'type, source, and data are required' });
    }

    const event: Event = {
      id: uuidv4(),
      type,
      source,
      data,
      timestamp: new Date(),
      correlationId,
      version,
    };

    await eventBus.publish(event);

    res.status(201).json({
      message: 'Event published successfully',
      eventId: event.id,
      timestamp: event.timestamp,
    });
  } catch (error) {
    console.error('Publish event error:', error);
    res.status(500).json({ error: 'Failed to publish event' });
  }
});

/**
 * Subscribe to events (WebSocket would be better for production)
 */
app.post('/api/v1/subscriptions', async (req, res) => {
  try {
    const { eventType, webhookUrl, filter }: SubscribeRequest = req.body;

    if (!eventType) {
      return res.status(400).json({ error: 'eventType is required' });
    }

    // For L1, we'll store webhook subscriptions and call them
    const subscriptionId = await eventBus.subscribe(eventType, async (event) => {
      if (webhookUrl) {
        try {
          // Call webhook (in real implementation, use proper HTTP client)
          console.log(`Would call webhook ${webhookUrl} with event:`, event.id);
        } catch (error) {
          console.error(`Webhook call failed for ${webhookUrl}:`, error);
          throw error;
        }
      }
    }, filter ? (_event: Event) => {
      // Simple filter implementation (in production, use proper filter language)
      return true; // Simplified for L1
    } : undefined);

    res.status(201).json({
      message: 'Subscription created successfully',
      subscriptionId,
      eventType,
      webhookUrl,
    });
  } catch (error) {
    console.error('Subscribe error:', error);
    res.status(500).json({ error: 'Failed to create subscription' });
  }
});

/**
 * Unsubscribe
 */
app.delete('/api/v1/subscriptions/:subscriptionId', async (req, res) => {
  try {
    const { subscriptionId } = req.params;
    
    const success = await eventBus.unsubscribe(subscriptionId);
    
    if (success) {
      res.json({ message: 'Subscription removed successfully' });
    } else {
      res.status(404).json({ error: 'Subscription not found' });
    }
  } catch (error) {
    console.error('Unsubscribe error:', error);
    res.status(500).json({ error: 'Failed to remove subscription' });
  }
});

/**
 * Get event by ID
 */
app.get('/api/v1/events/:eventId', async (req, res) => {
  try {
    const { eventId } = req.params;
    
    const event = await eventBus.getEvent(eventId);
    
    if (event) {
      res.json(event);
    } else {
      res.status(404).json({ error: 'Event not found' });
    }
  } catch (error) {
    console.error('Get event error:', error);
    res.status(500).json({ error: 'Failed to retrieve event' });
  }
});

/**
 * Get event history
 */
app.get('/api/v1/events', async (req, res) => {
  try {
    const { type, limit } = req.query;
    
    const events = await eventBus.getEventHistory(
      type as string,
      limit ? parseInt(limit as string, 10) : 100
    );
    
    res.json({
      events,
      total: events.length,
    });
  } catch (error) {
    console.error('Get event history error:', error);
    res.status(500).json({ error: 'Failed to retrieve event history' });
  }
});

/**
 * Get subscription statistics
 */
app.get('/api/v1/subscriptions', async (req, res) => {
  try {
    const { eventType } = req.query;
    
    const subscriptionCount = eventBus.getSubscriptionCount(eventType as string);
    
    res.json({
      subscriptionCount,
      eventType: eventType || 'all',
    });
  } catch (error) {
    console.error('Get subscriptions error:', error);
    res.status(500).json({ error: 'Failed to retrieve subscription statistics' });
  }
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received, shutting down gracefully');
  await eventBus.close();
  process.exit(0);
});

process.on('SIGINT', async () => {
  console.log('SIGINT received, shutting down gracefully');
  await eventBus.close();
  process.exit(0);
});

// Start server
const startServer = async () => {
  try {
    app.listen(config.port, '0.0.0.0', () => {
      console.log(`Eventing Service L1 running on port ${config.port}`);
      console.log(`Health check: http://localhost:${config.port}/health`);
      console.log('Redis configuration:', {
        host: config.redis.host,
        port: config.redis.port,
        db: config.redis.db,
      });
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
  EventBus,
  eventBus,
};

// Start server if this file is run directly
if (require.main === module) {
  startServer();
}