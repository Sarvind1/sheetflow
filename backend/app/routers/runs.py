from fastapi import APIRouter, HTTPException
from typing import List, Dict, Any
import json
from pathlib import Path
from datetime import datetime
import uuid
import pandas as pd

from app.models.run import WorkflowRun, NodeResult
from app.models.workflow import Workflow
from app.config import settings
from app.services.excel_service import ExcelService

router = APIRouter()


def get_run_path(run_id: str) -> Path:
    """Get the file path for a run."""
    return settings.runs_dir / f"{run_id}.json"


def get_workflow_path(workflow_id: str) -> Path:
    """Get the file path for a workflow."""
    return settings.workflows_dir / f"{workflow_id}.json"


@router.get("/", response_model=List[WorkflowRun])
async def list_runs():
    """List all workflow runs."""
    runs = []
    for file_path in settings.runs_dir.glob("*.json"):
        try:
            with open(file_path, "r") as f:
                run_data = json.load(f)
                runs.append(WorkflowRun(**run_data))
        except Exception as e:
            print(f"Error loading run {file_path}: {e}")

    # Sort by start_time descending
    runs.sort(key=lambda x: x.start_time, reverse=True)
    return runs


@router.post("/execute/{workflow_id}", response_model=WorkflowRun)
async def execute_workflow(workflow_id: str):
    """Execute a workflow."""
    workflow_path = get_workflow_path(workflow_id)

    if not workflow_path.exists():
        raise HTTPException(status_code=404, detail="Workflow not found")

    # Load workflow
    with open(workflow_path, "r") as f:
        workflow_data = json.load(f)
    workflow = Workflow(**workflow_data)

    # Create run record
    run_id = str(uuid.uuid4())
    run = WorkflowRun(
        id=run_id,
        workflow_id=workflow.id,
        workflow_name=workflow.name,
        status="running",
        start_time=datetime.utcnow().isoformat(),
        node_results=[],
        total_nodes=len(workflow.nodes),
        completed_nodes=0
    )

    # Execute workflow
    try:
        excel_context = None
        node_outputs: Dict[str, Any] = {}

        # Build execution order (simple topological sort)
        execution_order = build_execution_order(workflow)

        for node in execution_order:
            node_result = NodeResult(
                node_id=node.id,
                status="running",
                start_time=datetime.utcnow().isoformat()
            )

            try:
                # Execute node
                output = await execute_node(node, node_outputs, excel_context)
                node_outputs[node.id] = output

                # Update Excel context if node opens a workbook
                if node.type == "excel_open":
                    excel_context = ExcelService()
                    excel_context.__enter__()
                    excel_context.open_workbook(node.data.get("workbook_path"))

                node_result.status = "success"
                node_result.output = str(output) if output is not None else None
                node_result.end_time = datetime.utcnow().isoformat()
                run.completed_nodes += 1

            except Exception as e:
                node_result.status = "error"
                node_result.error = str(e)
                node_result.end_time = datetime.utcnow().isoformat()
                run.status = "error"

            run.node_results.append(node_result)

        # Cleanup
        if excel_context:
            excel_context.__exit__()

        if run.status != "error":
            run.status = "success"

    except Exception as e:
        run.status = "error"
        print(f"Workflow execution error: {e}")

    run.end_time = datetime.utcnow().isoformat()

    # Save run
    run_path = get_run_path(run_id)
    with open(run_path, "w") as f:
        json.dump(run.model_dump(), f, indent=2)

    return run


@router.get("/{run_id}/status", response_model=WorkflowRun)
async def get_run_status(run_id: str):
    """Get the status of a workflow run."""
    run_path = get_run_path(run_id)

    if not run_path.exists():
        raise HTTPException(status_code=404, detail="Run not found")

    with open(run_path, "r") as f:
        run_data = json.load(f)

    return WorkflowRun(**run_data)


def build_execution_order(workflow: Workflow) -> List:
    """Build execution order using topological sort."""
    # Simple implementation - assumes acyclic graph
    # In production, add cycle detection
    from collections import defaultdict, deque

    # Build adjacency list
    in_degree = defaultdict(int)
    adjacency = defaultdict(list)
    node_map = {node.id: node for node in workflow.nodes}

    for node in workflow.nodes:
        if node.id not in in_degree:
            in_degree[node.id] = 0

    for edge in workflow.edges:
        adjacency[edge.source].append(edge.target)
        in_degree[edge.target] += 1

    # Topological sort
    queue = deque([node_id for node_id in in_degree if in_degree[node_id] == 0])
    result = []

    while queue:
        node_id = queue.popleft()
        result.append(node_map[node_id])

        for neighbor in adjacency[node_id]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    return result


async def execute_node(node, node_outputs: Dict[str, Any], excel_context) -> Any:
    """Execute a single node."""
    node_type = node.type
    data = node.data

    # CSV operations
    if node_type == "csv_read":
        file_path = data.get("file_path")
        df = pd.read_csv(file_path)
        return df

    # Excel operations
    elif node_type == "excel_open":
        # Already handled in main execution loop
        return f"Opened: {data.get('workbook_path')}"

    elif node_type == "excel_load":
        if not excel_context:
            raise ValueError("No Excel workbook is open")

        # Get data from previous node
        source_data = None
        # In a real implementation, trace back to find the data source
        # For now, just a placeholder
        table_name = data.get("table_name")
        return f"Loaded data to table: {table_name}"

    elif node_type == "excel_calculate":
        if not excel_context:
            raise ValueError("No Excel workbook is open")
        duration = excel_context.calculate(data.get("mode", "full"))
        return f"Calculated in {duration}s"

    elif node_type == "excel_refresh_pivots":
        if not excel_context:
            raise ValueError("No Excel workbook is open")
        count = excel_context.refresh_all_pivots()
        return f"Refreshed {count} pivot tables"

    elif node_type == "excel_save":
        if not excel_context:
            raise ValueError("No Excel workbook is open")
        output_path = data.get("output_path")
        saved_path = excel_context.save_workbook(output_path)
        return f"Saved to: {saved_path}"

    elif node_type == "excel_export_image":
        raise NotImplementedError("Image export requires xlwings on Windows")

    elif node_type == "excel_export_pdf":
        raise NotImplementedError("PDF export requires xlwings on Windows")

    else:
        raise ValueError(f"Unknown node type: {node_type}")
