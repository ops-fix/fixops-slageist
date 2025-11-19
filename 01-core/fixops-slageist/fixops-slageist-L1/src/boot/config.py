"""Configuration management for FixOpsSLAgeist."""

import os
from typing import Dict, Any, Optional
from pathlib import Path
import yaml
from pydantic import BaseModel, Field


class ProviderSettings(BaseModel):
    """Settings for an AI provider."""

    api_key: str
    model: str
    timeout: int = 30
    max_retries: int = 3
    base_url: Optional[str] = None
    extra_params: Dict[str, Any] = Field(default_factory=dict)


class Config(BaseModel):
    """Main configuration for FixOpsSLAgeist."""

    providers: Dict[str, ProviderSettings] = Field(default_factory=dict)
    default_provider: Optional[str] = None
    debug: bool = False
    log_level: str = "INFO"
    extra: Dict[str, Any] = Field(default_factory=dict)


def load_config(config_path: Optional[str] = None) -> Config:
    """
    Load configuration from file and environment variables.

    Priority (highest to lowest):
    1. Environment variables
    2. Config file
    3. Defaults

    Args:
        config_path: Path to YAML config file (optional)

    Returns:
        Loaded configuration
    """
    config_dict: Dict[str, Any] = {}

    # Load from file if provided
    if config_path:
        config_file = Path(config_path)
        if config_file.exists():
            with open(config_file, 'r') as f:
                file_config = yaml.safe_load(f) or {}
                config_dict.update(file_config)

    # Override with environment variables
    # Example: LANGBOT_DEFAULT_PROVIDER=openai
    if os.getenv('LANGBOT_DEFAULT_PROVIDER'):
        config_dict['default_provider'] = os.getenv('LANGBOT_DEFAULT_PROVIDER')

    if os.getenv('LANGBOT_DEBUG'):
        config_dict['debug'] = os.getenv('LANGBOT_DEBUG').lower() == 'true'

    if os.getenv('LANGBOT_LOG_LEVEL'):
        config_dict['log_level'] = os.getenv('LANGBOT_LOG_LEVEL')

    # Expand environment variables in provider settings
    if 'providers' in config_dict:
        for provider_name, provider_settings in config_dict['providers'].items():
            if isinstance(provider_settings, dict):
                # Expand ${VAR} syntax
                for key, value in provider_settings.items():
                    if isinstance(value, str) and value.startswith('${') and value.endswith('}'):
                        env_var = value[2:-1]
                        provider_settings[key] = os.getenv(env_var, value)

    return Config(**config_dict)
