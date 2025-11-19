/**
 * 功能验收清单组件
 * 用于系统功能验证和验收
 */
import React, { useState } from 'react'; // TODO: Check if this import is used
import { CheckCircle, Circle, AlertCircle, ExternalLink } from 'lucide-react';  // TODO: Check if this import is used
// TODO: Check if this import is used
interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: 'core' | 'ui' | 'integration' | 'performance';
  status: 'pending' | 'in-progress' | 'completed' | 'blocked';
  priority: 'high' | 'medium' | 'low';
}

const FeatureChecklist: React.FC = () => {
  const [checklist] = useState<ChecklistItem[]>([
    {
      id: '1',
      title: '路由系统配置',
      description: '页面路由和导航功能正常',
      category: 'core',
      status: 'completed',
      priority: 'high',
    },
    {
      id: '2',
      title: 'UI组件库集成',
      description: 'shadcn/ui组件正确引入和使用',
      category: 'ui',
      status: 'completed',
      priority: 'high',
    },
    {
      id: '3',
      title: '响应式设计',
      description: '移动端和桌面端适配',
      category: 'ui',
      status: 'completed',
      priority: 'high',
    },
    {
      id: '4',
      title: '类型安全',
      description: 'TypeScript类型定义完整',
      category: 'core',
      status: 'completed',
      priority: 'high',
    },
    {
      id: '5',
      title: '状态管理',
      description: '应用状态管理架构',
      category: 'core',
      status: 'in-progress',
      priority: 'medium',
    },
    {
      id: '6',
      title: 'API集成',
      description: '后端服务接口对接',
      category: 'integration',
      status: 'pending',
      priority: 'medium',
    },
    {
      id: '7',
      title: '性能优化',
      description: '代码分割和懒加载',
      category: 'performance',
      status: 'pending',
      priority: 'low',
    },
    {
      id: '8',
      title: '错误处理',
      description: '全局错误边界和异常处理',
      category: 'core',
      status: 'in-progress',
      priority: 'medium',
    },
  ]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'in-progress':
        return <Circle className="w-5 h-5 text-blue-500 fill-blue-500" />;
      case 'blocked':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      default:
        return <Circle className="w-5 h-5 text-gray-400" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'low':
        return 'bg-green-100 text-green-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'core':
        return 'border-l-4 border-l-blue-500';
      case 'ui':
        return 'border-l-4 border-l-purple-500';
      case 'integration':
        return 'border-l-4 border-l-green-500';
      case 'performance':
        return 'border-l-4 border-l-orange-500';
      default:
        return 'border-l-4 border-l-gray-500';
    }
  };

  const completedCount = checklist.filter(item => item.status === 'completed').length;
  const totalCount = checklist.length;
  const progressPercentage = Math.round((completedCount / totalCount) * 100);

  return (
    <div className="w-full max-w-4xl mx-auto">
      <div className="bg-white rounded-xl shadow-lg p-6">
        {/* 头部进度 */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">✅ 功能验收清单</h2>
            <p className="text-gray-600">系统功能模块验证进度</p>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">{progressPercentage}%</div>
            <div className="text-sm text-gray-500">
              {completedCount} / {totalCount} 已完成
            </div>
          </div>
        </div>

        {/* 进度条 */}
        <div className="w-full bg-gray-200 rounded-full h-3 mb-6">
          <div
            className="bg-blue-600 h-3 rounded-full transition-all duration-500"
            style={{ width: `${progressPercentage}%` }}
          ></div>
        </div>

        {/* 清单项目 */}
        <div className="space-y-4">
          {checklist.map(item => (
            <div
              key={item.id}
              className={`p-4 rounded-lg border ${getCategoryColor(item.category)} bg-white hover:bg-gray-50 transition-colors`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4 flex-1">
                  {getStatusIcon(item.status)}
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-800">{item.title}</h3>
                    <p className="text-sm text-gray-600">{item.description}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(item.priority)}`}
                  >
                    {item.priority}
                  </span>
                  <span className="text-sm text-gray-500 capitalize">
                    {item.status.replace('-', ' ')}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 统计信息 */}
        <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
          <div className="bg-blue-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-blue-600">
              {checklist.filter(i => i.priority === 'high').length}
            </div>
            <div className="text-sm text-blue-600">高优先级</div>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
            <div className="text-sm text-green-600">已完成</div>
          </div>
          <div className="bg-yellow-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-yellow-600">
              {checklist.filter(i => i.status === 'in-progress').length}
            </div>
            <div className="text-sm text-yellow-600">进行中</div>
          </div>
          <div className="bg-gray-50 rounded-lg p-3">
            <div className="text-2xl font-bold text-gray-600">
              {checklist.filter(i => i.status === 'pending').length}
            </div>
            <div className="text-sm text-gray-600">待开始</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FeatureChecklist;
