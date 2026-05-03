import { useEffect, useMemo, useState } from "react";
import LoadingSpinner from "../components/LoadingSpinner";
import { statusTone } from "../components/ScoreCard";
import { api, optionalList, projectLabel } from "../services/api";

export default function PipelineHistory() {
  const [runs, setRuns] = useState([]);
  const [projects, setProjects] = useState([]);
  const [projectFilter, setProjectFilter] = useState("all");
  const [sortDir, setSortDir] = useState("desc");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    Promise.all([optionalList(api.getPipelineRuns), api.getProjects()])
      .then(([runRows, projectRows]) => {
        if (mounted) {
          setRuns(runRows || []);
          setProjects(projectRows || []);
        }
      })
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const projectMap = useMemo(() => new Map(projects.map((project) => [String(project.id), project])), [projects]);
  const filteredRuns = useMemo(() => {
    return runs
      .filter((run) => projectFilter === "all" || String(run.project?.id || run.project) === projectFilter)
      .sort((a, b) => {
        const left = new Date(a.started_at || 0).getTime();
        const right = new Date(b.started_at || 0).getTime();
        return sortDir === "desc" ? right - left : left - right;
      });
  }, [runs, projectFilter, sortDir]);

  if (loading) return <LoadingSpinner label="Loading pipeline history" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="panel-title">Pipeline history</p>
          <h2 className="text-2xl font-bold text-slate-950">Execution runs</h2>
          <p className="mt-2 text-sm text-slate-600">Read-only view of runs recorded by the backend.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <select
            value={projectFilter}
            onChange={(event) => setProjectFilter(event.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="all">All projects</option>
            {projects.map((project) => (
              <option key={project.id} value={project.id}>
                {project.name || project.path}
              </option>
            ))}
          </select>
          <select
            value={sortDir}
            onChange={(event) => setSortDir(event.target.value)}
            className="rounded-md border border-slate-200 bg-white px-3 py-2 text-sm"
          >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </div>
      </div>
      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      ) : null}
      <section className="panel overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="table-header">
              <tr>
                <th className="px-4 py-3">Project</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Started</th>
                <th className="px-4 py-3">Finished</th>
                <th className="px-4 py-3">Command</th>
                <th className="px-4 py-3">Return code</th>
              </tr>
            </thead>
            <tbody>
              {filteredRuns.map((run) => {
                const project = projectMap.get(String(run.project?.id || run.project)) || run.project;
                return (
                  <tr key={run.id}>
                    <td className="table-cell font-medium text-slate-900">{projectLabel(project)}</td>
                    <td className="table-cell">
                      <span className={`status-pill ${statusTone(run.status)}`}>{run.status || "unknown"}</span>
                    </td>
                    <td className="table-cell">{run.started_at ? new Date(run.started_at).toLocaleString() : "N/A"}</td>
                    <td className="table-cell">{run.finished_at ? new Date(run.finished_at).toLocaleString() : "N/A"}</td>
                    <td className="table-cell max-w-xs truncate">{run.command || "N/A"}</td>
                    <td className="table-cell">{run.return_code ?? "N/A"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
