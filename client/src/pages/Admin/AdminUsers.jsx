import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import toast from "react-hot-toast";
import Spinner from "../../components/Spinner";
import api from "../../api/api";
import useTitle from "../../hooks/useTitle";

export default function AdminUsers() {
  useTitle("Admin | Users");
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/users")
      .then((r) => setUsers(r.data))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (u) => {
    const res = await Swal.fire({
      title: `Delete ${u.name || u.email}?`,
      text: "The account will be removed. This cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, delete",
    });
    if (!res.isConfirmed) return;
    try {
      await api.delete(`/admin/users/${u._id}`);
      setUsers((prev) => prev.filter((x) => x._id !== u._id));
      toast.success("User deleted");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  if (loading) return <Spinner />;

  return (
    <div>
      <h1 className="mb-6 text-3xl font-bold">Users ({users.length})</h1>
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left">
          <thead className="bg-slate-100 text-sm">
            <tr><th className="p-3">Photo</th><th>Name</th><th>Email</th><th>Joined</th><th>Action</th></tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id} className="border-b">
                <td className="p-3">
                  <img src={u.photoURL || "/avatar.png"} alt="" className="h-10 w-10 rounded-full bg-slate-200 object-cover" />
                </td>
                <td>{u.name || "—"}</td>
                <td>{u.email}</td>
                <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString() : "—"}</td>
                <td>
                  <button onClick={() => handleDelete(u)} className="rounded bg-red-600 px-3 py-1 text-sm text-white">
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