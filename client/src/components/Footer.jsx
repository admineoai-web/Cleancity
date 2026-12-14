import { Link } from "react-router-dom";

export default function Footer() {
  return (
    <footer className="bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 md:grid-cols-3">
        <div>
          <h3 className="text-2xl font-bold text-emerald-400">🌿 CleanCity</h3>
          <p className="mt-2 text-sm">
            A community-powered platform to report cleanliness issues, fund cleanups and keep our
            neighborhoods healthy.
          </p>
        </div>
        <div>
          <h4 className="mb-2 font-semibold text-white">Useful Links</h4>
          <ul className="space-y-1 text-sm">
            <li><Link to="/" className="hover:text-emerald-400">Home</Link></li>
            <li><Link to="/issues" className="hover:text-emerald-400">All Issues</Link></li>
            <li><Link to="/add-issue" className="hover:text-emerald-400">Report an Issue</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-2 font-semibold text-white">Contact</h4>
          <p className="text-sm">Dhaka, Bangladesh</p>
          <p className="text-sm">support@cleancity.com</p>
        </div>
      </div>
      <p className="border-t border-slate-700 py-4 text-center text-sm">
        © {new Date().getFullYear()} CleanCity. All rights reserved.
      </p>
    </footer>
  );
}