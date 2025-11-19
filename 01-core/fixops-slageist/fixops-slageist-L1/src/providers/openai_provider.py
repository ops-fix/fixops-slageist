"""OpenAI provider implementation."""

import asyncio
from typing import AsyncIterator, Optional, Dict, Any
from openai import AsyncOpenAI
from .base import BaseProvider, ProviderConfig, ProviderInitError, ProviderGenerationError


class OpenAIProvider(BaseProvider):
    """
    OpenAI API provider implementation.

    Supports:
    - GPT-3.5, GPT-4, GPT-4 Turbo models
    - Streaming and non-streaming generation
    - Custom base URLs for compatible APIs
    - Automatic retry with exponential backoff
    """

    def __init__(
        self,
        api_key: str,
        model: str = "gpt-4",
        base_url: Optional[str] = None,
        timeout: int = 30,
        max_retries: int = 3,
        **extra_params
    ):
        """
        Initialize OpenAI provider.

        Args:
            api_key: OpenAI API key
            model: Model identifier (e.g., 'gpt-4', 'gpt-3.5-turbo')
            base_url: Custom base URL for API-compatible services
            timeout: Request timeout in seconds
            max_retries: Maximum retry attempts
            **extra_params: Additional parameters (temperature, top_p, etc.)
        """
        config = ProviderConfig(
            name="openai",
            api_key=api_key,
            model=model,
            base_url=base_url,
            timeout=timeout,
            max_retries=max_retries,
            extra_params=extra_params
        )
        super().__init__(config)

    async def initialize(self) -> None:
        """Initialize the OpenAI client."""
        try:
            self._client = AsyncOpenAI(
                api_key=self.config.api_key,
                base_url=self.config.base_url,
                timeout=self.config.timeout,
                max_retries=self.config.max_retries
            )
            self.is_initialized = True
        except Exception as e:
            raise ProviderInitError(f"Failed to initialize OpenAI provider: {e}") from e

    async def shutdown(self) -> None:
        """Shutdown the OpenAI client."""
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
        Generate a response using OpenAI API.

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
            messages = []
            if system:
                messages.append({"role": "system", "content": system})
            messages.append({"role": "user", "content": prompt})

            # Merge extra params from config and kwargs
            params = {**self.config.extra_params, **kwargs}

            response = await self._client.chat.completions.create(
                model=self.config.model,
                messages=messages,
                **params
            )

            return response.choices[0].message.content or ""

        except Exception as e:
            raise ProviderGenerationError(f"OpenAI generation failed: {e}") from e

    async def stream_generate(
        self,
        prompt: str,
        system: Optional[str] = None,
        **kwargs
    ) -> AsyncIterator[str]:
        """
        Generate a streaming response using OpenAI API.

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
            messages = []
            if system:
                messages.append({"role": "system", "content": system})
            messages.append({"role": "user", "content": prompt})

            # Merge extra params
            params = {**self.config.extra_params, **kwargs}

            stream = await self._client.chat.completions.create(
                model=self.config.model,
                messages=messages,
                stream=True,
                **params
            )

            async for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content

        except Exception as e:
            raise ProviderGenerationError(f"OpenAI streaming failed: {e}") from e
