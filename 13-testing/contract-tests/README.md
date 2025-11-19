# Contract Tests Module

## Overview
API contract testing using consumer-driven contracts to ensure API compatibility and prevent breaking changes.

## Purpose
- Validate API contracts
- Ensure backward compatibility
- Enable independent service evolution
- Catch breaking changes early
- Support contract-first development

## Prerequisites
- Pact broker
- Test framework (Jest, Pytest, etc.)
- API access

## Development
```bash
npm install
npm run test:contract
npm run publish:pacts  # Publish to Pact Broker
npm run verify:pacts  # Provider verification
```

## Consumer Test Example
```typescript
import { pactWith } from 'jest-pact';

pactWith({ consumer: 'Frontend', provider: 'Platform-API' }, (interaction) => {
  interaction('get model by ID', ({ provider, execute }) => {
    provider
      .given('model exists')
      .uponReceiving('a request for model')
      .withRequest({
        method: 'GET',
        path: '/api/v1/models/123',
      })
      .willRespondWith({
        status: 200,
        body: {
          id: '123',
          name: 'fraud-detection',
          version: '1.0.0',
        },
      });

    return execute();
  });
});
```

## Provider Verification
```typescript
import { Verifier } from '@pact-foundation/pact';

new Verifier({
  provider: 'Platform-API',
  providerBaseUrl: 'http://localhost:8080',
  pactBrokerUrl: 'https://pact-broker.ai-governance.io',
}).verifyProvider();
```

## Governance Integration
Validates contracts from `01-core/contracts` and APIs from `04-platform/platform-apis`.
