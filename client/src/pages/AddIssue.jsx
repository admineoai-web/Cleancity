import { useState } from "react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthProvider";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

const categories = ["Garbage", "Illegal Construction", "Broken Public Property", "Road Damage"];

export default function AddIssue() {
  useTitle("Add Issue");
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const f = e.target;
    const issue = {
      title: f.title.value,
      category: f.category.value,
      location: f.location.value,
      description: f.description.value,
      image: f.image.value,
      amount: Number(f.amount.value),
      phone: f.phone.value,
    };
    try {
      setSubmitting(true);
      await api.post("/issues", issue); // status, date and email are set on the server
      toast.success("Issue reported successfully!");
      f.reset();
      navigate("/my-issues");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to report the issue");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      <h1 className="mb-6 text-center text-3xl font-bold">Report a New Issue</h1>
      <form onSubmit={handleSubmit} className="space-y-4 rounded-xl bg-white p-6 shadow">
        <div>
          <label className="mb-1 block text-sm font-medium">Issue Title</label>
          <input name="title" required className="input" placeholder="Overflowing garbage on Road 21" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Category</label>
          <select name="category" required className="input" defaultValue="">
            <option value="" disabled>Select a category</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Location</label>
          <input name="location" required className="input" placeholder="Mohakhali, Dhaka" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Description</label>
          <textarea name="description" required rows="4" className="input" placeholder="Describe the problem in detail" />
        </div>
        <div>
          <label className="mb-1 block text-sm font-medium">Image URL</label>
          <input name="image" type="url" required className="input" placeholder="https://..." />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Suggested Fix Budget (৳)</label>
            <input name="amount" type="number" min="0" required className="input" placeholder="2500" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Mobile Number</label>
            <input name="phone" type="tel" required className="input" placeholder="017XXXXXXXX" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-sm font-medium">Status</label>
            <input value="ongoing" readOnly className="input bg-slate-100" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Your Email</label>
            <input value={user?.email || ""} readOnly className="input bg-slate-100" />
          </div>
        </div>
        <button disabled={submitting} className="btn w-full">
          {submitting ? "Submitting..." : "Submit Issue"}
        </button>
      </form>
    </div>
  );
}