import { Activity, BarChart3, Database, Home, Settings } from "lucide-react";
import { NavLink } from "react-router-dom";
import { apiConfig } from "../services/api";

const navItems = [
  { to: "/", label: "Dashboard", icon: Home },
  { to: "/projects", label: "Projects", icon: Database },
  { to: "/history", label: "History", icon: Activity },
  { to: "/config", label: "Config", icon: Settings }
];

export default function Header() {
  return (
    <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600 text-white">
            <BarChart3 size={22} />
          </span>
          <div>
            <h1 className="text-lg font-bold text-slate-950">{apiConfig.appName}</h1>
            <p className="text-sm text-slate-500">Read-only pipeline intelligence</p>
          </div>
        </div>
        <nav className="flex flex-wrap gap-2">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-semibold transition ${
                  isActive
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-950"
                }`
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
      </div>
    </header>
  );
}
