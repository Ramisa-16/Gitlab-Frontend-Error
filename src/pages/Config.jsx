import { useState } from "react";
import { CheckCircle2, Database, Server, XCircle } from "lucide-react";
import { api, apiConfig } from "../services/api";

const agents = ["readme", "qa", "analysis", "codescape", "pages"];

export default function Config() {
  const [status, setStatus] = useState("idle");
  const [message, setMessage] = useState("Connection has not been tested in this session.");

  const testConnection = async () => {
    setStatus("checking");
    setMessage("Checking backend connection...");
    try {
      await api.testConnection();
      setStatus("ok");
      setMessage("Backend API is reachable.");
    } catch (error) {
      setStatus("error");
      setMessage(error.message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="panel-title">Configuration</p>
        <h2 className="text-2xl font-bold text-slate-950">Dashboard settings</h2>
        <p className="mt-2 text-sm text-slate-600">Read-only environment and backend connection details.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <div className="metric-card">
          <Server className="text-blue-700" size={22} />
          <p className="mt-4 text-sm font-medium text-slate-500">Backend API</p>
          <p className="mt-1 break-all text-sm font-semibold text-slate-950">{apiConfig.baseURL}</p>
        </div>
        <div className="metric-card">
          <Database className="text-emerald-700" size={22} />
          <p className="mt-4 text-sm font-medium text-slate-500">Database</p>
          <p className="mt-1 text-sm font-semibold text-slate-950">SQLite via Django REST API</p>
        </div>
        <div className="metric-card">
          {status === "ok" ? <CheckCircle2 className="text-emerald-700" size={22} /> : <XCircle className="text-slate-500" size={22} />}
          <p className="mt-4 text-sm font-medium text-slate-500">Connection</p>
          <p className="mt-1 text-sm font-semibold text-slate-950">{message}</p>
        </div>
      </div>
      <section className="panel p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <p className="panel-title">Available agents</p>
            <h2 className="section-title">Pipeline producers</h2>
          </div>
          <button className="primary-button" type="button" onClick={testConnection} disabled={status === "checking"}>
            Test connection
          </button>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {agents.map((agent) => (
            <span key={agent} className="status-pill bg-blue-50 text-blue-700">
              {agent}
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}
