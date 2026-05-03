import { ExternalLink } from "lucide-react";
import { Link } from "react-router-dom";
import { scoreTone } from "./ScoreCard";

export default function ProjectCard({ project, score }) {
  const overall = Math.round(Number(score?.overall_score ?? score?.quality_score ?? 0));

  return (
    <Link
      to={`/projects/${project.id}`}
      className="panel block p-5 transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg"
    >
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="text-base font-semibold text-slate-950">{project.name || project.path}</h3>
          <p className="mt-1 truncate text-sm text-slate-500">{project.url || project.path || "No URL recorded"}</p>
        </div>
        <span className={`rounded-lg border px-3 py-2 text-lg font-bold ${scoreTone(overall)}`}>
          {overall}
        </span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Last scan</p>
          <p className="mt-1 font-medium text-slate-800">
            {project.last_scanned_at ? new Date(project.last_scanned_at).toLocaleDateString() : "Never"}
          </p>
        </div>
        <div>
          <p className="text-xs uppercase tracking-wide text-slate-500">Location</p>
          <p className="mt-1 flex items-center gap-1 truncate font-medium text-slate-800">
            <ExternalLink size={13} />
            {project.url ? "Remote" : "Local"}
          </p>
        </div>
      </div>
    </Link>
  );
}
