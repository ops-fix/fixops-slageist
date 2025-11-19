/**
 * 治理儀表板組件
 * 提供治理平台的主要可視化界面
 */

import React, { useState, useEffect } from 'react';
import type { GovernancePrompt } from '../../governance/meta/governanceMeta';
import { GovernancePromptContainer } from './governancePromptPanel';
import { governanceLogger } from '../../observability/governanceLogger';

export interface GovernanceDashboardProps {
  title?: string;
  showMetrics?: boolean;
  showPrompts?: boolean;
  refreshInterval?: number;
  onRefresh?: () => void;
}

export interface GovernanceMetrics {
  totalModules: number;
  activeModules: number;
  complianceRate: number;
  recentEvents: number;
  pendingActions: number;
}

/**
 * 治理儀表板主組件
 */
export const GovernanceDashboard: React.FC<GovernanceDashboardProps> = ({
  title = '治理平台儀表板',
  showMetrics = true,
  showPrompts = true,
  refreshInterval = 30000,
  onRefresh
}) => {
  const [metrics, setMetrics] = useState<GovernanceMetrics>({
    totalModules: 0,
    activeModules: 0,
    complianceRate: 0,
    recentEvents: 0,
    pendingActions: 0
  });
  
  const [prompts, setPrompts] = useState<GovernancePrompt[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  useEffect(() => {
    loadDashboardData();
    
    // 設置自動刷新
    if (refreshInterval > 0) {
      const interval = setInterval(() => {
        loadDashboardData();
      }, refreshInterval);
      
      return () => clearInterval(interval);
    }
  }, [refreshInterval]);

  /**
   * 加載儀表板數據
   */
  const loadDashboardData = async (): Promise<void> => {
    setIsLoading(true);
    
    try {
      // TODO: 從實際的治理系統獲取數據
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setMetrics({
        totalModules: 45,
        activeModules: 42,
        complianceRate: 93.5,
        recentEvents: 127,
        pendingActions: 3
      });
      
      setPrompts([]);
      setLastUpdate(new Date());
      onRefresh?.();
      
      governanceLogger.debug('儀表板數據已更新', {
        timestamp: new Date().toISOString()
      });
      
    } catch (error) {
      governanceLogger.error('加載儀表板數據失敗', {
        error: (error as Error).message
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatComplianceRate = (rate: number): string => `${rate.toFixed(1)}%`;
  
  const getComplianceColor = (rate: number): string => {
    if (rate >= 90) return 'text-green-600';
    if (rate >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="governance-dashboard w-full h-full p-6 bg-gray-50">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-gray-800">{title}</h1>
        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-500">
            最後更新: {lastUpdate.toLocaleTimeString()}
          </span>
          <button
            onClick={loadDashboardData}
            disabled={isLoading}
            className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 disabled:opacity-50"
          >
            {isLoading ? '刷新中...' : '刷新'}
          </button>
        </div>
      </div>

      {showMetrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
          <MetricCard title="總模組數" value={metrics.totalModules} icon="📦" loading={isLoading} />
          <MetricCard title="活躍模組" value={metrics.activeModules} icon="✓" loading={isLoading} />
          <MetricCard 
            title="合規率" 
            value={formatComplianceRate(metrics.complianceRate)} 
            icon="📊" 
            loading={isLoading}
            valueClassName={getComplianceColor(metrics.complianceRate)}
          />
          <MetricCard title="近期事件" value={metrics.recentEvents} icon="📋" loading={isLoading} />
          <MetricCard 
            title="待處理動作" 
            value={metrics.pendingActions} 
            icon="⚡" 
            loading={isLoading}
            valueClassName={metrics.pendingActions > 0 ? 'text-orange-600' : ''}
          />
        </div>
      )}

      {showPrompts && prompts.length > 0 && (
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-3">治理提示</h2>
          <GovernancePromptContainer
            prompts={prompts}
            context={{ dashboardView: true }}
            maxDisplay={5}
            autoTrack={true}
          />
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-md font-semibold text-gray-800 mb-3">最近活動</h3>
          <div className="space-y-2">
            {isLoading ? (
              <div className="text-center py-8 text-gray-500">載入中...</div>
            ) : (
              <div className="text-center py-8 text-gray-500">暫無活動記錄</div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-4">
          <h3 className="text-md font-semibold text-gray-800 mb-3">系統狀態</h3>
          <div className="space-y-2">
            <StatusItem label="事件總線" status="running" />
            <StatusItem label="治理引擎" status="running" />
            <StatusItem label="供應鏈掃描" status="running" />
            <StatusItem label="GitHub 整合" status="running" />
          </div>
        </div>
      </div>
    </div>
  );
};

interface MetricCardProps {
  title: string;
  value: string | number;
  icon?: string;
  loading?: boolean;
  valueClassName?: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value, icon, loading = false, valueClassName = '' }) => (
  <div className="bg-white rounded-lg shadow p-4 hover:shadow-md transition-shadow">
    <div className="flex items-center justify-between mb-2">
      <span className="text-sm text-gray-600">{title}</span>
      {icon && <span className="text-2xl">{icon}</span>}
    </div>
    {loading ? (
      <div className="h-8 bg-gray-200 rounded animate-pulse"></div>
    ) : (
      <div className={`text-2xl font-bold ${valueClassName || 'text-gray-800'}`}>{value}</div>
    )}
  </div>
);

interface StatusItemProps {
  label: string;
  status: 'running' | 'stopped' | 'error';
}

const StatusItem: React.FC<StatusItemProps> = ({ label, status }) => {
  const getStatusColor = () => {
    switch (status) {
      case 'running': return 'bg-green-500';
      case 'stopped': return 'bg-gray-400';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'running': return '運行中';
      case 'stopped': return '已停止';
      case 'error': return '錯誤';
      default: return '未知';
    }
  };

  return (
    <div className="flex items-center justify-between py-2 border-b border-gray-100 last:border-0">
      <span className="text-sm text-gray-700">{label}</span>
      <div className="flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
        <span className="text-xs text-gray-600">{getStatusText()}</span>
      </div>
    </div>
  );
};

export default GovernanceDashboard;
