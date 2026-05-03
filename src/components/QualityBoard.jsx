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
import { projectLabel } from "../services/api";
import { scoreTone } from "./ScoreCard";

export default function QualityBoard({ scores = [], projects = [] }) {
  const byProject = new Map(projects.map((project) => [String(project.id), project]));
  const data = scores.slice(0, 10).map((score) => ({
    name: projectLabel(byProject.get(String(score.project)) || score.project).slice(0, 14),
    quality: Math.round(Number(score.quality_score || 0)),
    workflow: Math.round(Number(score.workflow_score || 0)),
    overall: Math.round(Number(score.overall_score || 0))
  }));
  const issueTypes = {
    Critical: data.filter((row) => row.quality < 50).length,
    Warning: data.filter((row) => row.quality >= 50 && row.quality < 80).length,
    Healthy: data.filter((row) => row.quality >= 80).length
  };

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Quality board</p>
          <h2 className="section-title">Project health scores</h2>
        </div>
      </div>
      <div className="grid gap-5 p-5 xl:grid-cols-[1fr_300px]">
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Legend />
              <Bar dataKey="quality" name="Quality" fill="#16a34a" radius={[4, 4, 0, 0]} />
              <Bar dataKey="workflow" name="Workflow" fill="#2563eb" radius={[4, 4, 0, 0]} />
              <Bar dataKey="overall" name="Overall" fill="#f59e0b" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          {Object.entries(issueTypes).map(([label, count]) => (
            <div key={label} className="rounded-lg border border-slate-200 p-4">
              <p className="text-sm font-medium text-slate-500">{label} projects</p>
              <p className="mt-2 text-2xl font-bold text-slate-950">{count}</p>
            </div>
          ))}
          {data.slice(0, 3).map((row) => (
            <div key={row.name} className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2">
              <span className="text-sm font-medium text-slate-700">{row.name}</span>
              <span className={`rounded-md border px-2 py-1 text-sm font-bold ${scoreTone(row.quality)}`}>
                {row.quality}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
