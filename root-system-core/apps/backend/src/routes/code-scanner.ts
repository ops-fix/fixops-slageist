/**
 * 代碼掃描 API 路由
 */

import { Router } from 'express';
import { CodeScanner } from '../code-scanner';
import { Pool } from 'pg';

export function createCodeScannerRoutes(pool: Pool, redisClient: any): Router {
  const router = Router();
  const codeScanner = new CodeScanner(pool, redisClient);

  // 啟動代碼掃描
  router.post('/scan', async (req, res) => {
    try {
      const { repository, branch = 'main', scanType = 'full', githubUrl, requester } = req.body;
      
      if (!repository) {
        return res.status(400).json({ error: 'Repository is required' });
      }

      const scanResult = await codeScanner.startScan({
        repository,
        branch,
        scanType,
        githubUrl,
        requester
      });

      res.status(201).json({
        message: 'Scan started successfully',
        scan: scanResult
      });
    } catch (error) {
      console.error('Error starting scan:', error);
      res.status(500).json({ error: 'Failed to start scan' });
    }
  });

  // 獲取掃描結果
  router.get('/scan/:scanId', async (req, res) => {
    try {
      const { scanId } = req.params;
      const scanResult = await codeScanner.getScanResult(scanId);
      
      if (!scanResult) {
        return res.status(404).json({ error: 'Scan not found' });
      }
      
      res.json(scanResult);
    } catch (error) {
      console.error('Error getting scan result:', error);
      res.status(500).json({ error: 'Failed to get scan result' });
    }
  });

  // 獲取掃描歷史
  router.get('/scans', async (req, res) => {
    try {
      const { repository, limit } = req.query;
      const scans = await codeScanner.getScanHistory(
        repository as string, 
        limit ? parseInt(limit as string) : 10
      );
      
      res.json({ scans });
    } catch (error) {
      console.error('Error getting scan history:', error);
      res.status(500).json({ error: 'Failed to get scan history' });
    }
  });

  return router;
}