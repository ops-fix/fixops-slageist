# Webhook Adapters Module

## Overview
The Webhook Adapters module provides webhook receivers and senders for integrating external systems with platform events.

## Purpose
- Receive webhooks from external systems
- Send platform events as webhooks
- Transform event formats
- Implement retry and error handling
- Support multiple webhook providers

## Prerequisites
- Event bus access
- HTTPS endpoints
- Webhook secrets for verification

## Development
```bash
go mod download
go run main.go
go test ./...
```

## Webhook Configuration
```yaml
# webhook-config.yaml
webhooks:
  - name: slack-notifications
    url: https://hooks.slack.com/services/xxx
    events:
      - model.deployed
      - policy.violated
    headers:
      Content-Type: application/json
    retry:
      maxAttempts: 3
      backoff: exponential
```

## Event Transformation
```go
func transformToSlack(event Event) SlackMessage {
    return SlackMessage{
        Text: fmt.Sprintf("Model %s deployed", event.ModelID),
        Blocks: []Block{
            {Type: "section", Text: event.Description},
        },
    }
}
```

## Governance Integration
Integrates with `01-core/eventing` and `04-platform/platform-apis`.
