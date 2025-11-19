/**
 * 仪表板页面
 * 用户登录后的主控制面板
 */
import { useLoadProfile } from '@/features/user/useLoadProfile';

/**
 * 仪表板页面组件
 */
export default function DashboardPage() {
  const { profile, loading, error } = useLoadProfile();
  
  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h1 className="text-2xl font-bold text-gray-900 mb-6">仪表板</h1>
          
          {loading && (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-3 text-gray-600">加载中...</span>
            </div>
          )}
          
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-6">
              <p className="text-red-800">错误: {error}</p>
            </div>
          )}
          
          {profile && (
            <div className="space-y-6">
              <div className="bg-blue-50 rounded-lg p-4">
                <h2 className="text-lg font-semibold text-blue-900 mb-2">欢迎回来！</h2>
                <p className="text-blue-700">您好, {profile.name}</p>
                <p className="text-blue-600 text-sm mt-1">{profile.email}</p>
                <p className="text-blue-600 text-sm">角色: {profile.role}</p>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <h3 className="font-semibold text-gray-900 mb-2">快速操作</h3>
                  <p className="text-gray-600 text-sm">访问常用功能</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <h3 className="font-semibold text-gray-900 mb-2">系统状态</h3>
                  <p className="text-gray-600 text-sm">查看系统运行状况</p>
                </div>
                
                <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <h3 className="font-semibold text-gray-900 mb-2">统计信息</h3>
                  <p className="text-gray-600 text-sm">查看数据分析</p>
                </div>
              </div>
            </div>
          )}
          
          {!profile && !loading && (
            <div className="text-center py-8">
              <p className="text-gray-500">请先登录以访问仪表板</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}