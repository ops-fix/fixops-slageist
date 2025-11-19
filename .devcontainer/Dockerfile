FROM mcr.microsoft.com/vscode/devcontainers/typescript-node:18

# 安裝基礎工具（最小化安裝以加快構建速度）
RUN apt-get update && apt-get install -y \
    python3-pip \
    jq \
    curl \
    wget \
    git \
    unzip \
    && rm -rf /var/lib/apt/lists/*

# 只安裝關鍵的雲原生工具（kubectl 和 helm）
# 其他工具可以按需安裝，避免初始化時間過長
RUN curl -LO "https://dl.k8s.io/release/$(curl -L -s https://dl.k8s.io/release/stable.txt)/bin/linux/amd64/kubectl" \
    && install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl \
    && rm kubectl

# 安裝 Helm
RUN curl -fsSL https://raw.githubusercontent.com/helm/helm/main/scripts/get-helm-3 | bash

# 設置工作目錄
WORKDIR /workspace

# 複製並安裝 Python 依賴（如果存在）
COPY .devcontainer/requirements.txt /tmp/requirements.txt
RUN if [ -f /tmp/requirements.txt ]; then \
        pip3 install --no-cache-dir -r /tmp/requirements.txt; \
    else \
        echo "No requirements.txt found, skipping Python dependencies"; \
    fi

# 注意：其他安全工具（Trivy, Cosign, Syft, OPA, Conftest）
# 已移至 devcontainer features 或可按需安裝，以加快初始化速度

# 健康檢查
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
    CMD curl -f http://localhost:3000/health || exit 1