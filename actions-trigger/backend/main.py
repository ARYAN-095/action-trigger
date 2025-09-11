from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from sse_starlette.sse import EventSourceResponse

# Import logic from core and models from models.py
import core
from models import RepoRequest, WorkflowRequest, JobRequest, TriggerRequest

# --- FastAPI App Initialization ---
app = FastAPI()

origins = ["http://localhost:3000", "http://localhost:5173"]
app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# --- API Endpoints ---

@app.get("/api/repositories")
async def get_repositories():
    """Endpoint to fetch all available repositories."""
    return await core.fetch_repositories()

@app.post("/api/branches")
async def get_branches(data: RepoRequest):
    """Endpoint to fetch branches for a selected repository."""
    return await core.fetch_branches(owner=data.owner, repo=data.repo)

@app.post("/api/workflows")
async def get_workflows(data: WorkflowRequest):
    """Endpoint to fetch workflows for a selected branch."""
    return await core.fetch_workflows(owner=data.owner, repo=data.repo, branch=data.branch)

@app.post("/api/jobs")
async def get_jobs_from_workflow(data: JobRequest):
    """Endpoint to fetch dispatchable jobs from a selected workflow file."""
    return await core.fetch_jobs_from_workflow(
        owner=data.owner, repo=data.repo, branch=data.branch, workflow_path=data.workflow_path
    )

@app.post("/api/trigger")
async def trigger_workflow_dispatch(data: TriggerRequest):
    """Endpoint to trigger a workflow run."""
    return await core.trigger_workflow(
        owner=data.owner, repo=data.repo, branch=data.branch, workflow_id=data.workflow_id
    )

@app.get("/api/logs/{owner}/{repo}/{run_id}")
async def stream_logs(owner: str, repo: str, run_id: int, request: Request):
    """Endpoint to stream logs for a specific workflow run."""
    return EventSourceResponse(core.generate_logs(owner, repo, run_id, request))

