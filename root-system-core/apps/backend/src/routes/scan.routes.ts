import { Router } from 'express';
// TODO: Add typedi dependency - import { Container } from 'typedi';
import { CodeScanService } from '../services/code-scan.service';

const router: Router = Router();
// TODO: Add typedi - const codeScanService = Container.get(CodeScanService);
const codeScanService = new CodeScanService();

// 啟動代碼掃描
router.post('/start', async (req, res) => {
  try {
    const { repository, branch, scanType, requester, githubUrl } = req.body;

    if (!repository || !branch || !scanType) {
      return res.status(400).json({
        error: 'Missing required fields: repository, branch, scanType',
      });
    }

    const scan = await codeScanService.startScan({
      repository,
      branch,
      scanType,
      requester: requester || 'anonymous',
      githubUrl,
    });

    res.json({
      success: true,
      scan: {
        id: scan.id,
        repository: scan.repository,
        branch: scan.branch,
        scanType: scan.scanType,
        status: scan.status,
        createdAt: scan.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to start scan',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 獲取掃描結果
router.get('/:scanId', async (req, res) => {
  try {
    const { scanId } = req.params;
    const scan = await codeScanService.getScan(scanId);

    if (!scan) {
      return res.status(404).json({
        error: 'Scan not found',
      });
    }

    res.json({
      success: true,
      scan,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get scan',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 獲取掃描歷史
router.get('/', async (req, res) => {
  try {
    const { limit } = req.query;
    const scans = await codeScanService.getScanHistory(limit ? parseInt(limit as string) : 10);

    res.json({
      success: true,
      scans,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get scan history',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
