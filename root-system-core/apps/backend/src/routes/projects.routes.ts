import { Router } from 'express';
// TODO: Add typedi dependency - import { Container } from 'typedi';
import { ProjectService } from '../services/project.service';

const router: Router = Router();
// TODO: Add typedi - const projectService = Container.get(ProjectService);
const projectService = new ProjectService();

// 獲取專案列表
router.get('/', async (req, res) => {
  try {
    const { limit } = req.query;
    const projects = await projectService.getProjects(limit ? parseInt(limit as string) : 10);

    res.json({
      success: true,
      projects,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get projects',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 獲取單個專案
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const project = await projectService.getProject(parseInt(id));

    if (!project) {
      return res.status(404).json({
        error: 'Project not found',
      });
    }

    res.json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to get project',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 創建專案
router.post('/', async (req, res) => {
  try {
    const { name, description, repository, branch } = req.body;

    if (!name) {
      return res.status(400).json({
        error: 'Project name is required',
      });
    }

    const project = await projectService.createProject({
      name,
      description,
      repository,
      branch,
    });

    res.status(201).json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create project',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 更新專案
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const project = await projectService.updateProject(parseInt(id), updates);

    if (!project) {
      return res.status(404).json({
        error: 'Project not found',
      });
    }

    res.json({
      success: true,
      project,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to update project',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 刪除專案
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const success = await projectService.deleteProject(parseInt(id));

    if (!success) {
      return res.status(404).json({
        error: 'Project not found',
      });
    }

    res.json({
      success: true,
      message: 'Project deleted successfully',
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to delete project',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

// 獲取專案部署列表
router.get('/:id/deployments', async (req, res) => {
  try {
    const { id } = req.params;
    const { limit } = req.query;

    const deployments = await projectService.getDeployments(
      parseInt(id),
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

// 創建部署
router.post('/:id/deployments', async (req, res) => {
  try {
    const { id } = req.params;
    const { environment, version } = req.body;

    const deployment = await projectService.createDeployment({
      projectId: parseInt(id),
      status: 'pending',
      environment: environment || 'development',
      version,
    });

    res.status(201).json({
      success: true,
      deployment,
    });
  } catch (error) {
    res.status(500).json({
      error: 'Failed to create deployment',
      details: error instanceof Error ? error.message : String(error),
    });
  }
});

export default router;
