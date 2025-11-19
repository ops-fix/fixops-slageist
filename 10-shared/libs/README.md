# Shared Libraries Module

## Overview
The Shared Libraries module provides reusable code libraries and utilities used across all platform components.

## Purpose
- Provide common utilities and helpers
- Implement shared business logic
- Offer SDK for platform integration
- Ensure code reuse and consistency
- Reduce duplication across services

## Prerequisites
- Language-specific runtime (Node.js, Python, Go)
- Package manager (npm, pip, go modules)

## Development
```bash
# Node.js
npm install
npm run build
npm test

# Python
pip install -e .
pytest

# Go
go mod download
go test ./...
```

## Libraries Available

### Authentication Helper
```typescript
import { AuthClient } from '@ai-governance/shared';

const auth = new AuthClient({
  identityServiceUrl: 'https://identity.ai-governance.io'
});

const token = await auth.authenticate(credentials);
```

### API Client
```python
from ai_governance_shared import APIClient

client = APIClient(base_url='https://api.ai-governance.io')
models = client.models.list(status='active')
```

### Validation Utils
```go
import "github.com/ai-governance/shared/validation"

err := validation.ValidateModelMetadata(metadata)
if err != nil {
    return fmt.Errorf("invalid metadata: %w", err)
}
```

### Logging Helper
```typescript
import { Logger } from '@ai-governance/shared';

const logger = Logger.getLogger('my-service');
logger.info('Model deployed', { modelId, version });
```

## Package Installation
```bash
# npm
npm install @ai-governance/shared

# pip
pip install ai-governance-shared

# go
go get github.com/ai-governance/shared
```

## Governance Integration
Used by all platform components for consistent functionality.
