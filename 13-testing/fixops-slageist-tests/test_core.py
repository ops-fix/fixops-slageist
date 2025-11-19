"""Tests for fixops-slageist-core modules."""

import pytest
import sys
from pathlib import Path

# Add modules to path
sys.path.insert(0, str(Path(__file__).parent.parent.parent / "01-core" / "fixops-slageist-core" / "src"))


@pytest.mark.asyncio
async def test_provider_registry():
    """Test provider registry basic functionality."""
    from providers.registry import ProviderRegistry

    registry = ProviderRegistry()
    assert registry is not None
    assert len(registry.list_providers()) == 0


def test_message_entity():
    """Test message entity creation."""
    from entities.message import Message, MessageType

    message = Message(
        session_id="test-session",
        user_id="test-user",
        content="Hello world",
        type=MessageType.TEXT
    )

    assert message.content == "Hello world"
    assert message.type == MessageType.TEXT
    assert message.session_id == "test-session"


def test_session_entity():
    """Test session entity."""
    from entities.session import Session, SessionStatus

    session = Session(
        user_id="test-user",
        platform="telegram"
    )

    assert session.is_active()
    assert session.platform == "telegram"
    assert session.status == SessionStatus.ACTIVE

    session.end()
    assert not session.is_active()
    assert session.status == SessionStatus.ENDED


def test_user_entity():
    """Test user entity."""
    from entities.user import User, UserRole

    user = User(
        platform_id="12345",
        platform="telegram",
        username="testuser",
        role=UserRole.USER
    )

    assert user.can_access(UserRole.USER)
    assert not user.is_admin()
    assert not user.is_banned()


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
