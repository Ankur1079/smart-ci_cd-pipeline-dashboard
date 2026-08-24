from typing import Any

from fastapi import APIRouter, Depends, HTTPException
from github import Github, GithubException

from core.deps import get_current_github
from services.github_service import (
    get_user_info,
    get_all_repositories,
    get_workflow_runs,
    get_dashboard_summary,
)

router = APIRouter(prefix="/github", tags=["GitHub"])


@router.get("/test")
def github_test(github: Github = Depends(get_current_github)):
    return get_user_info(github)


@router.get("/repos")
def get_repositories(github: Github = Depends(get_current_github)):
    return get_all_repositories(github)


# repo_path is "owner/repo" (e.g. "Ankur1079/PawGuard"), url-encoded by the
# frontend, since the logged-in user might browse repos they don't own.
@router.get("/{repo_path:path}/workflows")
def workflow_runs(repo_path: str, github: Github = Depends(get_current_github)):
    return get_workflow_runs(github, repo_path)


@router.get("/{repo_path:path}/dashboard")
def dashboard(repo_path: str, github: Github = Depends(get_current_github)):
    return get_dashboard_summary(github, repo_path)


@router.post("/{repo_path:path}/dispatch")
def trigger_workflow(repo_path: str, payload: dict[str, Any] | None = None, github: Github = Depends(get_current_github)):
    try:
        repo = github.get_repo(repo_path)
        workflows = list(repo.get_workflows())
        if not workflows:
            return {
                "success": False,
                "repository": repo_path,
                "workflow": None,
                "ref": (payload or {}).get("ref") or repo.default_branch,
                "message": "No GitHub Actions workflows were found for this repository.",
            }

        workflow = None
        if payload:
            workflow_name = payload.get("workflow_name")
            if workflow_name:
                workflow = next((item for item in workflows if item.name == workflow_name or item.path == workflow_name), None)

        workflow = workflow or workflows[0]
        ref = (payload or {}).get("ref") or repo.default_branch
        workflow.create_dispatch(ref=ref)

        return {
            "success": True,
            "repository": repo_path,
            "workflow": workflow.name,
            "ref": ref,
        }
    except GithubException as exc:
        raise HTTPException(status_code=exc.status or 500, detail=str(exc))
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))
