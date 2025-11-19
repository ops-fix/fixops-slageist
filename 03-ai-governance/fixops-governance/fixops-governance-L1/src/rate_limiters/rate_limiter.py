"""Rate limiting for API requests."""

import asyncio
import time
from collections import deque, defaultdict
from typing import Dict, Deque, Optional
from pydantic import BaseModel
from enum import Enum


class RateLimitStrategy(str, Enum):
    """Rate limiting strategies."""

    TOKEN_BUCKET = "token_bucket"
    SLIDING_WINDOW = "sliding_window"
    FIXED_WINDOW = "fixed_window"


class RateLimitResult(BaseModel):
    """Result of rate limit check."""

    allowed: bool
    identifier: str
    remaining: int
    reset_at: float
    retry_after: Optional[float] = None


class RateLimiter:
    """
    Rate limiter supporting multiple strategies.

    Strategies:
    - Token Bucket: Allows bursts while maintaining average rate
    - Sliding Window: Precise rate limiting over rolling time window
    - Fixed Window: Simple time-window based limiting
    """

    def __init__(
        self,
        strategy: RateLimitStrategy = RateLimitStrategy.TOKEN_BUCKET,
        max_requests: int = 60,
        window_seconds: int = 60,
        burst_size: Optional[int] = None
    ):
        """
        Initialize rate limiter.

        Args:
            strategy: Rate limiting strategy
            max_requests: Maximum requests allowed in window
            window_seconds: Time window in seconds
            burst_size: Maximum burst size (token bucket only)
        """
        self.strategy = strategy
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self.burst_size = burst_size or max_requests

        # Storage for different strategies
        self._token_buckets: Dict[str, Dict] = defaultdict(self._create_token_bucket)
        self._sliding_windows: Dict[str, Deque[float]] = defaultdict(deque)
        self._fixed_windows: Dict[str, Dict] = defaultdict(self._create_fixed_window)

        self._lock = asyncio.Lock()

    def _create_token_bucket(self) -> Dict:
        """Create initial token bucket state."""
        return {
            "tokens": float(self.burst_size),
            "last_update": time.time()
        }

    def _create_fixed_window(self) -> Dict:
        """Create initial fixed window state."""
        return {
            "count": 0,
            "window_start": time.time()
        }

    async def check_limit(
        self,
        identifier: str,
        tokens: int = 1
    ) -> RateLimitResult:
        """
        Check if request is within rate limits.

        Args:
            identifier: Unique identifier (user ID, IP, etc)
            tokens: Number of tokens to consume (default 1)

        Returns:
            Rate limit result
        """
        async with self._lock:
            if self.strategy == RateLimitStrategy.TOKEN_BUCKET:
                return await self._check_token_bucket(identifier, tokens)
            elif self.strategy == RateLimitStrategy.SLIDING_WINDOW:
                return await self._check_sliding_window(identifier, tokens)
            elif self.strategy == RateLimitStrategy.FIXED_WINDOW:
                return await self._check_fixed_window(identifier, tokens)

    async def _check_token_bucket(self, identifier: str, tokens: int) -> RateLimitResult:
        """Check token bucket rate limit."""
        bucket = self._token_buckets[identifier]
        current_time = time.time()

        # Refill tokens based on time passed
        time_passed = current_time - bucket["last_update"]
        refill_rate = self.max_requests / self.window_seconds
        bucket["tokens"] = min(
            self.burst_size,
            bucket["tokens"] + time_passed * refill_rate
        )
        bucket["last_update"] = current_time

        # Check if enough tokens available
        if bucket["tokens"] >= tokens:
            bucket["tokens"] -= tokens
            return RateLimitResult(
                allowed=True,
                identifier=identifier,
                remaining=int(bucket["tokens"]),
                reset_at=current_time + (self.burst_size - bucket["tokens"]) / refill_rate
            )
        else:
            retry_after = (tokens - bucket["tokens"]) / refill_rate
            return RateLimitResult(
                allowed=False,
                identifier=identifier,
                remaining=int(bucket["tokens"]),
                reset_at=current_time + retry_after,
                retry_after=retry_after
            )

    async def _check_sliding_window(self, identifier: str, tokens: int) -> RateLimitResult:
        """Check sliding window rate limit."""
        window = self._sliding_windows[identifier]
        current_time = time.time()
        window_start = current_time - self.window_seconds

        # Remove old entries
        while window and window[0] < window_start:
            window.popleft()

        # Check if under limit
        if len(window) + tokens <= self.max_requests:
            # Add new entries
            for _ in range(tokens):
                window.append(current_time)

            return RateLimitResult(
                allowed=True,
                identifier=identifier,
                remaining=self.max_requests - len(window),
                reset_at=window[0] + self.window_seconds if window else current_time
            )
        else:
            oldest_request = window[0] if window else current_time
            retry_after = (oldest_request + self.window_seconds) - current_time

            return RateLimitResult(
                allowed=False,
                identifier=identifier,
                remaining=max(0, self.max_requests - len(window)),
                reset_at=oldest_request + self.window_seconds,
                retry_after=max(0, retry_after)
            )

    async def _check_fixed_window(self, identifier: str, tokens: int) -> RateLimitResult:
        """Check fixed window rate limit."""
        window_data = self._fixed_windows[identifier]
        current_time = time.time()

        # Check if we're in a new window
        if current_time - window_data["window_start"] >= self.window_seconds:
            window_data["count"] = 0
            window_data["window_start"] = current_time

        # Check if under limit
        if window_data["count"] + tokens <= self.max_requests:
            window_data["count"] += tokens

            return RateLimitResult(
                allowed=True,
                identifier=identifier,
                remaining=self.max_requests - window_data["count"],
                reset_at=window_data["window_start"] + self.window_seconds
            )
        else:
            reset_at = window_data["window_start"] + self.window_seconds
            retry_after = reset_at - current_time

            return RateLimitResult(
                allowed=False,
                identifier=identifier,
                remaining=max(0, self.max_requests - window_data["count"]),
                reset_at=reset_at,
                retry_after=max(0, retry_after)
            )

    async def reset(self, identifier: str) -> None:
        """
        Reset rate limit for an identifier.

        Args:
            identifier: Identifier to reset
        """
        async with self._lock:
            if identifier in self._token_buckets:
                del self._token_buckets[identifier]
            if identifier in self._sliding_windows:
                del self._sliding_windows[identifier]
            if identifier in self._fixed_windows:
                del self._fixed_windows[identifier]

    async def reset_all(self) -> None:
        """Reset all rate limits."""
        async with self._lock:
            self._token_buckets.clear()
            self._sliding_windows.clear()
            self._fixed_windows.clear()
