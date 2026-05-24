import { CheckCircle2, FolderKanban, Layers3, Lightbulb, Network, RadioTower, TrendingUp } from "lucide-react";
import ScoreCard from "./ScoreCard";

const isSuccessful = (run) => {
  const status = String(run.status || "").toLowerCase();
  return ["success", "succeeded", "completed", "passed"].includes(status) || Number(run.return_code ?? run.returnCode) === 0;
};

const firstValue = (source, keys) => {
  if (!source || typeof source !== "object") return undefined;
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key];
  }
  return undefined;
};

const normalizePercent = (value) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return undefined;
  return Math.round(number <= 1 && number > 0 ? number * 100 : number);
};

const numberValue = (source, keys, fallback = 0) => {
  const value = Number(firstValue(source, keys));
  return Number.isFinite(value) ? value : fallback;
};

export default function OrgOverviewPanel({
  projects = [],
  pipelineRuns = [],
  orgSummary = {},
  duplicationSummary = {},
  duplicationClusters = [],
  productOpportunities = [],
  similarityClusters = []
}) {
  const summary = Array.isArray(orgSummary) ? orgSummary[0] || {} : orgSummary || {};
  const duplicateSummary = Array.isArray(duplicationSummary)
    ? duplicationSummary[0] || {}
    : duplicationSummary || {};

  // Deduplicate projects by id/gitlab_id
  const uniqueProjectsMap = new Map();
  projects.forEach(p => {
    const id = String(p.id ?? p.gitlab_id ?? p.project_id ?? '');
    if (id && !uniqueProjectsMap.has(id)) {
      uniqueProjectsMap.set(id, p);
    }
  });
  const uniqueProjects = Array.from(uniqueProjectsMap.values());

  const totalProjects =
    Number(firstValue(summary, ["total_projects", "totalProjects", "projects_count", "project_count"])) ||
    uniqueProjects.length;

  const recentRuns = pipelineRuns.filter((run) => {
    const startedAt = run.started_at || run.startedAt || run.created_at || run.timestamp;
    if (!startedAt) return false;
    const started = new Date(startedAt).getTime();
    return Date.now() - started < 1000 * 60 * 60 * 24 * 7;
  });
  const recentRunsCount =
    Number(firstValue(summary, ["recent_runs", "recent_runs_count", "recent_pipeline_runs", "recentPipelineRuns"])) ||
    recentRuns.length;
  
  const summarySuccessRate = normalizePercent(
    firstValue(summary, ["success_rate", "successRate", "overall_success_rate", "overallSuccessRate"])
  );
  const successRate =
    summarySuccessRate ??
    (pipelineRuns.length
      ? Math.round((pipelineRuns.filter(isSuccessful).length / pipelineRuns.length) * 100)
      : 0);
  
  const successfulProjects = uniqueProjects.filter(p => {
    const projectRuns = pipelineRuns.filter(r => 
      String(r.project?.id || r.project_id || r.project) === String(p.id ?? p.gitlab_id ?? p.project_id)
    );
    if (!projectRuns.length) return true;
    const projectSuccessRate = projectRuns.filter(isSuccessful).length / projectRuns.length;
    return projectSuccessRate >= 0.7;
  }).length;
  
  const summaryHealth = normalizePercent(
    firstValue(summary, ["project_health", "projectHealth", "health_score", "healthScore", "overall_health"])
  );
  const healthScore = summaryHealth ?? (uniqueProjects.length ? Math.round((successfulProjects / uniqueProjects.length) * 100) : 0);
  
  const scanTimes = projects
    .map((project) => project.last_scanned_at)
    .filter(Boolean)
    .sort();
  const lastScan =
    firstValue(summary, ["last_scan_timestamp", "lastScanTimestamp", "last_scanned_at", "lastScan"]) ||
    (scanTimes.length ? scanTimes[scanTimes.length - 1] : null);
  const totalDuplicateClusters =
    numberValue(summary, ["total_duplicate_clusters", "duplicate_clusters", "duplicateClusters"]) ||
    numberValue(duplicateSummary, ["total_duplicate_clusters", "duplicate_clusters", "duplicateClusters"]) ||
    duplicationClusters.length;
  const similarityClustersFound =
    numberValue(summary, ["similarity_clusters_found", "similarityClustersFound", "total_similarity_clusters", "totalSimilarityClusters"]) ||
    similarityClusters.length ||
    duplicationClusters.length; // Fallback to existing clusters
  const highPotentialIpOpportunities =
    numberValue(summary, ["high_potential_ip_opportunities", "highPotentialIpOpportunities", "high_value_opportunities", "highValueOpportunities"]) ||
    similarityClusters.filter((cluster) => {
      const similarity = normalizePercent(
        firstValue(cluster, ["similarity_percentage", "similarityPercent", "highest_similarity", "highestSimilarity", "avg_similarity", "avgSimilarity"])
      );
      return Number(similarity || 0) > 70; // Lower threshold for IP opportunities
    }).length ||
    productOpportunities.length;

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Org overview</p>
          <h2 className="section-title">Pipeline coverage & health</h2>
        </div>
        <span className="status-pill bg-blue-50 text-blue-700">metrics</span>
      </div>
      <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-7">
        <ScoreCard
          label="Total projects"
          value={totalProjects}
          detail="Tracked by backend"
          icon={FolderKanban}
        />
        <ScoreCard
          label="Recent runs"
          value={recentRunsCount}
          detail="Last 7 days"
          icon={RadioTower}
          tone="border-blue-100 bg-blue-50 text-blue-700"
        />
        <ScoreCard
          label="Success rate"
          value={successRate}
          suffix="%"
          detail={`${pipelineRuns.length || firstValue(summary, ["total_runs", "totalRuns", "pipeline_runs_count"]) || 0} total runs`}
          icon={CheckCircle2}
          tone={successRate >= 80 ? "border-emerald-100 bg-emerald-50 text-emerald-700" : successRate >= 50 ? "border-amber-100 bg-amber-50 text-amber-700" : "border-rose-100 bg-rose-50 text-rose-700"}
        />
        <ScoreCard
          label="Overall health"
          value={healthScore}
          suffix="%"
          detail={`${successfulProjects}/${uniqueProjects.length} healthy`}
          icon={TrendingUp}
          tone={healthScore >= 80 ? "border-emerald-100 bg-emerald-50 text-emerald-700" : "border-amber-100 bg-amber-50 text-amber-700"}
        />
        <ScoreCard
          label="Similar clusters"
          value={similarityClustersFound}
          detail="AI-detected groups"
          icon={Network}
          tone="border-red-100 bg-red-50 text-red-700"
        />
        <ScoreCard
          label="IP opportunities"
          value={highPotentialIpOpportunities}
          detail="High-potential products"
          icon={Lightbulb}
          tone="border-amber-100 bg-amber-50 text-amber-700"
        />
      </div>
      {lastScan && (
        <div className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
          Last scan: {new Date(lastScan).toLocaleString()}
        </div>
      )}
    </section>
  );
}
