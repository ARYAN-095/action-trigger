from pydantic import BaseModel

# --- Pydantic Models for API Request Validation ---

class RepoRequest(BaseModel):
    """Request model for operations requiring owner and repo."""
    owner: str
    repo: str

class WorkflowRequest(RepoRequest):
    """Request model for operations requiring a branch."""
    branch: str

class JobRequest(WorkflowRequest):
    """Request model for fetching jobs, requiring a workflow path."""
    workflow_path: str

class TriggerRequest(WorkflowRequest):
    """Request model for triggering a workflow, requiring a workflow ID."""
    workflow_id: str
