"""Response entity representing a system response."""

import uuid
from datetime import datetime
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field


class ResponseMetadata(BaseModel):
    """Metadata about response generation."""

    provider: str = Field(..., description="AI provider used")
    model: str = Field(..., description="Model used for generation")
    tokens_used: Optional[int] = Field(None, description="Number of tokens used")
    latency_ms: Optional[float] = Field(None, description="Response latency in milliseconds")
    finish_reason: Optional[str] = Field(None, description="Why generation stopped")
    extra: Dict[str, Any] = Field(default_factory=dict, description="Additional provider-specific metadata")


class Response(BaseModel):
    """
    Represents a system response to a user message.

    Responses encapsulate both the content and metadata about
    how the response was generated.
    """

    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        description="Unique response identifier"
    )

    message_id: str = Field(
        ...,
        description="ID of the message this response is for"
    )

    session_id: str = Field(
        ...,
        description="ID of the session"
    )

    content: str = Field(
        ...,
        description="Response content/text"
    )

    metadata: ResponseMetadata = Field(
        ...,
        description="Response generation metadata"
    )

    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when response was created"
    )

    is_error: bool = Field(
        default=False,
        description="Whether this response represents an error"
    )

    error_message: Optional[str] = Field(
        default=None,
        description="Error message if is_error is True"
    )

    class Config:
        """Pydantic model configuration."""
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

    def mark_error(self, error_message: str) -> None:
        """Mark this response as an error."""
        self.is_error = True
        self.error_message = error_message

    def to_dict(self) -> Dict[str, Any]:
        """Convert response to dictionary format."""
        return self.model_dump()

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Response":
        """Create response from dictionary."""
        return cls(**data)
