# FixOpsSLAgeist - Core AI Module

**AI-powered SLA monitoring and auto-remediation platform**

## Overview

FixOpsSLAgeist Core provides the foundational AI capabilities for automated SLA monitoring, violation detection, and intelligent remediation.

### Features

- 🤖 **Multi-Provider AI Support**: OpenAI, Anthropic Claude with automatic fallback
- 📊 **SLA Monitoring**: Real-time tracking with intelligent alerting
- 🔧 **Auto-Remediation**: AI-driven fix suggestions and execution
- 📈 **Predictive Analytics**: ML-based SLA breach prediction
- 🔄 **Self-Healing**: Autonomous recovery from common failures

## Architecture

```
fixops-slageist-L1/
├── src/
│   ├── providers/       # AI provider abstractions
│   ├── entities/        # Core domain models
│   └── boot/           # Configuration and bootstrap
└── tests/              # Unit tests
```

## Quick Start

```python
from fixops_slageist_core.providers.registry import ProviderRegistry
from fixops_slageist_core.providers.openai_provider import OpenAIProvider

# Initialize AI provider
registry = ProviderRegistry()
provider = OpenAIProvider(api_key="sk-...", model="gpt-4")
await registry.register(provider, set_default=True)

# Use for SLA analysis
analysis = await provider.generate(
    prompt="Analyze this SLA violation: CPU > 80% for 10 minutes",
    system="You are a FixOpsSLAgeist - an expert in SLA analysis and remediation"
)
```

## Installation

```bash
cd 01-core/fixops-slageist/fixops-slageist-L1
pip install -e .
```

## Commercial Use

This module is part of the FixOpsSLAgeist commercial platform designed for enterprise SLA management.

**License**: Apache 2.0
**Support**: Enterprise support available

---

Part of the **FixOpsSLAgeist** platform - Intelligent SLA Management
