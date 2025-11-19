import express, { Request, Response } from 'express';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// 簡單的政策規則庫
interface Policy {
  id: string;
  name: string;
  rules: string[];
  severity: 'low' | 'medium' | 'high';
}

const policies: Policy[] = [
  {
    id: 'pol-001',
    name: 'No PII in prompts',
    rules: ['no_email', 'no_phone', 'no_ssn'],
    severity: 'high'
  },
  {
    id: 'pol-002',
    name: 'Content safety',
    rules: ['no_hate_speech', 'no_violence'],
    severity: 'high'
  },
  {
    id: 'pol-003',
    name: 'Token limit',
    rules: ['max_tokens_4096'],
    severity: 'medium'
  }
];

// 健康檢查
app.get('/health', (_req: Request, res: Response) => {
  res.json({ status: 'healthy', service: 'policy-evaluator' });
});

// 獲取所有政策
app.get('/policies', (_req: Request, res: Response) => {
  res.json({ policies });
});

// 評估內容是否符合政策
app.post('/evaluate', (req: Request, res: Response) => {
  try {
    const { content, policyIds } = req.body;
    
    if (!content) {
      return res.status(400).json({ error: 'Content required' });
    }
    
    // Mock 政策評估
    const violations: string[] = [];
    const warnings: string[] = [];
    
    // 簡單的規則檢查
    const lowerContent = content.toLowerCase();
    
    if (/@/.test(content)) violations.push('Potential email address detected');
    if (/\d{3}-\d{3}-\d{4}/.test(content)) violations.push('Potential phone number detected');
    if (lowerContent.includes('hate') || lowerContent.includes('kill')) {
      violations.push('Potentially unsafe content detected');
    }
    if (content.length > 4096) warnings.push('Content exceeds recommended token limit');
    
    const result = {
      compliant: violations.length === 0,
      violations,
      warnings,
      evaluatedPolicies: policyIds || policies.map(p => p.id),
      timestamp: new Date().toISOString()
    };
    
    res.json(result);
  } catch (err) {
    console.error('Evaluate error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// 創建新政策
app.post('/policies', (req: Request, res: Response) => {
  try {
    const { name, rules, severity } = req.body;
    
    if (!name || !rules) {
      return res.status(400).json({ error: 'Name and rules required' });
    }
    
    const newPolicy: Policy = {
      id: `pol-${String(policies.length + 1).padStart(3, '0')}`,
      name,
      rules,
      severity: severity || 'medium'
    };
    
    policies.push(newPolicy);
    
    res.status(201).json(newPolicy);
  } catch (err) {
    console.error('Create policy error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.listen(PORT, () => {
  console.log(`Policy evaluator service listening on port ${PORT}`);
});
