import os
import httpx
import yaml
import base64
import asyncio
from fastapi import HTTPException, Request
from sse_starlette.sse import EventSourceResponse
from dotenv import load_dotenv

# --- Configuration & Setup ---
load_dotenv()
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN")
if not GITHUB_TOKEN:
    raise RuntimeError("GITHUB_TOKEN not found in .env file")

# --- Helper Function ---
def get_auth_headers():
    """Constructs the standard authorization headers for GitHub API calls."""
    return {"Authorization": f"Bearer {GITHUB_TOKEN}", "Accept": "application/vnd.github.v3+json"}

# --- Core Functions (Business Logic) ---

async def fetch_repositories():
    """Fetches all repositories the authenticated user has access to."""
    url = "https://api.github.com/user/repos?per_page=100&sort=pushed"
    headers = get_auth_headers()
    async with httpx.AsyncClient() as client:
        try:
            r = await client.get(url, headers=headers); r.raise_for_status()
            repos = [{"owner": repo['owner']['login'], "name": repo['name']} for repo in r.json()]
            return {"repositories": repos}
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=f"Error fetching repositories: {e.response.text}")

async def fetch_branches(owner: str, repo: str):
    """Fetches all branches for a given repository."""
    url = f"https://api.github.com/repos/{owner}/{repo}/branches"
    headers = get_auth_headers()
    async with httpx.AsyncClient() as client:
        try:
            r = await client.get(url, headers=headers); r.raise_for_status()
            return {"branches": [b['name'] for b in r.json()]}
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)

async def fetch_workflows(owner: str, repo: str, branch: str):
    """Fetches all workflow files for a given branch."""
    url = f"https://api.github.com/repos/{owner}/{repo}/contents/.github/workflows?ref={branch}"
    headers = get_auth_headers()
    async with httpx.AsyncClient() as client:
        try:
            r = await client.get(url, headers=headers); r.raise_for_status()
            workflow_files = [item for item in r.json() if item['type'] == 'file' and item['name'].endswith(('.yml', '.yaml'))]
            return {"workflows": [{"name": wf['name'], "path": wf['path']} for wf in workflow_files]}
        except httpx.HTTPStatusError as e:
            if e.response.status_code == 404: return {"workflows": []}
            raise HTTPException(status_code=e.response.status_code, detail=e.response.text)

async def fetch_jobs_from_workflow(owner: str, repo: str, branch: str, workflow_path: str):
    """Parses a workflow file to find dispatchable jobs."""
    url = f"https://api.github.com/repos/{owner}/{repo}/contents/{workflow_path}?ref={branch}"
    headers = get_auth_headers()
    async with httpx.AsyncClient() as client:
        try:
            r = await client.get(url, headers=headers); r.raise_for_status()
            content = base64.b64decode(r.json()['content']).decode('utf-8')
            yaml_content = yaml.safe_load(content)
            on_trigger = yaml_content.get('on', {})
            is_dispatchable = 'workflow_dispatch' in (on_trigger or {})
            return {"jobs": list(yaml_content.get('jobs', {}).keys()) if is_dispatchable else []}
        except Exception as e:
            raise HTTPException(status_code=500, detail=f"Error parsing workflow: {e}")

async def trigger_workflow(owner: str, repo: str, branch: str, workflow_id: str):
    """Triggers a workflow and finds the new run's ID using a robust polling strategy."""
    trigger_url = f"https://api.github.com/repos/{owner}/{repo}/actions/workflows/{workflow_id}/dispatches"
    runs_url = f"https://api.github.com/repos/{owner}/{repo}/actions/runs?branch={branch}"
    headers = get_auth_headers()
    payload = {"ref": branch}
    async with httpx.AsyncClient() as client:
        try:
            runs_response = await client.get(runs_url, headers=headers); runs_response.raise_for_status()
            runs_data = runs_response.json()
            last_run_id = next((run['id'] for run in runs_data.get('workflow_runs', []) if workflow_id in run['path']), None)
            
            trigger_response = await client.post(trigger_url, headers=headers, json=payload); trigger_response.raise_for_status()
            
            for _ in range(10):
                await asyncio.sleep(2)
                runs_response = await client.get(runs_url, headers=headers)
                runs_data = runs_response.json()
                if runs_data.get('total_count', 0) > 0:
                    latest_run = runs_data['workflow_runs'][0]
                    if workflow_id in latest_run['path'] and latest_run['id'] != last_run_id:
                        return {"message": "Workflow triggered successfully.", "run_id": latest_run['id']}
            raise HTTPException(status_code=408, detail="Could not find the new workflow run in time.")
        except httpx.HTTPStatusError as e:
            raise HTTPException(status_code=e.response.status_code, detail=f"Error from GitHub API: {e.response.text}")

async def generate_logs(owner: str, repo: str, run_id: int, request: Request):
    """Generator function to stream logs using Server-Sent Events."""
    headers = get_auth_headers()
    job_id = None
    async with httpx.AsyncClient(follow_redirects=True) as client:
        yield "data: [STATUS] Waiting for workflow run to start a job...\n\n"
        for _ in range(30):
            if await request.is_disconnected(): break
            jobs_url = f"https://api.github.com/repos/{owner}/{repo}/actions/runs/{run_id}/jobs"
            r = await client.get(jobs_url, headers=headers)
            if r.status_code == 200 and r.json().get('total_count', 0) > 0:
                job_id = r.json()['jobs'][0]['id']
                yield f"data: [STATUS] Job {job_id} started. Preparing to fetch logs...\n\n"; break
            await asyncio.sleep(2)
        if not job_id:
            yield "data: [ERROR] Job did not start within the 60-second time limit.\n\n"; yield "data: [STREAM_END]\n\n"; return
        
        log_url = f"https://api.github.com/repos/{owner}/{repo}/actions/jobs/{job_id}/logs"
        log_ready = False
        for attempt in range(30):
            if await request.is_disconnected(): break
            head_response = await client.head(log_url, headers=headers)
            if head_response.status_code in [200, 302]:
                yield "data: [STATUS] Log endpoint is active. Starting stream...\n\n"; log_ready = True; break
            yield f"data: [STATUS] Log file not ready yet (Attempt {attempt+1}/30). Retrying...\n\n"; await asyncio.sleep(2)
        if not log_ready:
            yield f"data: [ERROR] Could not access logs for job {job_id}.\n\n"; yield "data: [STREAM_END]\n\n"; return
        
        try:
            async with client.stream("GET", log_url, headers=headers) as response:
                response.raise_for_status()
                async for chunk in response.aiter_text():
                    if await request.is_disconnected(): break
                    for line in chunk.splitlines():
                        if line.strip(): yield f"data: {line}\n\n"
        except Exception as e:
             yield f"data: [ERROR] Failed to stream logs: {str(e)}\n\n"
    yield "data: [STREAM_END]\n\n"
