import { GitBranch, GitCommit, PackageCheck } from "lucide-react";
import { projectLabel } from "../services/api";
import { statusTone } from "./ScoreCard";

const eventIcon = (index) => {
  if (index % 3 === 0) return GitCommit;
  if (index % 3 === 1) return GitBranch;
  return PackageCheck;
};

export default function WorkflowFeed({ pipelineRuns = [] }) {
  const events = [...pipelineRuns]
    .sort((a, b) => new Date(b.started_at || 0) - new Date(a.started_at || 0))
    .slice(0, 8);

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Workflow feed</p>
          <h2 className="section-title">Recent activity timeline</h2>
        </div>
      </div>
      <div className="p-5">
        <div className="space-y-4">
          {events.map((event, index) => {
            const Icon = eventIcon(index);
            return (
              <div key={event.id || `${event.started_at}-${index}`} className="flex gap-3">
                <span className="mt-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-600">
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-semibold text-slate-950">
                      {event.command || "Pipeline run"}
                    </p>
                    <span className={`status-pill ${statusTone(event.status)}`}>
                      {event.status || "unknown"}
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-slate-500">
                    {projectLabel(event.project)} · {event.started_at ? new Date(event.started_at).toLocaleString() : "No timestamp"}
                  </p>
                </div>
              </div>
            );
          })}
          {!events.length ? (
            <p className="rounded-lg border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No workflow events have been recorded yet.
            </p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
