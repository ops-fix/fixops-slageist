# FixOpsSLAgeist Core

Core modules providing foundational AI provider management, entity models, and bootstrapping capabilities for the FixOpsSLAgeist operational intelligence system.

## Architecture

This module represents the core foundation of the FixOpsSLAgeist system, providing a modular, maintainable architecture:

- **providers/**: AI model provider abstractions (OpenAI, Anthropic, custom providers)
- **entities/**: Core domain models (Message, Session, User, Response)
- **boot/**: Application bootstrap and configuration management

## Original Mapping

This module was originally derived from LangBot-master components:

- `pkg/core/` → Core application logic
- `pkg/provider/` → Provider implementations
- `pkg/entity/` → Domain entities

## Features

- ✅ Abstract provider interface for pluggable AI models
- ✅ Provider registry with automatic fallback
- ✅ Async/await patterns throughout
- ✅ Type-safe entities with Pydantic v2
- ✅ Comprehensive error handling
- ✅ Context manager lifecycle management

## Quick Start

```python
from fixops_slageist_core.providers.registry import ProviderRegistry
from fixops_slageist_core.providers.openai_provider import OpenAIProvider

# Initialize registry
registry = ProviderRegistry()

# Register provider
openai = OpenAIProvider(
    api_key="your-api-key",
    model="gpt-4"
)
await registry.register(openai, set_default=True)

# Use provider
provider = registry.get()
response = await provider.generate(
    prompt="Hello, how are you?",
    system="You are a helpful assistant"
)
print(response)
```

## Installation

```bash
# Install from this module
cd 01-core/fixops-slageist-core
pip install -e .

# Or install from root with uv
uv pip install -e ./01-core/fixops-slageist-core
```

## Testing

```bash
# Run unit tests
pytest tests/

# Run with coverage
pytest --cov=src --cov-report=html tests/
```

## Configuration

Configuration is managed through `boot/config.py` with support for:
- Environment variables
- YAML configuration files
- Runtime overrides

Example configuration:

```yaml
providers:
  openai:
    api_key: ${OPENAI_API_KEY}
    model: gpt-4
    timeout: 30
    max_retries: 3

  anthropic:
    api_key: ${ANTHROPIC_API_KEY}
    model: claude-3-sonnet-20240229

default_provider: openai
```

## API Reference

### Providers

#### BaseProvider

Abstract base class for all AI providers.

```python
class BaseProvider(ABC):
    async def initialize(self) -> None
    async def shutdown(self) -> None
    async def generate(self, prompt: str, system: Optional[str] = None, **kwargs) -> str
    async def stream_generate(self, prompt: str, system: Optional[str] = None, **kwargs) -> AsyncIterator[str]
```

#### ProviderRegistry

Manages multiple providers with fallback support.

```python
class ProviderRegistry:
    async def register(self, provider: BaseProvider, set_default: bool = False) -> None
    def get(self, name: Optional[str] = None) -> BaseProvider
    def list_providers(self) -> List[str]
    async def shutdown_all(self) -> None
```

### Entities

#### Message

Represents a single message in a conversation.

```python
class Message(BaseModel):
    id: str
    session_id: str
    user_id: str
    type: MessageType
    content: str
    metadata: Dict[str, Any]
    created_at: datetime
```

#### Session

Represents a conversation session.

```python
class Session(BaseModel):
    id: str
    user_id: str
    platform: str
    context: Dict[str, Any]
    created_at: datetime
    updated_at: datetime
```

## Dependencies

Core dependencies (from pyproject.toml):
- Python >= 3.10
- pydantic >= 2.0
- openai > 1.0.0
- anthropic >= 0.51.0
- aiohttp >= 3.11.18

## Integration with Other Modules

This core module is used by:
- `02-intelligence/fixops-slageist-ai` - For RAG and model management
- `03-ai-governance/prompt-governance` - For prompt validation
- Platform adapters

## Migration from Previous Structure

```python
# Previous structure (legacy pattern)
from pkg.core import CoreSystem
from pkg.provider.openai import OpenAIProvider

system = CoreSystem()
system.register_provider(OpenAIProvider())

# Current structure
from fixops_slageist_core.providers.registry import ProviderRegistry
from fixops_slageist_core.providers.openai_provider import OpenAIProvider

registry = ProviderRegistry()
await registry.register(OpenAIProvider(api_key="..."), set_default=True)
provider = registry.get()
```

## License

AGPL-3.0

## Contributing

See [CONTRIBUTING.md](/CONTRIBUTING.md) for guidelines.
