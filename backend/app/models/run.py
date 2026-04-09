from typing import Dict, Any, List, Optional
from pydantic import BaseModel
from datetime import datetime

class NodeResult(BaseModel):
    node_id: str
    status: str  # "pending", "running", "success", "error"
    start_time: Optional[str] = None
    end_time: Optional[str] = None
    output: Optional[Any] = None
    error: Optional[str] = None

class WorkflowRun(BaseModel):
    id: str
    workflow_id: str
    workflow_name: str
    status: str  # "pending", "running", "success", "error", "partial"
    start_time: str
    end_time: Optional[str] = None
    node_results: List[NodeResult]
    total_nodes: int
    completed_nodes: int
