import { Download, Filter, Search, Settings } from "lucide-react";
import { Link } from "react-router-dom";

export default function AdminControls({ query, onQueryChange, projectCount = 0, onExport }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <p className="panel-title">Admin controls</p>
          <h2 className="section-title">Dashboard display tools</h2>
        </div>
        <span className="status-pill bg-slate-100 text-slate-600">no agent execution</span>
      </div>
      <div className="grid gap-4 p-5 lg:grid-cols-[1fr_auto] lg:items-center">
        <label className="relative block">
          <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="w-full rounded-md border border-slate-200 bg-white py-2 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            placeholder="Search projects by name, path, or URL"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button className="secondary-button" type="button" title="Filter project list">
            <Filter size={16} />
            Filters
          </button>
          <button className="secondary-button" type="button" onClick={onExport} title="Export dashboard report">
            <Download size={16} />
            Export
          </button>
          <Link className="secondary-button" to="/config" title="View dashboard configuration">
            <Settings size={16} />
            Settings
          </Link>
        </div>
        <p className="text-sm text-slate-500 lg:col-span-2">
          Showing {projectCount} projects from the backend API.
        </p>
      </div>
    </section>
  );
}
