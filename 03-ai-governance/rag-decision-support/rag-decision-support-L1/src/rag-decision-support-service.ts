import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';

/**
 * RAG Decision Support Service
 * 
 * 提供基於 RAG (Retrieval Augmented Generation) 的智能決策支持
 * 整合知識庫檢索與AI推理，為治理決策提供智能建議
 * 
 * Port: 3022
 */

interface KnowledgeDocument {
  id: string;
  title: string;
  content: string;
  category: string;
  tags: string[];
  lastUpdated: Date;
  relevanceScore?: number;
}

interface DecisionContext {
  module?: string;
  currentTier?: string;
  violations?: number;
  environment?: string;
  riskLevel?: string;
  constraints?: string[];
  metadata?: Record<string, any>;
}

interface DecisionRequest {
  question: string;
  context: DecisionContext;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: 'governance' | 'deployment' | 'architecture' | 'security' | 'performance';
}

interface DecisionResponse {
  id: string;
  recommendation: string;
  reasoning: string[];
  confidence: number;
  alternatives: string[];
  actions: string[];
  risks: string[];
  supportingDocuments: KnowledgeDocument[];
  timestamp: Date;
}

interface DecisionTemplate {
  id: string;
  name: string;
  category: string;
  prompt: string;
  context: string[];
  exampleQuestions: string[];
}

class RAGDecisionSupportService {
  private knowledgeBase: KnowledgeDocument[] = [];
  private decisionHistory: DecisionResponse[] = [];
  private templates: DecisionTemplate[] = [];

  constructor() {
    this.initializeKnowledgeBase();
    this.initializeTemplates();
  }

  private initializeKnowledgeBase() {
    // 模擬知識庫文檔
    this.knowledgeBase = [
      {
        id: 'kb-001',
        title: 'Tier Deployment Guidelines',
        content: 'L1 tier is for local development and basic testing. L2 tier provides Kubernetes deployment. L3 tier adds enterprise governance features. L4 tier includes production-grade security and multi-cloud support. L5 tier provides full autonomous operation.',
        category: 'deployment',
        tags: ['tier', 'deployment', 'L1', 'L2', 'L3', 'L4', 'L5'],
        lastUpdated: new Date()
      },
      {
        id: 'kb-002',
        title: 'Security Violation Handling',
        content: 'Critical security violations must be resolved before any deployment. High violations require approval. Medium violations can be temporarily accepted with mitigation plans. Low violations should be tracked for future fixes.',
        category: 'security',
        tags: ['security', 'violations', 'deployment', 'critical'],
        lastUpdated: new Date()
      },
      {
        id: 'kb-003',
        title: 'Module Architecture Standards',
        content: 'All modules must follow the domain.module@Lx naming convention. Each module requires L1-L5 tier structure. Module IDs must be unique across the platform. Dependencies should be explicitly declared.',
        category: 'architecture',
        tags: ['module', 'architecture', 'naming', 'structure'],
        lastUpdated: new Date()
      },
      {
        id: 'kb-004',
        title: 'Enterprise Governance Requirements',
        content: 'Enterprise deployments require policy compliance scores above 80%. All changes must be tracked and auditable. RBAC must be implemented. Compliance scans are mandatory.',
        category: 'governance',
        tags: ['enterprise', 'compliance', 'policy', 'RBAC'],
        lastUpdated: new Date()
      },
      {
        id: 'kb-005',
        title: 'Risk Assessment Framework',
        content: 'Low risk: L1-L2 deployments with minimal violations. Medium risk: L3 deployments with enterprise features. High risk: L4 multi-cloud deployments. Very high risk: L5 autonomous operations.',
        category: 'governance',
        tags: ['risk', 'assessment', 'deployment', 'compliance'],
        lastUpdated: new Date()
      }
    ];
  }

  private initializeTemplates() {
    this.templates = [
      {
        id: 'tmpl-001',
        name: 'Tier Selection Decision',
        category: 'deployment',
        prompt: 'Based on the module requirements and current violations, recommend the appropriate tier for deployment.',
        context: ['currentTier', 'violations', 'riskLevel', 'environment'],
        exampleQuestions: [
          'Should I deploy to L3 or L4?',
          'What tier is appropriate for this module?',
          'Is my module ready for production tier?'
        ]
      },
      {
        id: 'tmpl-002',
        name: 'Security Violation Prioritization',
        category: 'security',
        prompt: 'Analyze security violations and recommend prioritization and remediation strategies.',
        context: ['violations', 'riskLevel', 'module'],
        exampleQuestions: [
          'Which security violations should I fix first?',
          'How urgent are these security issues?',
          'What is the remediation strategy?'
        ]
      },
      {
        id: 'tmpl-003',
        name: 'Architecture Compliance',
        category: 'architecture',
        prompt: 'Evaluate architecture compliance and recommend improvements.',
        context: ['module', 'constraints', 'violations'],
        exampleQuestions: [
          'Is my module architecture compliant?',
          'What architecture improvements are needed?',
          'How to fix module structure issues?'
        ]
      },
      {
        id: 'tmpl-004',
        name: 'Performance Optimization',
        category: 'performance',
        prompt: 'Analyze performance requirements and recommend optimization strategies.',
        context: ['environment', 'constraints', 'metadata'],
        exampleQuestions: [
          'How to optimize module performance?',
          'What are the performance bottlenecks?',
          'Should I scale horizontally or vertically?'
        ]
      },
      {
        id: 'tmpl-005',
        name: 'Governance Policy Guidance',
        category: 'governance',
        prompt: 'Provide governance policy guidance and compliance recommendations.',
        context: ['module', 'environment', 'riskLevel'],
        exampleQuestions: [
          'What governance policies apply to my module?',
          'How to achieve compliance?',
          'What are the governance requirements?'
        ]
      }
    ];
  }

  private searchKnowledge(query: string, category?: string, limit: number = 5): KnowledgeDocument[] {
    const queryLower = query.toLowerCase();
    
    return this.knowledgeBase
      .filter(doc => {
        const matchesCategory = !category || doc.category === category;
        const matchesContent = doc.content.toLowerCase().includes(queryLower) ||
                             doc.title.toLowerCase().includes(queryLower) ||
                             doc.tags.some(tag => tag.toLowerCase().includes(queryLower));
        return matchesCategory && matchesContent;
      })
      .map(doc => ({
        ...doc,
        relevanceScore: this.calculateRelevance(doc, queryLower)
      }))
      .sort((a, b) => (b.relevanceScore || 0) - (a.relevanceScore || 0))
      .slice(0, limit);
  }

  private calculateRelevance(doc: KnowledgeDocument, query: string): number {
    let score = 0;
    
    // Title match
    if (doc.title.toLowerCase().includes(query)) score += 3;
    
    // Content match
    const contentMatches = (doc.content.toLowerCase().match(new RegExp(query, 'g')) || []).length;
    score += contentMatches * 2;
    
    // Tag match
    doc.tags.forEach(tag => {
      if (tag.toLowerCase().includes(query)) score += 1;
    });
    
    return score;
  }

  private analyzeContext(context: DecisionContext): string[] {
    const insights: string[] = [];
    
    if (context.violations) {
      if (context.violations > 5) {
        insights.push('High number of violations detected - requires immediate attention');
      } else if (context.violations > 0) {
        insights.push('Some violations present - recommend addressing before deployment');
      } else {
        insights.push('No violations detected - good compliance status');
      }
    }
    
    if (context.currentTier) {
      if (context.currentTier === 'L1') {
        insights.push('Currently at development tier - consider progression to higher tiers');
      } else if (context.currentTier === 'L5') {
        insights.push('Already at highest tier - focus on optimization and monitoring');
      }
    }
    
    if (context.riskLevel) {
      insights.push(`Risk level: ${context.riskLevel} - adjust deployment strategy accordingly`);
    }
    
    return insights;
  }

  private generateRecommendation(
    request: DecisionRequest,
    relevantDocs: KnowledgeDocument[],
    contextInsights: string[]
  ): DecisionResponse {
    const { question, context, category } = request;
    
    let recommendation = '';
    const reasoning: string[] = [];
    const actions: string[] = [];
    const risks: string[] = [];
    const alternatives: string[] = [];
    
    // Generate recommendation based on category
    switch (category) {
      case 'deployment':
        if (context.violations && context.violations > 0) {
          recommendation = context.violations > 3 
            ? 'Recommend staying at current tier until violations are resolved'
            : `Proceed to L${parseInt(context.currentTier?.slice(1) || '1') + 1} after addressing violations`;
          
          actions.push('Resolve security violations first');
          actions.push('Run compliance check');
          actions.push('Update deployment plan');
        } else {
          recommendation = `Ready for deployment to L${parseInt(context.currentTier?.slice(1) || '1') + 1}`;
          actions.push('Prepare deployment manifests');
          actions.push('Run integration tests');
        }
        break;
        
      case 'security':
        recommendation = context.violations && context.violations > 0
          ? 'Implement security fixes using auto-remediation where possible'
          : 'Security posture is good, maintain current practices';
        
        if (context.violations && context.violations > 0) {
          actions.push('Use POST /remediate for automated fixes');
          actions.push('Review high-risk violations manually');
          actions.push('Update security policies');
        }
        break;
        
      case 'architecture':
        recommendation = 'Follow domain.module@Lx naming convention and implement L1-L5 structure';
        actions.push('Validate module structure');
        actions.push('Check naming conventions');
        actions.push('Implement required tiers');
        break;
        
      default:
        recommendation = 'Follow best practices based on relevant documentation';
        actions.push('Review relevant documentation');
        actions.push('Consult governance team');
    }
    
    // Add reasoning from context insights
    reasoning.push(...contextInsights);
    
    // Add reasoning from relevant documents
    relevantDocs.forEach(doc => {
      reasoning.push(`Based on "${doc.title}": ${doc.content.substring(0, 100)}...`);
    });
    
    // Add common risks
    if (context.violations && context.violations > 0) {
      risks.push('Security vulnerabilities may be exploited');
      risks.push('Compliance failures may block deployment');
    }
    
    if (category === 'deployment') {
      risks.push('Deployment failure in production');
      risks.push('Performance degradation');
      alternatives.push('Deploy to staging first');
      alternatives.push('Use blue-green deployment');
    }
    
    return {
      id: uuidv4(),
      recommendation,
      reasoning,
      confidence: this.calculateConfidence(relevantDocs, contextInsights),
      alternatives,
      actions,
      risks,
      supportingDocuments: relevantDocs,
      timestamp: new Date()
    };
  }
  
  private calculateConfidence(docs: KnowledgeDocument[], insights: string[]): number {
    let confidence = 0.5; // Base confidence
    
    // More relevant documents increase confidence
    confidence += Math.min(docs.length * 0.1, 0.3);
    
    // More context insights increase confidence
    confidence += Math.min(insights.length * 0.05, 0.2);
    
    // Average relevance score affects confidence
    if (docs.length > 0) {
      const avgRelevance = docs.reduce((sum, doc) => sum + (doc.relevanceScore || 0), 0) / docs.length;
      confidence += Math.min(avgRelevance * 0.02, 0.3);
    }
    
    return Math.min(Math.round(confidence * 100) / 100, 0.95);
  }

  // API Endpoints
  makeDecision = async (req: express.Request, res: express.Response) => {
    try {
      const request: DecisionRequest = req.body;
      
      if (!request.question || !request.category) {
        return res.status(400).json({
          error: 'Question and category are required'
        });
      }
      
      // Search relevant knowledge
      const relevantDocs = this.searchKnowledge(request.question, request.category);
      
      // Analyze context
      const contextInsights = this.analyzeContext(request.context || {});
      
      // Generate decision
      const decision = this.generateRecommendation(request, relevantDocs, contextInsights);
      
      // Store in history
      this.decisionHistory.push(decision);
      
      res.json(decision);
      
    } catch (error) {
      console.error('Decision error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  searchKnowledgeBase = async (req: express.Request, res: express.Response) => {
    try {
      const { query, category, limit = 10 } = req.query;
      
      if (!query) {
        return res.status(400).json({ error: 'Query parameter is required' });
      }
      
      const results = this.searchKnowledge(
        query as string,
        category as string,
        parseInt(limit as string)
      );
      
      res.json({
        query,
        results,
        total: results.length
      });
      
    } catch (error) {
      console.error('Search error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getTemplates = async (req: express.Request, res: express.Response) => {
    try {
      const { category } = req.query;
      
      const filteredTemplates = category
        ? this.templates.filter(t => t.category === category)
        : this.templates;
      
      res.json({
        templates: filteredTemplates,
        total: filteredTemplates.length
      });
      
    } catch (error) {
      console.error('Templates error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getDecisionHistory = async (req: express.Request, res: express.Response) => {
    try {
      const { limit = 10, category } = req.query;
      
      let history = this.decisionHistory;
      
      if (category) {
        history = history.filter(d => 
          d.supportingDocuments.some(doc => doc.category === category)
        );
      }
      
      history = history
        .sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime())
        .slice(0, parseInt(limit as string));
      
      res.json({
        history,
        total: history.length
      });
      
    } catch (error) {
      console.error('History error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  addKnowledge = async (req: express.Request, res: express.Response) => {
    try {
      const { title, content, category, tags } = req.body;
      
      if (!title || !content || !category) {
        return res.status(400).json({
          error: 'Title, content, and category are required'
        });
      }
      
      const newDoc: KnowledgeDocument = {
        id: uuidv4(),
        title,
        content,
        category,
        tags: tags || [],
        lastUpdated: new Date()
      };
      
      this.knowledgeBase.push(newDoc);
      
      res.json({
        message: 'Knowledge document added',
        document: newDoc
      });
      
    } catch (error) {
      console.error('Add knowledge error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  getStats = async (req: express.Request, res: express.Response) => {
    try {
      const stats = {
        knowledgeBase: {
          totalDocuments: this.knowledgeBase.length,
          categories: [...new Set(this.knowledgeBase.map(d => d.category))],
          lastUpdated: new Date(Math.max(...this.knowledgeBase.map(d => d.lastUpdated.getTime())))
        },
        decisions: {
          totalDecisions: this.decisionHistory.length,
          averageConfidence: this.decisionHistory.length > 0
            ? this.decisionHistory.reduce((sum, d) => sum + d.confidence, 0) / this.decisionHistory.length
            : 0,
          recentDecisions: this.decisionHistory.slice(-5).length
        },
        templates: {
          totalTemplates: this.templates.length,
          categories: [...new Set(this.templates.map(t => t.category))]
        }
      };
      
      res.json(stats);
      
    } catch (error) {
      console.error('Stats error:', error);
      res.status(500).json({ error: 'Internal server error' });
    }
  };

  healthCheck = async (req: express.Request, res: express.Response) => {
    res.json({
      status: 'healthy',
      service: 'RAG Decision Support',
      timestamp: new Date(),
      knowledgeBaseSize: this.knowledgeBase.length,
      decisionHistory: this.decisionHistory.length,
      templates: this.templates.length
    });
  };
}

// Create Express app
const app = express();
const service = new RAGDecisionSupportService();

// Middleware
app.use(cors());
app.use(express.json());

// Routes
app.post('/decision/governance', service.makeDecision);
app.post('/decision/deployment', service.makeDecision);
app.post('/decision/architecture', service.makeDecision);
app.post('/decision/security', service.makeDecision);
app.post('/decision/performance', service.makeDecision);

app.get('/knowledge/search', service.searchKnowledgeBase);
app.post('/knowledge', service.addKnowledge);

app.get('/templates', service.getTemplates);
app.get('/history', service.getDecisionHistory);
app.get('/stats', service.getStats);
app.get('/health', service.healthCheck);

// Start server
const PORT = process.env.RAG_DECISION_PORT || 3022;

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`🧠 RAG Decision Support Service running on port ${PORT}`);
    console.log(`📚 Knowledge base: ${service['knowledgeBase'].length} documents`);
    console.log(`📋 Decision templates: ${service['templates'].length} available`);
  });
}

export default app;