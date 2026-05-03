import { useEffect, useMemo, useState } from "react";
import AdminControls from "../components/AdminControls";
import DuplicationPanel from "../components/DuplicationPanel";
import LoadingSpinner from "../components/LoadingSpinner";
import OrgOverviewPanel from "../components/OrgOverviewPanel";
import QADocsPanel from "../components/QADocsPanel";
import QualityBoard from "../components/QualityBoard";
import WorkflowFeed from "../components/WorkflowFeed";
import { getDashboardData } from "../services/api";

export default function Dashboard() {
  const [data, setData] = useState({
    projects: [],
    pipelineRuns: [],
    agentStatuses: [],
    intelligenceScores: []
  });
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    getDashboardData()
      .then((result) => {
        if (mounted) {
          setData(result);
          setError("");
        }
      })
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const filteredProjects = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return data.projects;
    return data.projects.filter((project) =>
      [project.name, project.path, project.url].some((value) =>
        String(value || "").toLowerCase().includes(normalized)
      )
    );
  }, [data.projects, query]);
  const visibleProjectIds = useMemo(
    () => new Set(filteredProjects.map((project) => String(project.id))),
    [filteredProjects]
  );
  const filteredScores = useMemo(() => {
    if (!query.trim()) return data.intelligenceScores;
    return data.intelligenceScores.filter((score) =>
      visibleProjectIds.has(String(score.project?.id || score.project))
    );
  }, [data.intelligenceScores, query, visibleProjectIds]);
  const filteredAgents = useMemo(() => {
    if (!query.trim()) return data.agentStatuses;
    return data.agentStatuses.filter((agent) =>
      visibleProjectIds.has(String(agent.project?.id || agent.project))
    );
  }, [data.agentStatuses, query, visibleProjectIds]);
  const filteredRuns = useMemo(() => {
    if (!query.trim()) return data.pipelineRuns;
    return data.pipelineRuns.filter((run) =>
      visibleProjectIds.has(String(run.project?.id || run.project))
    );
  }, [data.pipelineRuns, query, visibleProjectIds]);

  const exportReport = () => {
    const report = {
      generated_at: new Date().toISOString(),
      projects: data.projects,
      pipeline_runs: data.pipelineRuns,
      agent_statuses: data.agentStatuses,
      intelligence_scores: data.intelligenceScores
    };
    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = `central-pipeline-report-${Date.now()}.json`;
    anchor.click();
    URL.revokeObjectURL(url);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="space-y-6">
      <div>
        <p className="panel-title">Central pipeline</p>
        <h2 className="text-2xl font-bold text-slate-950">Dashboard</h2>
        <p className="mt-2 max-w-3xl text-sm text-slate-600">
          Visualization of project intelligence produced by the independent pipeline agents.
        </p>
      </div>
      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      ) : null}
      <OrgOverviewPanel projects={filteredProjects} pipelineRuns={filteredRuns} />
      <AdminControls
        query={query}
        onQueryChange={setQuery}
        projectCount={filteredProjects.length}
        onExport={exportReport}
      />
      <div className="grid gap-6 xl:grid-cols-2">
        <DuplicationPanel projects={filteredProjects} scores={filteredScores} />
        <QualityBoard projects={filteredProjects} scores={filteredScores} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <QADocsPanel agentStatuses={filteredAgents} scores={filteredScores} />
        <WorkflowFeed pipelineRuns={filteredRuns} />
      </div>
    </div>
  );
}
