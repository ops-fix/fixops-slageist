"""Model selection strategies."""

from enum import Enum
from typing import List, Dict, Any, Optional
import random


class SelectionStrategy(str, Enum):
    """Model selection strategies."""

    ROUND_ROBIN = "round_robin"
    RANDOM = "random"
    COST_OPTIMIZED = "cost_optimized"
    PERFORMANCE = "performance"
    HEALTH_BASED = "health_based"


class ModelSelector:
    """
    Intelligent model selection based on various strategies.

    Helps optimize costs, performance, and reliability by selecting
    the most appropriate model for each request.
    """

    def __init__(self, strategy: SelectionStrategy = SelectionStrategy.ROUND_ROBIN):
        """
        Initialize model selector.

        Args:
            strategy: Selection strategy to use
        """
        self.strategy = strategy
        self._round_robin_index = 0

    def select(
        self,
        available_models: List[Dict[str, Any]],
        context: Optional[Dict[str, Any]] = None
    ) -> Optional[Dict[str, Any]]:
        """
        Select a model based on the configured strategy.

        Args:
            available_models: List of available model configurations
            context: Optional context for selection (task type, priority, etc)

        Returns:
            Selected model configuration or None if no models available

        Model config format:
        {
            "name": "gpt-4",
            "provider": "openai",
            "cost_per_1k_tokens": 0.03,
            "performance_score": 0.95,
            "health_status": "healthy",
            "capabilities": ["text", "vision"]
        }
        """
        if not available_models:
            return None

        # Filter out unhealthy models if health info available
        healthy_models = [
            m for m in available_models
            if m.get("health_status", "healthy") == "healthy"
        ]

        if not healthy_models:
            # Fallback to all models if none are healthy
            healthy_models = available_models

        if self.strategy == SelectionStrategy.ROUND_ROBIN:
            return self._select_round_robin(healthy_models)

        elif self.strategy == SelectionStrategy.RANDOM:
            return random.choice(healthy_models)

        elif self.strategy == SelectionStrategy.COST_OPTIMIZED:
            return self._select_cost_optimized(healthy_models)

        elif self.strategy == SelectionStrategy.PERFORMANCE:
            return self._select_performance(healthy_models)

        elif self.strategy == SelectionStrategy.HEALTH_BASED:
            return self._select_health_based(available_models)

        return healthy_models[0]

    def _select_round_robin(self, models: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Round-robin selection."""
        if not models:
            return None

        selected = models[self._round_robin_index % len(models)]
        self._round_robin_index += 1
        return selected

    def _select_cost_optimized(self, models: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Select the cheapest model."""
        return min(
            models,
            key=lambda m: m.get("cost_per_1k_tokens", float('inf'))
        )

    def _select_performance(self, models: List[Dict[str, Any]]) -> Dict[str, Any]:
        """Select the highest performance model."""
        return max(
            models,
            key=lambda m: m.get("performance_score", 0.0)
        )

    def _select_health_based(self, models: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
        """Select based on health status with weighted random."""
        # Prioritize healthy models
        healthy = [m for m in models if m.get("health_status") == "healthy"]
        if healthy:
            return random.choice(healthy)

        degraded = [m for m in models if m.get("health_status") == "degraded"]
        if degraded:
            return random.choice(degraded)

        return models[0] if models else None

    def reset(self) -> None:
        """Reset selector state (e.g., round-robin counter)."""
        self._round_robin_index = 0
