import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { getRowProjectId, projectLabel, getLatestByProject } from "../services/api";
import { scoreTone } from "./ScoreCard";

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

export default function QualityBoard({ scores = [], projects = [] }) {
  // Deduplicate by project_id, keeping latest
  const latestScores = getLatestByProject(scores);

  const byProject = new Map(projects.map((project) => [String(project.id), project]));
  const data = latestScores.map((score) => ({
    name: String(
      firstValue(score, ["project_name", "projectName", "name"]) ||
        projectLabel(byProject.get(String(getRowProjectId(score))) || getRowProjectId(score))
    ),
    quality: Math.round(numberValue(score, ["quality_score", "qualityScore", "score", "health_score", "healthScore"])),
    workflow: Math.round(numberValue(score, ["workflow_score", "workflowScore", "delivery_score", "deliveryScore"])),
    overall: Math.round(numberValue(score, ["overall_score", "overallScore", "total_score", "totalScore"], numberValue(score, ["quality_score", "qualityScore", "score"])))
  }));

  // Calculate statistics
  const issueTypes = {
    Critical: data.filter((row) => row.quality < 50).length,
    Warning: data.filter((row) => row.quality >= 50 && row.quality < 80).length,
    Healthy: data.filter((row) => row.quality >= 80).length
  };

  // Calculate average quality
  const avgQuality = data.length ? Math.round(data.reduce((sum, row) => sum + row.quality, 0) / data.length) : 0;

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Quality board</p>
          <h2 className="section-title">Project health & quality scores</h2>
        </div>
      </div>
      <div className="grid gap-5 p-5 lg:grid-cols-[1fr_280px]">
        <div className="h-72">
          {data.length ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data} margin={{ bottom: 40 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 11 }} angle={-30} textAnchor="end" height={60} />
                <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="quality" name="Quality" fill="#16a34a" radius={[4, 4, 0, 0]} />
                <Bar dataKey="workflow" name="Workflow" fill="#2563eb" radius={[4, 4, 0, 0]} />
                <Bar dataKey="overall" name="Overall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-slate-300 text-sm text-slate-500">
              No quality score data yet.
            </div>
          )}
        </div>
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 bg-gradient-to-br from-slate-50 to-white p-4">
            <p className="text-sm font-medium text-slate-500">Average quality</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{avgQuality}%</p>
            <p className="mt-1 text-xs text-slate-500">{data.length} unique projects</p>
          </div>
          {Object.entries(issueTypes).map(([label, count]) => (
            <div key={label} className={`rounded-lg border p-3 ${
              label === 'Healthy' ? 'border-emerald-200 bg-emerald-50' :
              label === 'Warning' ? 'border-amber-200 bg-amber-50' :
              'border-rose-200 bg-rose-50'
            }`}>
              <p className={`text-xs font-medium ${
                label === 'Healthy' ? 'text-emerald-700' :
                label === 'Warning' ? 'text-amber-700' :
                'text-rose-700'
              }`}>{label} projects</p>
              <p className={`mt-1 text-2xl font-bold ${
                label === 'Healthy' ? 'text-emerald-900' :
                label === 'Warning' ? 'text-amber-900' :
                'text-rose-900'
              }`}>{count}</p>
            </div>
          ))}
          {data.slice(0, 3).map((row) => (
            <div key={row.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2.5 gap-2">
              <span className="truncate text-xs font-medium text-slate-700 max-w-[120px]" title={row.name}>
                {row.name}
              </span>
              <span className={`rounded-md border px-2 py-1 text-xs font-bold flex-shrink-0 ${scoreTone(row.quality)}`}>
                {row.quality}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
