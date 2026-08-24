"""
Per-request GitHub client builder.

Old (PAT) approach: a single module-level `Github(GITHUB_TOKEN)` instance,
shared by every request, always authenticated as whoever's PAT was in .env.

New (OAuth) approach: no global client. Each request builds its own client
from the access_token stored in *that user's* session.
"""
from github import Github


def get_github_client(access_token: str) -> Github:
    """Build a PyGithub client scoped to a single user's OAuth access token."""
    return Github(access_token)
