"""
Demo Workspace — server-side overlay for demo account data isolation.

Stores three kinds of demo-session overrides in a single table:
  • soft_delete  — hides a canonical record from the demo view
  • edit         — stores modified field values for a canonical record
  • add          — stores a brand-new record created by the demo user

Every override row is scoped to a *workspace_id* (a UUID issued per login or
passed as query param) so that different demo sessions are independent AND so
that the canonical data can always be restored by simply clearing overrides.

The canonical demo data in the real tables is **never modified or deleted**.
"""

import uuid
from datetime import datetime
from sqlalchemy import (
    String, Text, DateTime, ForeignKey, Index, func
)
from sqlalchemy.orm import Mapped, mapped_column
from sqlalchemy.dialects.postgresql import UUID, JSONB

from app.database import Base


class DemoOverride(Base):
    """
    Tracks per-session demo workspace changes.

    action:
        'soft_delete' — record_id references the canonical record to hide.
        'edit'        — record_id + override_data contain patched field values.
        'add'         — override_data contains the full record, record_id is the
                        new UUID assigned to the record (not in the real table).
    """
    __tablename__ = "demo_overrides"

    id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), primary_key=True, default=uuid.uuid4,
    )
    workspace_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), nullable=False, index=True,
    )
    entity_type: Mapped[str] = mapped_column(
        String(50), nullable=False,
    )  # 'metric', 'medication', 'reminder', 'document', 'conversation', 'feedback'
    record_id: Mapped[uuid.UUID] = mapped_column(
        UUID(as_uuid=True), nullable=False,
    )
    action: Mapped[str] = mapped_column(
        String(20), nullable=False,
    )  # 'soft_delete', 'edit', 'add'
    override_data: Mapped[dict | None] = mapped_column(
        JSONB, nullable=True,
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(),
    )

    __table_args__ = (
        Index(
            "ix_demo_overrides_ws_entity_record",
            "workspace_id", "entity_type", "record_id",
            unique=True,
        ),
    )
