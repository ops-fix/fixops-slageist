"""Content filtering for inappropriate or sensitive content."""

import re
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from enum import Enum


class FilterAction(str, Enum):
    """Actions to take when content matches filter."""

    BLOCK = "block"  # Block the content entirely
    REDACT = "redact"  # Redact matched content
    WARN = "warn"  # Allow but warn
    LOG = "log"  # Allow and log


class FilterResult(BaseModel):
    """Result of content filtering."""

    action: FilterAction
    is_allowed: bool
    original_content: str
    filtered_content: Optional[str] = None
    matches: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)


class ContentFilter:
    """
    Filters content based on configurable rules.

    Supports:
    - Word-based blocking
    - Pattern-based detection (regex)
    - Multiple action strategies
    - Customizable redaction
    """

    def __init__(
        self,
        blocked_words: Optional[List[str]] = None,
        blocked_patterns: Optional[List[str]] = None,
        case_sensitive: bool = False,
        redaction_placeholder: str = "[REDACTED]"
    ):
        """
        Initialize content filter.

        Args:
            blocked_words: List of words to filter
            blocked_patterns: List of regex patterns to filter
            case_sensitive: Whether matching is case-sensitive
            redaction_placeholder: Placeholder for redacted content
        """
        self.blocked_words = set(blocked_words or [])
        self.blocked_patterns = blocked_patterns or []
        self.case_sensitive = case_sensitive
        self.redaction_placeholder = redaction_placeholder

        # Compile patterns for efficiency
        self._compiled_patterns = []
        for pattern in self.blocked_patterns:
            try:
                flags = 0 if case_sensitive else re.IGNORECASE
                self._compiled_patterns.append(re.compile(pattern, flags))
            except re.error:
                # Skip invalid patterns
                continue

    async def filter_content(
        self,
        content: str,
        action: FilterAction = FilterAction.WARN,
        metadata: Optional[Dict[str, Any]] = None
    ) -> FilterResult:
        """
        Filter content based on configured rules.

        Args:
            content: Content to filter
            action: Action to take if content matches filters
            metadata: Additional metadata

        Returns:
            Filter result with action taken
        """
        matches = []
        warnings = []

        # Check for blocked words
        content_check = content if self.case_sensitive else content.lower()
        for word in self.blocked_words:
            word_check = word if self.case_sensitive else word.lower()
            if word_check in content_check:
                matches.append(f"blocked_word:{word}")

        # Check for blocked patterns
        for pattern in self._compiled_patterns:
            if pattern.search(content):
                matches.append(f"blocked_pattern:{pattern.pattern}")

        # Determine result based on action
        is_allowed = True
        filtered_content = content

        if matches:
            if action == FilterAction.BLOCK:
                is_allowed = False
                filtered_content = None

            elif action == FilterAction.REDACT:
                is_allowed = True
                filtered_content = self._redact_content(content)

            elif action == FilterAction.WARN:
                is_allowed = True
                warnings.append(f"Content matched {len(matches)} filter(s)")

            elif action == FilterAction.LOG:
                is_allowed = True
                # Just log, content unchanged

        return FilterResult(
            action=action,
            is_allowed=is_allowed,
            original_content=content,
            filtered_content=filtered_content,
            matches=matches,
            warnings=warnings,
            metadata=metadata or {}
        )

    def _redact_content(self, content: str) -> str:
        """
        Redact matched content.

        Args:
            content: Original content

        Returns:
            Redacted content
        """
        redacted = content

        # Redact blocked words
        for word in self.blocked_words:
            if self.case_sensitive:
                redacted = redacted.replace(word, self.redaction_placeholder)
            else:
                # Case-insensitive replacement
                pattern = re.compile(re.escape(word), re.IGNORECASE)
                redacted = pattern.sub(self.redaction_placeholder, redacted)

        # Redact blocked patterns
        for pattern in self._compiled_patterns:
            redacted = pattern.sub(self.redaction_placeholder, redacted)

        return redacted

    def add_blocked_word(self, word: str) -> None:
        """Add a word to the blocked list."""
        self.blocked_words.add(word)

    def remove_blocked_word(self, word: str) -> None:
        """Remove a word from the blocked list."""
        self.blocked_words.discard(word)

    def add_blocked_pattern(self, pattern: str) -> None:
        """Add a regex pattern to the blocked list."""
        try:
            flags = 0 if self.case_sensitive else re.IGNORECASE
            compiled = re.compile(pattern, flags)
            self.blocked_patterns.append(pattern)
            self._compiled_patterns.append(compiled)
        except re.error:
            raise ValueError(f"Invalid regex pattern: {pattern}")

    def clear_filters(self) -> None:
        """Clear all filters."""
        self.blocked_words.clear()
        self.blocked_patterns.clear()
        self._compiled_patterns.clear()
