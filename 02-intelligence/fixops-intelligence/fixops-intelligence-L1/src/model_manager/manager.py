"""Model manager for handling multiple models."""

from typing import List, Dict, Any, Optional
from .selector import ModelSelector, SelectionStrategy


class ModelManager:
    """
    Manages multiple AI models with intelligent selection.

    Provides:
    - Model registration and tracking
    - Health monitoring
    - Intelligent model selection
    - Fallback handling
    """

    def __init__(self, selection_strategy: SelectionStrategy = SelectionStrategy.ROUND_ROBIN):
        """
        Initialize model manager.

        Args:
            selection_strategy: Strategy for selecting models
        """
        self.models: Dict[str, Dict[str, Any]] = {}
        self.selector = ModelSelector(strategy=selection_strategy)

    def register_model(
        self,
        name: str,
        provider: str,
        cost_per_1k_tokens: float = 0.0,
        performance_score: float = 0.5,
        capabilities: Optional[List[str]] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> None:
        """
        Register a model.

        Args:
            name: Model name/identifier
            provider: Provider name (openai, anthropic, etc)
            cost_per_1k_tokens: Cost per 1000 tokens
            performance_score: Performance score (0.0-1.0)
            capabilities: List of capabilities
            metadata: Additional metadata
        """
        self.models[name] = {
            "name": name,
            "provider": provider,
            "cost_per_1k_tokens": cost_per_1k_tokens,
            "performance_score": performance_score,
            "capabilities": capabilities or ["text"],
            "health_status": "healthy",
            "metadata": metadata or {}
        }

    def unregister_model(self, name: str) -> None:
        """
        Unregister a model.

        Args:
            name: Model name
        """
        if name in self.models:
            del self.models[name]

    def get_model(self, name: str) -> Optional[Dict[str, Any]]:
        """
        Get model configuration by name.

        Args:
            name: Model name

        Returns:
            Model configuration or None
        """
        return self.models.get(name)

    def list_models(self, provider: Optional[str] = None) -> List[Dict[str, Any]]:
        """
        List all registered models.

        Args:
            provider: Filter by provider (optional)

        Returns:
            List of model configurations
        """
        models = list(self.models.values())

        if provider:
            models = [m for m in models if m["provider"] == provider]

        return models

    def select_model(
        self,
        required_capabilities: Optional[List[str]] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Select a model based on requirements and strategy.

        Args:
            required_capabilities: Required capabilities (e.g., ["vision"])
            context: Additional context for selection

        Returns:
            Selected model configuration or None
        """
        available = list(self.models.values())

        # Filter by capabilities if specified
        if required_capabilities:
            available = [
                m for m in available
                if all(cap in m.get("capabilities", []) for cap in required_capabilities)
            ]

        if not available:
            return None

        return self.selector.select(available, context)

    def update_health_status(self, name: str, status: str) -> None:
        """
        Update model health status.

        Args:
            name: Model name
            status: Health status ("healthy", "degraded", "unhealthy")
        """
        if name in self.models:
            self.models[name]["health_status"] = status

    def get_healthy_models(self) -> List[Dict[str, Any]]:
        """
        Get list of healthy models.

        Returns:
            List of healthy model configurations
        """
        return [
            m for m in self.models.values()
            if m.get("health_status") == "healthy"
        ]

    def reset_selector(self) -> None:
        """Reset the model selector state."""
        self.selector.reset()
