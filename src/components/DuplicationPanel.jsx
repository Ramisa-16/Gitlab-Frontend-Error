import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from "recharts";
import { CopyCheck } from "lucide-react";
import { projectLabel } from "../services/api";
import { scoreTone } from "./ScoreCard";

export default function DuplicationPanel({ scores = [], projects = [] }) {
  const byProject = new Map(projects.map((project) => [String(project.id), project]));
  const chartData = scores.slice(0, 8).map((score, index) => ({
    name: projectLabel(byProject.get(String(score.project)) || score.project).slice(0, 16),
    duplication: Math.round(Number(score.duplication_score || 0)),
    duplicatePercent: Math.max(0, 100 - Math.round(Number(score.duplication_score || 0))),
    index: index + 1
  }));
  const similarProjects = chartData.filter((item) => item.duplication < 70).length;

  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Duplication</p>
          <h2 className="section-title">Code similarity signals</h2>
        </div>
        <span className="rounded-lg bg-slate-100 p-2 text-slate-600">
          <CopyCheck size={18} />
        </span>
      </div>
      <div className="grid gap-5 p-5 lg:grid-cols-[1.2fr_0.8fr]">
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="duplication"
                name="Duplication score"
                stroke="#2563eb"
                fill="#dbeafe"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="space-y-3">
          <div className="rounded-lg border border-slate-200 p-4">
            <p className="text-sm font-medium text-slate-500">Similar project detections</p>
            <p className="mt-2 text-3xl font-bold text-slate-950">{similarProjects}</p>
            <p className="mt-1 text-sm text-slate-500">Projects below 70 duplication health</p>
          </div>
          {chartData.slice(0, 4).map((item) => (
            <div key={`${item.name}-${item.index}`} className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-3 py-2">
              <span className="truncate text-sm font-medium text-slate-700">{item.name}</span>
              <span className={`rounded-md border px-2 py-1 text-sm font-bold ${scoreTone(item.duplication)}`}>
                {item.duplicatePercent}% dup
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
