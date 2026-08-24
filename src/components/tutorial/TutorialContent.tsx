import BackendSection from "./sections/BackendSection";
import GithubSection from "./sections/GithubSection";
import CICDSection from "./sections/CICDSection";
import DockerSection from "./sections/DockerSection";
import GrafanaSection from "./sections/GrafanaSection";

interface Props {
  activeTutorialSection: string;
}

export default function TutorialContent({
  activeTutorialSection,
}: Props) {
  switch (activeTutorialSection) {
    case "backend":
      return <BackendSection />;

    case "github-api":
      return <GithubSection />;

    case "cicd":
      return <CICDSection />;

    case "docker":
      return <DockerSection />;

    case "grafana":
      return <GrafanaSection />;

    default:
      return <BackendSection />;
  }
}