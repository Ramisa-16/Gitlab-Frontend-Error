import { Bot, Clock } from "lucide-react";
import { statusTone } from "./ScoreCard";

const firstValue = (source, keys) => {
  if (!source || typeof source !== "object") return undefined;
  for (const key of keys) {
    if (source[key] !== undefined && source[key] !== null) return source[key];
  }
  return undefined;
};

export default function AgentStatusCard({ agent }) {
  const status = firstValue(agent, ["status", "agent_status", "state", "result"]) || "unknown";
  const lastRun = firstValue(agent, ["last_run_at", "last_run", "completed_at", "finished_at", "timestamp", "created_at"]);
  const agentName = firstValue(agent, ["agent_name", "agent", "name", "type"]) || "agent";
  const projectName = agent.project_name || (agent.project && agent.project.name) || "Pipeline project";

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-700">
            <Bot size={18} />
          </span>
          <div>
            <p className="font-semibold capitalize text-slate-950">
              {String(agentName).replace(/_/g, " ")}
            </p>
            <p className="mt-1 text-xs text-slate-500">{projectName}</p>
          </div>
        </div>
        <span className={`status-pill ${statusTone(status)}`}>
          {String(status).toUpperCase()}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <Clock size={14} />
        {lastRun ? new Date(lastRun).toLocaleString() : "No run recorded"}
      </div>
    </div>
  );
}
