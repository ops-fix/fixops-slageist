# 注册表管理中心 (Registry Management Center)

## 概述

注册表管理中心为Intelligent-Hyperautomation系统提供企业级的容器镜像、Helm Chart、OCI制品的安全存储、分发和治理解决方案。基于Harbor、Artifact Registry等现代注册表技术，实现完整的制品生命周期管理。

## 核心功能

### 1. 制品存储管理

- **多格式支持**: 容器镜像、Helm Charts、OCI制品、通用文件
- **分层存储**: 热数据、温数据、冷数据分级存储
- **存储策略**: 基于标签的自动清理和保留策略
- **跨区域复制**: 多地域注册表同步和灾备

### 2. 安全扫描与策略

- **漏洞扫描**: 自动化的CVE漏洞检测和报告
- **镜像签名**: 基于Cosign的镜像数字签名验证
- **内容信任**: 完整的制品信任链建立
- **访问控制**: 基于RBAC的精细权限管理

### 3. 生命周期管理

- **版本控制**: 完整的制品版本历史和回滚能力
- **自动清理**: 基于策略的自动垃圾回收
- **制品推广**: 跨环境制品推广流程
- **依赖分析**: 制品依赖关系分析和影响评估

### 4. 供应链安全

- **SBOM生成**: 自动软件物料清单生成
- **来源验证**: 制品构建来源和流水线验证
- **策略执行**: 准入控制的制品策略验证
- **审计追踪**: 完整的制品操作审计日志

## 架构组件

### 注册表架构层次

```yaml
registry_architecture:
  frontend_services:
    - nginx: 反向代理和负载均衡
    - core: 核心API服务
    - portal: Web管理界面
    - jobservice: 后台任务服务

  storage_backends:
    - filesystem: 本地文件系统
    - s3: 对象存储后端
    - gcs: Google云存储
    - azure: Azure Blob存储

  security_services:
    - trivy: 漏洞扫描
    - notary: 内容信任
    - chartmuseum: Helm Chart存储
    - cosign: 数字签名
```

### 制品类型支持

```yaml
supported_artifacts:
  container_images:
    formats:
      - docker: Docker镜像格式
      - oci: OCI标准镜像格式
    features:
      - multi_arch: 多架构支持
      - manifest_lists: 清单列表

  helm_charts:
    formats:
      - helm_v2: Helm v2 Charts
      - helm_v3: Helm v3 Charts
    features:
      - provenance: 来源验证
      - signing: 图表签名

  oci_artifacts:
    formats:
      - wasm: WebAssembly模块
      - sbom: 软件物料清单
      - signature: 数字签名
      - attestation: 证明文件
```

## 配置指南

### 1. Harbor注册表配置

```yaml
# registry/harbor-config.yaml
apiVersion: v1
kind: ConfigMap
metadata:
  name: harbor-config
  namespace: harbor
data:
  harbor.yml: |
    hostname: harbor.example.com
    http:
      port: 80
    https:
      port: 443
      certificate: /etc/harbor/ssl/tls.crt
      private_key: /etc/harbor/ssl/tls.key
    external_url: https://harbor.example.com

    # 数据库配置
    database:
      password: "change-me"
      max_idle_conns: 50
      max_open_conns: 100

    # 存储配置
    storage_service:
      filesystem:
        rootdirectory: /data

    # 安全配置
    vulnerability_scanning:
      enabled: true
      scanner:
        type: trivy
        endpoint: http://trivy:8080

    # 复制配置
    replication:
      enabled: true
      workers: 3
```

### 2. 安全策略配置

```yaml
# registry/security-policies.yaml
apiVersion: goharbor.goharbor.io/v1alpha1
kind: SecurityPolicy
metadata:
  name: production-images
  namespace: harbor
spec:
  rules:
    - name: require-vulnerability-scan
      description: '镜像必须经过漏洞扫描'
      severity: high
      conditions:
        - type: vulnerability
          operator: less_than
          value: 'medium'
      action: block

    - name: require-signature
      description: '生产环境镜像必须签名'
      severity: high
      conditions:
        - type: signature
          operator: exists
      action: block

    - name: block-latest-tag
      description: '禁止使用latest标签'
      severity: medium
      conditions:
        - type: tag
          operator: equals
          value: 'latest'
      action: block
```

### 3. 生命周期策略配置

```yaml
# registry/lifecycle-policies.yaml
apiVersion: goharbor.goharbor.io/v1alpha1
kind: LifecyclePolicy
metadata:
  name: auto-cleanup
  namespace: harbor
spec:
  rules:
    - name: cleanup-old-tags
      description: '清理旧的镜像标签'
      action: delete
      trigger:
        type: scheduled
        settings:
          cron: '0 2 * * *'
      scope:
        repositories:
          - '**'
      conditions:
        - type: tag_retention
          settings:
            latest: 5
            days: 30

    - name: promote-stable
      description: '自动推广稳定版本'
      action: tag
      trigger:
        type: event
        settings:
          event: scan_completed
      conditions:
        - type: vulnerability
          operator: less_than
          value: 'low'
        - type: signature
          operator: exists
      settings:
        target_tag: 'stable'
```

## 使用示例

### 1. 镜像推送和签名

```bash
# 登录注册表
docker login harbor.example.com

# 构建和推送镜像
docker build -t harbor.example.com/myapp/api:v1.0.0 .
docker push harbor.example.com/myapp/api:v1.0.0

# 使用Cosign签名镜像
cosign sign --key cosign.key harbor.example.com/myapp/api:v1.0.0

# 验证签名
cosign verify --key cosign.pub harbor.example.com/myapp/api:v1.0.0
```

### 2. Helm Chart管理

```bash
# 添加Harbor Helm仓库
helm repo add harbor https://harbor.example.com/chartrepo/myproject
helm repo update

# 推送Chart到Harbor
helm push mychart-1.0.0.tgz harbor

# 从Harbor安装Chart
helm install myapp harbor/mychart --version 1.0.0
```

### 3. 安全扫描集成

```yaml
# CI/CD流水线中的安全扫描
- name: Build and Scan
  run: |
    # 构建镜像
    docker build -t $IMAGE_TAG .

    # 推送镜像
    docker push $IMAGE_TAG

    # 触发安全扫描
    curl -X POST \
      -H "Authorization: Bearer $HARBOR_TOKEN" \
      "https://harbor.example.com/api/v2.0/projects/myproject/repositories/myapp/artifacts/$TAG/scan"

    # 等待扫描完成
    until curl -s -H "Authorization: Bearer $HARBOR_TOKEN" \
      "https://harbor.example.com/api/v2.0/projects/myproject/repositories/myapp/artifacts/$TAG" \
      | jq -e '.scan_overview.scan_status == "Success"'; do
      sleep 10
    done

    # 检查扫描结果
    SCAN_RESULT=$(curl -s -H "Authorization: Bearer $HARBOR_TOKEN" \
      "https://harbor.example.com/api/v2.0/projects/myproject/repositories/myapp/artifacts/$TAG")

    VULNERABILITIES=$(echo $SCAN_RESULT | jq '.scan_overview.summary.total')
    if [ $VULNERABILITIES -gt 0 ]; then
      echo "发现 $VULNERABILITIES 个漏洞，构建失败"
      exit 1
    fi
```

## 最佳实践

### 1. 安全最佳实践

- **镜像签名**: 所有生产镜像必须数字签名
- **漏洞扫描**: 集成到CI/CD流水线的自动扫描
- **最小基础镜像**: 使用最小化的基础镜像
- **非root用户**: 容器以非root用户运行

### 2. 存储管理实践

- **标签策略**: 使用语义化版本标签
- **自动清理**: 实施自动的旧镜像清理
- **存储分层**: 根据访问频率分级存储
- **备份策略**: 定期备份关键制品元数据

### 3. 访问控制策略

- **最小权限**: 按需授予最小必要权限
- **服务账户**: 为自动化流程使用服务账户
- **网络策略**: 限制注册表的网络访问
- **审计日志**: 记录所有注册表操作

## 运维管理

### 1. 日常运维任务

```yaml
daily_operations:
  health_checks:
    - service_status: 服务状态检查
    - storage_usage: 存储使用情况
    - replication_status: 复制状态检查
    - security_scan_status: 安全扫描状态

  maintenance_tasks:
    - garbage_collection: 垃圾回收
    - database_backup: 数据库备份
    - log_rotation: 日志轮转
    - certificate_renewal: 证书更新
```

### 2. 监控指标

```yaml
key_metrics:
  performance_metrics:
    - request_latency: 请求延迟
    - upload_download_speed: 上传下载速度
    - concurrent_connections: 并发连接数
    - cache_hit_rate: 缓存命中率

  capacity_metrics:
    - storage_usage: 存储使用量
    - repository_count: 仓库数量
    - artifact_count: 制品数量
    - tag_count: 标签数量

  security_metrics:
    - vulnerability_count: 漏洞数量
    - signed_artifact_ratio: 签名制品比例
    - blocked_uploads: 被阻止的上传
    - failed_scans: 失败的扫描
```

### 3. 灾备策略

```yaml
disaster_recovery:
  backup_strategy:
    frequency: daily
    retention: 30 days
    targets:
      - metadata: 元数据备份
      - configurations: 配置备份
      - critical_artifacts: 关键制品备份

  replication_strategy:
    cross_region: true
    async_replication: true
    failover_automation: true

  recovery_procedures:
    - data_restore: 数据恢复流程
    - service_restart: 服务重启流程
    - dns_failover: DNS故障转移
    - validation_check: 恢复验证检查
```

## 工具集成

### 注册表工具生态系统

```yaml
registry_tools:
  core_registries:
    - harbor: 企业级注册表
    - docker_registry: Docker注册表
    - jfrog_artifactory: Artifactory
    - nexus: Nexus Repository

  security_tools:
    - trivy: 漏洞扫描
    - cosign: 数字签名
    - notary: 内容信任
    - syft: SBOM生成

  ci_cd_integration:
    - github_actions: GitHub Actions
    - gitlab_ci: GitLab CI
    - jenkins: Jenkins
    - tekton: Tekton Pipelines

  monitoring_tools:
    - prometheus: 指标监控
    - grafana: 数据可视化
    - elk_stack: 日志分析
```

## 故障排除

### 常见问题诊断

1. **推送失败**: 检查认证、权限和网络连接
2. **拉取缓慢**: 优化网络配置和缓存策略
3. **扫描失败**: 验证扫描器配置和资源限制
4. **复制中断**: 检查网络连通性和配置同步

### 诊断命令

```bash
# 检查服务状态
kubectl get pods -n harbor
kubectl logs deployment/harbor-core -n harbor

# 检查存储状态
df -h /data
docker system df

# 测试API连接
curl -u admin:password https://harbor.example.com/api/v2.0/ping

# 检查漏洞扫描状态
curl -u admin:password https://harbor.example.com/api/v2.0/scanners
```

## 相关链接

- [Harbor文档](https://goharbor.io/docs/)
- [Docker Registry文档](https://docs.docker.com/registry/)
- [Cosign项目](https://github.com/sigstore/cosign)
- [Trivy漏洞扫描器](https://github.com/aquasecurity/trivy)
- [OCI分发规范](https://github.com/opencontainers/distribution-spec)
