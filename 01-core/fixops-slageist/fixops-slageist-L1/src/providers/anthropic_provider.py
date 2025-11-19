"""Anthropic Claude provider implementation."""

from typing import AsyncIterator, Optional
from anthropic import AsyncAnthropic
from .base import BaseProvider, ProviderConfig, ProviderInitError, ProviderGenerationError


class AnthropicProvider(BaseProvider):
    """
    Anthropic Claude API provider implementation.

    Supports:
    - Claude 3 (Opus, Sonnet, Haiku)
    - Streaming and non-streaming generation
    - System prompts
    - Automatic retry with exponential backoff
    """

    def __init__(
        self,
        api_key: str,
        model: str = "claude-3-sonnet-20240229",
        timeout: int = 30,
        max_retries: int = 3,
        **extra_params
    ):
        """
        Initialize Anthropic provider.

        Args:
            api_key: Anthropic API key
            model: Model identifier (e.g., 'claude-3-opus-20240229')
            timeout: Request timeout in seconds
            max_retries: Maximum retry attempts
            **extra_params: Additional parameters (temperature, max_tokens, etc.)
        """
        config = ProviderConfig(
            name="anthropic",
            api_key=api_key,
            model=model,
            timeout=timeout,
            max_retries=max_retries,
            extra_params=extra_params
        )
        super().__init__(config)

    async def initialize(self) -> None:
        """Initialize the Anthropic client."""
        try:
            self._client = AsyncAnthropic(
                api_key=self.config.api_key,
                timeout=self.config.timeout,
                max_retries=self.config.max_retries
            )
            self.is_initialized = True
        except Exception as e:
            raise ProviderInitError(f"Failed to initialize Anthropic provider: {e}") from e

    async def shutdown(self) -> None:
        """Shutdown the Anthropic client."""
        if self._client:
            await self._client.close()
            self._client = None
        self.is_initialized = False

    async def generate(
        self,
        prompt: str,
        system: Optional[str] = None,
        **kwargs
    ) -> str:
        """
        Generate a response using Anthropic API.

        Args:
            prompt: User prompt
            system: System prompt (optional)
            **kwargs: Additional parameters (temperature, max_tokens, etc.)

        Returns:
            Generated text

        Raises:
            ProviderGenerationError: If generation fails
        """
        if not self.is_initialized:
            raise ProviderGenerationError("Provider not initialized")

        try:
            # Merge extra params from config and kwargs
            params = {**self.config.extra_params, **kwargs}

            # Set default max_tokens if not provided
            if "max_tokens" not in params:
                params["max_tokens"] = 4096

            create_kwargs = {
                "model": self.config.model,
                "messages": [{"role": "user", "content": prompt}],
                **params
            }

            if system:
                create_kwargs["system"] = system

            response = await self._client.messages.create(**create_kwargs)

            return response.content[0].text

        except Exception as e:
            raise ProviderGenerationError(f"Anthropic generation failed: {e}") from e

    async def stream_generate(
        self,
        prompt: str,
        system: Optional[str] = None,
        **kwargs
    ) -> AsyncIterator[str]:
        """
        Generate a streaming response using Anthropic API.

        Args:
            prompt: User prompt
            system: System prompt (optional)
            **kwargs: Additional parameters

        Yields:
            Text chunks as they are generated

        Raises:
            ProviderGenerationError: If generation fails
        """
        if not self.is_initialized:
            raise ProviderGenerationError("Provider not initialized")

        try:
            # Merge extra params
            params = {**self.config.extra_params, **kwargs}

            if "max_tokens" not in params:
                params["max_tokens"] = 4096

            create_kwargs = {
                "model": self.config.model,
                "messages": [{"role": "user", "content": prompt}],
                **params
            }

            if system:
                create_kwargs["system"] = system

            async with self._client.messages.stream(**create_kwargs) as stream:
                async for text in stream.text_stream:
                    yield text

        except Exception as e:
            raise ProviderGenerationError(f"Anthropic streaming failed: {e}") from e
