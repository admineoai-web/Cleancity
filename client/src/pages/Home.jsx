import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Banner from "../components/Banner";
import IssueCard from "../components/IssueCard";
import Spinner from "../components/Spinner";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

const categories = [
  { name: "Garbage", icon: "🗑️", desc: "Uncollected waste and overflowing bins." },
  { name: "Illegal Construction", icon: "🏗️", desc: "Unauthorized structures blocking public space." },
  { name: "Broken Public Property", icon: "🪑", desc: "Damaged benches, lights, bins and signs." },
  { name: "Road Damage", icon: "🚧", desc: "Potholes, broken footpaths and cracked roads." },
];

export default function Home() {
  useTitle("Home");
  const [issues, setIssues] = useState([]);
  const [stats, setStats] = useState({ users: 0, resolved: 0, pending: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/issues/recent"), api.get("/issues/stats")])
      .then(([i, s]) => {
        setIssues(i.data);
        setStats(s.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      <Banner />

      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="mb-8 text-center text-3xl font-bold">Issue Categories</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((c) => (
            <Link
              to={`/issues?category=${encodeURIComponent(c.name)}`}
              key={c.name}
              className="rounded-xl bg-white p-6 text-center shadow transition hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="text-5xl">{c.icon}</div>
              <h3 className="mt-3 text-lg font-semibold">{c.name}</h3>
              <p className="mt-1 text-sm text-slate-500">{c.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-14">
        <h2 className="mb-8 text-center text-3xl font-bold">Recent Complaints</h2>
        {loading ? (
          <Spinner />
        ) : issues.length === 0 ? (
          <p className="text-center text-slate-500">No issues reported yet. Be the first to report one!</p>
        ) : (
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {issues.map((i) => (
              <IssueCard key={i._id} issue={i} showImage={false} showDescription />
            ))}
          </div>
        )}
      </section>

      <section className="bg-emerald-600 py-14 text-white">
        <h2 className="mb-8 text-center text-3xl font-bold">Community Stats</h2>
        <div className="mx-auto grid max-w-4xl gap-6 px-4 text-center sm:grid-cols-3">
          <div><p className="text-5xl font-bold">{stats.users}</p><p>Registered Users</p></div>
          <div><p className="text-5xl font-bold">{stats.resolved}</p><p>Issues Resolved</p></div>
          <div><p className="text-5xl font-bold">{stats.pending}</p><p>Issues Pending</p></div>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-16 text-center">
        <h2 className="text-3xl font-bold">Join a Clean Drive Near You</h2>
        <p className="mx-auto mt-3 max-w-2xl text-slate-600">
          Volunteers are the heart of every clean neighborhood. Report problems, contribute to fixes,
          and show up for community cleanup days.
        </p>
        <Link to="/add-issue" className="btn mt-6">Become a Volunteer</Link>
      </section>
    </>
  );
}