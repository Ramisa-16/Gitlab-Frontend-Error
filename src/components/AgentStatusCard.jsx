import { Bot, Clock } from "lucide-react";
import { statusTone } from "./ScoreCard";

export default function AgentStatusCard({ agent }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="rounded-lg bg-blue-50 p-2 text-blue-700">
            <Bot size={18} />
          </span>
          <div>
            <p className="font-semibold capitalize text-slate-950">
              {String(agent.agent_name || "agent").replace(/_/g, " ")}
            </p>
            <p className="mt-1 text-xs text-slate-500">
              {agent.project_name || agent.project?.name || "Pipeline project"}
            </p>
          </div>
        </div>
        <span className={`status-pill ${statusTone(agent.status)}`}>
          {agent.status || "unknown"}
        </span>
      </div>
      <div className="mt-4 flex items-center gap-2 text-xs text-slate-500">
        <Clock size={14} />
        {agent.last_run_at ? new Date(agent.last_run_at).toLocaleString() : "No run recorded"}
      </div>
    </div>
  );
}
