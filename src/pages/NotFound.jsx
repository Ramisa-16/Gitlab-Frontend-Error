import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <div className="panel mx-auto max-w-xl p-8 text-center">
      <p className="panel-title">404</p>
      <h2 className="mt-2 text-2xl font-bold text-slate-950">Page not found</h2>
      <p className="mt-3 text-sm text-slate-600">The requested dashboard page does not exist.</p>
      <Link to="/" className="primary-button mt-6">
        Back to dashboard
      </Link>
    </div>
  );
}
