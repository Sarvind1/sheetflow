from fastapi import APIRouter, HTTPException
from typing import List
import json
from pathlib import Path
from datetime import datetime
import uuid

from app.models.workflow import Workflow, WorkflowCreate, WorkflowUpdate
from app.config import settings

router = APIRouter()


def get_workflow_path(workflow_id: str) -> Path:
    """Get the file path for a workflow."""
    return settings.workflows_dir / f"{workflow_id}.json"


@router.get("/", response_model=List[Workflow])
async def list_workflows():
    """List all workflows."""
    workflows = []
    for file_path in settings.workflows_dir.glob("*.json"):
        try:
            with open(file_path, "r") as f:
                workflow_data = json.load(f)
                workflows.append(Workflow(**workflow_data))
        except Exception as e:
            print(f"Error loading workflow {file_path}: {e}")
    return workflows


@router.post("/", response_model=Workflow)
async def create_workflow(workflow: WorkflowCreate):
    """Create a new workflow."""
    workflow_id = str(uuid.uuid4())
    now = datetime.utcnow().isoformat()

    workflow_data = Workflow(
        id=workflow_id,
        name=workflow.name,
        description=workflow.description,
        nodes=workflow.nodes,
        edges=workflow.edges,
        created_at=now,
        updated_at=now
    )

    workflow_path = get_workflow_path(workflow_id)
    with open(workflow_path, "w") as f:
        json.dump(workflow_data.model_dump(), f, indent=2)

    return workflow_data


@router.get("/{workflow_id}", response_model=Workflow)
async def get_workflow(workflow_id: str):
    """Get a specific workflow."""
    workflow_path = get_workflow_path(workflow_id)

    if not workflow_path.exists():
        raise HTTPException(status_code=404, detail="Workflow not found")

    with open(workflow_path, "r") as f:
        workflow_data = json.load(f)

    return Workflow(**workflow_data)


@router.put("/{workflow_id}", response_model=Workflow)
async def update_workflow(workflow_id: str, workflow_update: WorkflowUpdate):
    """Update a workflow."""
    workflow_path = get_workflow_path(workflow_id)

    if not workflow_path.exists():
        raise HTTPException(status_code=404, detail="Workflow not found")

    with open(workflow_path, "r") as f:
        workflow_data = json.load(f)

    # Update fields
    update_data = workflow_update.model_dump(exclude_unset=True)
    workflow_data.update(update_data)
    workflow_data["updated_at"] = datetime.utcnow().isoformat()

    with open(workflow_path, "w") as f:
        json.dump(workflow_data, f, indent=2)

    return Workflow(**workflow_data)


@router.delete("/{workflow_id}")
async def delete_workflow(workflow_id: str):
    """Delete a workflow."""
    workflow_path = get_workflow_path(workflow_id)

    if not workflow_path.exists():
        raise HTTPException(status_code=404, detail="Workflow not found")

    workflow_path.unlink()
    return {"message": "Workflow deleted successfully"}
