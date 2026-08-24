import secrets
import httpx
from fastapi import APIRouter, Request, HTTPException
from fastapi.responses import RedirectResponse

from core.config import settings

router = APIRouter(prefix="/auth/github", tags=["Auth"])

GITHUB_AUTHORIZE_URL = "https://github.com/login/oauth/authorize"
GITHUB_TOKEN_URL = "https://github.com/login/oauth/access_token"
GITHUB_USER_URL = "https://api.github.com/user"


@router.get("/login")
async def github_login(request: Request):
    """
    Step 1: Send the user to GitHub's consent screen.
    A random `state` value is generated and stashed in the session so we can
    verify it on the way back (CSRF protection — without this, an attacker
    could trick a victim into completing an OAuth flow the attacker controls).
    """
    state = secrets.token_urlsafe(24)
    request.session["oauth_state"] = state

    params = {
        "client_id": settings.GITHUB_CLIENT_ID,
        "redirect_uri": settings.GITHUB_CALLBACK_URL,
        "scope": settings.GITHUB_OAUTH_SCOPE,
        "state": state,
        "allow_signup": "true",
    }
    query = "&".join(f"{k}={v}" for k, v in params.items())
    return RedirectResponse(f"{GITHUB_AUTHORIZE_URL}?{query}")


@router.get("/callback")
async def github_callback(request: Request, code: str = "", state: str = ""):
    """
    Step 2: GitHub redirects here with ?code=...&state=...
    - Verify `state` matches what we stored (blocks CSRF / replayed callbacks).
    - Exchange `code` for an access_token (server-to-server call — the
      client_secret never touches the browser).
    - Fetch the user's profile and store {token, user} in the session cookie.
    - Redirect back to the React app.
    """
    expected_state = request.session.pop("oauth_state", None)
    if not code or not state or state != expected_state:
        request.session.clear()
        print(
            f"[OAuth DEBUG] code={'present' if code else 'MISSING'} "
            f"received_state={state!r} expected_state={expected_state!r} "
            f"cookie_host={request.headers.get('host')!r}"
        )
        raise HTTPException(
            status_code=400,
            detail="Invalid or missing OAuth state. Clear browser cookies and retry using the same host for the callback.",
        )

    async with httpx.AsyncClient() as client:
        token_resp = await client.post(
            GITHUB_TOKEN_URL,
            headers={"Accept": "application/json"},
            data={
                "client_id": settings.GITHUB_CLIENT_ID,
                "client_secret": settings.GITHUB_CLIENT_SECRET,
                "code": code,
                "redirect_uri": settings.GITHUB_CALLBACK_URL,
            },
        )
        token_data = token_resp.json()
        access_token = token_data.get("access_token")

        if not access_token:
            raise HTTPException(
                status_code=400,
                detail=f"GitHub token exchange failed: {token_data}",
            )

        user_resp = await client.get(
            GITHUB_USER_URL,
            headers={
                "Authorization": f"Bearer {access_token}",
                "Accept": "application/vnd.github+json",
            },
        )
        user_data = user_resp.json()

    # Session cookie is signed (SessionMiddleware) so the browser can't tamper
    # with it, but never put the raw token in a place the frontend JS can read.
    request.session["github_token"] = access_token
    request.session["github_user"] = {
        "login": user_data.get("login"),
        "name": user_data.get("name"),
        "avatar_url": user_data.get("avatar_url"),
    }

    return RedirectResponse(settings.FRONTEND_URL)


@router.get("/me")
async def me(request: Request):
    """Lets the frontend check 'am I logged in, and as whom' on page load."""
    user = request.session.get("github_user")
    if not user:
        return {"authenticated": False}
    return {"authenticated": True, "user": user}


@router.post("/logout")
async def logout(request: Request):
    request.session.clear()
    return {"authenticated": False}
