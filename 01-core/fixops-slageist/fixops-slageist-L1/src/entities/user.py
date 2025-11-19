"""User entity representing a system user."""

import uuid
from datetime import datetime
from enum import Enum
from typing import Dict, Any, Optional, List
from pydantic import BaseModel, Field


class UserRole(str, Enum):
    """User roles for access control."""

    ADMIN = "admin"
    USER = "user"
    GUEST = "guest"
    BANNED = "banned"


class User(BaseModel):
    """
    Represents a user interacting with the system.

    Users can exist across multiple platforms and maintain
    unified identity and permissions.
    """

    id: str = Field(
        default_factory=lambda: str(uuid.uuid4()),
        description="Unique user identifier"
    )

    platform_id: str = Field(
        ...,
        description="User ID on the platform (QQ number, Telegram ID, etc)"
    )

    platform: str = Field(
        ...,
        description="Platform where user is from (qq, telegram, discord, etc)"
    )

    username: Optional[str] = Field(
        default=None,
        description="User's display name or username"
    )

    role: UserRole = Field(
        default=UserRole.USER,
        description="User's role and permission level"
    )

    is_active: bool = Field(
        default=True,
        description="Whether user account is active"
    )

    preferences: Dict[str, Any] = Field(
        default_factory=dict,
        description="User preferences and settings"
    )

    metadata: Dict[str, Any] = Field(
        default_factory=dict,
        description="Additional user metadata"
    )

    created_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp when user was created"
    )

    last_seen_at: datetime = Field(
        default_factory=datetime.utcnow,
        description="Timestamp of last user activity"
    )

    tags: List[str] = Field(
        default_factory=list,
        description="User tags for categorization"
    )

    class Config:
        """Pydantic model configuration."""
        json_encoders = {
            datetime: lambda v: v.isoformat()
        }

    def is_admin(self) -> bool:
        """Check if user has admin privileges."""
        return self.role == UserRole.ADMIN

    def is_banned(self) -> bool:
        """Check if user is banned."""
        return self.role == UserRole.BANNED or not self.is_active

    def can_access(self, required_role: UserRole = UserRole.USER) -> bool:
        """
        Check if user has sufficient permissions.

        Args:
            required_role: Minimum role required

        Returns:
            True if user has sufficient permissions
        """
        if not self.is_active or self.is_banned():
            return False

        role_hierarchy = {
            UserRole.GUEST: 0,
            UserRole.USER: 1,
            UserRole.ADMIN: 2
        }

        return role_hierarchy.get(self.role, 0) >= role_hierarchy.get(required_role, 0)

    def update_last_seen(self) -> None:
        """Update last seen timestamp to current time."""
        self.last_seen_at = datetime.utcnow()

    def to_dict(self) -> Dict[str, Any]:
        """Convert user to dictionary format."""
        return self.model_dump()

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "User":
        """Create user from dictionary."""
        return cls(**data)
