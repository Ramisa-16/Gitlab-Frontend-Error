import { useEffect, useMemo, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Clock, ExternalLink } from "lucide-react";
import AgentStatusCard from "../components/AgentStatusCard";
import LoadingSpinner from "../components/LoadingSpinner";
import ScoreCard, { scoreTone, statusTone } from "../components/ScoreCard";
import WorkflowFeed from "../components/WorkflowFeed";
import { api, optionalList } from "../services/api";

export default function ProjectDetail() {
  const { projectId } = useParams();
  const [project, setProject] = useState(null);
  const [runs, setRuns] = useState([]);
  const [agents, setAgents] = useState([]);
  const [scores, setScores] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    Promise.all([
      api.getProject(projectId),
      optionalList(api.getPipelineRuns),
      optionalList(api.getAgentStatuses),
      optionalList(api.getIntelligenceScores)
    ])
      .then(([projectRow, runRows, agentRows, scoreRows]) => {
        if (!mounted) return;
        setProject(projectRow);
        setRuns((runRows || []).filter((run) => String(run.project?.id || run.project) === String(projectId)));
        setAgents((agentRows || []).filter((agent) => String(agent.project?.id || agent.project) === String(projectId)));
        setScores((scoreRows || []).find((score) => String(score.project?.id || score.project) === String(projectId)) || null);
      })
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [projectId]);

  const recentRuns = useMemo(
    () => [...runs].sort((a, b) => new Date(b.started_at || 0) - new Date(a.started_at || 0)).slice(0, 10),
    [runs]
  );

  if (loading) return <LoadingSpinner label="Loading project detail" />;

  if (error) {
    return (
      <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
        {error}
      </div>
    );
  }

  if (!project) return <div className="panel p-8 text-center">Project not found.</div>;

  const issueCount = scores ? [scores.duplication_score, scores.quality_score, scores.workflow_score].filter((value) => Number(value || 0) < 80).length : 0;

  return (
    <div className="space-y-6">
      <Link to="/projects" className="inline-flex items-center gap-2 text-sm font-semibold text-blue-700 hover:text-blue-800">
        <ArrowLeft size={16} />
        Projects
      </Link>
      <section className="panel p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div>
            <p className="panel-title">Project detail</p>
            <h2 className="mt-1 text-2xl font-bold text-slate-950">{project.name || project.path}</h2>
            <p className="mt-2 max-w-3xl text-sm text-slate-600">{project.path}</p>
            {project.url ? (
              <a href={project.url} className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-blue-700" target="_blank" rel="noreferrer">
                <ExternalLink size={15} />
                {project.url}
              </a>
            ) : null}
          </div>
          <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-sm text-slate-600">
            <Clock size={16} />
            Last scan: {project.last_scanned_at ? new Date(project.last_scanned_at).toLocaleString() : "Never"}
          </div>
        </div>
      </section>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <ScoreCard label="Overall" value={Math.round(Number(scores?.overall_score || 0))} suffix="/100" detail="Composite intelligence score" />
        <ScoreCard label="Duplication" value={Math.round(Number(scores?.duplication_score || 0))} suffix="/100" detail="Code similarity health" />
        <ScoreCard label="Quality" value={Math.round(Number(scores?.quality_score || 0))} suffix="/100" detail="Static and QA signals" />
        <ScoreCard label="Workflow" value={Math.round(Number(scores?.workflow_score || 0))} suffix="/100" detail="Delivery activity score" />
      </div>
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="panel-title">Agent status</p>
            <h2 className="section-title">Latest independent agent results</h2>
          </div>
        </div>
        <div className="grid gap-3 p-5 md:grid-cols-2 xl:grid-cols-3">
          {agents.map((agent) => (
            <AgentStatusCard key={agent.id || agent.agent_name} agent={agent} />
          ))}
          {!agents.length ? <p className="text-sm text-slate-500">No agent status rows for this project yet.</p> : null}
        </div>
      </section>
      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <section className="panel overflow-hidden">
          <div className="panel-header">
            <div>
              <p className="panel-title">Pipeline history</p>
              <h2 className="section-title">Recent 10 runs</h2>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="table-header">
                <tr>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Started</th>
                  <th className="px-4 py-3">Finished</th>
                  <th className="px-4 py-3">Return</th>
                </tr>
              </thead>
              <tbody>
                {recentRuns.map((run) => (
                  <tr key={run.id}>
                    <td className="table-cell">
                      <span className={`status-pill ${statusTone(run.status)}`}>{run.status || "unknown"}</span>
                    </td>
                    <td className="table-cell">{run.started_at ? new Date(run.started_at).toLocaleString() : "N/A"}</td>
                    <td className="table-cell">{run.finished_at ? new Date(run.finished_at).toLocaleString() : "N/A"}</td>
                    <td className="table-cell">{run.return_code ?? "N/A"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
        <section className="panel p-5">
          <p className="panel-title">Issues</p>
          <h2 className="section-title">Quality issues list</h2>
          <p className="mt-4 text-4xl font-bold text-slate-950">{issueCount}</p>
          <div className="mt-4 space-y-2">
            {["duplication_score", "quality_score", "workflow_score"].map((key) => {
              const value = Number(scores?.[key] || 0);
              return (
                <div key={key} className="flex items-center justify-between rounded-lg border border-slate-200 px-3 py-2">
                  <span className="text-sm font-medium capitalize text-slate-700">{key.replace("_score", "")}</span>
                  <span className={`rounded-md border px-2 py-1 text-sm font-bold ${scoreTone(value)}`}>{Math.round(value)}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>
      <WorkflowFeed pipelineRuns={recentRuns} />
    </div>
  );
}
