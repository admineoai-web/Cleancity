import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import Spinner from "../components/Spinner";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

const categories = ["Garbage", "Illegal Construction", "Broken Public Property", "Road Damage"];

export default function MyIssues() {
  useTitle("My Issues");
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);

  const load = () =>
    api
      .get("/issues/my")
      .then((r) => setIssues(r.data))
      .finally(() => setLoading(false));

  useEffect(() => {
    load();
  }, []);

  const handleDelete = async (id) => {
    const res = await Swal.fire({
      title: "Delete this issue?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, delete",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/issues/${id}`);
      setIssues((prev) => prev.filter((i) => i._id !== id));
      toast.success("Issue deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    const f = e.target;
    const body = {
      title: f.title.value,
      category: f.category.value,
      amount: Number(f.amount.value),
      phone: f.phone?.value || "",
      description: f.description.value,
      status: f.status.value,
    };
    try {
      await api.patch(`/issues/${editing._id}`, body);
      toast.success("Issue updated");
      setEditing(null);
      load();
    } catch {
      toast.error("Update failed");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-6 text-center text-3xl font-bold">My Issues</h1>
      {issues.length === 0 ? (
        <p className="text-center text-slate-500">
          You haven't reported any issues.{" "}
          <Link to="/add-issue" className="text-emerald-600 underline">Report one</Link>
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-sm">
              <tr>
                <th className="p-3">Title</th><th>Category</th><th>Amount</th>
                <th>Status</th><th>Date</th><th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {issues.map((i) => (
                <tr key={i._id} className="border-b">
                  <td className="p-3">{i.title}</td>
                  <td>{i.category}</td>
                  <td>৳{i.amount}</td>
                  <td>{i.status}</td>
                  <td>{new Date(i.date).toLocaleDateString()}</td>
                  <td className="space-x-2 py-2">
                    <button onClick={() => setEditing(i)} className="rounded bg-amber-500 px-3 py-1 text-sm text-white">
                      Update
                    </button>
                    <button onClick={() => handleDelete(i._id)} className="rounded bg-red-600 px-3 py-1 text-sm text-white">
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <form
            onSubmit={handleUpdate}
            className="max-h-[90vh] w-full max-w-lg space-y-3 overflow-y-auto rounded-xl bg-white p-6"
          >
            <h3 className="text-xl font-bold">Update Issue</h3>
            <input name="title" defaultValue={editing.title} required className="input" />
            <select name="category" defaultValue={editing.category} className="input">
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
            <input name="amount" type="number" min="0" defaultValue={editing.amount} required className="input" />
            <input name="phone" type="tel" defaultValue={editing.phone || ""} placeholder="Mobile Number" className="input" />
            <textarea name="description" defaultValue={editing.description} rows="3" required className="input" />
            <select name="status" defaultValue={editing.status} className="input">
              <option value="ongoing">ongoing</option>
              <option value="ended">ended</option>
            </select>
            <div className="flex gap-3">
              <button className="btn flex-1">Save Changes</button>
              <button type="button" onClick={() => setEditing(null)} className="btn-outline flex-1">
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}