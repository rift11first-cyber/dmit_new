from lfx.custom import Component
from lfx.io import MessageTextInput, Output
from langflow.schema.message import Message

class CognitiveTwinComponent(Component):
    display_name = "Cognitive Twin"
    description = "Simulates a behavioral response based on the user's digital mind."
    icon = "bot"
    name = "CognitiveTwin"

    inputs = [
        MessageTextInput(
            name="scenario",
            display_name="Scenario / Query",
            info="The scenario or question to pose to the cognitive twin.",
        ),
        MessageTextInput(
            name="action",
            display_name="Action",
            info="Action to perform: 'simulate' or 'generate_thought'. Default is 'simulate'.",
            value="simulate",
        ),
    ]

    outputs = [
        Output(display_name="Simulation", name="simulation", method="process_twin"),
    ]

    def process_twin(self) -> Message:
        from langflow.services.deps import get_db_service
        from langflow.digital_mind.services.cognitive_extraction_service import CognitiveExtractionService
        import asyncio

        scenario = self.scenario
        if not scenario:
            return Message(text="No scenario provided.")

        db_service = get_db_service()
        with db_service.with_session() as session:
            user_id = self.user_id if hasattr(self, 'user_id') and self.user_id else None
            if not user_id:
                return Message(text="User context not found. Cannot simulate response.")
            
            cognitive_service = CognitiveExtractionService(session)
            
            try:
                loop = asyncio.get_event_loop()
                result_text = loop.run_until_complete(
                    self._run_twin_logic(user_id, scenario, self.action, session)
                )
            except RuntimeError:
                new_loop = asyncio.new_event_loop()
                result_text = new_loop.run_until_complete(
                    self._run_twin_logic(user_id, scenario, self.action, session)
                )

            return Message(text=result_text)

    async def _run_twin_logic(self, user_id, scenario, action, session) -> str:
        from langflow.digital_mind.services.cognitive_extraction_service import CognitiveExtractionService
        from langflow.digital_mind.services.memory_service import MemoryService
        
        cognitive_service = CognitiveExtractionService() # Assuming API key comes from env later
        memory_service = MemoryService(session)
        
        profile = memory_service.get_latest_profile(user_id)
        if not profile:
            return "No cognitive profile found."
            
        recent_memories = memory_service.get_recent_memories(user_id, days=7, limit=10)
        
        if action == "generate_thought":
            # Generate a proactive thought
            prompt = "Generate a spontaneous 'thought' or 'internal monologue' based on your recent memories."
            return await cognitive_service.simulate_cognitive_twin(prompt, profile.model_dump(), [m.model_dump() for m in recent_memories])
        else:
            return await cognitive_service.simulate_cognitive_twin(scenario, profile.model_dump(), [m.model_dump() for m in recent_memories])
