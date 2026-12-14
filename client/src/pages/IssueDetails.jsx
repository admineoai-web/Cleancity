import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthProvider";
import Spinner from "../components/Spinner";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

export default function IssueDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const [issue, setIssue] = useState(null);
  const [contributors, setContributors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  useTitle(issue ? issue.title : "Issue Details");

  const load = async () => {
    try {
      const [i, c] = await Promise.all([
        api.get(`/issues/${id}`),
        api.get(`/contributions/issue/${id}`),
      ]);
      setIssue(i.data);
      setContributors(c.data);
    } catch {
      toast.error("Could not load this issue");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [id]);

  const handlePay = async (e) => {
    e.preventDefault();
    const f = e.target;
    const body = {
      issueId: id,
      issueTitle: issue.title,
      category: issue.category,
      amount: Number(f.amount.value),
      name: f.name.value,
      phone: f.phone.value,
      address: f.address.value,
      additionalInfo: f.additionalInfo.value,
      photoURL: user?.photoURL || "",
    };
    try {
      setSubmitting(true);
      await api.post("/contributions", body);
      toast.success("Thank you! Your contribution was recorded.");
      setOpen(false);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || "Contribution failed");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <Spinner />;
  if (!issue) return <p className="py-20 text-center">Issue not found.</p>;

  const total = contributors.reduce((s, c) => s + c.amount, 0);
  const percent = issue.amount ? Math.min(100, Math.round((total / issue.amount) * 100)) : 0;

  return (
    <div className="mx-auto max-w-5xl px-4 py-10">
      <img
        src={issue.image}
        alt={issue.title}
        className="h-72 w-full rounded-xl bg-slate-200 object-cover md:h-96"
      />
      <div className="mt-6 rounded-xl bg-white p-6 shadow">
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-700">
            {issue.category}
          </span>
          <span
            className={`rounded-full px-3 py-1 text-sm ${
              issue.status === "ended" ? "bg-slate-200" : "bg-amber-100 text-amber-700"
            }`}
          >
            {issue.status}
          </span>
        </div>
        <h1 className="mt-3 text-3xl font-bold">{issue.title}</h1>
        <p className="mt-1 text-slate-500">📍 {issue.location}</p>
        {issue.phone && <p className="mt-1 text-sm text-slate-500">📞 Contact: {issue.phone}</p>}
        <p className="text-sm text-slate-500">📅 {new Date(issue.date).toLocaleDateString()}</p>
        <p className="mt-4">{issue.description}</p>
        <p className="mt-4 text-lg font-semibold">Suggested Fix Budget: ৳{issue.amount}</p>

        <div className="mt-4">
          <div className="mb-1 flex justify-between text-sm">
            <span>Collected: ৳{total}</span>
            <span>{percent}%</span>
          </div>
          <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full bg-emerald-500" style={{ width: `${percent}%` }} />
          </div>
        </div>

        <button onClick={() => setOpen(true)} className="btn mt-6">
          Pay Clean-Up Contribution
        </button>
      </div>

      <div className="mt-8 rounded-xl bg-white p-6 shadow">
        <h2 className="mb-4 text-2xl font-bold">Contributors</h2>
        {contributors.length === 0 ? (
          <p className="text-slate-500">No contributions yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="border-b text-sm text-slate-500">
                <tr><th className="py-2">Image</th><th>Name</th><th>Amount</th></tr>
              </thead>
              <tbody>
                {contributors.map((c) => (
                  <tr key={c._id} className="border-b">
                    <td className="py-2">
                      <img
                        src={c.photoURL || "/avatar.png"}
                        className="h-10 w-10 rounded-full bg-slate-200 object-cover"
                        alt=""
                      />
                    </td>
                    <td>{c.name}</td>
                    <td>৳{c.amount}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handlePay}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-xl bg-white p-6"
          >
            <h3 className="text-xl font-bold">Clean-Up Contribution</h3>
            <input value={issue.title} readOnly className="input bg-slate-100" />
            <input name="amount" type="number" min="1" required placeholder="Amount (৳)" defaultValue={issue.amount} className="input" />
            <input name="name" required placeholder="Contributor Name" defaultValue={user?.displayName || ""} className="input" />
            <input value={user?.email || ""} readOnly className="input bg-slate-100" />
            <input name="phone" required placeholder="Phone number" className="input" />
            <input name="address" required placeholder="Address" className="input" />
            <input value={new Date().toLocaleDateString()} readOnly className="input bg-slate-100" />
            <textarea name="additionalInfo" placeholder="Additional info (optional)" className="input" rows="2" />
            <div className="flex gap-3">
              <button disabled={submitting} className="btn flex-1">
                {submitting ? "Paying..." : "Submit"}
              </button>
              <button type="button" onClick={() => setOpen(false)} className="btn-outline flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}