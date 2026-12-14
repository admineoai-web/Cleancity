import { useEffect, useState } from "react";
import { jsPDF } from "jspdf";
import toast from "react-hot-toast";
import Spinner from "../components/Spinner";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

export default function MyContributions() {
  useTitle("My Contributions");
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get("/contributions/my")
      .then((r) => setList(r.data))
      .finally(() => setLoading(false));
  }, []);

  const downloadReport = (c) => {
    const doc = new jsPDF();
    doc.setFontSize(20);
    doc.text("CleanCity - Contribution Report", 20, 25);
    doc.setFontSize(12);
    const lines = [
      `Issue: ${c.issueTitle}`,
      `Category: ${c.category}`,
      `Contributor: ${c.name}`,
      `Email: ${c.email}`,
      `Phone: ${c.phone}`,
      `Address: ${c.address}`,
      `Amount Paid: BDT ${c.amount}`,
      `Date: ${new Date(c.date).toLocaleString()}`,
      `Transaction Ref: ${c._id}`,
    ];
    lines.forEach((l, i) => doc.text(l, 20, 45 + i * 10));
    doc.save(`contribution-${c._id}.pdf`);
    toast.success("Report downloaded");
  };

  if (loading) return <Spinner />;

  const total = list.reduce((s, c) => s + c.amount, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="mb-2 text-center text-3xl font-bold">My Contributions</h1>
      <p className="mb-6 text-center text-slate-600">Total contributed: ৳{total}</p>
      {list.length === 0 ? (
        <p className="text-center text-slate-500">You haven't made any contributions yet.</p>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow">
          <table className="w-full text-left">
            <thead className="bg-slate-100 text-sm">
              <tr>
                <th className="p-3">Issue Title</th><th>Category</th>
                <th>Paid Amount</th><th>Date</th><th>Report</th>
              </tr>
            </thead>
            <tbody>
              {list.map((c) => (
                <tr key={c._id} className="border-b">
                  <td className="p-3">{c.issueTitle}</td>
                  <td>{c.category}</td>
                  <td>৳{c.amount}</td>
                  <td>{new Date(c.date).toLocaleDateString()}</td>
                  <td>
                    <button onClick={() => downloadReport(c)} className="btn-sm">Download</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}