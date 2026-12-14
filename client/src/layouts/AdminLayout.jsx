import { NavLink, Outlet } from "react-router-dom";

const items = [
  { to: "/admin", label: "Dashboard", end: true },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/issues", label: "Issues" },
  { to: "/admin/contributions", label: "Contributions" },
];

export default function AdminLayout() {
  const cls = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-4 py-2 text-sm font-medium ${
      isActive ? "bg-emerald-600 text-white" : "text-slate-700 hover:bg-emerald-50"
    }`;

  return (
    <div className="mx-auto max-w-7xl gap-6 px-4 py-8 md:flex">
      <aside className="mb-6 md:mb-0 md:w-56 md:shrink-0">
        <h2 className="mb-3 text-lg font-bold text-emerald-700">Admin Panel</h2>
        <nav className="flex gap-2 overflow-x-auto md:flex-col">
          {items.map((i) => (
            <NavLink key={i.to} to={i.to} end={i.end} className={cls}>
              {i.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <section className="min-w-0 flex-1">
        <Outlet />
      </section>
    </div>
  );
}