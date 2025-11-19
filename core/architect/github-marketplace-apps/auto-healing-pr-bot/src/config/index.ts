/**
 * Configuration management
 */

export const config = {
  server: {
    port: parseInt(process.env.PORT || '3000', 10),
    env: process.env.NODE_ENV || 'development',
    webhookUrl: process.env.WEBHOOK_URL || 'http://localhost:3000',
  },

  github: {
    appId: process.env.GITHUB_APP_ID || '',
    privateKey: (process.env.GITHUB_PRIVATE_KEY || '').replace(/\\n/g, '\n'),
    webhookSecret: process.env.GITHUB_WEBHOOK_SECRET || '',
    clientId: process.env.GITHUB_CLIENT_ID || '',
    clientSecret: process.env.GITHUB_CLIENT_SECRET || '',
  },

  database: {
    host: process.env.DB_HOST || 'localhost',
    port: parseInt(process.env.DB_PORT || '5432', 10),
    name: process.env.DB_NAME || 'compliance_guardian',
    user: process.env.DB_USER || 'postgres',
    password: process.env.DB_PASSWORD || '',
  },

  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || '',
  },

  ai: {
    openaiApiKey: process.env.OPENAI_API_KEY || '',
    model: process.env.AI_MODEL || 'gpt-4-turbo-preview',
    temperature: parseFloat(process.env.AI_TEMPERATURE || '0.3'),
  },

  compliance: {
    frameworks: ['soc2', 'pci-dss', 'hipaa', 'gdpr', 'iso27001', 'fedramp'],
    scanTimeout: parseInt(process.env.SCAN_TIMEOUT || '30000', 10),
    autoRemediate: process.env.AUTO_REMEDIATE === 'true',
  },

  notifications: {
    slack: {
      webhookUrl: process.env.SLACK_WEBHOOK_URL || '',
      enabled: process.env.SLACK_ENABLED === 'true',
    },
    email: {
      from: process.env.EMAIL_FROM || 'noreply@architect-platform.io',
      enabled: process.env.EMAIL_ENABLED === 'true',
    },
  },

  features: {
    aiRemediation: process.env.FEATURE_AI_REMEDIATION !== 'false',
    reportGeneration: process.env.FEATURE_REPORT_GENERATION !== 'false',
    realtimeScanning: process.env.FEATURE_REALTIME_SCANNING !== 'false',
  },
};

/**
 * Validate required configuration
 */
export function validateConfig() {
  const required = [
    'GITHUB_APP_ID',
    'GITHUB_PRIVATE_KEY',
    'GITHUB_WEBHOOK_SECRET',
  ];

  const missing = required.filter(key => !process.env[key]);

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}
