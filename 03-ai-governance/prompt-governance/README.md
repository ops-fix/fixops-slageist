# FixOpsSLAgeist Prompt Governance

AI governance modules for prompt validation, content filtering, and rate limiting for the FixOpsSLAgeist operational intelligence system.

## Architecture

This module provides governance and control mechanisms for AI interactions:

- **validators/**: Prompt schema validation and safety checking
- **filters/**: Content filtering for inappropriate content
- **rate_limiters/**: Request rate limiting and throttling

## Original Mapping

Originally derived from LangBot-master components:
- `pkg/pipeline/` → Prompt governance logic
- Built-in content filtering → Enhanced content filters
- Custom rate limiting logic

## Features

- ✅ Schema-based prompt validation with regex patterns
- ✅ Multi-strategy content filtering (block, redact, warn)
- ✅ Multiple rate limiting algorithms (token bucket, sliding window, fixed window)
- ✅ Async-first design
- ✅ Extensible validation and filtering rules

## Quick Start

```python
from prompt_governance.validators import PromptValidator, PromptSchema
from prompt_governance.filters import ContentFilter, FilterAction
from prompt_governance.rate_limiters import RateLimiter, RateLimitStrategy

# Prompt validation
validator = PromptValidator()
schema = PromptSchema(
    max_length=1000,
    min_length=1,
    allowed_patterns=["^[a-zA-Z0-9\\s.,!?-]+$"]
)
result = await validator.validate("Hello world", schema=schema)

# Content filtering
content_filter = ContentFilter(
    blocked_words=["spam", "offensive"],
    blocked_patterns=[r"\b\d{3}-\d{2}-\d{4}\b"]  # SSN pattern
)
filter_result = await content_filter.filter_content(
    "This contains spam",
    action=FilterAction.BLOCK
)

# Rate limiting
rate_limiter = RateLimiter(
    strategy=RateLimitStrategy.TOKEN_BUCKET,
    max_requests=100,
    window_seconds=60
)
limit_result = await rate_limiter.check_limit("user123")
```

## Installation

```bash
cd 03-ai-governance/prompt-governance
pip install -e .
```

## Testing

```bash
pytest tests/
pytest --cov=src --cov-report=html tests/
```

## API Reference

### Prompt Validation

```python
class PromptValidator:
    async def validate(
        self,
        prompt: str,
        schema: Optional[PromptSchema] = None,
        metadata: Optional[Dict] = None
    ) -> ValidationResult
```

### Content Filtering

```python
class ContentFilter:
    async def filter_content(
        self,
        content: str,
        action: FilterAction = FilterAction.WARN
    ) -> FilterResult
```

### Rate Limiting

```python
class RateLimiter:
    async def check_limit(
        self,
        identifier: str,
        tokens: int = 1
    ) -> RateLimitResult
```

## Configuration

Example configuration:

```yaml
validation:
  max_prompt_length: 10000
  min_prompt_length: 1
  allowed_patterns:
    - "^[\\s\\S]*$"  # Allow all by default

content_filter:
  blocked_words:
    - spam
    - abuse
  blocked_patterns:
    - "\\b\\d{3}-\\d{2}-\\d{4}\\b"  # SSN
    - "\\b\\d{16}\\b"  # Credit card
  default_action: warn

rate_limiting:
  strategy: token_bucket
  max_requests_per_minute: 60
  max_requests_per_hour: 1000
  burst_size: 10
```

## Integration

Used by:
- Platform applications - Operational systems
- `01-core/fixops-slageist-core` - Provider layer
- Platform adapters for pre-processing

## License

AGPL-3.0
