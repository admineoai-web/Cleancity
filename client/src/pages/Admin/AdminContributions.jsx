import { useEffect, useState } from "react";
import Spinner from "../../components/Spinner";
import api from "../../api/api";
import useTitle from "../../hooks/useTitle";

export default function AdminContributions() {
  useTitle("Admin | Contributions");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/admin/contributions")
      .then((r) => setList(r.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Spinner />;

  const total = list.reduce((s, c) => s + c.amount, 0);

  return (
    <div>
      <h1 className="mb-1 text-3xl font-bold">Contributions ({list.length})</h1>
      <p className="mb-6 text-slate-600">Total collected: ৳{total}</p>
      <div className="overflow-x-auto rounded-xl bg-white shadow">
        <table className="w-full text-left">
          <thead className="bg-slate-100 text-sm">
            <tr>
              <th className="p-3">Issue</th><th>Contributor</th><th>Email</th>
              <th>Phone</th><th>Amount</th><th>Date</th>
            </tr>
          </thead>
          <tbody>
            {list.map((c) => (
              <tr key={c._id} className="border-b">
                <td className="p-3">{c.issueTitle}</td>
                <td>{c.name}</td>
                <td className="text-sm">{c.email}</td>
                <td>{c.phone}</td>
                <td>৳{c.amount}</td>
                <td>{new Date(c.date).toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}