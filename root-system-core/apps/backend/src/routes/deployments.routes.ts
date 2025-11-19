import { Router } from 'express';
// TODO: Add typedi dependency - import { Container } from 'typedi';
import { ProjectService } from '../services/project.service';

const router: Router = Router();
// TODO: Add typedi - const projectService = Container.get(ProjectService);
const projectService = new ProjectService();

// 獲取所有部署
router.get('/', async (req, res) => {
  try {
    const { projectId, limit } = req.query;

    const deployments = await projectService.getDeployments(
      projectId ? parseInt(projectId as string) : undefined,
      limit ? parseInt(limit as string) : 10
    );

    res.json({
      success: true,
      deployments,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get deployments',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 更新部署狀態
router.patch('/:id/status', async (req, res) => {
  try {
    const { id } = req.params;
    const { status, logs } = req.body;

    if (!status) {
      return res.status(400).json({
        error: 'Status is required',
      });
    }

    const deployment = await projectService.updateDeploymentStatus(parseInt(id), status, logs);

    if (!deployment) {
      return res.status(404).json({
        error: 'Deployment not found',
      });
    }

    res.json({
      success: true,
      deployment,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to update deployment status',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
