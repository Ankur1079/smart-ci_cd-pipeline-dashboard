# Smart CI/CD Pipeline Monitor (Local Workspace)

This directory contains the production-ready code skeletons, setup files, and pipelines for your Python FastAPI backend, PostgreSQL database, Docker containers, and Grafana monitoring dashboard.

## 📂 Workspace Structure

```
smart-cicd-dashboard/
├── backend/
│   ├── Dockerfile
│   ├── database.py
│   ├── main.py
│   ├── models.py
│   └── requirements.txt
├── .github/
│   └── workflows/
│       └── pipeline.yml
├── docker-compose.yml
├── grafana-datasource.yaml
├── Jenkinsfile
└── README.md
```

## 🚀 Quick Local Setup Instructions

### 1. Prerequisites
- Install [Docker Desktop](https://www.docker.com/products/docker-desktop/)
- Install [Python 3.11+](https://www.python.org/downloads/)
- Install [VS Code](https://code.visualstudio.com/) with the **Python** & **Docker** extensions.

### 2. Run with Docker Compose
Start your entire local stack (FastAPI Backend + PostgreSQL Database + Grafana) with a single command:
```bash
docker-compose up --build -d
```

### 3. Service Access Ports
- **FastAPI Webhook Server**: [http://localhost:8000](http://localhost:8000)
- **FastAPI OpenAPI Interactive Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **Grafana Metrics Dashboard**: [http://localhost:3001](http://localhost:3001) (Default Credentials: `admin` / `admin`)
- **PostgreSQL Database**: Port `5432`

---

## 🛠️ Step-by-Step Developer Setup (No Docker/Virtual Env)
If you wish to run the FastAPI backend directly on your machine without Docker containers, follow these steps:

1. **Navigate to backend and create virtual environment**:
   ```bash
   cd backend
   python -m venv venv
   ```
2. **Activate the Virtual Environment**:
   - Windows: `venv\Scripts\activate`
   - macOS/Linux: `source venv/bin/activate`
3. **Install dependencies**:
   ```bash
   pip install -r requirements.txt
   ```
4. **Define environment variables (`.env`)**:
   Create a `.env` file inside the `backend/` directory:
   ```env
   DATABASE_URL=postgresql://postgres:postgres@localhost:5432/cicd_dashboard
   SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL
   SMTP_RECIPIENT=your-email@example.com
   ```
5. **Run the server using Uvicorn**:
   ```bash
   uvicorn main:app --reload --port 8000
   ```
