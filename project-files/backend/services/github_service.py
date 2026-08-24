from github import Github, GithubException


def get_user_info(github: Github):
    user = github.get_user()
    return {
        "username": user.login,
        "name": user.name,
        "public_repos": user.public_repos,
    }


def get_all_repositories(github: Github):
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
            "html_url": repo.html_url,
            "owner": repo.owner.login,
        })
    return repo_list


def get_workflow_runs(github: Github, repo_name: str):
    # repo_name is now "owner/repo" (the logged-in user's own repo, or any
    # repo they have access to) instead of a hardcoded OWNER constant.
    try:
        repo = github.get_repo(repo_name)
        workflow_runs = repo.get_workflow_runs()
    except GithubException as exc:
        if exc.status == 404:
            return []
        raise

    data = []
    for run in workflow_runs:
        data.append({
            "id": run.id,
            "workflow_name": run.name,
            "status": run.status,
            "conclusion": run.conclusion,
            "branch": run.head_branch,
            "commit_sha": run.head_sha[:7],
            "created_at": run.created_at,
            "updated_at": run.updated_at,
            "html_url": run.html_url,
        })
    return data


def get_dashboard_summary(github: Github, repo_name: str):
    try:
        repo = github.get_repo(repo_name)
        runs = list(repo.get_workflow_runs())
    except GithubException as exc:
        if exc.status == 404:
            return {
                "repository": repo_name,
                "total_workflow_runs": 0,
                "successful_runs": 0,
                "failed_runs": 0,
                "success_rate": 0,
                "latest_status": None,
                "latest_branch": None,
                "latest_commit": None,
                "last_run_time": None,
            }
        raise

    total = len(runs)
    success = sum(1 for run in runs if run.conclusion == "success")
    failed = sum(1 for run in runs if run.conclusion == "failure")
    success_rate = round((success / total) * 100, 2) if total else 0
    latest = runs[0] if runs else None

    return {
        "repository": repo.name,
        "total_workflow_runs": total,
        "successful_runs": success,
        "failed_runs": failed,
        "success_rate": success_rate,
        "latest_status": latest.conclusion if latest else None,
        "latest_branch": latest.head_branch if latest else None,
        "latest_commit": latest.head_sha[:7] if latest else None,
        "last_run_time": latest.updated_at if latest else None,
    }
