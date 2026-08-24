from fastapi import Request, HTTPException, status
from github import Github

from core.github_client import get_github_client


def get_current_token(request: Request) -> str:
    """
    Pull the GitHub access_token out of the signed session cookie
    (set during /auth/github/callback). Raises 401 if nobody is logged in.
    """
    token = request.session.get("github_token")
    if not token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated. Please log in with GitHub.",
        )
    return token


def get_current_github(request: Request) -> Github:
    """FastAPI dependency: returns a PyGithub client for the logged-in user."""
    token = get_current_token(request)
    return get_github_client(token)
