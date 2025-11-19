#!/bin/sh
# ============================================
# AI Architect Platform - Docker 啟動腳本
# ============================================

set -e

echo "🚀 啟動 AI Architect Platform..."

# ============================================
# 環境變數檢查
# ============================================
echo "🔍 檢查環境變數..."

# 必要的環境變數
REQUIRED_VARS="NODE_ENV PORT"

for var in $REQUIRED_VARS; do
    if [ -z "$(eval echo \$$var)" ]; then
        echo "❌ 錯誤: 環境變數 $var 未設定"
        exit 1
    fi
done

echo "✅ 環境變數檢查完成"

# ============================================
# 目錄準備
# ============================================
echo "📁 準備目錄結構..."

# 確保必要目錄存在
mkdir -p /app/logs
mkdir -p /app/tmp
mkdir -p /app/artifacts/reports
mkdir -p /app/artifacts/backups

# 設定權限
chmod 755 /app/logs
chmod 755 /app/tmp
chmod 755 /app/artifacts

echo "✅ 目錄準備完成"

# ============================================
# 治理引擎初始化
# ============================================
if [ "$GOVERNANCE_ENGINE_ENABLED" = "true" ]; then
    echo "🤖 初始化治理引擎..."
    
    # 檢查治理配置
    if [ -f "/app/governance/config.json" ]; then
        echo "✅ 治理配置已找到"
    else
        echo "⚠️  警告: 治理配置檔案不存在，使用預設配置"
    fi
    
    # 初始化模組註冊表
    if [ -f "/app/registry/module-registry.json" ]; then
        echo "✅ 模組註冊表已載入"
    else
        echo "⚠️  警告: 模組註冊表不存在"
    fi
    
    echo "✅ 治理引擎初始化完成"
fi

# ============================================
# 健康檢查端點準備
# ============================================
echo "💓 準備健康檢查..."

# 創建健康檢查檔案
cat > /app/health.json << EOF
{
  "status": "starting",
  "timestamp": "$(date -Iseconds)",
  "version": "${VITE_APP_VERSION:-2.0.0}",
  "governance": {
    "enabled": ${GOVERNANCE_ENGINE_ENABLED:-true},
    "autoRepair": ${AUTO_REPAIR_ENABLED:-true}
  }
}
EOF

echo "✅ 健康檢查準備完成"

# ============================================
# 監控初始化
# ============================================
if [ "$METRICS_ENABLED" = "true" ]; then
    echo "📊 初始化監控..."
    
    # 準備監控目錄
    mkdir -p /app/monitoring
    
    # 創建監控配置
    cat > /app/monitoring/config.json << EOF
{
  "enabled": true,
  "port": ${METRICS_PORT:-9090},
  "path": "${METRICS_PATH:-/metrics}",
  "collectors": [
    "governance",
    "system",
    "application"
  ]
}
EOF
    
    echo "✅ 監控初始化完成"
fi

# ============================================
# 日誌配置
# ============================================
echo "📝 配置日誌..."

# 設定日誌等級
export LOG_LEVEL=${LOG_LEVEL:-info}
export LOG_FORMAT=${LOG_FORMAT:-json}

# 創建日誌配置
cat > /app/logging.json << EOF
{
  "level": "$LOG_LEVEL",
  "format": "$LOG_FORMAT",
  "outputs": ["console"],
  "governance": {
    "auditLog": true,
    "metricsLog": true
  }
}
EOF

echo "✅ 日誌配置完成"

# ============================================
# 自我修復檢查
# ============================================
if [ "$SELF_HEALING_ENABLED" = "true" ]; then
    echo "🔧 啟用自我修復機制..."
    
    # 創建自我修復配置
    cat > /app/self-healing.json << EOF
{
  "enabled": true,
  "intervals": {
    "healthCheck": 30000,
    "configValidation": 300000,
    "conflictDetection": 600000
  },
  "recovery": {
    "autoRestart": true,
    "maxRetries": 3,
    "backoffMultiplier": 2
  }
}
EOF
    
    echo "✅ 自我修復機制已啟用"
fi

# ============================================
# 網路檢查
# ============================================
echo "🌐 檢查網路連線..."

# 檢查 DNS 解析
if nslookup google.com > /dev/null 2>&1; then
    echo "✅ DNS 解析正常"
else
    echo "⚠️  警告: DNS 解析可能有問題"
fi

# ============================================
# 服務啟動前最後檢查
# ============================================
echo "🔍 啟動前最後檢查..."

# 檢查端口是否可用
if netstat -tuln | grep ":$PORT " > /dev/null 2>&1; then
    echo "❌ 錯誤: 端口 $PORT 已被佔用"
    exit 1
fi

# 檢查 Node.js 版本
NODE_VERSION=$(node --version)
echo "📦 Node.js 版本: $NODE_VERSION"

# 檢查記憶體
MEMORY_TOTAL=$(cat /proc/meminfo | grep MemTotal | awk '{print $2}')
MEMORY_MB=$((MEMORY_TOTAL / 1024))
echo "💾 可用記憶體: ${MEMORY_MB}MB"

if [ $MEMORY_MB -lt 512 ]; then
    echo "⚠️  警告: 記憶體可能不足 (建議至少 512MB)"
fi

echo "✅ 啟動前檢查完成"

# ============================================
# 啟動應用程式
# ============================================
echo "🎯 啟動 AI Architect Platform..."

# 更新健康檢查狀態
cat > /app/health.json << EOF
{
  "status": "running",
  "timestamp": "$(date -Iseconds)",
  "version": "${VITE_APP_VERSION:-2.0.0}",
  "port": $PORT,
  "governance": {
    "enabled": ${GOVERNANCE_ENGINE_ENABLED:-true},
    "autoRepair": ${AUTO_REPAIR_ENABLED:-true},
    "selfHealing": ${SELF_HEALING_ENABLED:-true}
  },
  "monitoring": {
    "enabled": ${METRICS_ENABLED:-true},
    "port": ${METRICS_PORT:-9090}
  }
}
EOF

# 啟動應用程式
if [ "$NODE_ENV" = "production" ]; then
    echo "🏭 生產模式啟動..."
    exec node dist/main.js
else
    echo "🔧 開發模式啟動..."
    exec npm run dev
fi