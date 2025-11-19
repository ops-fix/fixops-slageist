// TODO: Add typedi dependency - import { Service, Inject } from 'typedi';
// TODO: Create container.ts - import { IDatabase, IEventBus, ILogger } from '../container';

// Stub interfaces until container.ts is created
interface IDatabase {
  query(sql: string, params?: any[]): Promise<any>;
}
interface IEventBus {
  publish(event: string, data: any): Promise<void>;
  subscribe(event: string, handler: Function): void;
}
interface ILogger {
  info(message: string, meta?: any): void;
  error(message: string, meta?: any): void;
  warn(message: string, meta?: any): void;
}

export interface Project {
  id?: number;
  name: string;
  description?: string;
  repository?: string;
  branch?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface Deployment {
  id?: number;
  projectId: number;
  status: 'pending' | 'deploying' | 'deployed' | 'failed';
  environment: 'development' | 'staging' | 'production';
  version?: string;
  deployedAt?: Date;
  logs?: string;
}

// TODO: Add typedi - @Service()
export class ProjectService {
  // Stub properties until typedi is added
  private database: IDatabase = {} as IDatabase;
  private eventBus: IEventBus = {} as IEventBus;
  private logger: ILogger = { info: () => {}, error: () => {}, warn: () => {} };

  constructor() // TODO: Add typedi - @Inject('database') private database: IDatabase,
  // TODO: Add typedi - @Inject('eventBus') private eventBus: IEventBus,
  // TODO: Add typedi - @Inject('logger') private logger: ILogger
  {}

  async createProject(project: Omit<Project, 'id' | 'createdAt' | 'updatedAt'>): Promise<Project> {
    try {
      const result = await this.database.query(
        `INSERT INTO projects (name, description, repository, branch) 
         VALUES ($1, $2, $3, $4) RETURNING *`,
        [project.name, project.description, project.repository, project.branch || 'main']
      );

      const newProject = this.mapProject(result.rows[0]);

      // 發布項目創建事件
      await this.eventBus.publish(
        'project-events',
        JSON.stringify({
          type: 'project_created',
          data: newProject,
        })
      );

      this.logger.info('Project created', { projectId: newProject.id, name: newProject.name });
      return newProject;
    } catch (error) {
      this.logger.error('Failed to create project', error);
      throw new Error('Failed to create project');
    }
  }

  async getProjects(limit: number = 10): Promise<Project[]> {
    try {
      const result = await this.database.query(
        'SELECT * FROM projects ORDER BY created_at DESC LIMIT $1',
        [limit]
      );

      return result.rows.map(row => this.mapProject(row));
    } catch (error) {
      this.logger.error('Failed to get projects', error);
      return [];
    }
  }

  async getProject(id: number): Promise<Project | null> {
    try {
      const result = await this.database.query('SELECT * FROM projects WHERE id = $1', [id]);

      if (result.rows.length === 0) {
        return null;
      }

      return this.mapProject(result.rows[0]);
    } catch (error) {
      this.logger.error('Failed to get project', error);
      return null;
    }
  }

  async updateProject(id: number, updates: Partial<Project>): Promise<Project | null> {
    try {
      const setClause = Object.keys(updates)
        .map((key, index) => `${this.camelToSnake(key)} = $${index + 2}`)
        .join(', ');

      const values = Object.values(updates);

      const result = await this.database.query(
        `UPDATE projects SET ${setClause}, updated_at = CURRENT_TIMESTAMP 
         WHERE id = $1 RETURNING *`,
        [id, ...values]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const updatedProject = this.mapProject(result.rows[0]);

      // 發布項目更新事件
      await this.eventBus.publish(
        'project-events',
        JSON.stringify({
          type: 'project_updated',
          data: updatedProject,
        })
      );

      this.logger.info('Project updated', { projectId: id });
      return updatedProject;
    } catch (error) {
      this.logger.error('Failed to update project', error);
      throw new Error('Failed to update project');
    }
  }

  async deleteProject(id: number): Promise<boolean> {
    try {
      const result = await this.database.query('DELETE FROM projects WHERE id = $1 RETURNING id', [
        id,
      ]);

      if (result.rows.length === 0) {
        return false;
      }

      // 發布項目刪除事件
      await this.eventBus.publish(
        'project-events',
        JSON.stringify({
          type: 'project_deleted',
          data: { projectId: id },
        })
      );

      this.logger.info('Project deleted', { projectId: id });
      return true;
    } catch (error) {
      this.logger.error('Failed to delete project', error);
      return false;
    }
  }

  async createDeployment(deployment: Omit<Deployment, 'id' | 'deployedAt'>): Promise<Deployment> {
    try {
      const result = await this.database.query(
        `INSERT INTO deployments (project_id, status, environment, version, logs) 
         VALUES ($1, $2, $3, $4, $5) RETURNING *`,
        [
          deployment.projectId,
          deployment.status || 'pending',
          deployment.environment || 'development',
          deployment.version,
          deployment.logs,
        ]
      );

      const newDeployment = this.mapDeployment(result.rows[0]);

      // 發布部署創建事件
      await this.eventBus.publish(
        'deployment-events',
        JSON.stringify({
          type: 'deployment_created',
          data: newDeployment,
        })
      );

      this.logger.info('Deployment created', {
        deploymentId: newDeployment.id,
        projectId: deployment.projectId,
      });

      return newDeployment;
    } catch (error) {
      this.logger.error('Failed to create deployment', error);
      throw new Error('Failed to create deployment');
    }
  }

  async getDeployments(projectId?: number, limit: number = 10): Promise<Deployment[]> {
    try {
      let query = 'SELECT * FROM deployments';
      let params: any[] = [];

      if (projectId) {
        query += ' WHERE project_id = $1';
        params.push(projectId);
      }

      query += ' ORDER BY deployed_at DESC LIMIT $' + (params.length + 1);
      params.push(limit);

      const result = await this.database.query(query, params);
      return result.rows.map(row => this.mapDeployment(row));
    } catch (error) {
      this.logger.error('Failed to get deployments', error);
      return [];
    }
  }

  async updateDeploymentStatus(
    id: number,
    status: Deployment['status'],
    logs?: string
  ): Promise<Deployment | null> {
    try {
      const result = await this.database.query(
        `UPDATE deployments SET status = $1, logs = COALESCE($2, logs), 
         deployed_at = CASE WHEN $1 = 'deployed' THEN CURRENT_TIMESTAMP ELSE deployed_at END
         WHERE id = $3 RETURNING *`,
        [status, logs, id]
      );

      if (result.rows.length === 0) {
        return null;
      }

      const updatedDeployment = this.mapDeployment(result.rows[0]);

      // 發布部署狀態更新事件
      await this.eventBus.publish(
        'deployment-events',
        JSON.stringify({
          type: 'deployment_status_updated',
          data: updatedDeployment,
        })
      );

      this.logger.info('Deployment status updated', {
        deploymentId: id,
        status,
      });

      return updatedDeployment;
    } catch (error) {
      this.logger.error('Failed to update deployment status', error);
      return null;
    }
  }

  private mapProject(row: any): Project {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      repository: row.repository,
      branch: row.branch,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  private mapDeployment(row: any): Deployment {
    return {
      id: row.id,
      projectId: row.project_id,
      status: row.status,
      environment: row.environment,
      version: row.version,
      deployedAt: row.deployed_at,
      logs: row.logs,
    };
  }

  private camelToSnake(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }
}
