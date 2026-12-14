import { Link } from "react-router-dom";

export default function IssueCard({ issue, showImage = true, showDescription = false }) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl bg-white shadow transition hover:shadow-lg">
      {showImage && (
        <img src={issue.image} alt={issue.title} className="h-48 w-full bg-slate-200 object-cover" />
      )}
      <div className="flex flex-1 flex-col p-4">
        <span className="mb-2 w-fit rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-700">
          {issue.category}
        </span>
        <h3 className="text-lg font-semibold">{issue.title}</h3>
        {showDescription && (
          <p className="mt-1 text-sm text-slate-600">
            {(issue.description || "").length > 90
              ? issue.description.slice(0, 90) + "…"
              : issue.description || ""}
          </p>
        )}
        <p className="mt-1 text-sm text-slate-500">📍 {issue.location}</p>
        {!showDescription && <p className="mt-1 text-sm font-medium">Budget: ৳{issue.amount}</p>}
        <div className="mt-auto pt-4">
          <Link to={`/issues/${issue._id}`} className="btn w-full">See Details</Link>
        </div>
      </div>
    </div>
  );
}