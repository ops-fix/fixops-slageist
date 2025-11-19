# FixOpsSLAgeist Integration Guide

## Overview

<<<<<<<< HEAD:FIXOPS_INTEGRATION_GUIDE.md
This guide explains how FixOpsSLAgeist components have been integrated into the ops-core-root-system architecture.
========
This guide explains how FixOpsSLAgeist components are integrated into the ops-core-root-system architecture.

> > > > > > > > origin/main:FIXOPS_SLAGEIST_GUIDE.md

## Module Structure

<<<<<<<< HEAD:FIXOPS_INTEGRATION_GUIDE.md

### From FixOpsSLAgeist-master → Modular Architecture

| Original (FixOpsSLAgeist-master) | New Location                                           | Purpose                     |
| -------------------------------- | ------------------------------------------------------ | --------------------------- |
| `pkg/core/`                      | `01-core/fixops-slageist-core`                         | Core provider abstractions  |
| `pkg/provider/`                  | `01-core/fixops-slageist-core/src/providers`           | AI provider implementations |
| `pkg/entity/`                    | `01-core/fixops-slageist-core/src/entities`            | Domain entities             |
| `pkg/rag/`                       | `02-intelligence/fixops-slageist-ai/src/rag`           | RAG engine                  |
| `pkg/vector/`                    | `02-intelligence/fixops-slageist-ai/src/vector_stores` | Vector storage              |
| `pkg/pipeline/`                  | `03-ai-governance/prompt-governance`                   | Governance logic            |

========

### Modular Architecture

| Module        | Location                                               | Purpose                     |
| ------------- | ------------------------------------------------------ | --------------------------- |
| Core          | `01-core/fixops-slageist-core`                         | Core provider abstractions  |
| Providers     | `01-core/fixops-slageist-core/src/providers`           | AI provider implementations |
| Entities      | `01-core/fixops-slageist-core/src/entities`            | Domain entities             |
| RAG           | `02-intelligence/fixops-slageist-ai/src/rag`           | RAG engine                  |
| Vector Stores | `02-intelligence/fixops-slageist-ai/src/vector_stores` | Vector storage              |
| Lifecycle     | `01-core/lifecycle/fixops-slageist`                    | SLA monitoring service      |
| Governance    | `03-ai-governance/prompt-governance`                   | Governance logic            |

> > > > > > > > origin/main:FIXOPS_SLAGEIST_GUIDE.md

## Quick Start

### 1. Installation

```bash
# Install all FixOpsSLAgeist modules
cd 01-core/fixops-slageist-core && pip install -e .
cd ../../02-intelligence/fixops-slageist-ai && pip install -e ".[chroma]"
cd ../../03-ai-governance/prompt-governance && pip install -e .

# Or use Makefile
make install
```

### 2. Usage Examples

#### Provider Management

```python
<<<<<<<< HEAD:FIXOPS_INTEGRATION_GUIDE.md
from fixops-slageist_core.providers.registry import ProviderRegistry
from fixops-slageist_core.providers.openai_provider import OpenAIProvider
from fixops-slageist_core.boot import Bootstrap
========
from fixops_slageist_core.providers.registry import ProviderRegistry
from fixops_slageist_core.providers.openai_provider import OpenAIProvider
from fixops_slageist_core.boot import Bootstrap
>>>>>>>> origin/main:FIXOPS_SLAGEIST_GUIDE.md

# Method 1: Manual setup
registry = ProviderRegistry()
provider = OpenAIProvider(api_key="sk-...", model="gpt-4")
await registry.register(provider, set_default=True)

# Method 2: Bootstrap with config
bootstrap = Bootstrap(config_path="config.yaml")
registry = await bootstrap.initialize_providers()
```

#### RAG Operations

```python
<<<<<<<< HEAD:FIXOPS_INTEGRATION_GUIDE.md
from fixops-slageist_ai.rag.engine import RAGEngine
from fixops-slageist_ai.vector_stores.chroma_store import ChromaVectorStore
========
from fixops_slageist_ai.rag.engine import RAGEngine
from fixops_slageist_ai.vector_stores.chroma_store import ChromaVectorStore
>>>>>>>> origin/main:FIXOPS_SLAGEIST_GUIDE.md

# Initialize
vector_store = ChromaVectorStore(persist_directory="./data/chroma")
rag_engine = RAGEngine(vector_store=vector_store)

# Index documents
docs = ["Document 1 content", "Document 2 content"]
await rag_engine.index_documents(docs)

# Query with context
context = await rag_engine.query_with_context("What is...?", top_k=3)
```

#### Prompt Governance

```python
from prompt_governance.validators import PromptValidator, PromptSchema
from prompt_governance.filters import ContentFilter, FilterAction
from prompt_governance.rate_limiters import RateLimiter

# Validation
validator = PromptValidator()
result = await validator.validate("prompt text")

# Content filtering
filter = ContentFilter(blocked_words=["spam"])
result = await filter.filter_content("text", action=FilterAction.REDACT)

# Rate limiting
limiter = RateLimiter(max_requests=60, window_seconds=60)
result = await limiter.check_limit("user123")
```

## Migration Path

### Step 1: Update Imports

```python
# Old pattern
from pkg.core import Bot
from pkg.provider.openai import OpenAIProvider

<<<<<<<< HEAD:FIXOPS_INTEGRATION_GUIDE.md
# New
from fixops-slageist_core.boot import Bootstrap
from fixops-slageist_core.providers.openai_provider import OpenAIProvider
========
# New pattern
from fixops_slageist_core.boot import Bootstrap
from fixops_slageist_core.providers.openai_provider import OpenAIProvider
>>>>>>>> origin/main:FIXOPS_SLAGEIST_GUIDE.md
```

### Step 2: Update Configuration

```yaml
# config.yaml
providers:
  openai:
    api_key: ${OPENAI_API_KEY}
    model: gpt-4
  anthropic:
    api_key: ${ANTHROPIC_API_KEY}
    model: claude-3-sonnet-20240229
default_provider: openai
```

### Step 3: Refactor Initialization

```python
# Old pattern
bot = Bot()
bot.register_provider(OpenAIProvider())

# New pattern
bootstrap = Bootstrap(config_path="config.yaml")
registry = await bootstrap.initialize_providers()
provider = registry.get()  # Get default
```

## Testing

```bash
# Test individual modules
pytest 01-core/fixops-slageist-core/tests/
pytest 02-intelligence/fixops-slageist-ai/tests/
pytest 03-ai-governance/prompt-governance/tests/

# Integration tests
./13-testing/integration/test-naming-governance.sh
```

## Breaking Changes

1. **Async-first design**: All I/O operations now use async/await
2. **Pydantic v2**: Entities use Pydantic v2 models
3. **Provider initialization**: Must use async context managers or explicit init/shutdown
4. **Module paths**: Import paths changed to new structure

## API Reference

See module-specific README files:

- [fixops-slageist-core](01-core/fixops-slageist-core/README.md)
- [fixops-slageist-ai](02-intelligence/fixops-slageist-ai/README.md)
- [prompt-governance](03-ai-governance/prompt-governance/README.md)
