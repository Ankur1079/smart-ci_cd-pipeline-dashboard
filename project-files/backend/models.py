from sqlalchemy import Column, Integer, String, DateTime, Float
from datetime import datetime
from database import Base

class CommitLog(Base):
    __tablename__ = "commit_logs"

    id = Column(Integer, primary_key=True, index=True)
    repo_name = Column(String, index=True)
    owner = Column(String)
    commit_hash = Column(String(10), unique=True, index=True)
    commit_message = Column(String)
    author = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

class PipelineRun(Base):
    __tablename__ = "pipeline_runs"

    id = Column(Integer, primary_key=True, index=True)
    repo_name = Column(String, index=True)
    owner = Column(String)
    run_number = Column(Integer)
    status = Column(String)  # success, failure, running
    duration_sec = Column(Float, default=0.0)
    url = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)
