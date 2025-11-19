"""Session entity representing a conversation session."""

import uuid
from datetime import datetime
from enum import Enum
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field


class SessionStatus(str, Enum):
    """Status of a conversation session."""

    ACTIVE = "active"
    PAUSED = "paused"
    ENDED = "ended"
    ERROR = "error"


class Session(BaseModel):
    """
    Represents a conversation session between a user and the system.

    Sessions maintain context and state across multiple messages,
    enabling coherent multi-turn conversations.
    """

    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        description="Unique session identifier"
    )

    user_id: str = Field(
        ...,
        description="ID of the user in this session"
    )

    platform: str = Field(
        ...,
        description="Platform where session originated (qq, telegram, discord, etc)"
    )

    status: SessionStatus = Field(
        default=SessionStatus.ACTIVE,
        description="Current session status"
    )

    context: Dict[str, Any] = Field(
        default_factory=dict,
        description="Session context and state"
    )

    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when session was created"
    )

    updated_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp of last session update"
    )

    expires_at: Optional[datetime] = Field(
        default=None,
        description="Session expiration timestamp"
    )

    metadata: Dict[str, Any] = Field(
        default_factory=dict,
        description="Additional session metadata"
    )

    class Config:
        """Pydantic model configuration."""
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

    def is_active(self) -> bool:
        """Check if session is currently active."""
        if self.status != SessionStatus.ACTIVE:
            return False

        if self.expires_at and datetime.utcnow() > self.expires_at:
            return False

        return True

    def update_timestamp(self) -> None:
        """Update the updated_at timestamp to current time."""
        self.updated_at = datetime.utcnow()

    def end(self) -> None:
        """Mark session as ended."""
        self.status = SessionStatus.ENDED
        self.update_timestamp()

    def to_dict(self) -> Dict[str, Any]:
        """Convert session to dictionary format."""
        return self.model_dump()

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Session":
        """Create session from dictionary."""
        return cls(**data)
