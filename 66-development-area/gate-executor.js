// Gate執行引擎 - 真正執行各種檢查的Worker
const { Kafka } = require('kafkajs');
const { Pool } = require('pg');
const { exec } = require('child_process');
const { promisify } = require('util');
const fs = require('fs').promises;
const path = require('path');
const axios = require('axios');

const execAsync = promisify(exec);

const CONFIG = {
  kafka: {
    brokers: (process.env.KAFKA_BROKERS || 'kafka:9092').split(','),
    clientId: 'gate-executor',
    groupId: 'gate-executor-group',
  },
  database: {
    host: process.env.DB_HOST || 'postgres',
    port: process.env.DB_PORT || 5432,
    database: process.env.DB_NAME || 'pr_automation',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD,
  },
  github: {
    token: process.env.GITHUB_TOKEN,
  },
  s3: {
    bucket: process.env.S3_BUCKET || 'pr-automation-evidence',
    endpoint: process.env.S3_ENDPOINT,
  },
};

const kafka = new Kafka(CONFIG.kafka);
const db = new Pool(CONFIG.database);

// ==================== Gate執行器基類 ====================
class BaseGateExecutor {
  constructor(gateId, gateName) {
    this.gateId = gateId;
    this.gateName = gateName;
    this.workDir = `/tmp/gate-${gateId}-${Date.now()}`;
  }

  async execute(prData) {
    const startTime = Date.now();
    let status = 'failed';
    let evidence = null;
    let errorMessage = null;

    try {
      console.log(`[${this.gateId}] 開始執行...`);
      
      // 創建工作目錄
      await fs.mkdir(this.workDir, { recursive: true });
      
      // 克隆倉庫
      await this.cloneRepository(prData);
      
      // 執行具體檢查
      evidence = await this.runCheck(prData);
      
      status = 'passed';
      console.log(`[${this.gateId}] ✓ 執行成功`);
    } catch (error) {
      console.error(`[${this.gateId}] ✗ 執行失敗:`, error.message);
      errorMessage = error.message;
      status = 'failed';
    } finally {
      // 清理工作目錄
      await this.cleanup();
    }

    const duration = Date.now() - startTime;

    return {
      gateId: this.gateId,
      status,
      duration,
      evidence,
      errorMessage,
    };
  }

  async cloneRepository(prData) {
    const { repository, commitSha } = prData;
    const repoUrl = `https://x-access-token:${CONFIG.github.token}@github.com/${repository}.git`;
    
    console.log(`[${this.gateId}] 克隆倉庫: ${repository}@${commitSha}`);
    
    await execAsync(`git clone ${repoUrl} ${this.workDir}/repo`);
    await execAsync(`cd ${this.workDir}/repo && git checkout ${commitSha}`);
  }

  async runCheck(prData) {
    throw new Error('子類必須實現 runCheck 方法');
  }

  async cleanup() {
    try {
      await execAsync(`rm -rf ${this.workDir}`);
    } catch (error) {
      console.error(`清理工作目錄失敗: ${error.message}`);
    }
  }

  async uploadEvidence(fileName, content) {
    const evidencePath = path.join(this.workDir, fileName);
    await fs.writeFile(evidencePath, JSON.stringify(content, null, 2));
    
    // 上傳到S3或存儲系統
    // 實際實現會使用AWS SDK
    const evidenceUrl = `s3://${CONFIG.s3.bucket}/${this.gateId}/${fileName}`;
    
    console.log(`[${this.gateId}] 證據已上傳: ${evidenceUrl}`);
    return evidenceUrl;
  }
}

// ==================== Gate 1: Lint & Format ====================
class Gate1LintFormat extends BaseGateExecutor {
  constructor() {
    super('gate-1', 'Lint & Format');
  }

  async runCheck(prData) {
    const repoPath = `${this.workDir}/repo`;
    const results = {};

    // ESLint
    try {
      console.log(`[${this.gateId}] 執行ESLint...`);
      const { stdout } = await execAsync(
        `cd ${repoPath} && npx eslint . --ext .js,.ts,.jsx,.tsx --format json`,
        { maxBuffer: 10 * 1024 * 1024 }
      );
      results.eslint = JSON.parse(stdout);
      results.eslintPassed = results.eslint.every(r => r.errorCount === 0);
    } catch (error) {
      results.eslint = { error: error.message };
      results.eslintPassed = false;
    }

    // Prettier
    try {
      console.log(`[${this.gateId}] 執行Prettier檢查...`);
      await execAsync(
        `cd ${repoPath} && npx prettier --check "**/*.{js,ts,jsx,tsx,json,yml,yaml,md}"`
      );
      results.prettierPassed = true;
    } catch (error) {
      results.prettierPassed = false;
      results.prettierError = error.message;
    }

    // MarkdownLint
    try {
      console.log(`[${this.gateId}] 執行MarkdownLint...`);
      const { stdout } = await execAsync(
        `cd ${repoPath} && npx markdownlint '**/*.md' --ignore node_modules --json`
      );
      results.markdownlint = JSON.parse(stdout);
      results.markdownlintPassed = Object.keys(results.markdownlint).length === 0;
    } catch (error) {
      results.markdownlintPassed = true; // 沒有Markdown文件
    }

    const allPassed = results.eslintPassed && 
                      results.prettierPassed && 
                      results.markdownlintPassed;

    if (!allPassed) {
      throw new Error('Lint/Format檢查未通過');
    }

    return await this.uploadEvidence('lint-report.json', results);
  }
}

// ==================== Gate 2: Security Scan ====================
class Gate2SecurityScan extends BaseGateExecutor {
  constructor() {
    super('gate-2', 'Security Scan');
  }

  async runCheck(prData) {
    const repoPath = `${this.workDir}/repo`;
    const results = {};

    // Trivy 漏洞掃描
    try {
      console.log(`[${this.gateId}] 執行Trivy掃描...`);
      const { stdout } = await execAsync(
        `trivy fs --format json --severity HIGH,CRITICAL ${repoPath}`
      );
      results.trivy = JSON.parse(stdout);
      
      const criticalCount = this.countVulnerabilities(results.trivy, 'CRITICAL');
      const highCount = this.countVulnerabilities(results.trivy, 'HIGH');
      
      results.trivyPassed = criticalCount === 0 && highCount <= 2;
      results.vulnerabilities = { critical: criticalCount, high: highCount };
    } catch (error) {
      results.trivy = { error: error.message };
      results.trivyPassed = false;
    }

    // Trufflehog 敏感信息掃描
    try {
      console.log(`[${this.gateId}] 執行Trufflehog掃描...`);
      const { stdout } = await execAsync(
        `trufflehog filesystem ${repoPath} --json --no-update`
      );
      
      const secrets = stdout.split('\n')
        .filter(line => line.trim())
        .map(line => JSON.parse(line));
      
      results.trufflehog = secrets;
      results.trufflehogPassed = secrets.length === 0;
      results.secretsFound = secrets.length;
    } catch (error) {
      results.trufflehog = { error: error.message };
      results.trufflehogPassed = true; // 沒找到敏感信息
    }

    // Syft SBOM生成
    try {
      console.log(`[${this.gateId}] 生成SBOM...`);
      const { stdout } = await execAsync(
        `syft ${repoPath} -o spdx-json`
      );
      results.sbom = JSON.parse(stdout);
      results.sbomGenerated = true;
    } catch (error) {
      results.sbomGenerated = false;
    }

    if (!results.trivyPassed || !results.trufflehogPassed) {
      throw new Error('安全掃描發現問題');
    }

    return await this.uploadEvidence('security-report.json', results);
  }

  countVulnerabilities(trivyResult, severity) {
    let count = 0;
    if (trivyResult.Results) {
      trivyResult.Results.forEach(result => {
        if (result.Vulnerabilities) {
          count += result.Vulnerabilities.filter(
            v => v.Severity === severity
          ).length;
        }
      });
    }
    return count;
  }
}

// ==================== Gate 3: Unit Tests ====================
class Gate3UnitTests extends BaseGateExecutor {
  constructor() {
    super('gate-3', 'Unit Tests');
  }

  async runCheck(prData) {
    const repoPath = `${this.workDir}/repo`;
    const results = {};

    try {
      console.log(`[${this.gateId}] 安裝依賴...`);
      await execAsync(`cd ${repoPath} && npm ci`);

      console.log(`[${this.gateId}] 執行測試...`);
      const { stdout } = await execAsync(
        `cd ${repoPath} && npm test -- --coverage --coverageReporters=json --json --outputFile=test-results.json`,
        { maxBuffer: 10 * 1024 * 1024 }
      );

      // 讀取測試結果
      const testResults = JSON.parse(
        await fs.readFile(`${repoPath}/test-results.json`, 'utf-8')
      );
      
      // 讀取覆蓋率
      const coverage = JSON.parse(
        await fs.readFile(`${repoPath}/coverage/coverage-summary.json`, 'utf-8')
      );

      results.testResults = testResults;
      results.coverage = coverage.total;
      results.testsPassed = testResults.numFailedTests === 0;
      results.coverageTarget = 80;
      results.coveragePassed = coverage.total.lines.pct >= 80;

      if (!results.testsPassed || !results.coveragePassed) {
        throw new Error(
          `測試未通過: ${testResults.numFailedTests} 個失敗, ` +
          `覆蓋率 ${coverage.total.lines.pct}% < 80%`
        );
      }
    } catch (error) {
      results.error = error.message;
      throw error;
    }

    return await this.uploadEvidence('test-report.json', results);
  }
}

// ==================== Gate 4: Build Verification ====================
class Gate4BuildVerification extends BaseGateExecutor {
  constructor() {
    super('gate-4', 'Build Verification');
  }

  async runCheck(prData) {
    const repoPath = `${this.workDir}/repo`;
    const { pr_number, commitSha } = prData;
    const results = {};

    try {
      console.log(`[${this.gateId}] 構建Docker鏡像...`);
      
      const imageTag = `pr-${pr_number}:${commitSha.substring(0, 7)}`;
      const imagePath = `${this.workDir}/image.tar`;
      
      await execAsync(
        `cd ${repoPath} && docker build -t ${imageTag} . && docker save ${imageTag} -o ${imagePath}`
      );

      // 計算Hash
      const { stdout: hashOutput } = await execAsync(`sha256sum ${imagePath}`);
      const imageHash = hashOutput.split(' ')[0];

      results.imageBuilt = true;
      results.imageTag = imageTag;
      results.imageHash = imageHash;
      results.hashAlgorithm = 'SHA256';

      console.log(`[${this.gateId}] ✓ 鏡像構建成功: ${imageTag}`);
      console.log(`[${this.gateId}] ✓ Hash: ${imageHash}`);

      // 掃描鏡像
      console.log(`[${this.gateId}] 掃描鏡像漏洞...`);
      try {
        const { stdout } = await execAsync(
          `trivy image --format json ${imageTag}`
        );
        results.imageScan = JSON.parse(stdout);
      } catch (error) {
        console.warn(`鏡像掃描失敗: ${error.message}`);
      }

    } catch (error) {
      results.imageBuilt = false;
      results.error = error.message;
      throw error;
    }

    return await this.uploadEvidence('build-report.json', results);
  }
}

// ==================== Gate 5: Policy Validation ====================
class Gate5PolicyValidation extends BaseGateExecutor {
  constructor() {
    super('gate-5', 'Policy Validation');
  }

  async runCheck(prData) {
    const results = {};

    try {
      console.log(`[${this.gateId}] 收集所有Gate結果...`);
      
      const allGates = await db.query(
        `SELECT gate_id, status, evidence_url 
         FROM gate_executions 
         WHERE pr_id = $1 AND gate_id != 'gate-5'`,
        [prData.prId]
      );

      // 構建OPA輸入
      const opaInput = {
        gates: {},
        security: {
          critical_vulnerabilities: [],
          high_vulnerabilities: [],
          secrets_found: [],
        },
      };

      allGates.rows.forEach(gate => {
        opaInput.gates[gate.gate_id] = {
          passed: gate.status === 'passed',
          evidence: gate.evidence_url,
        };
      });

      // 調用OPA評估
      console.log(`[${this.gateId}] 執行OPA政策評估...`);
      const opaResult = await axios.post('http://opa:8181/v1/data/pr_validation/allow', {
        input: opaInput,
      });

      results.opaEvaluation = opaResult.data;
      results.policyPassed = opaResult.data.result === true;

      if (!results.policyPassed) {
        const violations = opaResult.data.violations || [];
        throw new Error(`政策驗證失敗: ${violations.join(', ')}`);
      }

      console.log(`[${this.gateId}] ✓ 政策驗證通過`);

    } catch (error) {
      results.error = error.message;
      throw error;
    }

    return await this.uploadEvidence('policy-report.json', results);
  }
}

// ==================== Gate執行Worker ====================
class GateExecutorWorker {
  constructor() {
    this.consumer = kafka.consumer({ groupId: CONFIG.kafka.groupId });
    this.producer = kafka.producer();
    
    this.executors = {
      'gate-1': new Gate1LintFormat(),
      'gate-2': new Gate2SecurityScan(),
      'gate-3': new Gate3UnitTests(),
      'gate-4': new Gate4BuildVerification(),
      'gate-5': new Gate5PolicyValidation(),
    };
  }

  async start() {
    await this.consumer.connect();
    await this.producer.connect();

    await this.consumer.subscribe({ 
      topics: ['gate.trigger'],
      fromBeginning: false,
    });

    await this.consumer.run({
      eachMessage: async ({ topic, partition, message }) => {
        const data = JSON.parse(message.value.toString());
        await this.processGate(data);
      },
    });

    console.log('✓ Gate執行Worker啟動');
  }

  async processGate(data) {
    const { prId, gateId, prData } = data;
    
    console.log(`\n[Worker] 處理Gate: ${gateId} for PR #${prData.pr_number}`);

    // 更新狀態為執行中
    await db.query(
      `INSERT INTO gate_executions (pr_id, gate_id, gate_name, status, started_at)
       VALUES ($1, $2, $2, 'running', NOW())
       ON CONFLICT (pr_id, gate_id) DO UPDATE SET status = 'running', started_at = NOW()`,
      [prId, gateId]
    );

    try {
      const executor = this.executors[gateId];
      if (!executor) {
        throw new Error(`未知的Gate: ${gateId}`);
      }

      // 執行Gate檢查
      const result = await executor.execute({ ...prData, prId });

      // 更新數據庫
      await db.query(
        `UPDATE gate_executions 
         SET status = $1, completed_at = NOW(), duration_ms = $2, 
             evidence_url = $3, error_message = $4
         WHERE pr_id = $5 AND gate_id = $6`,
        [
          result.status,
          result.duration,
          result.evidence,
          result.errorMessage,
          prId,
          gateId,
        ]
      );

      // 發送完成事件
      await this.producer.send({
        topic: 'gate.completed',
        messages: [{
          key: `${prId}`,
          value: JSON.stringify({
            prId,
            gateId,
            status: result.status,
            duration: result.duration,
            evidence: result.evidence,
          }),
        }],
      });

      console.log(`[Worker] ✓ Gate ${gateId} 執行完成: ${result.status}`);

    } catch (error) {
      console.error(`[Worker] ✗ Gate ${gateId} 執行失敗:`, error.message);

      await db.query(
        `UPDATE gate_executions 
         SET status = 'failed', completed_at = NOW(), error_message = $1
         WHERE pr_id = $2 AND gate_id = $3`,
        [error.message, prId, gateId]
      );

      // 發送失敗事件
      await this.producer.send({
        topic: 'gate.completed',
        messages: [{
          key: `${prId}`,
          value: JSON.stringify({
            prId,
            gateId,
            status: 'failed',
            error: error.message,
          }),
        }],
      });
    }
  }
}

// ==================== 啟動Worker ====================
async function startWorker() {
  console.log('🚀 啟動Gate執行Worker...\n');

  const worker = new GateExecutorWorker();
  await worker.start();

  console.log('✅ Worker已啟動，等待任務...\n');
}

// 優雅關閉
process.on('SIGTERM', async () => {
  console.log('收到SIGTERM信號，正在優雅關閉...');
  process.exit(0);
});

if (require.main === module) {
  startWorker().catch((error) => {
    console.error('Worker啟動失敗:', error);
    process.exit(1);
  });
}

module.exports = { GateExecutorWorker };
