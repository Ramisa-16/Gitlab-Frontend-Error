import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";

export function scoreTone(score) {
  const value = Number(score || 0);
  if (value >= 80) return "text-emerald-700 bg-emerald-50 border-emerald-200";
  if (value >= 50) return "text-amber-700 bg-amber-50 border-amber-200";
  return "text-rose-700 bg-rose-50 border-rose-200";
}

export function statusTone(status = "") {
  const normalized = String(status).toLowerCase();
  if (["success", "succeeded", "completed", "passed", "healthy"].includes(normalized)) {
    return "bg-emerald-50 text-emerald-700";
  }
  if (["running", "pending", "queued", "in_progress"].includes(normalized)) {
    return "bg-blue-50 text-blue-700";
  }
  if (["warning", "partial", "skipped"].includes(normalized)) {
    return "bg-amber-50 text-amber-700";
  }
  if (["failed", "error", "errored"].includes(normalized)) {
    return "bg-rose-50 text-rose-700";
  }
  return "bg-slate-100 text-slate-600";
}

export default function ScoreCard({
  label,
  value,
  detail,
  trend,
  icon: Icon,
  tone,
  suffix = ""
}) {
  const numericTrend = Number(trend || 0);
  const TrendIcon =
    numericTrend > 0 ? ArrowUpRight : numericTrend < 0 ? ArrowDownRight : ArrowRight;

  return (
    <div className="metric-card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <div className="mt-2 flex items-end gap-2">
            <span className="text-3xl font-bold text-slate-950">{value ?? "0"}</span>
            {suffix ? <span className="pb-1 text-sm font-semibold text-slate-500">{suffix}</span> : null}
          </div>
        </div>
        {Icon ? (
          <span className={`rounded-lg border p-2 ${tone || "border-blue-100 bg-blue-50 text-blue-700"}`}>
            <Icon size={20} />
          </span>
        ) : null}
      </div>
      <div className="mt-3 flex items-center justify-between gap-2 text-xs text-slate-500">
        <span>{detail}</span>
        {trend !== undefined ? (
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <TrendIcon size={14} />
            {Math.abs(numericTrend)}%
          </span>
        ) : null}
      </div>
    </div>
  );
}
