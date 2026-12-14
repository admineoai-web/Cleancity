import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import IssueCard from "../components/IssueCard";
import Spinner from "../components/Spinner";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

const categories = ["Garbage", "Illegal Construction", "Broken Public Property", "Road Damage"];

export default function AllIssues() {
  useTitle("All Issues");
  const [params, setParams] = useSearchParams();
  const category = params.get("category") || "";
  const [search, setSearch] = useState("");
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    api
      .get("/issues", { params: { category, search } })
      .then((res) => setIssues(res.data))
      .catch(() => setIssues([]))
      .finally(() => setLoading(false));
  }, [category, search]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 text-center text-3xl font-bold">All Issues</h1>

      <div className="mb-8 flex flex-col gap-3 sm:flex-row">
        <select
          className="input sm:w-64"
          value={category}
          onChange={(e) => (e.target.value ? setParams({ category: e.target.value }) : setParams({}))}
        >
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <input
          className="input"
          placeholder="Search by title..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {loading ? (
        <Spinner />
      ) : issues.length === 0 ? (
        <p className="text-center text-slate-500">No issues found.</p>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {issues.map((i) => <IssueCard key={i._id} issue={i} />)}
        </div>
      )}
    </div>
  );
}