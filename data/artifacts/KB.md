# Artifacts 制品库 - 知识库文档

## 目录概述

`artifacts` 目录是 AI Architect Platform 的**构建产物和证据中心**，负责存储和管理所有构建制品、安全证明、审计日志和供应链证明文件。该目录确保完整的可追溯性（Traceability）和合规性（Compliance）。

### 核心功能
- **制品存储**: 保存编译后的二进制文件和构建产物
- **安全证明**: 存储数字签名和完整性证明文件（in-toto）
- **物料清单**: 维护软件组件清单（SBOM）
- **审计证据**: 记录构建过程和安全扫描结果
- **合规文档**: 生成和保存合规性报告

---

## 目录结构树

```
artifacts/
├── README.md                              # 制品管理指南文档
├── reports/                               # 报告和证据文件目录
│   ├── attestation.intoto.json            # 构建完整性证明（in-toto 格式）
│   ├── sbom.spdx.json                     # 软件物料清单（SPDX 格式）
│   ├── security-scan.json                 # 安全扫描报告（预计）
│   └── compliance-report.json             # 合规性报告（预计）
├── binaries/                              # 二进制制品目录（预计）
│   ├── ai-architect-platform-linux-amd64  # Linux AMD64 二进制文件
│   ├── ai-architect-platform-darwin-arm64 # macOS ARM64 二进制文件
│   └── checksums.txt                      # 校验和文件
├── docker/                                # Docker 镜像构建目录（预计）
│   ├── Dockerfile                         # Docker 镜像定义
│   ├── build-context.tar.gz               # 构建上下文压缩包
│   └── image-manifest.json                # 镜像清单文件
└── KB.md                                  # 本知识库文档
```

---

## 文件详细说明

### 1. README.md
**位置**: `/artifacts/README.md`  
**类型**: 文档文件  
**大小**: ~240 行  

#### 功能说明
- 提供制品目录的完整概览和使用指南
- 说明制品的类型和格式
- 阐述制品管理流程和最佳实践

#### 核心内容
- **目录结构**: 详细描述 artifacts 下的各个子目录用途
- **制品类型**: 
  - 软件物料清单（SBOM）- CycloneDX 格式
  - 数字签名和证明 - in-toto/SLSA 格式
  - 安全扫描报告 - Trivy 格式
- **制品流程**: 构建 → 安全验证 → 证明生成
- **安全实践**: 哈希验证、数字签名、访问控制等

#### 依赖关系
- 依赖于 syft（SBOM 生成工具）
- 依赖于 cosign（签名和证明工具）
- 依赖于 trivy（安全扫描工具）
- 依赖于 conftest（策略验证工具）

#### 重要配置
```bash
# SBOM 生成命令
syft . -o spdx-json > artifacts/reports/sbom.spdx.json

# 安全扫描命令
trivy fs --format json --output artifacts/reports/security-scan.json .

# 数字签名命令
cosign sign --key cosign.key artifacts/binaries/ai-architect-platform
```

---

### 2. reports/attestation.intoto.json
**位置**: `/artifacts/reports/attestation.intoto.json`  
**类型**: JSON 配置文件  
**大小**: ~14 行  
**格式**: in-toto Statement v1 / SLSA Provenance v1  

#### 功能说明
- 记录软件制品的构建来源和完整性证明
- 遵循 in-toto 和 SLSA 框架标准
- 提供供应链安全证明

#### 核心字段说明
```json
{
  "_type": "https://in-toto.io/Statement/v1",      // 证明类型标识
  "subject": [],                                    // 被证明的制品（可包含多个）
  "predicateType": "https://slsa.dev/provenance/v1", // 谓词类型（来源证明）
  "predicate": {
    "buildType": "stub",                           // 构建类型（示例）
    "builder": {
      "id": "https://example.com/builder"          // 构建器标识
    },
    "metadata": {
      "buildInvocationId": "stub-0001"             // 构建调用 ID
    }
  }
}
```

#### 使用场景
- **供应链完整性证明**: 证明制品来源合法
- **构建过程溯源**: 记录谁、什么时候、在哪里构建了制品
- **安全合规**: 满足 SLSA framework 的要求
- **签名验证**: 与 cosign 配合进行数字签名验证

#### 依赖关系
- 由 cosign 工具生成
- 需要与二进制制品关联
- 通常与 SBOM 配合使用

#### 关键配置
```bash
# 生成证明命令
cosign attest --predicate artifacts/reports/sbom.spdx.json artifacts/binaries/ai-architect-platform

# 验证证明命令
cosign verify-attestation --key cosign.pub artifacts/binaries/ai-architect-platform
```

---

### 3. reports/sbom.spdx.json
**位置**: `/artifacts/reports/sbom.spdx.json`  
**类型**: JSON 数据文件  
**大小**: ~12 行（当前为空模板）  
**格式**: SPDX 2.3 标准  

#### 功能说明
- 记录软件制品的所有依赖组件和许可证信息
- 提供完整的软件物料清单（Software Bill of Materials）
- 用于安全审计和许可证合规检查

#### 核心字段说明
```json
{
  "spdxVersion": "SPDX-2.3",                       // SPDX 版本号
  "dataLicense": "CC0-1.0",                        // 文档许可证
  "SPDXID": "SPDXRef-DOCUMENT",                   // 文档标识
  "name": "sample-sbom",                           // 制品名称
  "documentNamespace": "http://spdx.org/...",     // 文档命名空间（唯一标识）
  "creationInfo": {
    "created": "2025-01-01T00:00:00Z",            // 创建时间
    "creators": ["Tool: sample-generator"]        // 创建工具
  },
  "packages": []                                   // 依赖组件列表
}
```

#### 使用场景
- **供应链管理**: 追踪所有依赖库和版本
- **安全审计**: 识别已知的安全漏洞
- **许可证合规**: 验证开源许可证合规性
- **法律合规**: 满足法规要求的透明度要求
- **依赖更新**: 版本管理和更新追踪

#### 依赖关系
- 由 syft 工具自动生成
- 基于项目的依赖树生成
- 通常在 CI/CD 流程中自动创建

#### 关键配置
```bash
# SBOM 生成命令
syft . -o spdx-json > artifacts/reports/sbom.spdx.json

# SBOM 验证命令
syft . --format spdx-json | jq '.packages[]' | head -10

# 与证明关联
cosign attest --predicate artifacts/reports/sbom.spdx.json artifacts/binaries/ai-architect-platform
```

#### 预期的组件示例
```json
"packages": [
  {
    "name": "react",
    "version": "18.3.1",
    "SPDXID": "SPDXRef-Package-react",
    "downloadLocation": "https://registry.npmjs.org/react/-/react-18.3.1.tgz",
    "filesAnalyzed": false,
    "licenseDeclared": "MIT",
    "licenseConcluded": "MIT"
  },
  // ... 更多组件
]
```

---

## 制品管理流程

### 流程阶段

#### 1. 构建阶段 (Build Phase)
```bash
# 生成SBOM - 软件物料清单
syft . -o spdx-json > artifacts/reports/sbom.spdx.json

# 构建二进制文件
npm run build:binary

# 生成校验和 - 完整性保证
sha256sum artifacts/binaries/* > artifacts/binaries/checksums.txt
```

**责任**: CI/CD 构建任务  
**输出**: SBOM、二进制文件、校验和文件

---

#### 2. 安全验证阶段 (Security Verification Phase)
```bash
# 安全漏洞扫描
trivy fs --format json --output artifacts/reports/security-scan.json .

# 策略验证 - 确保代码符合策略
conftest test manifests/ -o json > artifacts/reports/policy-validation.json
```

**责任**: 安全扫描任务  
**输出**: 安全扫描报告、策略验证报告

---

#### 3. 证明生成阶段 (Provenance Generation Phase)
```bash
# 数字签名 - 确保制品来源合法
cosign sign --key cosign.key artifacts/binaries/ai-architect-platform

# 生成 in-toto 证明 - SLSA framework 证明
cosign attest --predicate artifacts/reports/sbom.spdx.json artifacts/binaries/ai-architect-platform
```

**责任**: 签名和证明任务  
**输出**: 数字签名、in-toto 证明

---

### 验证流程

#### 完整性验证
```bash
# 验证校验和
sha256sum -c artifacts/binaries/checksums.txt

# 验证 SBOM 完整性
echo "$(cat artifacts/reports/sbom.spdx.json | jq -r '.packages[].purl')" | sha256sum
```

#### 数字签名验证
```bash
# 验证二进制签名
cosign verify --key cosign.pub artifacts/binaries/ai-architect-platform

# 验证证明签名
cosign verify-attestation --key cosign.pub artifacts/binaries/ai-architect-platform
```

---

## 制品生命周期管理

```
[创建] → [验证] → [签名] → [存储] → [分发] → [使用] → [审计]
  ↓       ↓       ↓       ↓       ↓       ↓       ↓
 编译   扫描    签名    访问    加密    跟踪   清理
 SBOM   策略   证明    控制   传输    日志   过期
```

### 创建阶段 (Creation)
- 代码编译和构建
- 依赖分析和 SBOM 生成
- 安全扫描和验证
- 数字签名和证明

**输出**: SBOM、二进制文件、签名、证明

---

### 存储阶段 (Storage)
- 安全存储和访问控制
- 版本管理和保留策略
- 完整性验证和审计
- 备份和恢复机制

**保证**: 数据安全、可追踪、可恢复

---

### 分发阶段 (Distribution)
- 安全传输和加密
- 访问控制和权限管理
- 使用跟踪和审计
- 过期和撤销管理

**保证**: 安全传输、权限隔离、完整审计

---

## 关键配置说明

### 环境变量
```bash
# cosign 密钥位置
COSIGN_KEY=/path/to/cosign.key
COSIGN_PASSWORD=<your-password>

# 构建标识
BUILD_ID=${GITHUB_RUN_ID}
COMMIT_SHA=${GITHUB_SHA}
BUILD_TIMESTAMP=$(date -u +'%Y-%m-%dT%H:%M:%SZ')

# 扫描配置
SCANNER_TYPE=trivy
SEVERITY_THRESHOLD=HIGH
```

### 工具配置

#### syft 配置（SBOM 生成）
```bash
syft \
  --file=/tmp/sbom.json \           # 输出文件
  --output=spdx-json \              # 输出格式
  --catalog-file=/path/to/project   # 扫描路径
```

#### cosign 配置（签名和证明）
```bash
# 签名配置
cosign sign \
  --key="${COSIGN_KEY}" \
  --upload=true \
  "${REGISTRY}/${IMAGE}:${TAG}"

# 证明配置
cosign attest \
  --predicate=<predicate-file> \
  --type=<predicate-type> \
  --key="${COSIGN_KEY}" \
  "${REGISTRY}/${IMAGE}:${TAG}"
```

#### trivy 配置（安全扫描）
```bash
trivy \
  filesystem \
  --format=json \
  --output=/tmp/security-scan.json \
  --severity=CRITICAL,HIGH,MEDIUM \
  /path/to/project
```

---

## 安全最佳实践

### 1. 访问控制
- **原则**: 最小权限原则（Principle of Least Privilege）
- **实现**:
  - 只有授权的 CI/CD 系统可以生成和修改制品
  - 只有授权的人员可以访问签名密钥
  - 制品存储使用角色基访问控制（RBAC）

```yaml
# 示例权限配置
apiVersion: v1
kind: Secret
metadata:
  name: artifact-access
type: Opaque
data:
  access-key: <base64-encoded>
  secret-key: <base64-encoded>
```

### 2. 数据加密
- **传输层**: 使用 HTTPS/TLS 加密
- **存储层**: 使用 GPG 或其他加密工具

```bash
# 加密敏感制品
gpg --encrypt --recipient security@ai-architect-platform.com artifacts/reports/security-scan.json

# 解密制品
gpg --decrypt artifacts/reports/security-scan.json.gpg > artifacts/reports/security-scan.json
```

### 3. 完整性保护
- **哈希验证**: 所有制品都有 SHA256 校验和
- **数字签名**: 所有关键制品都有 cosign 签名
- **证明记录**: 所有制品都有 in-toto 证明

### 4. 审计追踪
- 记录所有制品操作（创建、修改、访问、删除）
- 保存完整的审计日志
- 定期审计报告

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

---

## 监控和指标

### 核心指标
- **构建成功率**: 成功构建数 / 总构建数
- **安全扫描通过率**: 通过扫描的制品 / 总制品数
- **证明生成成功率**: 成功生成证明 / 总制品数
- **存储使用情况**: 制品存储占用空间
- **制品清理率**: 已清理过期制品 / 过期制品总数

### 警报规则
- 构建失败连续 3 次
- 安全扫描发现 CRITICAL 级别漏洞
- 证明验证失败
- 存储使用超过 80% 阈值
- 异常的制品访问模式

---

## 常见操作

### 添加新的制品类型
```bash
# 1. 确定制品格式和标准
# 2. 更新 README.md 文档
# 3. 修改 CI/CD 流程以生成新制品
# 4. 添加验证规则
# 5. 更新本 KB 文档
```

### 清理过期制品
```bash
# 定期清理规则
- 保留最近 10 个版本
- 删除 30 天前的临时制品
- 删除 1 年前的完整备份

# 清理脚本
find artifacts/ -type f -mtime +365 -delete
find artifacts/ -name "*.tmp" -delete
```

### 恢复制品
```bash
# 从备份恢复
aws s3 cp s3://backup-bucket/artifacts/ artifacts/ --recursive

# 验证恢复的制品
sha256sum -c artifacts/binaries/checksums.txt

# 验证签名
cosign verify --key cosign.pub artifacts/binaries/ai-architect-platform
```

---

## 集成指南

### GitHub Actions 集成
```yaml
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

### GitLab CI 集成
```yaml
generate_artifacts:
  script:
    - npm run build
    - syft . -o spdx-json > artifacts/reports/sbom.spdx.json
    - cosign sign --key $COSIGN_KEY dist/
  artifacts:
    paths:
      - artifacts/
```

---

## 故障排除

### 常见问题

**Q: SBOM 生成失败？**
```bash
# 检查 syft 是否安装
syft --version

# 检查项目路径
ls -la

# 重新生成
syft . -o spdx-json -v
```

**Q: 签名验证失败？**
```bash
# 检查密钥文件
ls -la cosign.key cosign.pub

# 验证密钥格式
cosign public-key --key cosign.key

# 重新签名
cosign sign --key cosign.key <artifact>
```

**Q: 校验和不匹配？**
```bash
# 重新生成校验和
sha256sum artifacts/binaries/* > artifacts/binaries/checksums.txt

# 验证文件完整性
sha256sum -c artifacts/binaries/checksums.txt
```

---

## 相关文档和工具

### 标准和框架
- [SPDX 标准](https://spdx.dev/)
- [in-toto 框架](https://in-toto.io/)
- [SLSA 框架](https://slsa.dev/)
- [CycloneDX 标准](https://cyclonedx.org/)

### 工具链
- [syft](https://github.com/anchore/syft) - SBOM 生成
- [cosign](https://github.com/sigstore/cosign) - 签名和证明
- [trivy](https://github.com/aquasecurity/trivy) - 安全扫描
- [conftest](https://www.conftest.dev/) - 策略验证

### 相关目录
- `/automation-config/` - 自动化配置
- `/automation-data/` - 自动化数据
- `/.github/workflows/` - CI/CD 工作流

---

## 联系和支持

如有制品管理问题，请联系：
- **构建问题**: build-support@ai-architect-platform.com
- **安全问题**: security@ai-architect-platform.com
- **合规问题**: compliance@ai-architect-platform.com

---

*知识库最后更新: 2025年11月3日*  
*版本: 1.0*
