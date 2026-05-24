import { GitBranch, GitCommit, PackageCheck, Clock } from "lucide-react";
import { projectLabel } from "../services/api";

const eventIcon = (index) => {
  if (index % 3 === 0) return GitCommit;
  if (index % 3 === 1) return GitBranch;
  return PackageCheck;
};

const getStatusTone = (status = "") => {
  const normalized = String(status).toLowerCase();
  if (["success", "succeeded", "completed", "passed", "healthy"].includes(normalized)) {
    return "bg-emerald-50 text-emerald-700 border-emerald-200";
  }
  if (["running", "pending", "queued", "in_progress"].includes(normalized)) {
    return "bg-blue-50 text-blue-700 border-blue-200";
  }
  if (["warning", "partial", "skipped"].includes(normalized)) {
    return "bg-amber-50 text-amber-700 border-amber-200";
  }
  if (["failed", "error", "errored"].includes(normalized)) {
    return "bg-rose-50 text-rose-700 border-rose-200";
  }
  return "bg-slate-100 text-slate-600 border-slate-200";
};

const getTimeDifference = (startTime) => {
  if (!startTime) return "N/A";
  const now = new Date();
  const eventTime = new Date(startTime);
  const diffInMinutes = Math.floor((now - eventTime) / 60000);
  
  if (diffInMinutes < 1) return "now";
  if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
  const diffInHours = Math.floor(diffInMinutes / 60);
  if (diffInHours < 24) return `${diffInHours}h ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays}d ago`;
};

const firstValue = (source, keys) => {
  for (const key of keys) {
    if (source?.[key] !== undefined && source?.[key] !== null) return source[key];
  }
  return undefined;
};

export default function WorkflowFeed({ pipelineRuns = [] }) {
  const events = [...pipelineRuns]
    .sort((a, b) => {
      const bTime = firstValue(b, ["started_at", "startedAt", "event_time", "eventTime", "timestamp", "created_at"]);
      const aTime = firstValue(a, ["started_at", "startedAt", "event_time", "eventTime", "timestamp", "created_at"]);
      return new Date(bTime || 0) - new Date(aTime || 0);
    })
    .slice(0, 10);

  if (!events.length) {
    return (
      <section className="panel">
        <div className="panel-header">
          <div>
            <p className="panel-title">Workflow feed</p>
            <h2 className="section-title">Recent activity timeline</h2>
          </div>
        </div>
        <div className="p-5">
          <div className="rounded-lg border border-dashed border-slate-300 p-12 text-center">
            <Clock className="mx-auto mb-3 h-8 w-8 text-slate-300" />
            <p className="text-sm font-medium text-slate-500">No workflow events recorded yet</p>
            <p className="mt-1 text-xs text-slate-400">Pipeline events will appear here</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Workflow feed</p>
          <h2 className="section-title">Recent activity timeline</h2>
        </div>
        <span className="text-xs font-semibold text-slate-500">{events.length} events</span>
      </div>
      <div className="p-5">
        <div className="space-y-1">
          {events.map((event, index) => {
            const Icon = eventIcon(index);
            const status = firstValue(event, ["status", "event_status", "eventStatus", "state"]) || "recorded";
            const statusClass = getStatusTone(status);
            const eventTime = firstValue(event, ["started_at", "startedAt", "event_time", "eventTime", "timestamp", "created_at"]);
            const title = firstValue(event, ["title", "event_type", "eventType", "action", "command", "message"]) || "Workflow event";
            const project =
              firstValue(event, ["project_name", "projectName", "repository", "repo_name"]) ||
              event.project;
            const timeDiff = getTimeDifference(eventTime);
            
            return (
              <div key={event.id || `${eventTime}-${index}`} className="group flex gap-3 rounded-lg p-3 transition hover:bg-slate-50">
                <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border ${
                  status && String(status).toLowerCase().includes('failed') 
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : status && String(status).toLowerCase().includes('success')
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-600'
                    : 'border-slate-200 bg-slate-100 text-slate-600'
                }`}>
                  <Icon size={17} />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-slate-950">
                      {title}
                    </p>
                    <div className="flex items-center gap-2">
                      <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${statusClass}`}>
                        {status}
                      </span>
                    </div>
                  </div>
                  <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                    <span className="font-medium">{projectLabel(project)}</span>
                    <span>-</span>
                    <span className="flex items-center gap-1">
                      <Clock size={12} />
                      {timeDiff}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
