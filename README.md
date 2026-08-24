# 🚀 BuildPulse — Smart CI/CD Pipeline Dashboard

BuildPulse is a **Smart CI/CD Pipeline Monitoring and Analytics Platform** designed to help developers and DevOps teams monitor, analyze, and manage software delivery pipelines from a centralized dashboard.

It integrates **GitHub, CI/CD workflows, Docker, backend APIs, PostgreSQL, and monitoring tools** to provide real-time visibility into builds, deployments, failures, and pipeline performance.

---

## ✨ Features

### 🔐 GitHub Authentication

* Secure GitHub OAuth authentication
* Connect your GitHub account with BuildPulse
* Access repositories and workflow information
* Monitor CI/CD activity from a centralized dashboard

### 📊 Pipeline Dashboard

* View pipeline/build status
* Track successful and failed builds
* Monitor pipeline execution history
* View deployment activity
* Analyze pipeline performance

### 🚨 Failure Monitoring

* Identify failed CI/CD workflows
* Display failed pipeline information
* Track pipeline failures over time
* Helps developers quickly identify problematic builds

### 📈 Analytics

BuildPulse provides useful CI/CD metrics such as:

* Total builds
* Successful builds
* Failed builds
* Success rate
* Deployment frequency
* Build duration
* Pipeline activity

### 🐳 Docker Support

The application is containerized using Docker.

The project contains separate services for:

* Frontend
* Backend API
* PostgreSQL database
* Grafana monitoring

### 🗄️ PostgreSQL Database

PostgreSQL is used for persistent storage of pipeline-related information and application data.

### 📡 Backend API

The backend provides APIs for:

* GitHub integration
* Pipeline data
* Repository information
* Build information
* Database operations
* Application services

### 📉 Monitoring

Grafana can be integrated with the project to visualize application and CI/CD metrics.

---

# 🏗️ System Architecture

```text
                    ┌──────────────────────┐
                    │       Developer      │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │     BuildPulse UI    │
                    │   React + TypeScript  │
                    └──────────┬───────────┘
                               │
                               ▼
                    ┌──────────────────────┐
                    │      Backend API     │
                    │     FastAPI/Python   │
                    └───────┬───────┬──────┘
                            │       │
                 ┌──────────┘       └──────────┐
                 ▼                             ▼
        ┌─────────────────┐          ┌─────────────────┐
        │     GitHub API  │          │   PostgreSQL    │
        │  CI/CD Workflows │          │    Database     │
        └─────────────────┘          └─────────────────┘
                                             │
                                             ▼
                                    ┌─────────────────┐
                                    │     Grafana     │
                                    │    Monitoring   │
                                    └─────────────────┘
```

---

# 🛠️ Tech Stack

## Frontend

* React
* TypeScript
* Vite
* CSS
* JavaScript

## Backend

* Python
* FastAPI
* Uvicorn
* SQLAlchemy
* PostgreSQL Driver

## Database

* PostgreSQL

## DevOps

* Docker
* Docker Compose
* GitHub Actions
* GitHub API
* Grafana

## Authentication

* GitHub OAuth

---

# 📁 Project Structure

```text
smart-ci_cd-pipeline-dashboard/
│
├── .github/
│   └── workflows/
│       └── ci.yml
│
├── src/
│   ├── App.tsx
│   ├── index.css
│   └── types.ts
│
├── project-files/
│   ├── backend/
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── requirements.txt
│   │   └── Dockerfile
│   │
│   └── docker-compose.yml
│
├── index.html
├── package.json
├── package-lock.json
├── server.ts
├── README.md
└── .gitignore
```

---

# ⚙️ Prerequisites

Before running BuildPulse locally, make sure you have:

* Node.js 18+
* Python 3.10+
* Docker
* Docker Compose
* Git
* GitHub account

---

# 🚀 Installation

## 1. Clone the Repository

```bash
git clone https://github.com/Ankur1079/smart-ci_cd-pipeline-dashboard.git
```

Navigate into the project:

```bash
cd smart-ci_cd-pipeline-dashboard
```

---

# 💻 Frontend Setup

Install dependencies:

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

The frontend will normally be available at:

```text
http://localhost:5173
```

---

# 🐍 Backend Setup

Navigate to the backend directory:

```bash
cd project-files/backend
```

Create a virtual environment:

```bash
python -m venv venv
```

Activate it on Windows:

```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Run the FastAPI server:

```bash
uvicorn main:app --reload
```

Backend API:

```text
http://localhost:8000
```

FastAPI documentation:

```text
http://localhost:8000/docs
```

---

# 🐳 Running with Docker

BuildPulse can be started using Docker Compose.

From the project directory:

```bash
cd project-files
```

Start all services:

```bash
docker compose up -d --build
```

Check running containers:

```bash
docker ps
```

Stop the services:

```bash
docker compose down
```

---

# 🔌 Services

| Service    |   Port | Description              |
| ---------- | -----: | ------------------------ |
| Frontend   | `5173` | React development server |
| Backend    | `8000` | FastAPI API              |
| PostgreSQL | `5432` | Application database     |
| Grafana    | `3001` | Monitoring dashboard     |

---

# 🔐 GitHub OAuth Configuration

BuildPulse uses GitHub OAuth for authentication.

Create a GitHub OAuth application from your GitHub Developer Settings.

Configure the required environment variables.

Example:

```env
GITHUB_CLIENT_ID=your_client_id
GITHUB_CLIENT_SECRET=your_client_secret
GITHUB_CALLBACK_URL=http://localhost:8000/auth/github/callback
```

For frontend configuration, use your project's required environment variables.

**Never commit secrets, OAuth credentials, API keys, or `.env` files to GitHub.**

Add environment files to `.gitignore`:

```gitignore
.env
.env.local
.env.*.local
```

---

# 🔄 CI/CD Workflow

BuildPulse itself can use GitHub Actions to automate the development pipeline.

Example workflow:

```text
Developer pushes code
        │
        ▼
   GitHub Repository
        │
        ▼
   GitHub Actions
        │
        ├── Install Dependencies
        │
        ├── Run Tests
        │
        ├── Build Application
        │
        └── Deploy
        │
        ▼
   BuildPulse Dashboard
        │
        ▼
 Pipeline Analytics
```

---

# 🧪 Testing

Run the frontend build:

```bash
npm run build
```

For backend testing, install your testing dependencies and run:

```bash
pytest
```

---

# 📊 Example Metrics

BuildPulse can track metrics such as:

```text
Total Builds
     │
     ├── Successful Builds
     ├── Failed Builds
     └── Running Builds

Deployment Frequency

Average Build Duration

Pipeline Success Rate

Failure Rate
```

These metrics help teams understand the health and efficiency of their CI/CD process.

---

# 🔒 Security

BuildPulse follows basic security practices including:

* GitHub OAuth authentication
* Environment-based secret management
* Dockerized services
* Backend API separation
* PostgreSQL database isolation
* No hardcoded credentials
* `.gitignore` protection for sensitive files

---

# 🎯 Use Cases

BuildPulse can be used by:

* Software development teams
* DevOps engineers
* SRE teams
* Students learning CI/CD
* Developers managing multiple GitHub repositories
* Teams monitoring GitHub Actions workflows

---

# 🔮 Future Enhancements

Planned improvements include:

* 🤖 AI-powered pipeline failure analysis
* 🔔 Slack/Email notifications
* 🧠 Intelligent failure prediction
* 📈 Advanced DevOps analytics
* 🔍 Log analysis
* 🚀 Automated deployment
* ☁️ AWS deployment
* ☸️ Kubernetes integration
* 📦 Docker image monitoring
* 📊 Advanced Grafana dashboards
* 👥 Team performance analytics

---

# 🌟 Why BuildPulse?

Traditional CI/CD tools often require developers to switch between multiple interfaces to understand pipeline health.

**BuildPulse brings pipeline visibility into one centralized dashboard.**

It helps answer questions such as:

* Is the latest build successful?
* Which pipeline failed?
* How frequently are deployments happening?
* What is the average build time?
* How reliable is the pipeline?
* Which repositories have the most failures?

---

# 🤝 Contributing

Contributions are welcome!

### Fork the repository

```bash
git fork
```

Create a new branch:

```bash
git checkout -b feature/new-feature
```

Make your changes and commit:

```bash
git add .
git commit -m "Add new feature"
```

Push the branch:

```bash
git push origin feature/new-feature
```

Then open a Pull Request.

---

# 📜 License

This project is intended for educational and development purposes.

You can add an appropriate open-source license such as MIT before publishing the project for broader reuse.

---

# 👨‍💻 Author

**Ankur Yadav**

GitHub: [Ankur1079](https://github.com/Ankur1079)

---

## ⭐ Support

If you find **BuildPulse** useful, consider giving the repository a ⭐ on GitHub.

---

**BuildPulse — Monitor. Analyze. Improve. 🚀**
