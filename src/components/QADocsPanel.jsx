import { BookOpenCheck, TestTube2 } from "lucide-react";
import AgentStatusCard from "./AgentStatusCard";

const firstValue = (source, keys) => {
  for (const key of keys) {
    if (source?.[key] !== undefined && source?.[key] !== null) return source[key];
  }
  return undefined;
};

const numberValue = (source, keys, fallback = 0) => {
  const value = Number(firstValue(source, keys));
  return Number.isFinite(value) ? value : fallback;
};

export default function QADocsPanel({ agentStatuses = [], scores = [], qaDocsStatus = [] }) {
  const watchedAgents = agentStatuses.filter((agent) =>
    ["qa", "readme"].some((name) => String(agent.agent_name || "").toLowerCase().includes(name))
  );
  const averageQuality = qaDocsStatus.length
    ? Math.round(
        qaDocsStatus.reduce(
          (sum, row) => sum + numberValue(row, ["qa_score", "qaScore", "test_score", "testScore", "quality_score", "qualityScore"]),
          0
        ) / qaDocsStatus.length
      )
    : scores.length
    ? Math.round(scores.reduce((sum, row) => sum + Number(row.quality_score || 0), 0) / scores.length)
    : 0;
  const docsCoverage = qaDocsStatus.length
    ? Math.round(
        qaDocsStatus.reduce(
          (sum, row) => sum + numberValue(row, ["documentation_coverage", "documentationCoverage", "docs_coverage", "docsCoverage", "readme_coverage", "readmeCoverage"]),
          0
        ) / qaDocsStatus.length
      )
    : scores.length
    ? Math.round(scores.reduce((sum, row) => sum + Number(row.overall_score || 0), 0) / scores.length)
    : 0;
  const recommendations =
    qaDocsStatus.reduce(
      (sum, row) => sum + numberValue(row, ["recommendations_count", "recommendation_count", "recommendations", "issues_count", "issuesCount"], 0),
      0
    ) || scores.filter((row) => Number(row.quality_score || 0) < 80).length;

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">QA & docs</p>
          <h2 className="section-title">Validation and documentation</h2>
        </div>
      </div>
      <div className="grid gap-5 p-5 lg:grid-cols-[280px_1fr]">
        <div className="grid gap-3">
          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-blue-700">
              <TestTube2 size={18} />
              <span className="text-sm font-semibold">QA test health</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-950">{averageQuality}%</p>
          </div>
          <div className="rounded-lg border border-slate-200 p-4">
            <div className="flex items-center gap-2 text-emerald-700">
              <BookOpenCheck size={18} />
              <span className="text-sm font-semibold">Docs coverage</span>
            </div>
            <p className="mt-3 text-3xl font-bold text-slate-950">{docsCoverage}%</p>
          </div>
          <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
            <p className="text-sm font-semibold text-amber-800">Recommendations</p>
            <p className="mt-2 text-2xl font-bold text-amber-900">{recommendations}</p>
          </div>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          {(watchedAgents.length ? watchedAgents : agentStatuses.slice(0, 4)).map((agent) => (
            <AgentStatusCard key={agent.id || `${agent.project}-${agent.agent_name}`} agent={agent} />
          ))}
          {!watchedAgents.length && !agentStatuses.length ? (
            <div className="rounded-lg border border-dashed border-slate-300 p-6 text-sm text-slate-500">
              No QA/readme agent status data yet.
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
