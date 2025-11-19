import express, { Request, Response } from 'express';
import Redis from 'ioredis';
import { v4 as uuidv4 } from 'uuid';

const app = express();
const PORT = parseInt(process.env.OBSERVER_SELF_PORT || '3030', 10);
const REDIS_HOST = process.env.REDIS_HOST || 'localhost';
const REDIS_PORT = parseInt(process.env.REDIS_PORT || '6379', 10);

const redis = new Redis({
  host: REDIS_HOST,
  port: REDIS_PORT,
  retryStrategy: () => null,
});

app.use(express.json());

// Cognitive state tracking
interface CognitiveState {
  stateId: string;
  timestamp: string;
  decisionQuality: number;
  learningRate: number;
  responseTime: number;
  errorRate: number;
  confidence: number;
  awareness: string;
}

interface SelfObservation {
  observationId: string;
  timestamp: string;
  module: string;
  metric: string;
  value: number;
  assessment: string;
  insight?: string;
}

// Store recent cognitive states and observations
const recentStates: CognitiveState[] = [];
const observations: SelfObservation[] = [];
const MAX_HISTORY = 100;

// Stats
const stats = {
  totalObservations: 0,
  statesTracked: 0,
  introspectionQueries: 0,
  selfAssessments: 0,
  insights: 0,
};

// Health check
app.get('/health', (_req: Request, res: Response) => {
  const health = {
    status: 'healthy',
    service: 'observer-self',
    tier: 'L1',
    timestamp: new Date().toISOString(),
    stats: {
      ...stats,
      recentStates: recentStates.length,
      observations: observations.length,
    },
    cognitiveHealth: calculateCognitiveHealth(),
    redis: redis.status === 'ready' ? 'connected' : 'disconnected',
  };

  res.json(health);
});

// Calculate cognitive health
function calculateCognitiveHealth(): {
  overall: number;
  decisionQuality: number;
  learningEfficiency: number;
  responsePerformance: number;
  errorManagement: number;
  confidence: number;
} {
  if (recentStates.length === 0) {
    return {
      overall: 1.0,
      decisionQuality: 1.0,
      learningEfficiency: 1.0,
      responsePerformance: 1.0,
      errorManagement: 1.0,
      confidence: 1.0,
    };
  }

  const recent = recentStates.slice(-10);
  const avgDecisionQuality = recent.reduce((sum, s) => sum + s.decisionQuality, 0) / recent.length;
  const avgLearningRate = recent.reduce((sum, s) => sum + s.learningRate, 0) / recent.length;
  const avgResponseTime = recent.reduce((sum, s) => sum + s.responseTime, 0) / recent.length;
  const avgErrorRate = recent.reduce((sum, s) => sum + s.errorRate, 0) / recent.length;
  const avgConfidence = recent.reduce((sum, s) => sum + s.confidence, 0) / recent.length;

  const responseScore = Math.max(0, 1 - avgResponseTime / 1000);
  const errorScore = Math.max(0, 1 - avgErrorRate);

  const overall =
    (avgDecisionQuality + avgLearningRate + responseScore + errorScore + avgConfidence) / 5;

  return {
    overall: Math.round(overall * 100) / 100,
    decisionQuality: Math.round(avgDecisionQuality * 100) / 100,
    learningEfficiency: Math.round(avgLearningRate * 100) / 100,
    responsePerformance: Math.round(responseScore * 100) / 100,
    errorManagement: Math.round(errorScore * 100) / 100,
    confidence: Math.round(avgConfidence * 100) / 100,
  };
}

// Record cognitive state
app.post('/state', (req: Request, res: Response) => {
  try {
    const state: CognitiveState = {
      stateId: uuidv4(),
      timestamp: new Date().toISOString(),
      decisionQuality: req.body.decisionQuality || 0.5,
      learningRate: req.body.learningRate || 0.5,
      responseTime: req.body.responseTime || 100,
      errorRate: req.body.errorRate || 0.1,
      confidence: req.body.confidence || 0.7,
      awareness: req.body.awareness || 'normal',
    };

    recentStates.push(state);
    if (recentStates.length > MAX_HISTORY) {
      recentStates.shift();
    }

    stats.statesTracked++;

    // Store in Redis
    redis.setex(`state:${state.stateId}`, 3600, JSON.stringify(state)).catch(() => {
      console.warn('⚠️ Redis unavailable, using in-memory only');
    });

    console.log(`🧠 Cognitive state recorded: ${state.stateId}`);

    res.json({
      success: true,
      state,
      health: calculateCognitiveHealth(),
    });
  } catch (error) {
    console.error('❌ Error recording state:', error);
    res.status(500).json({ success: false, error: 'Failed to record state' });
  }
});

// Self-observation
app.post('/observe', (req: Request, res: Response) => {
  try {
    const observation: SelfObservation = {
      observationId: uuidv4(),
      timestamp: new Date().toISOString(),
      module: req.body.module || 'unknown',
      metric: req.body.metric || 'performance',
      value: req.body.value || 0,
      assessment: assessValue(req.body.metric, req.body.value),
      insight: generateInsight(req.body.metric, req.body.value),
    };

    observations.push(observation);
    if (observations.length > MAX_HISTORY) {
      observations.shift();
    }

    stats.totalObservations++;
    if (observation.insight) {
      stats.insights++;
    }

    // Store in Redis
    redis
      .setex(`observation:${observation.observationId}`, 3600, JSON.stringify(observation))
      .catch(() => {
        console.warn('⚠️ Redis unavailable, using in-memory only');
      });

    console.log(`👁️ Self-observation recorded: ${observation.module}.${observation.metric}`);

    res.json({
      success: true,
      observation,
    });
  } catch (error) {
    console.error('❌ Error recording observation:', error);
    res.status(500).json({ success: false, error: 'Failed to record observation' });
  }
});

// Introspection query
app.post('/introspect', (req: Request, res: Response) => {
  try {
    const { aspect, depth } = req.body;
    stats.introspectionQueries++;

    const result = performIntrospection(aspect || 'all', depth || 'shallow');

    console.log(`🔍 Introspection performed: ${aspect}`);

    res.json({
      success: true,
      introspection: result,
    });
  } catch (error) {
    console.error('❌ Error during introspection:', error);
    res.status(500).json({ success: false, error: 'Failed to introspect' });
  }
});

// Self-assessment
app.get('/assess', (_req: Request, res: Response) => {
  try {
    stats.selfAssessments++;

    const assessment = {
      timestamp: new Date().toISOString(),
      cognitiveHealth: calculateCognitiveHealth(),
      recentPerformance: analyzeRecentPerformance(),
      trends: analyzeTrends(),
      recommendations: generateRecommendations(),
    };

    console.log('📊 Self-assessment completed');

    res.json({
      success: true,
      assessment,
    });
  } catch (error) {
    console.error('❌ Error during self-assessment:', error);
    res.status(500).json({ success: false, error: 'Failed to assess' });
  }
});

// Get cognitive states
app.get('/states', (_req: Request, res: Response) => {
  res.json({
    success: true,
    states: recentStates.slice(-20),
    total: recentStates.length,
  });
});

// Get observations
app.get('/observations', (_req: Request, res: Response) => {
  res.json({
    success: true,
    observations: observations.slice(-20),
    total: observations.length,
  });
});

// Get insights
app.get('/insights', (_req: Request, res: Response) => {
  const insightfulObservations = observations.filter(o => o.insight);

  res.json({
    success: true,
    insights: insightfulObservations.slice(-10),
    total: insightfulObservations.length,
  });
});

// Helper functions
function assessValue(metric: string, value: number): string {
  const thresholds: Record<string, { good: number; warning: number }> = {
    performance: { good: 0.8, warning: 0.5 },
    quality: { good: 0.8, warning: 0.6 },
    efficiency: { good: 0.7, warning: 0.5 },
    responseTime: { good: 200, warning: 500 },
    errorRate: { good: 0.01, warning: 0.05 },
  };

  const threshold = thresholds[metric] || { good: 0.8, warning: 0.5 };

  if (metric === 'responseTime') {
    if (value <= threshold.good) return 'excellent';
    if (value <= threshold.warning) return 'good';
    return 'needs-improvement';
  }

  if (metric === 'errorRate') {
    if (value <= threshold.good) return 'excellent';
    if (value <= threshold.warning) return 'good';
    return 'needs-improvement';
  }

  if (value >= threshold.good) return 'excellent';
  if (value >= threshold.warning) return 'good';
  return 'needs-improvement';
}

function generateInsight(metric: string, value: number): string | undefined {
  const assessment = assessValue(metric, value);

  if (assessment === 'needs-improvement') {
    if (metric === 'performance') {
      return 'System performance below optimal. Consider resource optimization.';
    }
    if (metric === 'quality') {
      return 'Decision quality degraded. Review recent decisions and learning patterns.';
    }
    if (metric === 'responseTime') {
      return 'Response times elevated. Check for bottlenecks or resource constraints.';
    }
    if (metric === 'errorRate') {
      return 'Error rate increased. Review error patterns and implement corrections.';
    }
  }

  return undefined;
}

function performIntrospection(
  aspect: string,
  depth: string
): { aspect: string; findings: unknown; depth: string } {
  const findings: Record<string, unknown> = {};

  if (aspect === 'all' || aspect === 'cognitive') {
    findings.cognitive = {
      health: calculateCognitiveHealth(),
      recentStates: recentStates.slice(-5),
    };
  }

  if (aspect === 'all' || aspect === 'performance') {
    findings.performance = analyzeRecentPerformance();
  }

  if (aspect === 'all' || aspect === 'learning') {
    findings.learning = {
      recentObservations: observations.slice(-10),
      insightCount: observations.filter(o => o.insight).length,
    };
  }

  if (depth === 'deep') {
    findings.trends = analyzeTrends();
    findings.correlations = analyzeCorrelations();
  }

  return {
    aspect,
    depth,
    findings,
  };
}

function analyzeRecentPerformance(): {
  period: string;
  avgDecisionQuality: number;
  avgResponseTime: number;
  avgErrorRate: number;
  status: string;
} {
  const recent = recentStates.slice(-10);

  if (recent.length === 0) {
    return {
      period: 'last-10-states',
      avgDecisionQuality: 0,
      avgResponseTime: 0,
      avgErrorRate: 0,
      status: 'no-data',
    };
  }

  const avgDecisionQuality = recent.reduce((sum, s) => sum + s.decisionQuality, 0) / recent.length;
  const avgResponseTime = recent.reduce((sum, s) => sum + s.responseTime, 0) / recent.length;
  const avgErrorRate = recent.reduce((sum, s) => sum + s.errorRate, 0) / recent.length;

  const status =
    avgDecisionQuality > 0.7 && avgResponseTime < 300 && avgErrorRate < 0.1
      ? 'optimal'
      : avgDecisionQuality > 0.5 && avgResponseTime < 500
        ? 'acceptable'
        : 'suboptimal';

  return {
    period: 'last-10-states',
    avgDecisionQuality: Math.round(avgDecisionQuality * 100) / 100,
    avgResponseTime: Math.round(avgResponseTime),
    avgErrorRate: Math.round(avgErrorRate * 1000) / 1000,
    status,
  };
}

function analyzeTrends(): {
  direction: string;
  confidence: string;
  keyMetrics: Record<string, { trend: string; change: number }>;
} {
  if (recentStates.length < 5) {
    return {
      direction: 'stable',
      confidence: 'low',
      keyMetrics: {},
    };
  }

  const first5 = recentStates.slice(-10, -5);
  const last5 = recentStates.slice(-5);

  const avgFirst = first5.reduce((sum, s) => sum + s.decisionQuality, 0) / first5.length;
  const avgLast = last5.reduce((sum, s) => sum + s.decisionQuality, 0) / last5.length;

  const change = avgLast - avgFirst;
  const direction = change > 0.05 ? 'improving' : change < -0.05 ? 'declining' : 'stable';

  return {
    direction,
    confidence: recentStates.length > 20 ? 'high' : 'medium',
    keyMetrics: {
      decisionQuality: {
        trend: direction,
        change: Math.round(change * 100) / 100,
      },
    },
  };
}

function analyzeCorrelations(): { summary: string; patterns: string[] } {
  // Simple correlation analysis
  const patterns: string[] = [];

  if (recentStates.length > 10) {
    const highConfidenceStates = recentStates.filter(s => s.confidence > 0.8);
    const highQualityStates = recentStates.filter(s => s.decisionQuality > 0.8);

    if (
      highConfidenceStates.length > 0 &&
      highConfidenceStates.length / recentStates.length > 0.7
    ) {
      patterns.push('High confidence correlates with better overall performance');
    }

    if (
      highQualityStates.length > 0 &&
      highQualityStates.length / recentStates.length > 0.6
    ) {
      patterns.push('Decision quality consistently high');
    }
  }

  return {
    summary: patterns.length > 0 ? 'Patterns detected' : 'No significant patterns',
    patterns,
  };
}

function generateRecommendations(): string[] {
  const recommendations: string[] = [];
  const health = calculateCognitiveHealth();

  if (health.decisionQuality < 0.6) {
    recommendations.push('Review decision-making processes and increase data quality');
  }

  if (health.learningEfficiency < 0.6) {
    recommendations.push('Enhance learning algorithms and feedback mechanisms');
  }

  if (health.responsePerformance < 0.6) {
    recommendations.push('Optimize processing pipelines and reduce latency');
  }

  if (health.errorManagement < 0.7) {
    recommendations.push('Implement better error handling and recovery strategies');
  }

  if (recommendations.length === 0) {
    recommendations.push('System performing optimally - maintain current practices');
  }

  return recommendations;
}

// Start server
app.listen(PORT, () => {
  console.log('🧠 Meta-Cognition Engine (Observer-Self) starting...');
  console.log(`👁️ Self-Observation API listening on port ${PORT}`);
  console.log(`📊 Dashboard available at http://localhost:${PORT}/health`);
  console.log(`🔍 Introspection capabilities: cognitive, performance, learning`);
  console.log('✅ Meta-Cognition Engine ready for self-observation');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('🛑 Shutting down Meta-Cognition Engine...');
  redis.disconnect();
  process.exit(0);
});

process.on('SIGINT', () => {
  console.log('🛑 Shutting down Meta-Cognition Engine...');
  redis.disconnect();
  process.exit(0);
});
