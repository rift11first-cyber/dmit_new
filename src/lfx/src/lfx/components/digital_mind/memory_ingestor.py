from lfx.custom import Component
from lfx.io import MessageTextInput, Output
from langflow.schema.message import Message

class MemoryIngestorComponent(Component):
    display_name = "Memory Ingestor"
    description = "Ingests text content into the Digital Mind memory store."
    icon = "inbox"
    name = "MemoryIngestor"

    inputs = [
        MessageTextInput(
            name="content",
            display_name="Content",
            info="The text content to ingest.",
        ),
        MessageTextInput(
            name="source_reference",
            display_name="Source Reference",
            info="Optional source reference or URL.",
            advanced=True,
        ),
    ]

    outputs = [
        Output(display_name="Status", name="status", method="ingest_memory"),
    ]

    def ingest_memory(self) -> Message:
        from langflow.services.deps import get_db_service
        from langflow.digital_mind.services.ingestion_service import IngestionService
        import asyncio

        content = self.content
        if not content:
            return Message(text="No content provided to ingest.")

        db_service = get_db_service()
        with db_service.with_session() as session:
            user_id = self.user_id if hasattr(self, 'user_id') and self.user_id else None
            if not user_id:
                return Message(text="User context not found. Cannot ingest memory.")
            
            ingestion_service = IngestionService(session)
            
            try:
                loop = asyncio.get_event_loop()
                result = loop.run_until_complete(
                    ingestion_service.ingest_text(
                        user_id=user_id, 
                        content=content,
                        source_reference=self.source_reference
                    )
                )
            except RuntimeError:
                new_loop = asyncio.new_event_loop()
                result = new_loop.run_until_complete(
                    ingestion_service.ingest_text(
                        user_id=user_id, 
                        content=content,
                        source_reference=self.source_reference
                    )
                )

            memories_created = len(result.get("memory_ids", []))
            return Message(text=f"Successfully ingested content into {memories_created} memory chunks.")
