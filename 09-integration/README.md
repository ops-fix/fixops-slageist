# 09-integration - Integration Layer

## Overview

Integration layer providing marketplace plugins, webhook adapters, and connectors for seamless integration with external systems and services.

## Components

### Marketplace Plugins

Extensible plugin system for custom integrations.

**Location**: `marketplace-plugins/`

**Plugin Types**:

- **Governance Plugins**: Custom policy evaluators
- **Compliance Plugins**: Third-party compliance frameworks
- **Notification Plugins**: Custom notification channels
- **Reporting Plugins**: Custom report generators

### Webhook Adapters

Webhook handlers for external system events.

**Location**: `webhook-adapters/`

**Supported Systems**:

- GitHub (push, PR, issues, releases)
- GitLab (pipeline, merge requests)
- Slack (commands, events)
- Microsoft Teams (messages, mentions)
- PagerDuty (incidents, alerts)

### Connectors

API connectors for external services.

**Location**: `connectors/`

**Connector Categories**:

- **Cloud Providers**: AWS, Azure, GCP
- **Identity Providers**: Okta, Auth0, Azure AD
- **Ticketing Systems**: Jira, ServiceNow
- **Monitoring Systems**: Datadog, New Relic

## Prerequisites

- Node.js 18+
- TypeScript 5+
- API credentials for integrated services

## Installation

```bash
# Install dependencies
npm install

# Configure integrations
cp .env.example .env

# Test connectivity
npm run test:connectivity
```

## Development

### Creating a Plugin

```typescript
// marketplace-plugins/my-plugin/index.ts
import { Plugin, PluginContext } from '@/types';

export class MyPlugin implements Plugin {
  name = 'my-plugin';
  version = '1.0.0';

  async initialize(context: PluginContext) {
    // Initialize plugin
  }

  async execute(input: any) {
    // Plugin logic
    return { success: true };
  }
}

export default MyPlugin;
```

### Creating a Webhook Adapter

```typescript
// webhook-adapters/custom-webhook/handler.ts
import { WebhookHandler } from '@/types';

export class CustomWebhookHandler implements WebhookHandler {
  async handle(req: Request, res: Response) {
    // Verify signature
    const isValid = this.verifySignature(req);
    if (!isValid) {
      return res.status(401).json({ error: 'Invalid signature' });
    }

    // Process webhook
    const event = req.body;
    await this.processEvent(event);

    res.status(200).json({ received: true });
  }
}
```

### Creating a Connector

```typescript
// connectors/my-service/connector.ts
import { Connector, ConnectorConfig } from '@/types';

export class MyServiceConnector implements Connector {
  private client: any;

  constructor(config: ConnectorConfig) {
    this.client = new MyServiceClient(config);
  }

  async connect() {
    await this.client.authenticate();
  }

  async fetchData(params: any) {
    return await this.client.get('/api/data', params);
  }
}
```

## Configuration

### Plugin Configuration

```yaml
# config/plugins.yaml
plugins:
  - name: governance-plugin
    enabled: true
    config:
      threshold: 0.8

  - name: compliance-plugin
    enabled: true
    config:
      framework: SOC2
```

### Webhook Configuration

```yaml
# config/webhooks.yaml
webhooks:
  github:
    secret: ${GITHUB_WEBHOOK_SECRET}
    events:
      - push
      - pull_request
      - release

  slack:
    signing_secret: ${SLACK_SIGNING_SECRET}
    bot_token: ${SLACK_BOT_TOKEN}
```

### Connector Configuration

```yaml
# config/connectors.yaml
connectors:
  aws:
    region: us-east-1
    credentials:
      access_key_id: ${AWS_ACCESS_KEY_ID}
      secret_access_key: ${AWS_SECRET_ACCESS_KEY}

  datadog:
    api_key: ${DATADOG_API_KEY}
    app_key: ${DATADOG_APP_KEY}
```

## API Reference

### Plugin API

```typescript
interface Plugin {
  name: string;
  version: string;
  initialize(context: PluginContext): Promise<void>;
  execute(input: any): Promise<any>;
  cleanup?(): Promise<void>;
}
```

### Webhook API

```typescript
interface WebhookHandler {
  handle(req: Request, res: Response): Promise<void>;
  verifySignature(req: Request): boolean;
}
```

### Connector API

```typescript
interface Connector {
  connect(): Promise<void>;
  disconnect(): Promise<void>;
  isConnected(): boolean;
}
```

## Usage Examples

### Using a Plugin

```typescript
import { PluginManager } from '@/lib/plugin-manager';

const manager = new PluginManager();
await manager.loadPlugin('governance-plugin');

const result = await manager.execute('governance-plugin', {
  policy: 'namespace-naming',
  resource: manifest,
});
```

### Handling Webhooks

```typescript
import express from 'express';
import { GitHubWebhookHandler } from '@/webhook-adapters/github';

const app = express();
const handler = new GitHubWebhookHandler();

app.post('/webhooks/github', async (req, res) => {
  await handler.handle(req, res);
});
```

### Using Connectors

```typescript
import { DatadogConnector } from '@/connectors/datadog';

const connector = new DatadogConnector({
  apiKey: process.env.DATADOG_API_KEY,
  appKey: process.env.DATADOG_APP_KEY,
});

await connector.connect();
const metrics = await connector.fetchMetrics({
  from: Date.now() - 3600000,
  to: Date.now(),
});
```

## Testing

```bash
# Run all tests
npm test

# Test specific integration
npm test -- webhook-adapters/github

# Test with real endpoints (requires credentials)
npm run test:integration

# Mock tests
npm run test:mock
```

## Security

### Webhook Security

- Signature verification for all webhooks
- IP whitelisting
- Rate limiting
- Replay attack prevention

### API Security

- API key rotation
- Encrypted credential storage
- Least privilege access
- Audit logging

### Plugin Security

- Sandboxed execution
- Permission system
- Code signing
- Security scanning

## Monitoring

### Integration Metrics

- Webhook delivery success rate
- API call latency
- Plugin execution time
- Error rates

### Alerts

- Webhook failures
- API rate limit warnings
- Connector disconnections
- Plugin errors

View in Grafana: [Integrations Dashboard](../08-observability/grafana/dashboards/integrations.json)

## Troubleshooting

### Webhook Issues

```bash
# Test webhook endpoint
curl -X POST http://localhost:8080/webhooks/github \
  -H "X-Hub-Signature-256: sha256=..." \
  -d '{"event": "push"}'

# View webhook logs
tail -f logs/webhooks/*.log

# Replay webhook
npm run replay-webhook -- --id webhook-123
```

### Connector Issues

```bash
# Test connector
npm run test-connector -- --name datadog

# Check connection status
npm run connector-status

# Reset connector
npm run reset-connector -- --name datadog
```

### Plugin Issues

```bash
# List loaded plugins
npm run list-plugins

# Reload plugin
npm run reload-plugin -- --name my-plugin

# Debug plugin
DEBUG=plugin:* npm run dev
```

## Related Documentation

- [Plugin Development Guide](marketplace-plugins/README.md)
- [Webhook Adapter Guide](webhook-adapters/README.md)
- [Connector Guide](connectors/README.md)
- [Integration Patterns](docs/patterns.md)

## Support

- **Team**: integration-team
- **Email**: integrations@ai-architect-platform.com
- **Slack**: #integrations
