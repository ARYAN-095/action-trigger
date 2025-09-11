from fastapi import FastAPI
import httpx
import os

app = FastAPI()

# ✅ Load your GitHub token from env instead of hardcoding
GITHUB_TOKEN = os.getenv("GITHUB_TOKEN", "your_token_here")


@app.get("/api/repos")
async def list_repos():
    headers = {"Authorization": f"token {GITHUB_TOKEN}"}
    async with httpx.AsyncClient() as client:
        response = await client.get("https://api.github.com/user/repos", headers=headers)

    if response.status_code != 200:
        return {"error": response.text}

    return response.json()
