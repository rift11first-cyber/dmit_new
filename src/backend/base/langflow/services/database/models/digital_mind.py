from datetime import datetime, timezone
from typing import Optional
from uuid import UUID, uuid4

from sqlmodel import Field, SQLModel

class MemoryEntry(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    flow_id: UUID = Field(index=True) # Ties the memory to the Twin (Flow)
    content: str
    memory_metadata: str = Field(default="{}")
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
    importance: int = Field(default=1)

class CognitiveProfile(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    flow_id: UUID = Field(index=True, unique=True)
    personality_traits: str = Field(default="[]")
    core_beliefs: str = Field(default="[]")
    updated_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Reflection(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    flow_id: UUID = Field(index=True)
    summary: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Contradiction(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    flow_id: UUID = Field(index=True)
    description: str
    resolved: bool = Field(default=False)
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class LifeEvent(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    flow_id: UUID = Field(index=True)
    event_description: str
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PersonalitySnapshot(SQLModel, table=True):
    id: UUID = Field(default_factory=uuid4, primary_key=True)
    flow_id: UUID = Field(index=True)
    snapshot_data: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))
