import json
from pathlib import Path

def get_starter_projects_dump():
    starter_projects = []
    folder = Path(__file__).parent / "starter_projects"
    for file in folder.glob("*.json"):
        with open(file, "r", encoding="utf-8") as f:
            project = json.load(f)
            starter_projects.append(project)
    return starter_projects
