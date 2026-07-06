import os
import httpx
from fastapi import FastAPI, HTTPException, Depends, BackgroundTasks, Header
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from typing import List, Optional
from github_client import github

from database import get_db, engine
import models

# Initialize Database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(
    title="Smart CI/CD Monitor API",
    description="FastAPI Webhook parser, Slack alerting system, and PostgreSQL metric aggregates.",
    version="1.0.0"
)

# Enable CORS for local cross-origin React frontend queries
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Load configuration from environment variables
SLACK_WEBHOOK_URL = os.getenv("SLACK_WEBHOOK_URL")
SMTP_RECIPIENT = os.getenv("SMTP_RECIPIENT")

async def send_slack_notification(text: str):
    """Sends a formatted notification card to the Slack webhook channel."""
    if not SLACK_WEBHOOK_URL:
        print("[WARN] Slack Webhook URL not configured. Skipping alert dispatch.")
        return
    
    payload = {"text": text}
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(SLACK_WEBHOOK_URL, json=payload)
            print(f"[INFO] Slack Alert dispatched. Response status: {response.status_code}")
        except Exception as e:
            print(f"[ERROR] Failed to send Slack notification: {e}")

@app.get("/")
def read_root():
    return {"status": "online", "message": "Smart CI/CD Webhook parser running successfully."}

@app.post("/api/webhooks/github")
async def github_webhook_receiver(
    payload: dict, 
    background_tasks: BackgroundTasks, 
    db: Session = Depends(get_db),
    x_github_event: Optional[str] = Header(None)
):
    """
    Receives push and pipeline events from GitHub webhooks.
    Parses commit payload, logs to Postgres, and fires notifications on pipeline failure.
    """
    if not payload:
        raise HTTPException(status_code=400, detail="Invalid webhook payload.")

    # 1. Parse repository details
    repo_info = payload.get("repository", {})
    repo_name = repo_info.get("name")
    repo_owner = repo_info.get("owner", {}).get("login")

    # If it is a push event (e.g. branch push)
    if x_github_event == "push" or "commits" in payload:
        commits = payload.get("commits", [])
        if commits:
            latest_commit = commits[0]
            commit_hash = latest_commit.get("id")[:7]
            commit_message = latest_commit.get("message")
            author = latest_commit.get("author", {}).get("username")

            # Store the push/commit log in PostgreSQL
            db_commit = models.CommitLog(
                repo_name=repo_name,
                owner=repo_owner,
                commit_hash=commit_hash,
                commit_message=commit_message,
                author=author
            )
            db.add(db_commit)
            db.commit()
            print(f"[DB] Saved commit log for {repo_name} @ {commit_hash}")

    # If it is a workflow/pipeline completed event (e.g. GitHub Actions)
    elif "workflow_run" in payload:
        workflow_run = payload.get("workflow_run", {})
        status = workflow_run.get("status")  # e.g. completed
        conclusion = workflow_run.get("conclusion")  # e.g. success, failure, cancelled
        run_number = workflow_run.get("run_number")
        html_url = workflow_run.get("html_url")

        # Save pipeline log to Postgres
        db_pipeline = models.PipelineRun(
            repo_name=repo_name,
            owner=repo_owner,
            run_number=run_number,
            status=conclusion or status,
            duration_sec=workflow_run.get("duration", 0),
            url=html_url
        )
        db.add(db_pipeline)
        db.commit()

        # If pipeline fails, queue a Slack & Email background alert dispatch
        if conclusion == "failure":
            alert_message = (
                f"🚨 *CI/CD Failure Alert!*\n"
                f"*Repository*: `{repo_owner}/{repo_name}`\n"
                f"*Workflow Run*: #{run_number}\n"
                f"*Conclusion*: `{conclusion.upper()}`\n"
                f"*Log URL*: {html_url}\n"
                f"⚠️ Immediate intervention required."
            )
            background_tasks.add_task(send_slack_notification, alert_message)

    return {"status": "success", "processed_event": x_github_event}

@app.get("/api/metrics/analytics")
def get_ci_metrics(db: Session = Depends(get_db)):
    """Computes deployment frequency and change failure rates from PostgreSQL for Grafana."""
    total_pipelines = db.query(models.PipelineRun).count()
    failed_pipelines = db.query(models.PipelineRun).filter(models.PipelineRun.status == "failure").count()
    
    success_rate = 100.0
    if total_pipelines > 0:
        success_rate = ((total_pipelines - failed_pipelines) / total_pipelines) * 100

    return {
        "total_runs_tracked": total_pipelines,
        "failed_runs": failed_pipelines,
        "pipeline_success_rate": round(success_rate, 2),
        "change_failure_rate_pct": round(100.0 - success_rate, 2)
    }


@app.get("/github/test")
def github_test():

    user = github.get_user()

    return {
        "username": user.login,
        "name": user.name,
        "public_repos": user.public_repos
    }
    
@app.get("/github/repos")
def get_repositories():

    repos = github.get_user().get_repos()

    repo_list = []

    for repo in repos:
        repo_list.append({
            "name": repo.name,
            "private": repo.private,
            "description": repo.description,
            "language": repo.language,
            "stars": repo.stargazers_count,
            "forks": repo.forks_count,
            "default_branch": repo.default_branch,
            "created_at": repo.created_at,
            "updated_at": repo.updated_at,
            "html_url": repo.html_url
        })

    return repo_list

@app.get("/github/repos/{repo_name}/workflows")
def get_workflows(repo_name: str):

    repo = github.get_repo(f"Ankur1079/{repo_name}")

    workflow_runs = repo.get_workflow_runs()

    runs = []

    for run in workflow_runs:

        runs.append({
            "workflow": run.name,
            "status": run.status,
            "conclusion": run.conclusion,
            "branch": run.head_branch,
            "event": run.event,
            "created_at": str(run.created_at),
            "updated_at": str(run.updated_at),
            "url": run.html_url
        })

    return runs