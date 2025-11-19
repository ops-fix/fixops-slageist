/**
 * 智能治理平台首页
 * 展示AI驱动的自动化治理能力和系统状态
 */

import React from 'react'; // TODO: Check if this import is used
import { Shield, Cpu, Zap, GitBranch, BarChart3, Settings } from 'lucide-react';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 平台首页组件
 * 展示AI治理平台的核心理念和功能入口
 */
export default function Home() {
  const features = [
    {
      icon: <Shield className="w-8 h-8" />,
      title: '智能安全治理',
      description: '基于AI的自动化安全策略执行和供应链完整性验证',
      color: 'from-blue-500 to-cyan-500',
    },
    {
      icon: <Cpu className="w-8 h-8" />,
      title: '自我修复系统',
      description: '自动检测和修复配置漂移，确保系统持续健康运行',
      color: 'from-green-500 to-emerald-500',
    },
    {
      icon: <Zap className="w-8 h-8" />,
      title: '自动演化引擎',
      description: '基于事件感知的架构自动演化和性能优化',
      color: 'from-purple-500 to-pink-500',
    },
    {
      icon: <GitBranch className="w-8 h-8" />,
      title: '配置注入治理',
      description: '声明式配置管理，支持多环境自动化部署',
      color: 'from-orange-500 to-red-500',
    },
    {
      icon: <BarChart3 className="w-8 h-8" />,
      title: '智能可观测性',
      description: 'AI驱动的监控告警和根因分析系统',
      color: 'from-indigo-500 to-blue-500',
    },
    {
      icon: <Settings className="w-8 h-8" />,
      title: '策略即代码',
      description: '基于代码的治理策略定义和执行验证',
      color: 'from-teal-500 to-cyan-500',
    },
  ];

  const stats = [
    { label: '自动化治理规则', value: '48+' },
    { label: '自我修复成功率', value: '99.8%' },
    { label: '供应链完整性', value: '100%' },
    { label: '系统演化版本', value: 'v2.0.0' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50">
      {/* 导航栏 */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                <Cpu className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                AI Architect Platform
              </span>
            </div>
            <div className="flex space-x-4">
              <a
                href="/dashboard"
                className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                控制台
              </a>
              <a
                href="/governance"
                className="text-slate-600 hover:text-slate-900 px-3 py-2 rounded-md text-sm font-medium transition-colors"
              >
                治理中心
              </a>
              <a
                href="/ai-architect"
                className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-md text-sm font-medium transition-all hover:shadow-lg"
              >
                AI 架构师
              </a>
            </div>
          </div>
        </div>
      </nav>

      {/* 主内容区 */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* 英雄区域 */}
        <div className="text-center mb-16">
          <h1 className="text-5xl font-bold text-slate-900 mb-6">
            构建
            <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-cyan-600 bg-clip-text text-transparent">
              {' '}
              自我演化{' '}
            </span>
            的智能数字基础设施
          </h1>
          <p className="text-xl text-slate-600 mb-8 max-w-3xl mx-auto">
            AI Architect Platform
            是一个面向未来的智能超自动化治理平台，通过AI驱动的架构演化和自动化治理，实现系统的自我修复、自我演化、自我优化。
          </p>
          <div className="flex justify-center space-x-4">
            <a
              href="/dashboard"
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-3 rounded-lg font-semibold hover:shadow-lg transition-all"
            >
              开始探索
            </a>
            <a
              href="/ai-architect"
              className="border border-slate-300 text-slate-700 px-8 py-3 rounded-lg font-semibold hover:bg-slate-50 transition-all"
            >
              AI 架构演示
            </a>
          </div>
        </div>

        {/* 统计信息 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 text-center"
            >
              <div className="text-2xl font-bold text-slate-900 mb-2">{stat.value}</div>
              <div className="text-sm text-slate-600">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* 核心特性 */}
        <div className="mb-16">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-12">核心AI治理能力</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="bg-white rounded-xl p-6 shadow-sm border border-slate-200 hover:shadow-md transition-all group"
              >
                <div
                  className={`w-12 h-12 bg-gradient-to-r ${feature.color} rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}
                >
                  <div className="text-white">{feature.icon}</div>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{feature.title}</h3>
                <p className="text-slate-600 text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>

        {/* 架构层次 */}
        <div className="bg-white rounded-2xl p-8 shadow-sm border border-slate-200">
          <h2 className="text-3xl font-bold text-center text-slate-900 mb-8">五层智能治理架构</h2>
          <div className="space-y-4">
            {[
              {
                level: 'L5 AI治理层',
                description: '智能策略生成、自我演化、预测性修复',
                status: '新增',
              },
              {
                level: 'L4 工作负载层',
                description: 'AI自动扩缩、智能金丝雀发布、混沌工程',
                status: 'AI增强',
              },
              {
                level: 'L3 应用层',
                description: '应用策略、AI监控告警、CI/CD集成',
                status: 'AI增强',
              },
              { level: 'L2 平台层', description: '服务网格、安全策略、多租户隔离', status: '完成' },
              {
                level: 'L1 宪法层',
                description: '基础命名空间、网络策略、资源配额',
                status: '完成',
              },
            ].map((layer, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 bg-slate-50 rounded-lg"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center text-sm font-bold">
                    {layer.level.split(' ')[0]}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">{layer.level}</div>
                    <div className="text-sm text-slate-600">{layer.description}</div>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${
                    layer.status === '完成'
                      ? 'bg-green-100 text-green-800'
                      : layer.status === 'AI增强'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-purple-100 text-purple-800'
                  }`}
                >
                  {layer.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* 页脚 */}
      <footer className="bg-slate-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-6 h-6 bg-gradient-to-r from-blue-400 to-purple-400 rounded flex items-center justify-center">
                  <Cpu className="w-4 h-4 text-white" />
                </div>
                <span className="text-lg font-bold">AI Architect Platform</span>
              </div>
              <p className="text-slate-400 text-sm">下一代AI驱动的智能治理与自动化平台</p>
            </div>
            <div>
              <h3 className="font-semibold mb-4">平台</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="/dashboard" className="hover:text-white transition-colors">
                    控制台
                  </a>
                </li>
                <li>
                  <a href="/governance" className="hover:text-white transition-colors">
                    治理中心
                  </a>
                </li>
                <li>
                  <a href="/ai-architect" className="hover:text-white transition-colors">
                    AI架构师
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">资源</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a href="/docs" className="hover:text-white transition-colors">
                    文档
                  </a>
                </li>
                <li>
                  <a href="/architecture" className="hover:text-white transition-colors">
                    架构
                  </a>
                </li>
                <li>
                  <a href="/changelog" className="hover:text-white transition-colors">
                    更新日志
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="font-semibold mb-4">支持</h3>
              <ul className="space-y-2 text-sm text-slate-400">
                <li>
                  <a
                    href="mailto:ai-support@ai-architect-platform.com"
                    className="hover:text-white transition-colors"
                  >
                    AI支持
                  </a>
                </li>
                <li>
                  <a href="/community" className="hover:text-white transition-colors">
                    社区
                  </a>
                </li>
                <li>
                  <a href="/status" className="hover:text-white transition-colors">
                    系统状态
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400 text-sm">
            <p>© 2025 AI Architect Platform. 构建智能、自治、自演化的AI数字基础设施</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
