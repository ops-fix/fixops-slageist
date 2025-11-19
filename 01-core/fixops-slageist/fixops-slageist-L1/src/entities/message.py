"""Message entity representing a single message in a conversation."""

import uuid
from datetime import datetime
from enum import Enum
from typing import Dict, Any, Optional
from pydantic import BaseModel, Field


class MessageType(str, Enum):
    """Types of messages supported by the system."""

    TEXT = "text"
    IMAGE = "image"
    AUDIO = "audio"
    VIDEO = "video"
    FILE = "file"
    SYSTEM = "system"
    ERROR = "error"


class Message(BaseModel):
    """
    Represents a single message in a conversation.

    Messages are the fundamental unit of communication in FixOpsSLAgeist,
    supporting multiple content types and rich metadata.
    """

    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        description="Unique message identifier"
    )

    session_id: str = Field(
        ...,
        description="ID of the session this message belongs to"
    )

    user_id: str = Field(
        ...,
        description="ID of the user who sent the message"
    )

    type: MessageType = Field(
        default=MessageType.TEXT,
        description="Type of message content"
    )

    content: str = Field(
        ...,
        description="Message content (text or reference to media)"
    )

    metadata: Dict[str, Any] = Field(
        default_factory=dict,
        description="Additional metadata (platform info, attachments, etc)"
    )

    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when message was created"
    )

    parent_id: Optional[str] = Field(
        default=None,
        description="ID of parent message if this is a reply"
    )

    class Config:
        """Pydantic model configuration."""
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

    def is_reply(self) -> bool:
        """Check if this message is a reply to another message."""
        return self.parent_id is not None

    def to_dict(self) -> Dict[str, Any]:
        """Convert message to dictionary format."""
        return self.model_dump()

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "Message":
        """Create message from dictionary."""
        return cls(**data)
