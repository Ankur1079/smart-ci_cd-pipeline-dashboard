import {
  Database,
  Github,
  Terminal,
  Server,
  Activity,
} from "lucide-react";

export const tutorialSteps = [
  {
    id: "backend",
    title: "FastAPI Backend Setup",
    icon: Database,
  },
  {
    id: "github-api",
    title: "GitHub API Integration",
    icon: Github,
  },
  {
    id: "cicd",
    title: "CI/CD Pipeline Flow",
    icon: Terminal,
  },
  {
    id: "docker",
    title: "Docker Integration",
    icon: Server,
  },
  {
    id: "grafana",
    title: "Grafana & Metrics Dashboard",
    icon: Activity,
  },
] as const;

export type TutorialSection = typeof tutorialSteps[number]["id"];