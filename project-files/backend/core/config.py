from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):

    # OAuth
    GITHUB_CLIENT_ID: str
    GITHUB_CLIENT_SECRET: str
    GITHUB_CALLBACK_URL: str = "http://localhost:8000/auth/github/callback"

    FRONTEND_URL: str = "http://localhost:3000"

    ALLOWED_ORIGINS: str = "http://localhost:3000,http://localhost:5173,http://127.0.0.1:3000,http://127.0.0.1:5173"

    SESSION_SECRET: str

    GITHUB_OAUTH_SCOPE: str = "repo"

    # False for local dev (http://localhost). Set true once deployed behind HTTPS.
    IS_PRODUCTION: bool = False

    # Existing project variables
    SLACK_WEBHOOK_URL: str | None = None
    SMTP_RECIPIENT: str | None = None
    DATABASE_URL: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env",
        extra="ignore"
    )

    @property
    def allowed_origins_list(self):
        return [
            x.strip()
            for x in self.ALLOWED_ORIGINS.split(",")
            if x.strip()
        ]


settings = Settings()