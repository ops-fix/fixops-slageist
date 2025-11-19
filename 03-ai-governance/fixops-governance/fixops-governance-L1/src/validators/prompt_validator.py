"""Prompt validation with schema support."""

import re
from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field
from enum import Enum


class ValidationStatus(str, Enum):
    """Validation result status."""

    VALID = "valid"
    INVALID = "invalid"
    WARNING = "warning"


class PromptSchema(BaseModel):
    """Schema for prompt validation."""

    max_length: int = Field(default=10000, description="Maximum prompt length")
    min_length: int = Field(default=1, description="Minimum prompt length")
    allowed_patterns: List[str] = Field(
        default_factory=lambda: ["^[\\s\\S]*$"],
        description="Regex patterns that prompt must match"
    )
    blocked_patterns: List[str] = Field(
        default_factory=list,
        description="Regex patterns that prompt must NOT match"
    )
    required_keywords: List[str] = Field(
        default_factory=list,
        description="Keywords that must be present"
    )
    blocked_keywords: List[str] = Field(
        default_factory=list,
        description="Keywords that must NOT be present"
    )


class ValidationResult(BaseModel):
    """Result of prompt validation."""

    status: ValidationStatus
    is_valid: bool
    errors: List[str] = Field(default_factory=list)
    warnings: List[str] = Field(default_factory=list)
    metadata: Dict[str, Any] = Field(default_factory=dict)


class PromptValidator:
    """
    Validates prompts against defined schemas.

    Provides comprehensive validation including:
    - Length checks
    - Pattern matching (allowed/blocked)
    - Keyword presence/absence
    - Custom validation rules
    """

    def __init__(self, default_schema: Optional[PromptSchema] = None):
        """
        Initialize prompt validator.

        Args:
            default_schema: Default schema to use if none provided
        """
        self.default_schema = default_schema or PromptSchema()

    async def validate(
        self,
        prompt: str,
        schema: Optional[PromptSchema] = None,
        metadata: Optional[Dict[str, Any]] = None
    ) -> ValidationResult:
        """
        Validate a prompt against a schema.

        Args:
            prompt: Prompt text to validate
            schema: Validation schema (uses default if None)
            metadata: Additional metadata for validation

        Returns:
            Validation result with status and details
        """
        schema = schema or self.default_schema
        errors = []
        warnings = []

        # Length validation
        prompt_length = len(prompt)
        if prompt_length > schema.max_length:
            errors.append(
                f"Prompt length {prompt_length} exceeds maximum {schema.max_length}"
            )

        if prompt_length < schema.min_length:
            errors.append(
                f"Prompt length {prompt_length} is below minimum {schema.min_length}"
            )

        # Allowed pattern validation
        if schema.allowed_patterns:
            pattern_matched = False
            for pattern in schema.allowed_patterns:
                try:
                    if re.match(pattern, prompt, re.DOTALL):
                        pattern_matched = True
                        break
                except re.error as e:
                    warnings.append(f"Invalid allowed pattern '{pattern}': {e}")

            if not pattern_matched and schema.allowed_patterns:
                errors.append("Prompt does not match any allowed patterns")

        # Blocked pattern validation
        for pattern in schema.blocked_patterns:
            try:
                if re.search(pattern, prompt, re.IGNORECASE):
                    errors.append(f"Prompt contains blocked pattern: {pattern}")
            except re.error as e:
                warnings.append(f"Invalid blocked pattern '{pattern}': {e}")

        # Required keywords validation
        prompt_lower = prompt.lower()
        for keyword in schema.required_keywords:
            if keyword.lower() not in prompt_lower:
                errors.append(f"Required keyword missing: {keyword}")

        # Blocked keywords validation
        for keyword in schema.blocked_keywords:
            if keyword.lower() in prompt_lower:
                errors.append(f"Blocked keyword found: {keyword}")

        # Determine status
        if errors:
            status = ValidationStatus.INVALID
            is_valid = False
        elif warnings:
            status = ValidationStatus.WARNING
            is_valid = True
        else:
            status = ValidationStatus.VALID
            is_valid = True

        return ValidationResult(
            status=status,
            is_valid=is_valid,
            errors=errors,
            warnings=warnings,
            metadata=metadata or {}
        )

    def create_schema(
        self,
        max_length: int = 10000,
        min_length: int = 1,
        allowed_patterns: Optional[List[str]] = None,
        blocked_patterns: Optional[List[str]] = None,
        required_keywords: Optional[List[str]] = None,
        blocked_keywords: Optional[List[str]] = None
    ) -> PromptSchema:
        """
        Create a new prompt schema.

        Args:
            max_length: Maximum prompt length
            min_length: Minimum prompt length
            allowed_patterns: Allowed regex patterns
            blocked_patterns: Blocked regex patterns
            required_keywords: Required keywords
            blocked_keywords: Blocked keywords

        Returns:
            New PromptSchema instance
        """
        return PromptSchema(
            max_length=max_length,
            min_length=min_length,
            allowed_patterns=allowed_patterns or ["^[\\s\\S]*$"],
            blocked_patterns=blocked_patterns or [],
            required_keywords=required_keywords or [],
            blocked_keywords=blocked_keywords or []
        )
