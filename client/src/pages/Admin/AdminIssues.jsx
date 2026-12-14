import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import Spinner from "../../components/Spinner";
import api from "../../api/api";
import useTitle from "../../hooks/useTitle";

export default function AdminIssues() {
  useTitle("Admin | Issues");
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/issues")
      .then((r) => setIssues(r.data))
      .finally(() => setLoading(false));
  }, []);

  const changeStatus = async (id, status) => {
    try {
      await api.patch(`/admin/issues/${id}`, { status });
      setIssues((prev) => prev.map((i) => (i._id === id ? { ...i, status } : i)));
      toast.success("Status updated");
    } catch {
      toast.error("Could not update status");
    }
  };

  const handleDelete = async (id) => {
    const res = await Swal.fire({
      title: "Delete this issue?",
      text: "This cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, delete",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/admin/issues/${id}`);
      setIssues((prev) => prev.filter((i) => i._id !== id));
      toast.success("Issue deleted");
    } catch {
      toast.error("Delete failed");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">All Issues ({issues.length})</h1>
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left">
          <thead className="bg-slate-100 text-sm">
            <tr>
              <th className="p-3">Title</th><th>Category</th><th>Reported By</th>
              <th>Amount</th><th>Status</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {issues.map((i) => (
              <tr key={i._id} className="border-b">
                <td className="p-3">{i.title}</td>
                <td>{i.category}</td>
                <td className="text-sm">{i.email}</td>
                <td>৳{i.amount}</td>
                <td>
                  <select
                    value={i.status}
                    onChange={(e) => changeStatus(i._id, e.target.value)}
                    className="rounded border border-slate-300 px-2 py-1 text-sm"
                  >
                    <option value="ongoing">ongoing</option>
                    <option value="ended">ended</option>
                  </select>
                </td>
                <td className="space-x-2 py-2">
                  <Link to={`/issues/${i._id}`} className="btn-sm">View</Link>
                  <button onClick={() => handleDelete(i._id)} className="rounded bg-red-600 px-3 py-1 text-sm text-white">
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}