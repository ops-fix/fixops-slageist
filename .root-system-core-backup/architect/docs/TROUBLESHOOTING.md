# Architect 故障排查指南

本文檔提供常見問題的診斷和解決方案。

## 目錄

- [快速診斷](#快速診斷)
- [常見問題](#常見問題)
  - [部署問題](#部署問題)
  - [性能問題](#性能問題)
  - [健康檢查問題](#健康檢查問題)
  - [升級問題](#升級問題)
  - [策略執行問題](#策略執行問題)
  - [供應鏈驗證問題](#供應鏈驗證問題)
- [調試工具](#調試工具)
- [日誌分析](#日誌分析)
- [獲取幫助](#獲取幫助)

---

## 快速診斷

### 健康檢查命令

```bash
# 檢查所有 Pod 狀態
kubectl get pods -n architect

# 檢查 Deployment 狀態
kubectl get deployments -n architect

# 檢查整體健康分數
kubectl logs -n architect deployment/canonical-engine | grep "健康分數"

# 檢查最近的事件
kubectl get events -n architect --sort-by='.lastTimestamp' | tail -20
```

### 快速健康檢查腳本

```bash
# 運行部署前檢查腳本
./architect/scripts/l1-deployment-check.sh

# 檢查升級就緒性
kubectl exec -n architect deployment/canonical-engine -- \
  ./upgrade-checker --check-readiness
```

---

## 常見問題

### 部署問題

#### 問題 1: Pod 無法啟動 - ImagePullBackOff

**症狀**:

```
NAME                                READY   STATUS             RESTARTS   AGE
canonical-engine-xxx                0/1     ImagePullBackOff   0          2m
```

**診斷**:

```bash
kubectl describe pod -n architect canonical-engine-xxx
```

**可能原因**:

1. 鏡像不存在
2. 鏡像倉庫認證失敗
3. 網絡問題

**解決方案**:

```bash
# 1. 檢查鏡像名稱和標籤
kubectl get deployment -n architect canonical-engine -o jsonpath='{.spec.template.spec.containers[0].image}'

# 2. 檢查 Secret 是否存在
kubectl get secret -n architect image-pull-secret

# 3. 創建或更新 Secret
kubectl create secret docker-registry image-pull-secret \
  --docker-server=<your-registry-server> \
  --docker-username=<your-name> \
  --docker-password=<your-password> \
  --docker-email=<your-email> \
  -n architect

# 4. 更新 Deployment 使用 Secret
kubectl patch deployment -n architect canonical-engine \
  -p '{"spec":{"template":{"spec":{"imagePullSecrets":[{"name":"image-pull-secret"}]}}}}'
```

#### 問題 2: Pod CrashLoopBackOff

**症狀**:

```
NAME                                READY   STATUS             RESTARTS   AGE
policy-enforcer-xxx                 0/1     CrashLoopBackOff   5          5m
```

**診斷**:

```bash
# 查看 Pod 日誌
kubectl logs -n architect policy-enforcer-xxx --previous

# 查看當前日誌
kubectl logs -n architect policy-enforcer-xxx

# 查看 Pod 事件
kubectl describe pod -n architect policy-enforcer-xxx
```

**可能原因**:

1. 配置錯誤
2. 資源不足
3. 依賴服務不可用
4. 應用程序錯誤

**解決方案**:

```bash
# 1. 檢查 ConfigMap
kubectl get cm -n architect governance-config -o yaml

# 2. 檢查資源限制
kubectl get pod -n architect policy-enforcer-xxx -o jsonpath='{.spec.containers[*].resources}'

# 3. 增加資源限制
kubectl patch deployment -n architect policy-enforcer \
  -p '{"spec":{"template":{"spec":{"containers":[{"name":"policy-enforcer","resources":{"limits":{"memory":"2Gi","cpu":"1000m"}}}]}}}}'

# 4. 檢查依賴服務
kubectl get svc -n architect
kubectl get endpoints -n architect
```

#### 問題 3: 資源不足 - Pending

**症狀**:

```
NAME                                READY   STATUS    RESTARTS   AGE
gate-execution-engine-xxx           0/1     Pending   0          10m
```

**診斷**:

```bash
kubectl describe pod -n architect gate-execution-engine-xxx | grep -A 5 "Events:"
```

**解決方案**:

```bash
# 檢查節點資源
kubectl top nodes

# 檢查集群可用資源
kubectl describe nodes | grep -A 5 "Allocated resources"

# 選項 1: 減少資源請求
kubectl patch deployment -n architect gate-execution-engine \
  -p '{"spec":{"template":{"spec":{"containers":[{"name":"gate-execution-engine","resources":{"requests":{"memory":"512Mi","cpu":"250m"}}}]}}}}'

# 選項 2: 添加新節點到集群
# (根據您的雲提供商或集群配置)

# 選項 3: 清理不需要的資源
kubectl delete pod -n architect --field-selector status.phase=Failed
```

---

### 性能問題

#### 問題 4: Gate 執行延遲過高

**症狀**:

- Gate P99 延遲 > 100ms
- API 響應緩慢

**診斷**:

```bash
# 查看性能指標
kubectl port-forward -n architect svc/prometheus 9090:9090 &
curl 'http://localhost:9090/api/v1/query?query=histogram_quantile(0.99,rate(gate_execution_duration_seconds_bucket[5m]))'

# 查看 CPU 和內存使用
kubectl top pods -n architect
```

**解決方案**:

```bash
# 1. 增加副本數
kubectl scale deployment -n architect gate-execution-engine --replicas=5

# 2. 啟用並行執行
kubectl patch cm -n architect gate-config \
  --type merge -p '{"data":{"parallel_execution":"true","max_concurrency":"4"}}'

# 3. 優化策略
# 檢查 OPA 策略是否有性能問題
kubectl logs -n architect deployment/policy-enforcer | grep "slow query"

# 4. 增加資源
kubectl patch deployment -n architect gate-execution-engine \
  -p '{"spec":{"template":{"spec":{"containers":[{"name":"gate-execution-engine","resources":{"limits":{"memory":"4Gi","cpu":"2000m"}}}]}}}}'
```

#### 問題 5: 高錯誤率

**症狀**:

- 錯誤率 > 1%
- 大量 5xx 響應

**診斷**:

```bash
# 查看錯誤日誌
kubectl logs -n architect deployment/canonical-engine | grep "ERROR"

# 查看錯誤率
curl 'http://localhost:9090/api/v1/query?query=sum(rate(http_requests_total{status=~"5.."}[5m]))/sum(rate(http_requests_total[5m]))'
```

**解決方案**:

```bash
# 1. 檢查依賴服務
kubectl get svc -n architect
kubectl get endpoints -n architect

# 2. 檢查網絡策略
kubectl get networkpolicies -n architect

# 3. 檢查資源限制
kubectl top pods -n architect

# 4. 查看詳細錯誤
kubectl logs -n architect deployment/canonical-engine --tail=100 | grep -A 5 "ERROR"

# 5. 重啟有問題的 Pod
kubectl rollout restart deployment -n architect canonical-engine
```

---

### 健康檢查問題

#### 問題 6: 健康分數低

**症狀**:

- 整體健康分數 < 95%
- 組件狀態為 degraded

**診斷**:

```bash
# 查看健康報告
kubectl logs -n architect deployment/canonical-engine | grep "健康檢查完成"

# 查看各組件健康狀態
kubectl get pods -n architect -o jsonpath='{range .items[*]}{.metadata.name}{"\t"}{.status.phase}{"\t"}{.status.conditions[?(@.type=="Ready")].status}{"\n"}{end}'
```

**解決方案**:

```bash
# 1. 檢查 Pod 就緒狀態
kubectl get pods -n architect | grep -v "Running\|Completed"

# 2. 檢查 DNA 完整性
kubectl get cm -n architect governance-dna

# 3. 驗證 Gate 拓撲
kubectl get cm -n architect gate-topology

# 4. 檢查配置一致性
kubectl get cm -n architect -o yaml | grep -A 5 "data:"

# 5. 修復不健康的組件
kubectl delete pod -n architect <unhealthy-pod-name>
```

---

### 升級問題

#### 問題 7: L1 → L2 升級失敗

**症狀**:

- 升級腳本報告未就緒
- 必需項檢查失敗

**診斷**:

```bash
# 運行升級就緒性檢查
kubectl exec -n architect deployment/canonical-engine -- \
  ./upgrade-checker --verbose

# 查看詳細報告
kubectl logs -n architect deployment/canonical-engine | grep "升級就緒性報告"
```

**解決方案**:

**場景 1: 系統運行時間不足**

```bash
# 檢查系統運行時間
kubectl get deployment -n architect canonical-engine -o jsonpath='{.status.conditions[?(@.type=="Available")].lastTransitionTime}'

# 等待至少 72 小時後再嘗試升級
```

**場景 2: 健康分數不達標**

```bash
# 提高健康分數（參見問題 6）
# 確保所有組件健康後再嘗試升級
```

**場景 3: 資源不足**

```bash
# 檢查可用資源
kubectl describe nodes | grep -A 5 "Allocatable"

# Level 2 需求:
# - CPU: >= 8 cores
# - Memory: >= 20Gi
# - Storage: >= 120Gi

# 添加節點或清理資源
```

**場景 4: Gate 拓撲無效**

```bash
# 驗證 Gate 配置
kubectl get cm -n architect gate-topology -o yaml

# 修復配置
kubectl apply -f architect/globals/.architect.gates.map.yaml
```

#### 問題 8: 細胞分化失敗

**症狀**:

- 新細胞 Pod 未創建
- L2 特定組件缺失

**解決方案**:

```bash
# 1. 手動應用 L2 Helm Chart
helm upgrade --install architect-l2 \
  ./architect/deploy/helm/level-2-juvenile/ \
  --namespace architect \
  --values ./architect/deploy/helm/level-2-juvenile/values.yaml

# 2. 驗證新細胞
kubectl get pods -n architect | grep -E "sensor-cell|reflex-cell|memory-cell|learning-cell"

# 3. 檢查日誌
kubectl logs -n architect deployment/sensor-cell
```

---

### 策略執行問題

#### 問題 9: OPA 策略評估失敗

**症狀**:

- 策略評估錯誤率高
- 資源被錯誤拒絕

**診斷**:

```bash
# 查看 OPA 日誌
kubectl logs -n architect deployment/policy-enforcer | grep "evaluation"

# 測試策略
kubectl exec -n architect deployment/policy-enforcer -- \
  opa test /policies/
```

**解決方案**:

```bash
# 1. 驗證策略語法
opa check ./architect/policies/rego/*.rego

# 2. 更新策略
kubectl create configmap -n architect policy-definitions \
  --from-file=./architect/policies/rego/ \
  --dry-run=client -o yaml | kubectl apply -f -

# 3. 重新加載策略
kubectl rollout restart deployment -n architect policy-enforcer

# 4. 啟用調試日誌
kubectl set env deployment -n architect policy-enforcer OPA_LOG_LEVEL=debug
```

#### 問題 10: Gate 決策衝突

**症狀**:

- 不同 Gate 返回矛盾結果
- 決策流程阻塞

**解決方案**:

```bash
# 1. 檢查 Gate 拓撲
kubectl get cm -n architect gate-topology -o yaml

# 2. 驗證 Gate DAG
# 確保沒有循環依賴

# 3. 檢查並行/串行配置
kubectl get cm -n architect -o yaml | grep -A 10 "parallel_gates"

# 4. 清除 Gate 緩存
kubectl delete cm -n architect gate-cache
```

---

### 供應鏈驗證問題

#### 問題 11: SBOM 驗證失敗

**症狀**:

- SBOM 驗證率 < 100%
- 鏡像被拒絕

**診斷**:

```bash
# 查看驗證日誌
kubectl logs -n architect deployment/provenance-manager | grep "SBOM"

# 檢查鏡像註解
kubectl get pod -n architect <pod-name> -o jsonpath='{.metadata.annotations}'
```

**解決方案**:

```bash
# 1. 確保鏡像包含 SBOM
# 構建時添加 SBOM:
syft <image> -o spdx-json > sbom.json

# 2. 附加 SBOM 到鏡像
cosign attach sbom --sbom sbom.json <image>

# 3. 更新鏡像
kubectl set image deployment -n architect canonical-engine \
  canonical-engine=<new-image-with-sbom>

# 4. 驗證 SBOM
cosign verify-attestation <image> \
  --type spdxjson \
  --key <public-key>
```

#### 問題 12: 簽名驗證失敗

**症狀**:

- 簽名驗證率 < 100%
- 部署被阻止

**解決方案**:

```bash
# 1. 檢查簽名
cosign verify <image> --key <public-key>

# 2. 重新簽名鏡像
cosign sign --key <private-key> <image>

# 3. 更新公鑰 Secret
kubectl create secret generic -n architect signing-keys \
  --from-file=cosign.pub=<public-key-file> \
  --dry-run=client -o yaml | kubectl apply -f -

# 4. 配置信任的簽名者
kubectl patch cm -n architect provenance-config \
  --type merge -p '{"data":{"trusted_signers":"signer1@example.com,signer2@example.com"}}'
```

---

## 調試工具

### 1. 日誌聚合

```bash
# 收集所有組件日誌
for deployment in canonical-engine schema-validator policy-enforcer gate-execution-engine provenance-manager; do
  echo "=== $deployment ===" >> architect-logs.txt
  kubectl logs -n architect deployment/$deployment --tail=500 >> architect-logs.txt
done
```

### 2. 性能分析

```bash
# 啟用 pprof
kubectl port-forward -n architect deployment/canonical-engine 6060:6060 &

# 獲取 CPU profile
curl http://localhost:6060/debug/pprof/profile?seconds=30 > cpu.prof

# 獲取內存 profile
curl http://localhost:6060/debug/pprof/heap > heap.prof

# 分析
go tool pprof cpu.prof
```

### 3. 網絡調試

```bash
# 測試服務連接性
kubectl run -n architect test-pod --image=nicolaka/netshoot -it --rm -- bash

# 在 Pod 內:
# ping <service-name>
# curl http://<service-name>:<port>/health
# nslookup <service-name>
```

### 4. 配置檢查

```bash
# 導出所有配置
kubectl get cm -n architect -o yaml > architect-configmaps.yaml
kubectl get secret -n architect -o yaml > architect-secrets.yaml

# 比較配置差異
diff <(kubectl get cm -n architect governance-config -o yaml) \
     <(cat architect/envs/prod/.architect.config.yaml)
```

---

## 日誌分析

### 常見錯誤模式

#### 模式 1: 內存洩漏

```bash
# 查找內存相關錯誤
kubectl logs -n architect deployment/canonical-engine | grep -i "out of memory\|OOM"

# 監控內存趨勢
kubectl top pods -n architect --containers | grep canonical-engine
```

#### 模式 2: 連接超時

```bash
# 查找超時錯誤
kubectl logs -n architect deployment/policy-enforcer | grep -i "timeout\|connection refused"

# 檢查服務端點
kubectl get endpoints -n architect
```

#### 模式 3: 證書過期

```bash
# 查找證書錯誤
kubectl logs -n architect deployment/canonical-engine | grep -i "certificate\|x509"

# 檢查證書有效期
kubectl get secret -n architect tls-certificate -o jsonpath='{.data.tls\.crt}' | base64 -d | openssl x509 -noout -dates
```

---

## 獲取幫助

### 支持渠道

1. **文檔**:
   - [README.md](../README.md)
   - [架構文檔](./RFC_ARCHITECTURE.yaml)
   - [API 參考](./API_GATEWAY_POLICY.yaml)

2. **內部支持**:
   - 架構團隊: architecture@enterprise.com
   - 平台團隊: platform-team@enterprise.com
   - 安全團隊: security@enterprise.com

3. **緊急支持**:
   - 24/7 值班: oncall@enterprise.com
   - Slack: #architect-support

### 提交問題報告

創建問題報告時，請包含以下信息：

```bash
# 1. 系統信息
kubectl version
kubectl get nodes -o wide

# 2. Architect 版本
kubectl get deployment -n architect canonical-engine -o jsonpath='{.spec.template.spec.containers[0].image}'

# 3. 相關日誌
kubectl logs -n architect deployment/<component> --tail=100

# 4. 配置快照
kubectl get cm -n architect -o yaml

# 5. 資源使用情況
kubectl top pods -n architect
kubectl top nodes
```

---

## 預防措施

### 最佳實踐

1. **定期健康檢查**: 每天運行健康檢查腳本
2. **監控告警**: 配置 Prometheus 告警規則
3. **備份配置**: 定期備份 ConfigMaps 和 Secrets
4. **更新維護**: 及時應用安全更新
5. **容量規劃**: 監控資源使用趨勢
6. **文檔更新**: 記錄所有配置變更

### 監控儀表板

推薦的 Grafana 儀表板：

1. **Architect 整體健康**: `architect-overview.json`
2. **Gate 性能**: `gate-performance.json`
3. **供應鏈安全**: `supply-chain-security.json`
4. **資源使用**: `resource-utilization.json`

---

**版本**: 1.0.0
**最後更新**: 2025-11-03
**維護者**: Enterprise AI Governance Architecture Team
