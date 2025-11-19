/**
 * 治理平台自我修复错误边界系统
 * 自动错误捕获与恢复 - 架构者基座
 */

import React, { Component, ErrorInfo, ReactNode } from 'react'; // TODO: Check if this import is used
import { governanceLogger } from './logger'; // TODO: Check if this import is used
import { systemMetrics } from './metrics'; // TODO: Check if this import is used
import { FallbackConfigManager } from './fallbackConfig';  // TODO: Check if this import is used
// TODO: Check if this import is used
/**
 * 错误边界状态
 */
interface ErrorBoundaryState {
  hasError: boolean;
  error?: Error;
  errorInfo?: ErrorInfo;
  recoveryAttempts: number;
  lastRecoveryTime: number;
  isRecovering: boolean;
}

/**
 * 错误边界属性
 */
interface ErrorBoundaryProps {
  children: ReactNode;
  moduleName: string;
  fallbackComponent?: React.ComponentType<{ error: Error; errorInfo: ErrorInfo }>;
  maxRecoveryAttempts?: number;
  recoveryCooldown?: number;
  onRecovery?: (moduleName: string, error: Error) => void;
  onError?: (moduleName: string, error: Error, errorInfo: ErrorInfo) => void;
}

/**
 * 自我修复错误边界组件
 * 自动错误捕获、恢复与演化
 */
export class GovernanceErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  private fallbackManager: FallbackConfigManager;
  private recoveryTimer?: NodeJS.Timeout;

  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = {
      hasError: false,
      recoveryAttempts: 0,
      lastRecoveryTime: 0,
      isRecovering: false,
    };
    this.fallbackManager = new FallbackConfigManager();
  }

  /**
   * 错误捕获生命周期
   */
  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return {
      hasError: true,
      error,
    };
  }

  /**
   * 错误处理生命周期
   */
  componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    const { moduleName, onError } = this.props;

    // 记录错误指标
    systemMetrics.recordError(moduleName, error);

    // 记录错误日志
    governanceLogger.error(`模块 ${moduleName} 发生错误`, {
      module: moduleName,
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });

    // 调用错误回调
    if (onError) {
      onError(moduleName, error, errorInfo);
    }

    // 更新错误状态
    this.setState({
      error,
      errorInfo,
      lastRecoveryTime: Date.now(),
    });

    // 尝试自动恢复
    this.attemptAutoRecovery(error);
  }

  /**
   * 尝试自动恢复
   */
  private attemptAutoRecovery(error: Error): void {
    const { moduleName, maxRecoveryAttempts = 3, recoveryCooldown = 5000 } = this.props;
    const { recoveryAttempts, lastRecoveryTime } = this.state;

    // 检查恢复限制
    if (recoveryAttempts >= maxRecoveryAttempts) {
      governanceLogger.warn(`模块 ${moduleName} 已达到最大恢复尝试次数`, {
        module: moduleName,
        attempts: recoveryAttempts,
        maxAttempts: maxRecoveryAttempts,
      });
      return;
    }

    // 检查冷却时间
    const now = Date.now();
    if (now - lastRecoveryTime < recoveryCooldown) {
      governanceLogger.debug(`模块 ${moduleName} 处于恢复冷却期`, {
        module: moduleName,
        cooldownRemaining: recoveryCooldown - (now - lastRecoveryTime),
      });
      return;
    }

    // 执行恢复逻辑
    this.executeRecoveryLogic(error);
  }

  /**
   * 执行恢复逻辑
   */
  private executeRecoveryLogic(error: Error): void {
    const { moduleName, onRecovery } = this.props;
    const { recoveryAttempts } = this.state;

    this.setState({ isRecovering: true });

    governanceLogger.info(`开始自动恢复模块 ${moduleName}`, {
      module: moduleName,
      attempt: recoveryAttempts + 1,
      error: error.message,
    });

    try {
      // 尝试使用回退配置
      const fallbackConfig = this.fallbackManager.getFallbackConfig(moduleName);

      if (fallbackConfig) {
        governanceLogger.info(`模块 ${moduleName} 使用回退配置进行恢复`, {
          module: moduleName,
          fallbackConfig,
        });
      }

      // 模拟恢复过程
      this.recoveryTimer = setTimeout(() => {
        this.setState({
          hasError: false,
          error: undefined,
          errorInfo: undefined,
          recoveryAttempts: recoveryAttempts + 1,
          isRecovering: false,
        });

        governanceLogger.info(`模块 ${moduleName} 自动恢复完成`, {
          module: moduleName,
          recoveryAttempts: recoveryAttempts + 1,
        });

        // 调用恢复回调
        if (onRecovery) {
          onRecovery(moduleName, error);
        }

        // 记录恢复指标
        systemMetrics.recordRecovery(moduleName, recoveryAttempts + 1);
      }, 1000);
    } catch (recoveryError) {
      governanceLogger.error(`模块 ${moduleName} 恢复失败`, {
        module: moduleName,
        recoveryError: (recoveryError as Error).message,
        originalError: error.message,
      });

      this.setState({ isRecovering: false });
    }
  }

  /**
   * 手动触发恢复
   */
  public triggerRecovery = (): void => {
    const { error } = this.state;
    if (error) {
      this.attemptAutoRecovery(error);
    }
  };

  /**
   * 重置错误边界
   */
  public resetErrorBoundary = (): void => {
    this.setState({
      hasError: false,
      error: undefined,
      errorInfo: undefined,
      recoveryAttempts: 0,
      isRecovering: false,
    });

    if (this.recoveryTimer) {
      clearTimeout(this.recoveryTimer);
    }
  };

  /**
   * 渲染方法
   */
  render(): ReactNode {
    const { children, fallbackComponent: FallbackComponent } = this.props;
    const { hasError, error, errorInfo, isRecovering } = this.state;

    // 如果正在恢复中，显示恢复状态
    if (isRecovering) {
      return (
        <div className="governance-error-recovering">
          <div className="recovery-indicator">
            <div className="spinner"></div>
            <p>系统正在自动恢复中...</p>
          </div>
        </div>
      );
    }

    // 如果有错误且不在恢复中
    if (hasError && error && errorInfo) {
      // 如果有自定义回退组件，使用自定义组件
      if (FallbackComponent) {
        return <FallbackComponent error={error} errorInfo={errorInfo} />;
      }

      // 默认错误回退UI
      return (
        <div className="governance-error-fallback">
          <div className="error-header">
            <h3>模块异常 - 自动恢复中</h3>
            <p>系统已检测到异常并正在自动恢复</p>
          </div>
          <div className="error-details">
            <div className="error-message">
              <strong>错误信息:</strong> {error.message}
            </div>
            <div className="error-stack">
              <strong>错误堆栈:</strong>
              <pre>{error.stack}</pre>
            </div>
            <div className="recovery-actions">
              <button onClick={this.triggerRecovery} className="recovery-button">
                立即恢复
              </button>
              <button onClick={this.resetErrorBoundary} className="reset-button">
                重置边界
              </button>
            </div>
          </div>
        </div>
      );
    }

    // 正常渲染子组件
    return children;
  }

  /**
   * 组件卸载清理
   */
  componentWillUnmount(): void {
    if (this.recoveryTimer) {
      clearTimeout(this.recoveryTimer);
    }
  }
}

/**
 * 默认错误回退组件
 */
export const DefaultErrorFallback: React.FC<{
  error: Error;
  errorInfo: ErrorInfo;
}> = ({ error, errorInfo }) => {
  return (
    <div className="default-error-fallback">
      <div className="error-content">
        <h2>系统异常</h2>
        <p>应用程序遇到意外错误，正在自动恢复...</p>
        <details className="error-details">
          <summary>错误详情</summary>
          <div className="error-message">{error.message}</div>
          <div className="error-stack">{error.stack}</div>
          <div className="component-stack">{errorInfo.componentStack}</div>
        </details>
      </div>
    </div>
  );
};

/**
 * 高阶组件：包装组件到错误边界
 */
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  options: Omit<ErrorBoundaryProps, 'children'>
): React.FC<P> {
  return function WrappedComponent(props: P) {
    return (
      <GovernanceErrorBoundary {...options}>
        <Component {...props} />
      </GovernanceErrorBoundary>
    );
  };
}

/**
 * 错误边界提供者上下文
 */
export const ErrorBoundaryContext = React.createContext<{
  triggerRecovery: () => void;
  resetErrorBoundary: () => void;
} | null>(null);

/**
 * 错误边界提供者组件
 */
export const ErrorBoundaryProvider: React.FC<{
  children: ReactNode;
  fallbackComponent?: React.ComponentType<{ error: Error; errorInfo: ErrorInfo }>;
}> = ({ children, fallbackComponent }) => {
  const [error, setError] = React.useState<Error | null>(null);
  const [errorInfo, setErrorInfo] = React.useState<ErrorInfo | null>(null);

  const triggerRecovery = () => {
    setError(null);
    setErrorInfo(null);
  };

  const resetErrorBoundary = () => {
    setError(null);
    setErrorInfo(null);
  };

  if (error && errorInfo) {
    const Fallback = fallbackComponent || DefaultErrorFallback;
    return <Fallback error={error} errorInfo={errorInfo} />;
  }

  return (
    <ErrorBoundaryContext.Provider value={{ triggerRecovery, resetErrorBoundary }}>
      {children}
    </ErrorBoundaryContext.Provider>
  );
};
