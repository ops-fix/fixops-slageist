const express = require('express');
const router = express.Router();
const architectureController = require('../controllers/architectureController');

// 架构设计路由
router.get('/architectures', architectureController.getAllArchitectures);
router.get('/architectures/:id', architectureController.getArchitectureById);
router.post('/architectures', architectureController.createArchitecture);
router.put('/architectures/:id', architectureController.updateArchitecture);
router.delete('/architectures/:id', architectureController.deleteArchitecture);

// 模板路由
router.get('/templates', architectureController.getAllTemplates);
router.get('/templates/:id', architectureController.getTemplateById);
router.post('/templates', architectureController.createTemplate);

// 应用生成路由
router.post('/generate-app', architectureController.generateAppCode);
router.get('/generated-apps/:id', architectureController.getGeneratedApp);

// 新增的架构分析和代码生成路由
router.post('/analyze', architectureController.analyzeArchitecture);
router.post('/generate-code', architectureController.generateProjectCode);

// 按技术栈获取架构设计
router.get('/architectures/tech/:techStack', architectureController.getArchitecturesByTechStack);

// 获取热门技术栈
router.get('/tech-stacks/popular', architectureController.getPopularTechStacks);

// 搜索架构设计
router.get('/architectures/search', architectureController.searchArchitectures);

// 获取架构设计统计信息
router.get('/architectures/stats', architectureController.getArchitectureStats);

// 克隆架构设计
router.post('/architectures/:id/clone', architectureController.cloneArchitecture);

// 导出架构设计
router.get('/architectures/:id/export', architectureController.exportArchitecture);

// 导入架构设计
router.post('/architectures/import', architectureController.importArchitecture);

module.exports = router;
