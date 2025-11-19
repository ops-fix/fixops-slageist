import React, { useState, useEffect, useCallback } from 'react';
import './App.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8080';
const WS_URL = process.env.REACT_APP_WS_URL || 'ws://localhost:8080/ws';

function App() {
  const [prs, setPRs] = useState([]);
  const [selectedPR, setSelectedPR] = useState(null);
  const [prDetails, setPRDetails] = useState(null);
  const [ws, setWs] = useState(null);
  const [connected, setConnected] = useState(false);
  const [filter, setFilter] = useState('all');
  const [metrics, setMetrics] = useState(null);

  // 連接WebSocket
  useEffect(() => {
    const websocket = new WebSocket(WS_URL);

    websocket.onopen = () => {
      console.log('WebSocket connected');
      setConnected(true);
    };

    websocket.onmessage = event => {
      const data = JSON.parse(event.data);
      handleWebSocketMessage(data);
    };

    websocket.onerror = error => {
      console.error('WebSocket error:', error);
      setConnected(false);
    };

    websocket.onclose = () => {
      console.log('WebSocket disconnected');
      setConnected(false);
      // 重連
      setTimeout(() => setWs(null), 5000);
    };

    setWs(websocket);

    return () => websocket.close();
  }, []);

  // 處理WebSocket消息
  const handleWebSocketMessage = useCallback(
    data => {
      console.log('WebSocket message:', data);

      switch (data.type) {
        case 'pr.opened':
        case 'gate.completed':
        case 'deployment.completed':
          // 刷新PR列表
          fetchPRs();
          if (selectedPR) {
            fetchPRDetails(selectedPR);
          }
          break;
        default:
          break;
      }
    },
    [selectedPR]
  );

  // 獲取PR列表
  const fetchPRs = async () => {
    try {
      const url =
        filter === 'all'
          ? `${API_URL}/api/prs?limit=50`
          : `${API_URL}/api/prs?status=${filter}&limit=50`;

      const response = await fetch(url);
      const data = await response.json();
      setPRs(data);
    } catch (error) {
      console.error('Failed to fetch PRs:', error);
    }
  };

  // 獲取PR詳情
  const fetchPRDetails = async prId => {
    try {
      const response = await fetch(`${API_URL}/api/prs/${prId}`);
      const data = await response.json();
      setPRDetails(data);
    } catch (error) {
      console.error('Failed to fetch PR details:', error);
    }
  };

  // 獲取系統指標
  const fetchMetrics = async () => {
    try {
      const response = await fetch(`${API_URL}/api/metrics?timeRange=1h`);
      const data = await response.json();
      setMetrics(data);
    } catch (error) {
      console.error('Failed to fetch metrics:', error);
    }
  };

  // 觸發部署
  const triggerDeploy = async (prId, environment) => {
    try {
      await fetch(`${API_URL}/api/prs/${prId}/deploy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ environment }),
      });
      alert(`部署已觸發到 ${environment} 環境`);
      fetchPRDetails(prId);
    } catch (error) {
      alert('部署觸發失敗: ' + error.message);
    }
  };

  // 觸發回滾
  const triggerRollback = async deploymentId => {
    if (!confirm('確定要回滾此部署嗎？')) return;

    try {
      await fetch(`${API_URL}/api/deployments/${deploymentId}/rollback`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason: 'manual_trigger' }),
      });
      alert('回滾已觸發');
    } catch (error) {
      alert('回滾觸發失敗: ' + error.message);
    }
  };

  useEffect(() => {
    fetchPRs();
    fetchMetrics();
    const interval = setInterval(() => {
      fetchPRs();
      fetchMetrics();
    }, 30000); // 每30秒刷新
    return () => clearInterval(interval);
  }, [filter]);

  useEffect(() => {
    if (selectedPR) {
      fetchPRDetails(selectedPR);
    }
  }, [selectedPR]);

  return (
    <div className="App">
      {/* 頂部導航欄 */}
      <header className="header">
        <h1>🚀 PR自動化系統</h1>
        <div className="status">
          <span className={`status-indicator ${connected ? 'connected' : 'disconnected'}`}>
            {connected ? '● 已連接' : '○ 未連接'}
          </span>
        </div>
      </header>

      {/* 系統指標 */}
      {metrics && (
        <div className="metrics-bar">
          {metrics.map(m => (
            <div key={m.metric_name} className="metric-card">
              <div className="metric-label">{m.metric_name}</div>
              <div className="metric-value">{m.avg_value?.toFixed(0) || 0}</div>
            </div>
          ))}
        </div>
      )}

      <div className="main-content">
        {/* 左側PR列表 */}
        <div className="pr-list-panel">
          <div className="panel-header">
            <h2>Pull Requests</h2>
            <div className="filter-buttons">
              <button className={filter === 'all' ? 'active' : ''} onClick={() => setFilter('all')}>
                全部
              </button>
              <button
                className={filter === 'pending' ? 'active' : ''}
                onClick={() => setFilter('pending')}
              >
                進行中
              </button>
              <button
                className={filter === 'ready' ? 'active' : ''}
                onClick={() => setFilter('ready')}
              >
                就緒
              </button>
              <button
                className={filter === 'failed' ? 'active' : ''}
                onClick={() => setFilter('failed')}
              >
                失敗
              </button>
            </div>
          </div>

          <div className="pr-list">
            {prs.map(pr => (
              <div
                key={pr.id}
                className={`pr-item ${selectedPR === pr.id ? 'selected' : ''} ${pr.status}`}
                onClick={() => setSelectedPR(pr.id)}
              >
                <div className="pr-header">
                  <span className="pr-number">#{pr.pr_number}</span>
                  <span className={`status-badge ${pr.status}`}>{pr.status}</span>
                </div>
                <div className="pr-info">
                  <div className="pr-repo">{pr.repository}</div>
                  <div className="pr-meta">
                    <span>{pr.author}</span>
                    <span>{new Date(pr.created_at).toLocaleString()}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 右側PR詳情 */}
        <div className="pr-details-panel">
          {prDetails ? (
            <>
              <div className="panel-header">
                <h2>PR #{prDetails.pr.pr_number} 詳情</h2>
                <div className="action-buttons">
                  {prDetails.pr.status === 'ready' && (
                    <>
                      <button
                        className="btn btn-primary"
                        onClick={() => triggerDeploy(prDetails.pr.id, 'staging')}
                      >
                        部署到Staging
                      </button>
                      <button
                        className="btn btn-success"
                        onClick={() => triggerDeploy(prDetails.pr.id, 'production')}
                      >
                        部署到Production
                      </button>
                    </>
                  )}
                </div>
              </div>

              {/* 基本信息 */}
              <div className="details-section">
                <h3>基本信息</h3>
                <div className="info-grid">
                  <div>
                    <strong>倉庫:</strong> {prDetails.pr.repository}
                  </div>
                  <div>
                    <strong>Commit:</strong> {prDetails.pr.commit_sha?.substring(0, 8)}
                  </div>
                  <div>
                    <strong>作者:</strong> {prDetails.pr.author}
                  </div>
                  <div>
                    <strong>狀態:</strong>{' '}
                    <span className={`status-badge ${prDetails.pr.status}`}>
                      {prDetails.pr.status}
                    </span>
                  </div>
                </div>
              </div>

              {/* Gates執行狀態 */}
              <div className="details-section">
                <h3>Gates驗證</h3>
                <div className="gates-grid">
                  {prDetails.gates.map(gate => (
                    <div key={gate.id} className={`gate-card ${gate.status}`}>
                      <div className="gate-header">
                        <span className="gate-name">{gate.gate_name}</span>
                        <span className={`gate-status ${gate.status}`}>
                          {gate.status === 'passed'
                            ? '✓'
                            : gate.status === 'failed'
                              ? '✗'
                              : gate.status === 'running'
                                ? '⟳'
                                : '○'}
                        </span>
                      </div>
                      {gate.duration_ms && (
                        <div className="gate-meta">
                          耗時: {(gate.duration_ms / 1000).toFixed(1)}秒
                        </div>
                      )}
                      {gate.error_message && <div className="gate-error">{gate.error_message}</div>}
                    </div>
                  ))}
                </div>
              </div>

              {/* 證據鏈 */}
              {prDetails.attestation && (
                <div className="details-section">
                  <h3>證據鏈</h3>
                  <div className="attestation-card">
                    <div>
                      <strong>Hash:</strong> <code>{prDetails.attestation.chain_hash}</code>
                    </div>
                    <div>
                      <strong>就緒部署:</strong>{' '}
                      {prDetails.attestation.chain_data.ready_for_deployment ? '✓ 是' : '✗ 否'}
                    </div>
                    <div>
                      <strong>創建時間:</strong>{' '}
                      {new Date(prDetails.attestation.created_at).toLocaleString()}
                    </div>
                  </div>
                </div>
              )}

              {/* 部署記錄 */}
              {prDetails.deployments.length > 0 && (
                <div className="details-section">
                  <h3>部署記錄</h3>
                  <div className="deployments-list">
                    {prDetails.deployments.map(deploy => (
                      <div key={deploy.id} className={`deployment-card ${deploy.status}`}>
                        <div className="deployment-header">
                          <div>
                            <strong>{deploy.environment}</strong>
                            <span className={`status-badge ${deploy.status}`}>{deploy.status}</span>
                          </div>
                          {deploy.rollback_available && deploy.status === 'success' && (
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => triggerRollback(deploy.deployment_id)}
                            >
                              回滾
                            </button>
                          )}
                        </div>
                        <div className="deployment-meta">
                          <div>ID: {deploy.deployment_id}</div>
                          <div>時間: {new Date(deploy.started_at).toLocaleString()}</div>
                          {deploy.health_check_passed !== null && (
                            <div>健康檢查: {deploy.health_check_passed ? '✓ 通過' : '✗ 失敗'}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="empty-state">
              <p>請從左側選擇一個PR查看詳情</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
