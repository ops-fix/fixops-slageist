/**/**

 * 部署管理 API 路由 * 部署管理 API 路由

 */ * Deployment Management API Routes

 */

import { Router } from 'express';

import { Pool } from 'pg';import { Router } from 'express';

import { Pool } from 'pg';

export function createDeploymentRoutes(pool: Pool): Router {

  const router = Router();export function createDeploymentRoutes(pool: Pool): Router {

  const router = Router();

  // 獲取部署列表

  router.get('/', async (req, res) => {  // 獲取部署列表

    try {  router.get('/', async (req, res) => {

      const result = await pool.query('SELECT * FROM deployments ORDER BY deployed_at DESC LIMIT 10');    try {

      res.json({ deployments: result.rows });      const result = await pool.query('SELECT * FROM deployments ORDER BY deployed_at DESC LIMIT 10');

    } catch (error) {      res.json({ deployments: result.rows });

      res.json({ deployments: [] });    } catch (error) {

    }      res.json({ deployments: [] });

  });    }

  });

  // 創建新部署

  router.post('/', async (req, res) => {  // 創建新部署

    try {  router.post('/', async (req, res) => {

      const { project_id, environment, status } = req.body;    try {

            const { project_id, environment, status } = req.body;

      await pool.query(`      

        CREATE TABLE IF NOT EXISTS deployments (      // 確保表存在

          id SERIAL PRIMARY KEY,      await pool.query(`

          project_id INTEGER,        CREATE TABLE IF NOT EXISTS deployments (

          environment VARCHAR(50),          id SERIAL PRIMARY KEY,

          status VARCHAR(50),          project_id INTEGER,

          deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP          environment VARCHAR(50),

        )          status VARCHAR(50),

      `);          deployed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP

              )

      const result = await pool.query(      `);

        'INSERT INTO deployments (project_id, environment, status) VALUES ($1, $2, $3) RETURNING *',      

        [project_id, environment, status]      const result = await pool.query(

      );        'INSERT INTO deployments (project_id, environment, status) VALUES ($1, $2, $3) RETURNING *',

              [project_id, environment, status]

      res.status(201).json(result.rows[0]);      );

    } catch (error) {      

      console.error('Error creating deployment:', error);      res.status(201).json(result.rows[0]);

      res.status(500).json({ error: 'Failed to create deployment' });    } catch (error) {

    }      console.error('Error creating deployment:', error);

  });      res.status(500).json({ error: 'Failed to create deployment' });

    }

  return router;  });

}
  return router;
}