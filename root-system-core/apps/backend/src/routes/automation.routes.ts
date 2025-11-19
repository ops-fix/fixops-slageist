import { Router } from 'express';
// TODO: Add typedi dependency - import { Container } from 'typedi';
import { AutomationService } from '../services/automation.service';

const router: Router = Router();
// TODO: Add typedi - const automationService = Container.get(AutomationService);
const automationService = new AutomationService();

// 獲取自動化規則
router.get('/rules', async (req, res) => {
  try {
    const rules = await automationService.getRules();
    res.json({
      success: true,
      rules,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get automation rules',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 創建自動化規則
router.post('/rules', async (req, res) => {
  try {
    const { name, triggerType, conditions, actions, enabled, priority } = req.body;

    if (!name || !triggerType || !conditions || !actions) {
      return res.status(400).json({
        error: 'Missing required fields: name, triggerType, conditions, actions',
      });
    }

    const rule = await automationService.createRule({
      name,
      triggerType,
      conditions,
      actions,
      enabled: enabled !== false, // Default to true
      priority: priority || 1,
    });

    res.json({
      success: true,
      rule,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create automation rule',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 手動執行自動化規則
router.post('/execute/:ruleId', async (req, res) => {
  try {
    const { ruleId } = req.params;
    const triggerData = req.body;

    const execution = await automationService.executeRule(parseInt(ruleId), triggerData);

    res.json({
      success: true,
      execution,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to execute automation rule',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 生成修復建議
router.post('/fix-suggestions', async (req, res) => {
  try {
    const { scanResults } = req.body;

    if (!scanResults) {
      return res.status(400).json({
        error: 'Missing scan results',
      });
    }

    const suggestions = await automationService.generateFixSuggestions(scanResults);

    res.json({
      success: true,
      suggestions,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to generate fix suggestions',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 創建修復 Pull Request
router.post('/create-pr', async (req, res) => {
  try {
    const { fixes, repository, branch } = req.body;

    if (!fixes || !repository || !branch) {
      return res.status(400).json({
        error: 'Missing required fields: fixes, repository, branch',
      });
    }

    const prUrl = await automationService.createPullRequest(fixes, repository, branch);

    res.json({
      success: true,
      pullRequestUrl: prUrl,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create pull request',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
