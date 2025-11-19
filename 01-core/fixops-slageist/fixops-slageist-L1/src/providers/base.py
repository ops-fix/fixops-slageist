"""Base provider interface for AI models."""

from abc import ABC, abstractmethod
from typing import AsyncIterator, Optional, Dict, Any
from pydantic import BaseModel, Field


class ProviderConfig(BaseModel):
    """Configuration for an AI provider."""

    name: str = Field(..., description="Provider name (e.g., 'openai', 'anthropic')")
    api_key: str = Field(..., description="API key for the provider")
    model: str = Field(..., description="Model identifier")
    timeout: int = Field(default=30, description="Request timeout in seconds")
    max_retries: int = Field(default=3, description="Maximum number of retries")
    base_url: Optional[str] = Field(default=None, description="Custom base URL if needed")
    extra_params: Dict[str, Any] = Field(default_factory=dict, description="Provider-specific parameters")


class BaseProvider(ABC):
    """
    Abstract base class for AI model providers.

    All providers must implement this interface to ensure consistent behavior
    across different LLM backends (OpenAI, Anthropic, Ollama, etc).
    """

    def __init__(self, config: ProviderConfig):
        """
        Initialize the provider with configuration.

        Args:
            config: Provider configuration
        """
        self.config = config
        self.is_initialized = False
        self._client = None

    @abstractmethod
    async def initialize(self) -> None:
        """
        Initialize the provider (connect, validate credentials, etc).

        This method is called automatically when using the provider as a context manager,
        or can be called manually for explicit lifecycle management.

        Raises:
            ProviderInitError: If initialization fails
        """
        pass

    @abstractmethod
    async def shutdown(self) -> None:
        """
        Shutdown the provider and release resources.

        This method is called automatically when using the provider as a context manager,
        or can be called manually for explicit cleanup.
        """
        pass

    @abstractmethod
    async def generate(
        self,
        prompt: str,
        system: Optional[str] = None,
        **kwargs
    ) -> str:
        """
        Generate a response from the model.

        Args:
            prompt: User prompt/message
            system: System prompt/instructions (optional)
            **kwargs: Additional provider-specific parameters

        Returns:
            Generated text response

        Raises:
            ProviderError: If generation fails
        """
        pass

    @abstractmethod
    async def stream_generate(
        self,
        prompt: str,
        system: Optional[str] = None,
        **kwargs
    ) -> AsyncIterator[str]:
        """
        Generate a streaming response from the model.

        Args:
            prompt: User prompt/message
            system: System prompt/instructions (optional)
            **kwargs: Additional provider-specific parameters

        Yields:
            Chunks of generated text

        Raises:
            ProviderError: If generation fails
        """
        pass

    async def __aenter__(self):
        """Async context manager entry."""
        await self.initialize()
        return self

    async def __aexit__(self, exc_type, exc_val, exc_tb):
        """Async context manager exit."""
        await self.shutdown()
        return False


class ProviderError(Exception):
    """Base exception for provider errors."""
    pass


class ProviderInitError(ProviderError):
    """Raised when provider initialization fails."""
    pass


class ProviderGenerationError(ProviderError):
    """Raised when text generation fails."""
    pass
