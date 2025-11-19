const Architecture = require('../models/Architecture');
const Template = require('../models/Template');
const GeneratedApp = require('../models/GeneratedApp');
const ArchitectureService = require('../services/architectureService');

// 获取所有架构设计
exports.getAllArchitectures = async (req, res) => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', sortOrder = -1 } = req.query;
    const options = {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
      sort: { [sortBy]: sortOrder }
    };
    
    const architectures = await Architecture.find()
      .sort(options.sort)
      .skip((options.page - 1) * options.limit)
      .limit(options.limit);
    
    const total = await Architecture.countDocuments();
    
    res.json({
      data: architectures,
      pagination: {
        page: options.page,
        limit: options.limit,
        total,
        pages: Math.ceil(total / options.limit)
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 获取单个架构设计
exports.getArchitectureById = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 验证ID格式
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid architecture ID format' });
    }
    
    const architecture = await Architecture.findById(id);
    if (!architecture) {
      return res.status(404).json({ message: 'Architecture not found' });
    }
    res.json(architecture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 创建新架构设计
exports.createArchitecture = async (req, res) => {
  try {
    // 验证请求体
    const { name, description, components, connections, techStack } = req.body;
    
    if (!name) {
      return res.status(400).json({ message: 'Name is required' });
    }
    
    if (!components || !Array.isArray(components)) {
      return res.status(400).json({ message: 'Components must be an array' });
    }
    
    // 使用服务层保存架构设计
    const savedArchitecture = await ArchitectureService.saveArchitecture(req.body);
    res.status(201).json(savedArchitecture);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 更新架构设计
exports.updateArchitecture = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 验证ID格式
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid architecture ID format' });
    }
    
    // 验证请求体
    const { name, components } = req.body;
    
    if (name === undefined && components === undefined) {
      return res.status(400).json({ message: 'At least one field (name or components) is required for update' });
    }
    
    const architecture = await Architecture.findByIdAndUpdate(
      id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!architecture) {
      return res.status(404).json({ message: 'Architecture not found' });
    }
    res.json(architecture);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 删除架构设计
exports.deleteArchitecture = async (req, res) => {
  try {
    const { id } = req.params;
    
    // 验证ID格式
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ message: 'Invalid architecture ID format' });
    }
    
    const architecture = await Architecture.findByIdAndDelete(id);
    if (!architecture) {
      return res.status(404).json({ message: 'Architecture not found' });
    }
    res.json({ message: 'Architecture deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 获取所有模板
exports.getAllTemplates = async (req, res) => {
  try {
    // 使用服务层获取所有模板
    const templates = await ArchitectureService.getAllTemplates();
    res.json(templates);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 获取单个模板
exports.getTemplateById = async (req, res) => {
  try {
    const template = await Template.findById(req.params.id);
    if (!template) {
      return res.status(404).json({ message: 'Template not found' });
    }
    res.json(template);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 创建新模板
exports.createTemplate = async (req, res) => {
  try {
    const template = new Template(req.body);
    const savedTemplate = await template.save();
    res.status(201).json(savedTemplate);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 生成应用代码
exports.generateAppCode = async (req, res) => {
  try {
    const { idea, techStack } = req.body;
    
    // 使用服务层根据想法生成应用
    const result = await ArchitectureService.generateAppFromIdea(idea, techStack);
    
    // 保存生成的应用
    const savedApp = await ArchitectureService.saveGeneratedApp({
      name: idea.substring(0, 20) + ' App',
      description: `Generated app based on idea: ${idea}`,
      idea,
      techStack,
      features: result.structure.features,
      components: result.structure.components,
      code: result.code
    });
    
    res.status(201).json(savedApp);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// 获取生成的应用
exports.getGeneratedApp = async (req, res) => {
  try {
    const app = await GeneratedApp.findById(req.params.id);
    if (!app) {
      return res.status(404).json({ message: 'Generated app not found' });
    }
    res.json(app);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 分析架构设计
exports.analyzeArchitecture = async (req, res) => {
  try {
    const { components } = req.body;
    
    // 使用服务层分析架构
    const recommendation = await ArchitectureService.analyzeArchitecture(components);
    
    res.json({
      success: true,
      data: recommendation
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};

// 根据技术栈获取架构设计
exports.getArchitecturesByTechStack = async (req, res) => {
  try {
    const { techStack } = req.params;
    
    // 查找包含指定技术栈的架构设计
    const architectures = await Architecture.find({ 
      techStack: { $in: [techStack] } 
    }).sort({ createdAt: -1 });
    
    res.json(architectures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
// 获取热门技术栈
exports.getPopularTechStacks = async (req, res) => {
  try {
    // 从数据库中获取所有架构设计的技术栈并统计出现次数
    const architectures = await Architecture.find({}, 'techStack');
    
    // 统计技术栈出现次数
    const techStackCount = {};
    architectures.forEach(architecture => {
      architecture.techStack.forEach(tech => {
        techStackCount[tech] = (techStackCount[tech] || 0) + 1;
      });
    });
    
    // 转换为数组并按出现次数排序
    const sortedTechStacks = Object.entries(techStackCount)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // 只返回前10个热门技术栈
    
    res.json(sortedTechStacks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 搜索架构设计
exports.searchArchitectures = async (req, res) => {
  try {
    const { q } = req.query; // 获取搜索查询参数
    
    if (!q) {
      return res.status(400).json({ message: '搜索查询参数q是必需的' });
    }
    
    // 使用正则表达式进行模糊搜索
    const searchRegex = new RegExp(q, 'i'); // 'i' 表示不区分大小写
    
    const architectures = await Architecture.find({
      $or: [
        { name: searchRegex },
        { description: searchRegex }
      ]
    }).sort({ createdAt: -1 });
    
    res.json(architectures);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 克隆架构设计
exports.cloneArchitecture = async (req, res) => {
  try {
    const originalArchitecture = await Architecture.findById(req.params.id);
    if (!originalArchitecture) {
      return res.status(404).json({ message: 'Architecture not found' });
    }
    
    // 创建新的架构设计，基于原始设计
    const clonedArchitecture = new Architecture({
      name: `${originalArchitecture.name} (Clone)`,
      description: originalArchitecture.description,
      components: originalArchitecture.components,
      connections: originalArchitecture.connections,
      techStack: originalArchitecture.techStack
    });
    
    const savedClonedArchitecture = await clonedArchitecture.save();
    res.status(201).json(savedClonedArchitecture);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 导出架构设计
exports.exportArchitecture = async (req, res) => {
  try {
    const architecture = await Architecture.findById(req.params.id);
    if (!architecture) {
      return res.status(404).json({ message: 'Architecture not found' });
    }
    
    // 创建导出数据，移除不必要的字段
    const exportData = {
      name: architecture.name,
      description: architecture.description,
      components: architecture.components,
      connections: architecture.connections,
      techStack: architecture.techStack,
      createdAt: architecture.createdAt,
      exportedAt: new Date()
    };
    
    // 设置响应头以触发下载
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="${architecture.name.replace(/\s+/g, '_')}_export.json"`);
    
    res.json(exportData);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 导入架构设计
exports.importArchitecture = async (req, res) => {
  try {
    // 检查是否有上传的文件
    if (!req.files || !req.files.architecture) {
      return res.status(400).json({ message: 'No architecture file uploaded' });
    }
    
    const file = req.files.architecture;
    
    // 检查文件类型
    if (file.mimetype !== 'application/json') {
      return res.status(400).json({ message: 'Invalid file type. Please upload a JSON file.' });
    }
    
    // 解析文件内容
    const architectureData = JSON.parse(file.data.toString('utf8'));
    
    // 验证必需字段
    if (!architectureData.name) {
      return res.status(400).json({ message: 'Missing required field: name' });
    }
    
    // 创建新的架构设计
    const newArchitecture = new Architecture({
      name: architectureData.name,
      description: architectureData.description || '',
      components: architectureData.components || [],
      connections: architectureData.connections || [],
      techStack: architectureData.techStack || []
    });
    
    // 保存到数据库
    const savedArchitecture = await newArchitecture.save();
    
    res.status(201).json({
      message: 'Architecture imported successfully',
      architecture: savedArchitecture
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      res.status(400).json({ message: 'Invalid JSON format in uploaded file' });
    } else {
      res.status(500).json({ message: error.message });
    }
  }
};

// 获取架构设计统计信息
exports.getArchitectureStats = async (req, res) => {
  try {
    // 获取架构设计总数
    const totalArchitectures = await Architecture.countDocuments();
    
    // 按技术栈分组统计
    const techStackStats = await Architecture.aggregate([
      { $unwind: "$techStack" },
      { $group: { _id: "$techStack", count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);
    
    // 按创建日期统计（最近30天）
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const recentArchitectures = await Architecture.aggregate([
      { $match: { createdAt: { $gte: thirtyDaysAgo } } },
      { $group: { 
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } }, 
          count: { $sum: 1 } 
        } 
      },
      { $sort: { _id: 1 } }
    ]);
    
    res.json({
      totalArchitectures,
      techStackStats,
      recentArchitectures
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

exports.generateProjectCode = async (req, res) => {
  try {
    const { projectName, techStack, modules } = req.body;
    
    // 使用服务层生成项目代码
    const code = await ArchitectureService.generateProjectCode({ projectName, techStack, modules });
    
    res.json({
      success: true,
      data: {
        code: code
      }
    });
  } catch (error) {
    res.status(500).json({ 
      success: false,
      message: error.message 
    });
  }
};