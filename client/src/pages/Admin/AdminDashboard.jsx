import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Spinner from "../../components/Spinner";
import api from "../../api/api";
import useTitle from "../../hooks/useTitle";

export default function AdminDashboard() {
  useTitle("Admin Dashboard");
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/stats")
      .then((r) => setStats(r.data))
      .catch((err) => {
        toast.error(err.response?.data?.message || "Failed to load admin stats");
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;
  if (!stats) return <p className="py-10 text-center text-slate-500">Could not load dashboard statistics.</p>;

  const cards = [
    { label: "Total Users", value: stats.users },
    { label: "Total Issues", value: stats.issues },
    { label: "Ongoing", value: stats.ongoing },
    { label: "Resolved", value: stats.ended },
    { label: "Contributions", value: stats.contributions },
    { label: "Total Collected", value: `৳${stats.totalCollected}` },
  ];
  const max = Math.max(1, ...stats.byCategory.map((c) => c.count));

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Dashboard</h1>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="rounded-xl bg-white p-5 shadow">
            <p className="text-sm text-slate-500">{c.label}</p>
            <p className="mt-1 text-3xl font-bold text-emerald-600">{c.value}</p>
          </div>
        ))}
      </div>

      <div className="mt-8 rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-xl font-bold">Issues by Category</h2>
        {stats.byCategory.length === 0 ? (
          <p className="text-slate-500">No issues yet.</p>
        ) : (
          <div className="space-y-3">
            {stats.byCategory.map((c) => (
              <div key={c._id}>
                <div className="mb-1 flex justify-between text-sm">
                  <span>{c._id}</span>
                  <span>{c.count}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                  <div className="h-full bg-emerald-500" style={{ width: `${(c.count / max) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}