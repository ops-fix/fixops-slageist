/**
 * AI Intelligence Graph
 * Auto-sensing governance intelligence network
 *
 * Role: Event-aware intelligence gathering
 * Interface: Configuration-driven, not user-triggered
 * Purpose: Map relationships between governance modules, policies, and events
 */

import { governanceLogger } from '../observability/governanceLogger'; // TODO: Check if this import is used
import { systemMetrics } from '../observability/metricsCollector';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * Intelligence Node Types
 */
export enum NodeType {
  MODULE = 'module',
  POLICY = 'policy',
  EVENT = 'event',
  VALIDATOR = 'validator',
  METRIC = 'metric',
  CONFIG = 'config',
}

/**
 * Intelligence Node
 */
export interface IntelligenceNode {
  id: string;
  type: NodeType;
  name: string;
  metadata: Record<string, any>;
  relations: string[]; // IDs of connected nodes
  weight: number; // Importance/frequency
  lastUpdated: number;
}

/**
 * Intelligence Edge (Relationship)
 */
export interface IntelligenceEdge {
  from: string;
  to: string;
  type: 'depends-on' | 'triggers' | 'validates' | 'monitors' | 'configures';
  strength: number; // 0-1
  metadata?: Record<string, any>;
}

/**
 * Intelligence Signal
 * Auto-detected patterns or anomalies
 */
export interface IntelligenceSignal {
  id: string;
  type: 'pattern' | 'anomaly' | 'trend' | 'correlation';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  nodes: string[];
  confidence: number;
  detectedAt: number;
  evidence: any[];
}

/**
 * AI Intelligence Graph
 * Auto-evolving knowledge graph of governance system
 */
export class AiIntelligenceGraph {
  private nodes: Map<string, IntelligenceNode> = new Map();
  private edges: Map<string, IntelligenceEdge> = new Map();
  private signals: IntelligenceSignal[] = [];
  private autoAnalysisInterval?: NodeJS.Timeout;

  constructor() {
    governanceLogger.info('AI Intelligence Graph initialized');
    this.startAutoAnalysis();
  }

  /**
   * Start auto-analysis (event-driven)
   */
  private startAutoAnalysis(): void {
    this.autoAnalysisInterval = setInterval(() => {
      this.analyzeGraph();
    }, 300000); // Every 5 minutes

    governanceLogger.info('Auto-analysis started for intelligence graph');
  }

  /**
   * Add or update node (config-driven)
   */
  addNode(node: IntelligenceNode): void {
    this.nodes.set(node.id, node);

    governanceLogger.debug('Intelligence node added', {
      id: node.id,
      type: node.type,
      name: node.name,
    });

    systemMetrics.recordValue('intelligence_nodes', this.nodes.size);
  }

  /**
   * Add edge (relationship detected)
   */
  addEdge(edge: IntelligenceEdge): void {
    const edgeId = `${edge.from}->${edge.to}`;
    this.edges.set(edgeId, edge);

    // Update node relations
    const fromNode = this.nodes.get(edge.from);
    if (fromNode && !fromNode.relations.includes(edge.to)) {
      fromNode.relations.push(edge.to);
    }

    governanceLogger.debug('Intelligence edge added', {
      from: edge.from,
      to: edge.to,
      type: edge.type,
    });

    systemMetrics.recordValue('intelligence_edges', this.edges.size);
  }

  /**
   * Auto-analyze graph for patterns and anomalies
   */
  private async analyzeGraph(): Promise<void> {
    governanceLogger.debug('Auto-analyzing intelligence graph');

    try {
      // Detect high-weight nodes (critical components)
      const criticalNodes = Array.from(this.nodes.values())
        .filter(node => node.weight > 0.8)
        .sort((a, b) => b.weight - a.weight);

      if (criticalNodes.length > 0) {
        const signal: IntelligenceSignal = {
          id: `signal_${Date.now()}`,
          type: 'pattern',
          severity: 'high',
          description: 'Critical governance components detected',
          nodes: criticalNodes.map(n => n.id),
          confidence: 0.95,
          detectedAt: Date.now(),
          evidence: criticalNodes.map(n => ({
            nodeId: n.id,
            weight: n.weight,
            relations: n.relations.length,
          })),
        };

        this.signals.push(signal);
        governanceLogger.info('Intelligence signal detected', signal);
      }

      // Detect isolated nodes (potential issues)
      const isolatedNodes = Array.from(this.nodes.values()).filter(
        node => node.relations.length === 0
      );

      if (isolatedNodes.length > 0) {
        const signal: IntelligenceSignal = {
          id: `signal_${Date.now()}_isolated`,
          type: 'anomaly',
          severity: 'medium',
          description: 'Isolated governance nodes detected',
          nodes: isolatedNodes.map(n => n.id),
          confidence: 0.85,
          detectedAt: Date.now(),
          evidence: isolatedNodes.map(n => ({
            nodeId: n.id,
            type: n.type,
            lastUpdated: n.lastUpdated,
          })),
        };

        this.signals.push(signal);
        governanceLogger.warn('Isolated nodes detected', {
          count: isolatedNodes.length,
        });
      }

      // Detect circular dependencies
      const cycles = this.detectCycles();
      if (cycles.length > 0) {
        const signal: IntelligenceSignal = {
          id: `signal_${Date.now()}_cycles`,
          type: 'anomaly',
          severity: 'high',
          description: 'Circular dependencies detected',
          nodes: cycles.flat(),
          confidence: 0.9,
          detectedAt: Date.now(),
          evidence: cycles.map(cycle => ({ cycle })),
        };

        this.signals.push(signal);
        governanceLogger.error('Circular dependencies detected', {
          count: cycles.length,
          cycles,
        });
      }

      systemMetrics.recordValue('intelligence_analysis_completed', 1, {
        signals: this.signals.length,
        nodes: this.nodes.size,
        edges: this.edges.size,
      });
    } catch (error) {
      governanceLogger.error('Intelligence graph analysis failed', {
        error: (error as Error).message,
      });
    }
  }

  /**
   * Detect cycles in the graph
   */
  private detectCycles(): string[][] {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const stack = new Set<string>();

    const dfs = (nodeId: string, path: string[]): void => {
      if (stack.has(nodeId)) {
        // Cycle detected
        const cycleStart = path.indexOf(nodeId);
        cycles.push(path.slice(cycleStart));
        return;
      }

      if (visited.has(nodeId)) {
        return;
      }

      visited.add(nodeId);
      stack.add(nodeId);
      path.push(nodeId);

      const node = this.nodes.get(nodeId);
      if (node) {
        node.relations.forEach(relatedId => {
          dfs(relatedId, [...path]);
        });
      }

      stack.delete(nodeId);
    };

    Array.from(this.nodes.keys()).forEach(nodeId => {
      if (!visited.has(nodeId)) {
        dfs(nodeId, []);
      }
    });

    return cycles;
  }

  /**
   * Get node
   */
  getNode(id: string): IntelligenceNode | undefined {
    return this.nodes.get(id);
  }

  /**
   * Get all nodes
   */
  getAllNodes(): IntelligenceNode[] {
    return Array.from(this.nodes.values());
  }

  /**
   * Get edges
   */
  getAllEdges(): IntelligenceEdge[] {
    return Array.from(this.edges.values());
  }

  /**
   * Get signals
   */
  getSignals(limit?: number): IntelligenceSignal[] {
    if (limit) {
      return this.signals.slice(-limit);
    }
    return [...this.signals];
  }

  /**
   * Get critical signals
   */
  getCriticalSignals(): IntelligenceSignal[] {
    return this.signals.filter(s => s.severity === 'critical' || s.severity === 'high');
  }

  /**
   * Get graph statistics
   */
  getStatistics(): {
    nodeCount: number;
    edgeCount: number;
    signalCount: number;
    criticalSignals: number;
    avgNodeWeight: number;
    avgRelationsPerNode: number;
  } {
    const nodes = Array.from(this.nodes.values());
    const avgWeight = nodes.reduce((sum, n) => sum + n.weight, 0) / nodes.length || 0;
    const avgRelations = nodes.reduce((sum, n) => sum + n.relations.length, 0) / nodes.length || 0;

    return {
      nodeCount: this.nodes.size,
      edgeCount: this.edges.size,
      signalCount: this.signals.length,
      criticalSignals: this.getCriticalSignals().length,
      avgNodeWeight: avgWeight,
      avgRelationsPerNode: avgRelations,
    };
  }

  /**
   * Export graph for visualization
   */
  exportGraph(): {
    nodes: IntelligenceNode[];
    edges: IntelligenceEdge[];
    signals: IntelligenceSignal[];
    statistics: ReturnType<typeof this.getStatistics>;
  } {
    return {
      nodes: this.getAllNodes(),
      edges: this.getAllEdges(),
      signals: this.getSignals(),
      statistics: this.getStatistics(),
    };
  }

  /**
   * Cleanup
   */
  destroy(): void {
    if (this.autoAnalysisInterval) {
      clearInterval(this.autoAnalysisInterval);
    }
    governanceLogger.info('AI Intelligence Graph destroyed');
  }
}

// Global instance
export const aiIntelligenceGraph = new AiIntelligenceGraph();
