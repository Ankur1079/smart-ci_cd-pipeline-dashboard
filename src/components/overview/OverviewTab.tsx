import OverviewCards from "./OverviewCards";
import TelemetryChart from "./TelemetryChart";
import FailureDistribution from "./FailureDistribution";
import RecentActivity from "./RecentActivity";
import RepositorySummary from "./RepositorySummary";
import { GitHubRepo } from "../../types/dashboard";

interface OverviewTabProps {
  repos: GitHubRepo[];
  buildSuccessRate: number;
}

export default function OverviewTab({
  repos,
  buildSuccessRate,
}: OverviewTabProps) {
  return (
    <div className="space-y-7">

      <OverviewCards
        repos={repos}
        buildSuccessRate={buildSuccessRate}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">

        <div className="lg:col-span-8">
          <TelemetryChart repos={repos} />
        </div>

        <div className="lg:col-span-4">
          <FailureDistribution repos={repos} />
        </div>

      </div>

      <RepositorySummary repos={repos} />

      <RecentActivity repos={repos} />

    </div>
  );
}