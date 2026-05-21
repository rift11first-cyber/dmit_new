from lfx.custom import Component
from lfx.io import DropdownInput, IntInput, MessageTextInput, Output
from langflow.schema import Data

class MemoryRetrieverComponent(Component):
    display_name = "Memory Retriever"
    description = "Retrieves semantic memories from the Digital Mind."
    icon = "brain"
    name = "MemoryRetriever"

    inputs = [
        MessageTextInput(
            name="query",
            display_name="Search Query",
            info="The text to search for within your memories.",
        ),
        IntInput(
            name="limit",
            display_name="Max Results",
            value=5,
            info="Maximum number of memories to retrieve.",
        ),
        DropdownInput(
            name="memory_type",
            display_name="Memory Type",
            options=["All", "episodic", "semantic", "identity", "goal"],
            value="All",
            info="Filter by specific memory type.",
        ),
    ]

    outputs = [
        Output(display_name="Memories", name="memories", method="retrieve_memories"),
    ]

    def retrieve_memories(self) -> list[Data]:
        # Implementation will require access to the DB session and EmbeddingService.
        # Since Langflow components run asynchronously with context, we can access the session via dependencies.
        # For simplicity and ease of use in Langflow 1.0+, we can use the backend API directly or use internal services.
        from langflow.services.deps import get_db_service
        from langflow.digital_mind.services.embedding_service import EmbeddingService
        import asyncio

        # Temporary minimal implementation using standard DB session logic
        query = self.query
        if not query:
            return []

        db_service = get_db_service()
        with db_service.with_session() as session:
            # We assume user context is available or hardcoded for a single user for now
            # In a real environment, user_id is injected or fetched from context
            user_id = self.user_id if hasattr(self, 'user_id') and self.user_id else None
            if not user_id:
                # Fallback to an empty list if no user context is found
                return []
            
            embedding_service = EmbeddingService(session)
            
            filter_kwargs = {}
            if self.memory_type != "All":
                filter_kwargs["memory_type"] = self.memory_type

            # Run async search in event loop
            try:
                loop = asyncio.get_event_loop()
                results = loop.run_until_complete(
                    embedding_service.search_memories(
                        query=query,
                        user_id=user_id,
                        limit=self.limit,
                        **filter_kwargs
                    )
                )
            except RuntimeError:
                # If event loop is already running, create a new one for this sync component call
                new_loop = asyncio.new_event_loop()
                results = new_loop.run_until_complete(
                    embedding_service.search_memories(
                        query=query,
                        user_id=user_id,
                        limit=self.limit,
                        **filter_kwargs
                    )
                )

            # Convert to Data schema
            data_list = []
            for res in results:
                data_list.append(Data(
                    text=res.get("document", ""),
                    metadata=res.get("metadata", {})
                ))
            return data_list
