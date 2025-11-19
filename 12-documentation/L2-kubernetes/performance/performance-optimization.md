# 性能優化與擴展策略（L2 Kubernetes）

本文件整理了 AI 平台在 Kubernetes 層級的性能優化與擴展策略，並對應到專案中的配置與原始碼位置，以利後續維運與跨模組整合。

## 水平擴展設計

| 範疇         | 關聯資源                                                                         | 位置                                                                              |
| ------------ | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 服務自動伸縮 | `HorizontalPodAutoscaler` 定義，透過 CPU、記憶體與佇列長度三種指標進行伸縮控制。 | `06-devops/L2-kubernetes/manifests/autoscaling/ai-platform-api-hpa.yaml`          |
| 叢集自動擴展 | `cluster-autoscaler` 自訂設定，涵蓋 CPU 與 GPU 雙節點池、彈性門檻與冷卻時間。    | `06-devops/L2-kubernetes/manifests/autoscaling/cluster-autoscaler-configmap.yaml` |
| GPU 節點配置 | GPU 節點標籤、資源宣告與 `nvidia-device-plugin` DaemonSet。                      | `06-devops/L2-kubernetes/manifests/gpu/gpu-node-config.yaml`                      |

### 關鍵行為

- HPA 以混合資源指標與 `ai_platform_task_queue_size` 自訂指標觸發伸縮，並透過 `behavior` 區段限制伸縮速率，避免震盪。
- 叢集自動擴展將 CPU 與 GPU 節點池拆分管理，並配置對應 `taints`，確保 AI 推理工作負載可被正確排程。

## 快取策略最佳化

| 範疇       | 關聯模組                                                                     | 位置                                                                                |
| ---------- | ---------------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| 多層級快取 | `CacheManager` 實作，整合 L1 本地快取、L2 Redis Cluster 與 L3 資料存取接口。 | `04-platform/platform-apis/platform-apis-L2/src/performance/cache/cache_manager.go` |

### 行為摘要

- 優先查詢 L1 記憶體快取，若未命中則向 Redis 叢集查詢，並記錄命中率。
- Redis 命中後會回填至 L1，未命中則回源至資料庫並異步回填至 L1/L2。
- 透過 `CacheStrategy` 控制 TTL，`MetricsRecorder` 用於監控多層級命中率。

## 資料庫效能調優

| 範疇         | 關聯資源                                                             | 位置                                                                                      |
| ------------ | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| 讀寫分離集群 | `CloudNativePG Cluster` 定義，包含效能參數、備份策略與監控設定。     | `06-devops/L2-kubernetes/manifests/database/ai-platform-db-cluster.yaml`                  |
| 連線池管理   | `DatabaseManager` 實作，分別設定讀與寫連線池的上限、閒置與生命週期。 | `04-platform/platform-apis/platform-apis-L2/src/performance/database/database_manager.go` |

### 行為摘要

- 讀庫與寫庫使用獨立 pool，寫庫連線上限預設為讀庫的一半，以保留交易操作餘裕。
- 透過 `MetricsRecorder` 回報配置狀態，利於調校與監控。

## GPU 資源管理

| 範疇     | 關聯模組                                                   | 位置                                                                              |
| -------- | ---------------------------------------------------------- | --------------------------------------------------------------------------------- |
| 任務排程 | `GPU Scheduler` 實作，根據任務需求選擇節點並進行資源預約。 | `04-platform/platform-apis/platform-apis-L2/src/performance/gpu/gpu_scheduler.go` |

### 行為摘要

- 透過 `NodeManager` 選擇最佳節點，若失敗會將任務重新排入佇列。
- 成功預約資源後回報 `MetricsRecorder`，提供跨租戶的 GPU 使用監控。

## 後續整合建議

- 將快取與資料庫模組納入平台 API 的依賴注入框架，以利在多租戶環境中動態調整策略。
- 針對 GPU 任務排程，需額外整合 QoS 與租戶隔離規則，可延伸 `NodeManager` 與 `ResourcePool` 的介面實作。
- 建議在 `06-devops/L2-kubernetes/README.md` 中補充新建的 manifests 子目錄說明，以協助 SRE 快速定位。
