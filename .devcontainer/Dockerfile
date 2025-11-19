FROM mcr.microsoft.com/vscode/devcontainers/typescript-node:18

# 安装企业级开发工具链
RUN apt-get update && apt-get install -y \
    python3-pip \
    jq \
    curl \
    wget \
    git \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# 安装云原生工具链
RUN curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" \
    && install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl \
    && rm kubectl

# 安装Helm
RUN curl https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# 安装Trivy安全扫描工具
RUN curl -sfL https://raw.githubusercontent.com/aquasecurity/trivy/main/contrib/install.sh | sh -s -- -b /usr/local/bin

# 安装Cosign签名工具
RUN curl -LO https://github.com/sigstore/cosign/releases/latest/download/cosign-linux-amd64 \
    && mv cosign-linux-amd64 /usr/local/bin/cosign \
    && chmod +x /usr/local/bin/cosign

# 安装Syft SBOM生成工具
RUN curl -sSfL https://raw.githubusercontent.com/anchore/syft/main/install.sh | sh -s -- -b /usr/local/bin

# 安装OPA策略引擎
RUN curl -L -o /usr/local/bin/opa https://openpolicyagent.org/downloads/latest/opa_linux_amd64 \
    && chmod 755 /usr/local/bin/opa

# 安装Conftest策略测试工具
RUN curl -L https://github.com/open-policy-agent/conftest/releases/latest/download/conftest_linux_amd64.tar.gz | \
    tar xz -C /usr/local/bin

# 设置工作目录
WORKDIR /workspace

# 创建非root用户用于开发
RUN useradd -m -s /bin/bash developer && \
    usermod -aG docker developer

# 复制配置文件
COPY .devcontainer/requirements.txt /tmp/requirements.txt
RUN pip3 install -r /tmp/requirements.txt

# 设置权限
RUN chown -R developer:developer /workspace

# 切换到非root用户
USER developer

# 健康检查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1