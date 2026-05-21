"""Digital Mind: Add persistent cognitive memory tables.

Revision ID: dm001_digital_mind_tables
Revises: c187c3b9bb94
Create Date: 2026-05-20
"""

from __future__ import annotations

import sqlalchemy as sa
from alembic import op

# revision identifiers
revision = "dm001_digital_mind_tables"
down_revision = "d306e5c17c41"  # latest head before Digital Mind
branch_labels = None
depends_on = None


def upgrade() -> None:
    # ── Memory Entries ──────────────────────────────────────────────────────
    op.create_table(
        "dm_memory_entries",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("summary", sa.Text(), nullable=True),
        sa.Column("source_type", sa.String(), nullable=False, server_default="text"),
        sa.Column("source_reference", sa.String(), nullable=True),
        sa.Column("memory_type", sa.String(), nullable=False, server_default="episodic"),
        sa.Column("tags", sa.JSON(), nullable=True),
        sa.Column("entities", sa.JSON(), nullable=True),
        sa.Column("emotional_valence", sa.String(), nullable=False, server_default="neutral"),
        sa.Column("emotional_intensity", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("importance_score", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("novelty_score", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("chroma_id", sa.String(), nullable=True),
        sa.Column("embedding_model", sa.String(), nullable=True),
        sa.Column("occurred_at", sa.DateTime(), nullable=True),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("updated_at", sa.DateTime(), nullable=False),
        sa.Column("last_accessed_at", sa.DateTime(), nullable=True),
        sa.Column("is_consolidated", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("consolidation_parent_id", sa.Uuid(), nullable=True),
        sa.Column("extra_metadata", sa.JSON(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_dm_memory_entries_user_id", "dm_memory_entries", ["user_id"])
    op.create_index("ix_dm_memory_entries_memory_type", "dm_memory_entries", ["memory_type"])
    op.create_index("ix_dm_memory_entries_importance_score", "dm_memory_entries", ["importance_score"])
    op.create_index("ix_dm_memory_entries_chroma_id", "dm_memory_entries", ["chroma_id"])
    op.create_index("ix_dm_memory_entries_source_type", "dm_memory_entries", ["source_type"])

    # ── Cognitive Profiles ──────────────────────────────────────────────────
    op.create_table(
        "dm_cognitive_profiles",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("analytical_score", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("creative_score", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("systems_thinking_score", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("autonomy_score", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("risk_tolerance", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("abstraction_preference", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("exploration_drive", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("communication_style", sa.JSON(), nullable=True),
        sa.Column("expertise_areas", sa.JSON(), nullable=True),
        sa.Column("recurring_themes", sa.JSON(), nullable=True),
        sa.Column("decision_tendencies", sa.JSON(), nullable=True),
        sa.Column("philosophical_tendencies", sa.JSON(), nullable=True),
        sa.Column("cognitive_labels", sa.JSON(), nullable=True),
        sa.Column("top_interests", sa.JSON(), nullable=True),
        sa.Column("memory_count", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("total_words_ingested", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("last_updated_at", sa.DateTime(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("user_id"),
    )
    op.create_index("ix_dm_cognitive_profiles_user_id", "dm_cognitive_profiles", ["user_id"])

    # ── Personality Snapshots ───────────────────────────────────────────────
    op.create_table(
        "dm_personality_snapshots",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("profile_data", sa.JSON(), nullable=False),
        sa.Column("trigger", sa.String(), nullable=False, server_default="scheduled"),
        sa.Column("memory_count_at_snapshot", sa.Integer(), nullable=False, server_default="0"),
        sa.Column("snapshot_at", sa.DateTime(), nullable=False),
        sa.Column("label", sa.String(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_dm_personality_snapshots_user_id", "dm_personality_snapshots", ["user_id"])

    # ── Life Events ─────────────────────────────────────────────────────────
    op.create_table(
        "dm_life_events",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("memory_id", sa.Uuid(), nullable=True),
        sa.Column("title", sa.String(), nullable=False),
        sa.Column("description", sa.Text(), nullable=True),
        sa.Column("category", sa.String(), nullable=False, server_default="general"),
        sa.Column("emotional_valence", sa.String(), nullable=False, server_default="neutral"),
        sa.Column("significance", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("occurred_at", sa.DateTime(), nullable=False),
        sa.Column("created_at", sa.DateTime(), nullable=False),
        sa.Column("life_phase", sa.String(), nullable=True),
        sa.Column("tags", sa.JSON(), nullable=True),
        sa.Column("extra_metadata", sa.JSON(), nullable=True),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_dm_life_events_user_id", "dm_life_events", ["user_id"])
    op.create_index("ix_dm_life_events_occurred_at", "dm_life_events", ["occurred_at"])
    op.create_index("ix_dm_life_events_category", "dm_life_events", ["category"])

    # ── Reflections ─────────────────────────────────────────────────────────
    op.create_table(
        "dm_reflections",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("content", sa.Text(), nullable=False),
        sa.Column("reflection_type", sa.String(), nullable=False, server_default="insight"),
        sa.Column("confidence", sa.Float(), nullable=False, server_default="0.7"),
        sa.Column("is_pinned", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("is_dismissed", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("user_rating", sa.Integer(), nullable=True),
        sa.Column("source_memory_ids", sa.JSON(), nullable=True),
        sa.Column("time_span_days", sa.Integer(), nullable=True),
        sa.Column("generated_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_dm_reflections_user_id", "dm_reflections", ["user_id"])
    op.create_index("ix_dm_reflections_generated_at", "dm_reflections", ["generated_at"])
    op.create_index("ix_dm_reflections_reflection_type", "dm_reflections", ["reflection_type"])

    # ── Contradictions ──────────────────────────────────────────────────────
    op.create_table(
        "dm_contradictions",
        sa.Column("id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("description", sa.Text(), nullable=False),
        sa.Column("evidence_a", sa.Text(), nullable=False),
        sa.Column("evidence_b", sa.Text(), nullable=False),
        sa.Column("memory_a_id", sa.Uuid(), nullable=True),
        sa.Column("memory_b_id", sa.Uuid(), nullable=True),
        sa.Column("severity", sa.Float(), nullable=False, server_default="0.5"),
        sa.Column("is_resolved", sa.Boolean(), nullable=False, server_default="0"),
        sa.Column("resolution_note", sa.Text(), nullable=True),
        sa.Column("detected_at", sa.DateTime(), nullable=False),
        sa.ForeignKeyConstraint(["user_id"], ["user.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_dm_contradictions_user_id", "dm_contradictions", ["user_id"])


def downgrade() -> None:
    op.drop_table("dm_contradictions")
    op.drop_table("dm_reflections")
    op.drop_table("dm_life_events")
    op.drop_table("dm_personality_snapshots")
    op.drop_table("dm_cognitive_profiles")
    op.drop_table("dm_memory_entries")
