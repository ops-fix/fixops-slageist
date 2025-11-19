import express, { Request, Response } from 'express';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = parseInt(process.env.DIALOGUE_PORT || '3034', 10);
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);
const INTENT_ENGINE_URL = process.env.INTENT_ENGINE_URL || 'http://localhost:3028';

const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  retryStrategy: () => null,
});

app.use(express.json());

// Dialogue session
interface DialogueSession {
  sessionId: string;
  userId: string;
  startedAt: string;
  lastInteraction: string;
  context: Record<string, unknown>;
  conversationHistory: Message[];
  metadata: {
    turns: number;
    topics: string[];
    intents: string[];
  };
}

interface Message {
  messageId: string;
  timestamp: string;
  role: 'user' | 'system';
  content: string;
  intent?: string;
  confidence?: number;
  entities?: Record<string, unknown>;
}

// In-memory stores
const sessions: Map<string, DialogueSession> = new Map();
const MAX_HISTORY_PER_SESSION = 50;
const SESSION_TIMEOUT = 3600000; // 1 hour

// Stats
const stats = {
  totalSessions: 0,
  totalMessages: 0,
  activeSessions: 0,
  averageTurns: 0,
  contextSwitches: 0,
};

// Health check
app.get('/health', (_req: Request, res: Response) => {
  const health = {
    status: 'healthy',
    service: 'dialogue',
    tier: 'L1',
    timestamp: new Date().toISOString(),
    stats: {
      ...stats,
      activeSessions: sessions.size,
    },
    redis: redis.status === 'ready' ? 'connected' : 'disconnected',
  };

  res.json(health);
});

// Start new session
app.post('/session/start', (req: Request, res: Response) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      return res.status(400).json({ success: false, error: 'userId required' });
    }

    const session: DialogueSession = {
      sessionId: uuidv4(),
      userId,
      startedAt: new Date().toISOString(),
      lastInteraction: new Date().toISOString(),
      context: {},
      conversationHistory: [],
      metadata: {
        turns: 0,
        topics: [],
        intents: [],
      },
    };

    sessions.set(session.sessionId, session);
    stats.totalSessions++;

    // Store in Redis
    redis
      .setex(`session:${session.sessionId}`, SESSION_TIMEOUT / 1000, JSON.stringify(session))
      .catch(() => {
        console.warn('⚠️ Redis unavailable, using in-memory only');
      });

    console.log(`💬 New dialogue session started: ${session.sessionId} for user ${userId}`);

    res.json({
      success: true,
      session: {
        sessionId: session.sessionId,
        startedAt: session.startedAt,
      },
    });
  } catch (error) {
    console.error('❌ Error starting session:', error);
    res.status(500).json({ success: false, error: 'Failed to start session' });
  }
});

// Send message
app.post('/session/:sessionId/message', async (req: Request, res: Response) => {
  try {
    const { sessionId } = req.params;
    const { content } = req.body;

    if (!content) {
      return res.status(400).json({ success: false, error: 'content required' });
    }

    const session = sessions.get(sessionId);
    if (!session) {
      return res.status(404).json({ success: false, error: 'Session not found' });
    }

    // Create user message
    const userMessage: Message = {
      messageId: uuidv4(),
      timestamp: new Date().toISOString(),
      role: 'user',
      content,
    };

    // Parse intent using Intent Engine
    try {
      const intentResponse = await fetch(`${INTENT_ENGINE_URL}/parse`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: content,
          context: session.context,
        }),
        signal: AbortSignal.timeout(5000),
      });

      if (intentResponse.ok) {
        const intentData = (await intentResponse.json()) as {
          result?: { primaryIntent?: { category?: string; confidence?: number }; entities?: Record<string, unknown> };
        };
        if (intentData.result?.primaryIntent) {
          userMessage.intent = intentData.result.primaryIntent.category;
          userMessage.confidence = intentData.result.primaryIntent.confidence;
          userMessage.entities = intentData.result.entities;

          // Track intent
          if (
            userMessage.intent &&
            !session.metadata.intents.includes(userMessage.intent)
          ) {
            session.metadata.intents.push(userMessage.intent);
          }
        }
      }
    } catch {
      console.warn('⚠️ Intent Engine unavailable, proceeding without intent');
    }

    // Add user message to history
    session.conversationHistory.push(userMessage);
    if (session.conversationHistory.length > MAX_HISTORY_PER_SESSION) {
      session.conversationHistory.shift();
    }

    // Update session
    session.lastInteraction = new Date().toISOString();
    session.metadata.turns++;
    stats.totalMessages++;

    // Generate response
    const systemMessage = generateResponse(session, userMessage);
    session.conversationHistory.push(systemMessage);

    // Update context based on message
    updateContext(session, userMessage);

    // Save session
    sessions.set(sessionId, session);
    redis
      .setex(`session:${sessionId}`, SESSION_TIMEOUT / 1000, JSON.stringify(session))
      .catch(() => {
        console.warn('⚠️ Redis unavailable, using in-memory only');
      });

    console.log(
      `💬 Message processed in session ${sessionId}: ${content.substring(0, 50)}...`
    );

    res.json({
      success: true,
      userMessage,
      systemMessage,
      session: {
        sessionId: session.sessionId,
        turns: session.metadata.turns,
        context: session.context,
      },
    });
  } catch (error) {
    console.error('❌ Error processing message:', error);
    res.status(500).json({ success: false, error: 'Failed to process message' });
  }
});

// Get session
app.get('/session/:sessionId', (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ success: false, error: 'Session not found' });
  }

  res.json({
    success: true,
    session,
  });
});

// Get session history
app.get('/session/:sessionId/history', (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ success: false, error: 'Session not found' });
  }

  res.json({
    success: true,
    history: session.conversationHistory,
    total: session.conversationHistory.length,
  });
});

// Update context
app.post('/session/:sessionId/context', (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const { context } = req.body;

  const session = sessions.get(sessionId);
  if (!session) {
    return res.status(404).json({ success: false, error: 'Session not found' });
  }

  session.context = { ...session.context, ...context };
  session.lastInteraction = new Date().toISOString();

  sessions.set(sessionId, session);
  redis
    .setex(`session:${sessionId}`, SESSION_TIMEOUT / 1000, JSON.stringify(session))
    .catch(() => {
      console.warn('⚠️ Redis unavailable, using in-memory only');
    });

  console.log(`🔄 Context updated for session ${sessionId}`);

  res.json({
    success: true,
    context: session.context,
  });
});

// End session
app.post('/session/:sessionId/end', (req: Request, res: Response) => {
  const { sessionId } = req.params;
  const session = sessions.get(sessionId);

  if (!session) {
    return res.status(404).json({ success: false, error: 'Session not found' });
  }

  // Calculate stats before removing
  const avgTurns =
    sessions.size > 0
      ? Array.from(sessions.values()).reduce((sum, s) => sum + s.metadata.turns, 0) /
        sessions.size
      : 0;
  stats.averageTurns = Math.round(avgTurns * 10) / 10;

  sessions.delete(sessionId);
  redis.del(`session:${sessionId}`).catch(() => {
    console.warn('⚠️ Redis unavailable');
  });

  console.log(`💬 Session ended: ${sessionId}`);

  res.json({
    success: true,
    message: 'Session ended',
    summary: {
      duration: Date.now() - new Date(session.startedAt).getTime(),
      turns: session.metadata.turns,
      topics: session.metadata.topics,
      intents: session.metadata.intents,
    },
  });
});

// Get active sessions
app.get('/sessions', (_req: Request, res: Response) => {
  const activeSessions = Array.from(sessions.values()).map(s => ({
    sessionId: s.sessionId,
    userId: s.userId,
    startedAt: s.startedAt,
    lastInteraction: s.lastInteraction,
    turns: s.metadata.turns,
    topics: s.metadata.topics,
  }));

  res.json({
    success: true,
    sessions: activeSessions,
    total: sessions.size,
  });
});

// Helper functions
function generateResponse(session: DialogueSession, userMessage: Message): Message {
  const systemMessage: Message = {
    messageId: uuidv4(),
    timestamp: new Date().toISOString(),
    role: 'system',
    content: '',
  };

  // Generate contextual response based on intent and history
  const intent = userMessage.intent || 'general';

  // Check for context
  const hasContext = Object.keys(session.context).length > 0;
  const turnNumber = session.metadata.turns;

  if (turnNumber === 1) {
    systemMessage.content = `Hello! I understand you want to ${intent}. How can I help you with that?`;
  } else if (hasContext) {
    const contextKeys = Object.keys(session.context);
    systemMessage.content = `Based on our conversation about ${contextKeys.join(', ')}, I can help you ${intent}. What would you like to know?`;
  } else {
    systemMessage.content = `I understand you want to ${intent}. Can you provide more details?`;
  }

  // Intent-specific responses
  if (intent === 'brain' || intent === 'decide') {
    systemMessage.content = 'I can help you make a decision. What factors should I consider?';
  } else if (intent === 'muscle' || intent === 'execute') {
    systemMessage.content = 'I can execute that action. Please confirm the details.';
  } else if (intent === 'memory' || intent === 'recall') {
    systemMessage.content = 'Let me recall relevant information from our history...';
  } else if (intent === 'health' || intent === 'status') {
    systemMessage.content = 'I can check the system health for you. Which component?';
  }

  return systemMessage;
}

function updateContext(session: DialogueSession, message: Message): void {
  // Extract entities and update context
  if (message.entities) {
    const entities = message.entities as Record<string, string[] | unknown>;

    // Update context with entities
    if (entities.services && Array.isArray(entities.services)) {
      session.context.service = entities.services[0];
      if (!session.metadata.topics.includes('service')) {
        session.metadata.topics.push('service');
      }
    }

    if (entities.environments && Array.isArray(entities.environments)) {
      session.context.environment = entities.environments[0];
      if (!session.metadata.topics.includes('environment')) {
        session.metadata.topics.push('environment');
      }
    }

    if (entities.actions && Array.isArray(entities.actions)) {
      session.context.action = entities.actions[0];
      if (!session.metadata.topics.includes('action')) {
        session.metadata.topics.push('action');
      }
    }
  }

  // Track intent as topic
  if (message.intent && !session.metadata.topics.includes(message.intent)) {
    session.metadata.topics.push(message.intent);
  }
}

// Background task: Clean up expired sessions
setInterval(() => {
  const now = Date.now();
  let removed = 0;

  for (const [sessionId, session] of sessions.entries()) {
    const lastInteraction = new Date(session.lastInteraction).getTime();
    if (now - lastInteraction > SESSION_TIMEOUT) {
      sessions.delete(sessionId);
      redis.del(`session:${sessionId}`).catch(() => {
        console.warn('⚠️ Redis unavailable');
      });
      removed++;
    }
  }

  if (removed > 0) {
    console.log(`🧹 Cleaned up ${removed} expired sessions`);
  }
}, 60000); // Every minute

// Start server
app.listen(PORT, () => {
  console.log('💬 Contextual Dialogue Engine starting...');
  console.log(`📞 Dialogue API listening on port ${PORT}`);
  console.log(`🔄 Session timeout: ${SESSION_TIMEOUT / 1000}s`);
  console.log(`📊 Max history per session: ${MAX_HISTORY_PER_SESSION} messages`);
  console.log('✅ Dialogue Engine ready for conversations');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Shutting down Dialogue Engine...');
  redis.disconnect();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Shutting down Dialogue Engine...');
  redis.disconnect();
  process.exit(0);
});
