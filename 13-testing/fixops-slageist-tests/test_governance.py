"""Tests for prompt-governance modules."""

import pytest
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent.parent.parent / "03-ai-governance" / "prompt-governance" / "src"))


@pytest.mark.asyncio
async def test_prompt_validator():
    """Test prompt validation."""
    from validators.prompt_validator import PromptValidator, PromptSchema, ValidationStatus

    validator = PromptValidator()
    schema = PromptSchema(max_length=100, min_length=5)

    result = await validator.validate("Hello world", schema=schema)
    assert result.is_valid
    assert result.status == ValidationStatus.VALID


@pytest.mark.asyncio
async def test_content_filter_block():
    """Test content filtering with block action."""
    from filters.content_filter import ContentFilter, FilterAction

    filter = ContentFilter(blocked_words=["badword"])
    result = await filter.filter_content("This contains badword", action=FilterAction.BLOCK)

    assert not result.is_allowed
    assert len(result.matches) > 0


@pytest.mark.asyncio
async def test_content_filter_redact():
    """Test content filtering with redact action."""
    from filters.content_filter import ContentFilter, FilterAction

    filter = ContentFilter(blocked_words=["secret"])
    result = await filter.filter_content("This is a secret message", action=FilterAction.REDACT)

    assert result.is_allowed
    assert "[REDACTED]" in result.filtered_content


@pytest.mark.asyncio
async def test_rate_limiter_token_bucket():
    """Test token bucket rate limiting."""
    from rate_limiters.rate_limiter import RateLimiter, RateLimitStrategy

    limiter = RateLimiter(
        strategy=RateLimitStrategy.TOKEN_BUCKET,
        max_requests=5,
        window_seconds=60
    )

    # First request should succeed
    result = await limiter.check_limit("user123")
    assert result.allowed


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
