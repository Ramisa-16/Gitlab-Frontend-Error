import { CalendarClock, CheckCircle2, FolderKanban, RadioTower } from "lucide-react";
import ScoreCard from "./ScoreCard";

const isSuccessful = (run) => {
  const status = String(run.status || "").toLowerCase();
  return ["success", "succeeded", "completed", "passed"].includes(status) || Number(run.return_code) === 0;
};

export default function OrgOverviewPanel({ projects = [], pipelineRuns = [] }) {
  const recentRuns = pipelineRuns.filter((run) => {
    if (!run.started_at) return false;
    const started = new Date(run.started_at).getTime();
    return Date.now() - started < 1000 * 60 * 60 * 24 * 7;
  });
  const successRate = pipelineRuns.length
    ? Math.round((pipelineRuns.filter(isSuccessful).length / pipelineRuns.length) * 100)
    : 0;
  const scanTimes = projects
    .map((project) => project.last_scanned_at)
    .filter(Boolean)
    .sort();
  const lastScan = scanTimes.length ? scanTimes[scanTimes.length - 1] : null;

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Org overview</p>
          <h2 className="section-title">Pipeline coverage</h2>
        </div>
        <span className="status-pill bg-blue-50 text-blue-700">display only</span>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-4">
        <ScoreCard
          label="Projects"
          value={projects.length}
          detail="Tracked by backend"
          icon={FolderKanban}
        />
        <ScoreCard
          label="Recent runs"
          value={recentRuns.length}
          detail="Last 7 days"
          icon={RadioTower}
          tone="border-blue-100 bg-blue-50 text-blue-700"
        />
        <ScoreCard
          label="Success rate"
          value={successRate}
          suffix="%"
          detail={`${pipelineRuns.length} total runs`}
          icon={CheckCircle2}
          tone={successRate >= 80 ? "border-emerald-100 bg-emerald-50 text-emerald-700" : "border-amber-100 bg-amber-50 text-amber-700"}
        />
        <ScoreCard
          label="Last scan"
          value={lastScan ? new Date(lastScan).toLocaleDateString() : "N/A"}
          detail={lastScan ? new Date(lastScan).toLocaleTimeString() : "No scans yet"}
          icon={CalendarClock}
        />
      </div>
    </section>
  );
}
