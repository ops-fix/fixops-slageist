"""Provider registry for managing multiple AI providers."""

import asyncio
from typing import Dict, Optional, List
from .base import BaseProvider, ProviderError


class ProviderRegistry:
    """
    Registry for managing multiple AI providers with fallback support.

    The registry allows you to:
    - Register multiple providers
    - Set a default provider
    - Get providers by name
    - Automatic fallback if default provider fails
    - Graceful shutdown of all providers
    """

    def __init__(self):
        """Initialize an empty registry."""
        self._providers: Dict[str, BaseProvider] = {}
        self._default_provider: Optional[str] = None
        self._lock = asyncio.Lock()

    async def register(
        self,
        provider: BaseProvider,
        set_default: bool = False
    ) -> None:
        """
        Register a provider in the registry.

        Args:
            provider: The provider instance to register
            set_default: Whether to set this as the default provider

        Raises:
            ValueError: If provider name already exists
        """
        async with self._lock:
            provider_name = provider.config.name

            if provider_name in self._providers:
                raise ValueError(f"Provider '{provider_name}' already registered")

            # Initialize the provider if not already initialized
            if not provider.is_initialized:
                await provider.initialize()

            self._providers[provider_name] = provider

            if set_default or self._default_provider is None:
                self._default_provider = provider_name

    def get(self, name: Optional[str] = None) -> BaseProvider:
        """
        Get a provider by name, or the default provider if name is None.

        Args:
            name: Provider name (uses default if None)

        Returns:
            The requested provider

        Raises:
            ProviderError: If provider not found or no default set
        """
        if name is None:
            if self._default_provider is None:
                raise ProviderError("No default provider set")
            name = self._default_provider

        if name not in self._providers:
            raise ProviderError(f"Provider '{name}' not found")

        return self._providers[name]

    def list_providers(self) -> List[str]:
        """
        List all registered provider names.

        Returns:
            List of provider names
        """
        return list(self._providers.keys())

    def get_default_name(self) -> Optional[str]:
        """
        Get the name of the default provider.

        Returns:
            Default provider name, or None if not set
        """
        return self._default_provider

    def set_default(self, name: str) -> None:
        """
        Set the default provider.

        Args:
            name: Provider name

        Raises:
            ProviderError: If provider not found
        """
        if name not in self._providers:
            raise ProviderError(f"Provider '{name}' not found")
        self._default_provider = name

    async def shutdown_all(self) -> None:
        """
        Shutdown all registered providers.

        This should be called during application shutdown to ensure
        all provider resources are properly released.
        """
        async with self._lock:
            shutdown_tasks = [
                provider.shutdown()
                for provider in self._providers.values()
                if provider.is_initialized
            ]
            await asyncio.gather(*shutdown_tasks, return_exceptions=True)
            self._providers.clear()
            self._default_provider = None
