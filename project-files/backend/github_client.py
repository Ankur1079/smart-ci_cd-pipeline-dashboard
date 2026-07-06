import os
from github import Github
from dotenv import load_dotenv

load_dotenv()

github = Github(os.getenv("GITHUB_TOKEN"))

user = github.get_user()
