# 制品与证据存储中心

## 🎯 概述
本目录包含 AI Architect Platform 的所有构建制品、安全证据、审计日志和供应链证明文件，确保完整的可追溯性和合规性。

## 📁 目录结构
```
artifacts/
├── reports/                      # 报告和证据文件
│   ├── sbom.spdx.json           # 软件物料清单
│   ├── attestation.intoto.json  # 完整性证明
│   ├── security-scan.json       # 安全扫描报告
│   └── compliance-report.json   # 合规性报告
├── binaries/                    # 构建制品
│   ├── ai-architect-platform-linux-amd64
│   ├── ai-architect-platform-darwin-arm64
│   └── checksums.txt           # 校验和文件
├── docker/                     # Docker 镜像
│   ├── Dockerfile
│   ├── build-context.tar.gz
│   └── image-manifest.json
└── README.md                   # 本文档
```

## 🔧 核心制品类型

### 1. 软件物料清单 (SBOM)
```json
{
  "bomFormat": "CycloneDX",
  "specVersion": "1.4",
  "serialNumber": "urn:uuid:...",
  "components": [
    {
      "type": "library",
      "name": "react",
      "version": "18.3.1",
      "purl": "pkg:npm/react@18.3.1"
    }
  ]
}
```

### 2. 数字签名和证明
```json
{
  "_type": "https://in-toto.io/Statement/v0.1",
  "subject": [
    {
      "name": "ai-architect-platform",
      "digest": {"sha256": "..."}
    }
  ],
  "predicateType": "https://slsa.dev/provenance/v0.2"
}
```

### 3. 安全扫描报告
```json
{
  "scan_type": "vulnerability",
  "scanner": "trivy",
  "results": [
    {
      "target": "Dockerfile",
      "vulnerabilities": [],
      "severity_counts": {"CRITICAL": 0, "HIGH": 0}
    }
  ]
}
```

## 🚀 制品管理流程

### 1. 构建阶段
```bash
# 生成 SBOM
syft . -o spdx-json > artifacts/reports/sbom.spdx.json

# 构建二进制文件
npm run build:binary

# 生成校验和
sha256sum artifacts/binaries/* > artifacts/binaries/checksums.txt
```

### 2. 安全验证阶段
```bash
# 安全扫描
trivy fs --format json --output artifacts/reports/security-scan.json .

# 策略验证
conftest test manifests/ -o json > artifacts/reports/policy-validation.json
```

### 3. 证明生成阶段
```bash
# 数字签名
cosign sign --key cosign.key artifacts/binaries/ai-architect-platform

# 生成证明
cosign attest --predicate artifacts/reports/sbom.spdx.json artifacts/binaries/ai-architect-platform
```

## 🔒 完整性保护

### 哈希验证
```bash
# 验证校验和
sha256sum -c artifacts/binaries/checksums.txt

# 验证 SBOM 完整性
echo "$(cat artifacts/reports/sbom.spdx.json | jq -r '.components[].purl')" | sha256sum
```

### 数字签名验证
```bash
# 验证二进制签名
cosign verify --key cosign.pub artifacts/binaries/ai-architect-platform

# 验证证明签名
cosign verify-attestation --key cosign.pub artifacts/binaries/ai-architect-platform
```

## 📊 制品生命周期

### 创建阶段
- 代码编译和构建
- 依赖分析和 SBOM 生成
- 安全扫描和验证
- 数字签名和证明

### 存储阶段
- 安全存储和访问控制
- 版本管理和保留策略
- 完整性验证和审计
- 备份和恢复机制

### 分发阶段
- 安全传输和加密
- 访问控制和权限管理
- 使用跟踪和审计
- 过期和撤销管理

## 🔄 自动化流程

### CI/CD 集成
```yaml
# GitHub Actions 工作流示例
- name: Generate Artifacts
  run: |
    npm run build
    syft . -o spdx-json > artifacts/reports/sbom.spdx.json
    cosign sign --key ${{ secrets.COSIGN_KEY }} dist/

- name: Upload Artifacts
  uses: actions/upload-artifact@v4
  with:
    name: build-artifacts
    path: artifacts/
```

### 证据收集
```yaml
- name: Collect Evidence
  run: |
    # 收集构建证据
    echo "BUILD_ID=$GITHUB_RUN_ID" >> artifacts/reports/build-evidence.env
    echo "COMMIT_SHA=$GITHUB_SHA" >> artifacts/reports/build-evidence.env
    
    # 生成证明文件
    cosign attest --predicate artifacts/reports/sbom.spdx.json --type spdx dist/
```

## 🛡️ 安全要求

### 访问控制
```yaml
# 制品存储权限
apiVersion: v1
kind: Secret
metadata:
  name: artifact-access
type: Opaque
data:
  access-key: <base64-encoded>
  secret-key: <base64-encoded>
```

### 加密保护
```bash
# 加密敏感制品
gpg --encrypt --recipient security@ai-architect-platform.com artifacts/reports/security-scan.json

# 解密制品
gpg --decrypt artifacts/reports/security-scan.json.gpg > artifacts/reports/security-scan.json
```

## 📈 监控和审计

### 制品指标
- 构建成功率
- 安全扫描通过率
- 证明生成成功率
- 存储使用情况

### 审计日志
```json
{
  "timestamp": "2025-10-15T10:30:00Z",
  "action": "artifact_upload",
  "user": "github-actions",
  "artifact": "ai-architect-platform-v2.0.0",
  "hash": "sha256:...",
  "signature_verified": true
}
```

## 🌟 最佳实践

### 制品管理
- 使用不可变制品
- 实现完整的可追溯性
- 定期清理过期制品
- 备份关键证据文件

### 安全实践
- 强制数字签名验证
- 实现访问控制列表
- 加密存储敏感数据
- 定期安全审计

## 📞 支持

如有制品管理问题，请联系：
- **构建问题**: build-support@ai-architect-platform.com
- **安全问题**: security@ai-architect-platform.com
- **合规问题**: compliance@ai-architect-platform.com

---
*最后更新: 2025年10月*