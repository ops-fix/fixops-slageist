# L3-enterprise

## Overview

The enterprise maturity layer orchestrates advanced rollout strategies and progressive delivery controls for the AI Platform.

## Structure

- `manifests/deployments/blue-green/` – Declarative assets for parallel blue/green environments and traffic switching.
- `scripts/blue-green-deploy.sh` – Automated traffic cutover with health verification and rollback support.

## Usage

```bash
06-devops/L3-enterprise/scripts/blue-green-deploy.sh ai-platform-production v1.3.0
```

## Status

✅ Ready for integration
