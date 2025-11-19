#!/usr/bin/env node

/**
 * Secrets Configuration Manager
 * 環境變量和密鑰管理工具
 * 
 * 用途：
 * - 驗證必需的環境變量
 * - 生成安全的密鑰
 * - 檢查 OpenAI API 連接
 */

const crypto = require('crypto');
const https = require('https');

// ANSI 顏色代碼
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// 必需的環境變量
const REQUIRED_VARS = {
  OPENAI_API_KEY: {
    description: 'OpenAI API 密鑰',
    example: 'sk-proj-...',
    required: true,
    validate: (val) => val && val.startsWith('sk-')
  },
  OPENAI_BASE_URL: {
    description: 'OpenAI API 終結點',
    example: 'https://api.openai.com/v1',
    required: false,
    default: 'https://api.openai.com/v1',
    validate: (val) => val && val.startsWith('http')
  },
  OPENAI_MODEL: {
    description: 'OpenAI 模型名稱',
    example: 'o1-preview',
    required: false,
    default: 'gpt-4',
    validate: (val) => val && ['gpt-4', 'gpt-4-turbo', 'gpt-4o', 'o1-preview', 'o1-mini', 'gpt-3.5-turbo'].includes(val)
  },
  JWT_SECRET: {
    description: 'JWT 簽名密鑰',
    example: '<隨機字符串>',
    required: true,
    validate: (val) => val && val.length >= 32
  },
  ENCRYPTION_KEY: {
    description: '加密密鑰',
    example: '<32位隨機字符串>',
    required: true,
    validate: (val) => val && val.length >= 32
  }
};

// 可選的環境變量
const OPTIONAL_VARS = {
  GITHUB_TOKEN: {
    description: 'GitHub 個人訪問令牌',
    example: 'ghp_...'
  },
  DATABASE_URL: {
    description: '數據庫連接字符串',
    example: 'postgresql://user:pass@localhost:5432/db'
  },
  REDIS_URL: {
    description: 'Redis 連接字符串',
    example: 'redis://localhost:6379'
  }
};

/**
 * 打印帶顏色的消息
 */
function print(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`);
}

/**
 * 生成安全的隨機密鑰
 */
function generateSecureKey(length = 32) {
  return crypto.randomBytes(length).toString('base64');
}

/**
 * 生成 JWT 密鑰
 */
function generateJWTSecret(length = 64) {
  return crypto.randomBytes(length).toString('hex');
}

/**
 * 驗證環境變量
 */
function validateEnvironment() {
  print('\n🔍 驗證環境變量配置...', 'cyan');
  print('=' .repeat(60), 'cyan');
  
  let allValid = true;
  let missingRequired = [];
  let invalidVars = [];

  // 檢查必需的環境變量
  for (const [key, config] of Object.entries(REQUIRED_VARS)) {
    const value = process.env[key];
    
    if (!value && config.required) {
      print(`❌ ${key}: 缺失（必需）`, 'red');
      print(`   說明: ${config.description}`, 'yellow');
      print(`   範例: ${config.example}`, 'yellow');
      missingRequired.push(key);
      allValid = false;
    } else if (value) {
      if (config.validate && !config.validate(value)) {
        print(`⚠️  ${key}: 格式無效`, 'yellow');
        print(`   當前值: ${value.substring(0, 10)}...`, 'yellow');
        print(`   範例: ${config.example}`, 'yellow');
        invalidVars.push(key);
        allValid = false;
      } else {
        const displayValue = key.includes('KEY') || key.includes('SECRET') || key.includes('TOKEN')
          ? `${value.substring(0, 10)}...`
          : value;
        print(`✅ ${key}: ${displayValue}`, 'green');
      }
    } else if (config.default) {
      print(`ℹ️  ${key}: 使用默認值 (${config.default})`, 'blue');
    }
  }

  // 檢查可選的環境變量
  print('\n📋 可選配置:', 'cyan');
  for (const [key, config] of Object.entries(OPTIONAL_VARS)) {
    const value = process.env[key];
    
    if (value) {
      const displayValue = key.includes('KEY') || key.includes('SECRET') || key.includes('TOKEN')
        ? `${value.substring(0, 10)}...`
        : value;
      print(`✅ ${key}: ${displayValue}`, 'green');
    } else {
      print(`⚪ ${key}: 未設置（可選）`, 'yellow');
      print(`   說明: ${config.description}`, 'yellow');
    }
  }

  print('\n' + '='.repeat(60), 'cyan');
  
  if (allValid) {
    print('✅ 所有必需的環境變量已正確配置！', 'green');
    return true;
  } else {
    print('❌ 配置驗證失敗', 'red');
    
    if (missingRequired.length > 0) {
      print(`\n缺失的必需變量: ${missingRequired.join(', ')}`, 'red');
    }
    
    if (invalidVars.length > 0) {
      print(`格式無效的變量: ${invalidVars.join(', ')}`, 'yellow');
    }
    
    print('\n請參考 GITHUB_CODESPACES_SECRETS_GUIDE.md 進行配置', 'yellow');
    return false;
  }
}

/**
 * 測試 OpenAI API 連接
 */
async function testOpenAIConnection() {
  return new Promise((resolve, reject) => {
    const apiKey = process.env.OPENAI_API_KEY;
    
    if (!apiKey) {
      reject(new Error('OPENAI_API_KEY 未設置'));
      return;
    }

    print('\n🔌 測試 OpenAI API 連接...', 'cyan');
    print('=' .repeat(60), 'cyan');

    const options = {
      hostname: 'api.openai.com',
      port: 443,
      path: '/v1/models',
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 10000
    };

    const req = https.request(options, (res) => {
      let data = '';
      
      res.on('data', (chunk) => {
        data += chunk;
      });
      
      res.on('end', () => {
        if (res.statusCode === 200) {
          try {
            const response = JSON.parse(data);
            const models = response.data || [];
            
            print('✅ OpenAI API 連接成功！', 'green');
            print(`📊 可用模型數量: ${models.length}`, 'blue');
            
            // 檢查 GPT-5.1 (o1) 模型
            const o1Models = models.filter(m => m.id.includes('o1'));
            if (o1Models.length > 0) {
              print(`🎯 GPT-5.1 (o1) 模型可用:`, 'green');
              o1Models.forEach(m => print(`   - ${m.id}`, 'green'));
            } else {
              print('⚠️  未發現 o1 模型，請檢查帳戶權限', 'yellow');
            }
            
            // 檢查 GPT-4 模型
            const gpt4Models = models.filter(m => m.id.includes('gpt-4'));
            if (gpt4Models.length > 0) {
              print(`📦 GPT-4 系列模型:`, 'blue');
              gpt4Models.slice(0, 5).forEach(m => print(`   - ${m.id}`, 'blue'));
              if (gpt4Models.length > 5) {
                print(`   ... 還有 ${gpt4Models.length - 5} 個模型`, 'blue');
              }
            }
            
            resolve(true);
          } catch (error) {
            reject(new Error(`解析響應失敗: ${error.message}`));
          }
        } else if (res.statusCode === 401) {
          reject(new Error('API 密鑰無效或已過期'));
        } else if (res.statusCode === 429) {
          reject(new Error('API 速率限制，請稍後重試'));
        } else {
          reject(new Error(`API 請求失敗: ${res.statusCode} - ${data}`));
        }
      });
    });

    req.on('error', (error) => {
      reject(new Error(`網絡錯誤: ${error.message}`));
    });

    req.on('timeout', () => {
      req.destroy();
      reject(new Error('連接超時'));
    });

    req.end();
  });
}

/**
 * 生成配置助手
 */
function showConfigurationHelper() {
  print('\n🔧 配置助手', 'cyan');
  print('=' .repeat(60), 'cyan');
  
  print('\n生成安全密鑰:', 'yellow');
  print('─'.repeat(60), 'yellow');
  
  const encryptionKey = generateSecureKey(32);
  const jwtSecret = generateJWTSecret(64);
  
  print(`\n加密密鑰 (ENCRYPTION_KEY):`, 'green');
  print(encryptionKey, 'cyan');
  
  print(`\nJWT 密鑰 (JWT_SECRET):`, 'green');
  print(jwtSecret, 'cyan');
  
  print('\n\n配置步驟:', 'yellow');
  print('─'.repeat(60), 'yellow');
  print('1. 訪問 OpenAI 平台: https://platform.openai.com/api-keys', 'blue');
  print('2. 生成新的 API 密鑰', 'blue');
  print('3. 在 GitHub 倉庫設置中添加 Codespaces Secrets:', 'blue');
  print('   - OPENAI_API_KEY = <您的 API 密鑰>', 'blue');
  print('   - OPENAI_BASE_URL = https://api.openai.com/v1', 'blue');
  print('   - OPENAI_MODEL = o1-preview', 'blue');
  print(`   - ENCRYPTION_KEY = ${encryptionKey}`, 'blue');
  print(`   - JWT_SECRET = ${jwtSecret}`, 'blue');
  print('\n4. 重啟 Codespace 使配置生效', 'blue');
  print('\n詳細指南: GITHUB_CODESPACES_SECRETS_GUIDE.md', 'yellow');
}

/**
 * 主函數
 */
async function main() {
  const args = process.argv.slice(2);
  const command = args[0] || 'validate';

  print('\n🔐 Secrets Configuration Manager', 'cyan');
  print('環境變量和密鑰管理工具', 'cyan');
  
  switch (command) {
    case 'validate':
    case 'check':
      const isValid = validateEnvironment();
      
      if (isValid) {
        try {
          await testOpenAIConnection();
          print('\n' + '='.repeat(60), 'cyan');
          print('🎉 配置完成！系統已準備好連接到 GPT-5.1 環境', 'green');
          process.exit(0);
        } catch (error) {
          print('\n' + '='.repeat(60), 'cyan');
          print(`❌ OpenAI API 連接失敗: ${error.message}`, 'red');
          print('請檢查 API 密鑰和網絡連接', 'yellow');
          process.exit(1);
        }
      } else {
        process.exit(1);
      }
      break;

    case 'generate':
    case 'gen':
      showConfigurationHelper();
      break;

    case 'test':
      try {
        await testOpenAIConnection();
        process.exit(0);
      } catch (error) {
        print(`❌ 連接測試失敗: ${error.message}`, 'red');
        process.exit(1);
      }
      break;

    case 'help':
    case '--help':
    case '-h':
      print('\n用法:', 'yellow');
      print('  node secrets-manager.js [command]', 'blue');
      print('\n命令:', 'yellow');
      print('  validate, check  - 驗證環境變量配置（默認）', 'blue');
      print('  generate, gen    - 生成安全密鑰和配置指南', 'blue');
      print('  test             - 測試 OpenAI API 連接', 'blue');
      print('  help             - 顯示此幫助信息', 'blue');
      print('\n範例:', 'yellow');
      print('  node secrets-manager.js validate', 'cyan');
      print('  node secrets-manager.js generate', 'cyan');
      print('  node secrets-manager.js test', 'cyan');
      break;

    default:
      print(`❌ 未知命令: ${command}`, 'red');
      print('使用 "node secrets-manager.js help" 查看可用命令', 'yellow');
      process.exit(1);
  }
}

// 運行主函數
if (require.main === module) {
  main().catch((error) => {
    print(`\n❌ 錯誤: ${error.message}`, 'red');
    process.exit(1);
  });
}

module.exports = {
  validateEnvironment,
  testOpenAIConnection,
  generateSecureKey,
  generateJWTSecret
};
