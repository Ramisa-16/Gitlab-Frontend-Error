import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import LoadingSpinner from "../components/LoadingSpinner";
import ProjectCard from "../components/ProjectCard";
import { api, indexByProjectId, optionalList } from "../services/api";

export default function ProjectList() {
  const [projects, setProjects] = useState([]);
  const [scores, setScores] = useState({});
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let mounted = true;
    Promise.all([api.getProjects(), optionalList(api.getIntelligenceScores)])
      .then(([projectRows, scoreRows]) => {
        if (mounted) {
          setProjects(projectRows || []);
          setScores(indexByProjectId(scoreRows || []));
        }
      })
      .catch((err) => mounted && setError(err.message))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return projects;
    return projects.filter((project) =>
      [project.name, project.path, project.url].some((value) =>
        String(value || "").toLowerCase().includes(normalized)
      )
    );
  }, [projects, query]);

  if (loading) return <LoadingSpinner label="Loading projects" />;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="panel-title">Projects</p>
          <h2 className="text-2xl font-bold text-slate-950">Project inventory</h2>
          <p className="mt-2 text-sm text-slate-600">Browse repositories and open detailed pipeline results.</p>
        </div>
        <label className="relative w-full lg:max-w-sm">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Search projects"
          />
        </label>
      </div>
      {error ? (
        <div className="rounded-lg border border-rose-200 bg-rose-50 p-4 text-sm font-medium text-rose-700">
          {error}
        </div>
      ) : null}
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filtered.map((project) => (
          <ProjectCard key={project.id} project={project} score={scores[String(project.id)]} />
        ))}
      </div>
      {!filtered.length ? (
        <div className="panel p-8 text-center text-sm text-slate-500">No projects match the current filter.</div>
      ) : null}
    </div>
  );
}
