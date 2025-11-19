"""Bootstrap module for initializing FixOpsSLAgeist."""

import logging
from typing import Optional
from .config import Config, load_config
from ..providers.registry import ProviderRegistry
from ..providers.openai_provider import OpenAIProvider
from ..providers.anthropic_provider import AnthropicProvider


class Bootstrap:
    """
    Bootstrap class for initializing FixOpsSLAgeist with configuration.

    Handles:
    - Configuration loading
    - Provider initialization
    - Logging setup
    """

    def __init__(self, config_path: Optional[str] = None):
        """
        Initialize bootstrap.

        Args:
            config_path: Path to configuration file (optional)
        """
        self.config = load_config(config_path)
        self.registry = ProviderRegistry()
        self._setup_logging()

    def _setup_logging(self) -> None:
        """Setup logging based on configuration."""
        log_level = getattr(logging, self.config.log_level.upper(), logging.INFO)
        logging.basicConfig(
            level=log_level,
            format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
        )

        if self.config.debug:
            logging.getLogger().setLevel(logging.DEBUG)

    async def initialize_providers(self) -> ProviderRegistry:
        """
        Initialize all configured providers.

        Returns:
            Initialized provider registry

        Raises:
            Exception: If provider initialization fails
        """
        for provider_name, provider_settings in self.config.providers.items():
            provider = None

            if provider_name == "openai" or provider_settings.base_url:
                # OpenAI or OpenAI-compatible provider
                provider = OpenAIProvider(
                    api_key=provider_settings.api_key,
                    model=provider_settings.model,
                    base_url=provider_settings.base_url,
                    timeout=provider_settings.timeout,
                    max_retries=provider_settings.max_retries,
                    **provider_settings.extra_params
                )

            elif provider_name == "anthropic":
                provider = AnthropicProvider(
                    api_key=provider_settings.api_key,
                    model=provider_settings.model,
                    timeout=provider_settings.timeout,
                    max_retries=provider_settings.max_retries,
                    **provider_settings.extra_params
                )

            if provider:
                is_default = (self.config.default_provider == provider_name)
                await self.registry.register(provider, set_default=is_default)
                logging.info(f"Registered provider: {provider_name}")

        return self.registry

    async def shutdown(self) -> None:
        """Shutdown all providers and cleanup resources."""
        await self.registry.shutdown_all()
        logging.info("Bootstrap shutdown complete")
