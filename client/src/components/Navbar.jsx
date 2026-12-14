import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthProvider";


export default function Navbar() {
  const { user, isAdmin, logout } = useAuth();
  const [menu, setMenu] = useState(false);
  const [dropdown, setDropdown] = useState(false);
  const navigate = useNavigate();

  const cls = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium ${
      isActive ? "bg-emerald-100 text-emerald-700" : "text-slate-600 hover:text-emerald-700"
    }`;

  const links = user ? (
    <>
      <NavLink to="/" end className={cls}>Home</NavLink>
      <NavLink to="/issues" className={cls}>All Issues</NavLink>
      <NavLink to="/add-issue" className={cls}>Add Issues</NavLink>
      <NavLink to="/my-issues" className={cls}>My Issues</NavLink>
      <NavLink to="/my-contributions" className={cls}>My Contribution</NavLink>
      {isAdmin && <NavLink to="/admin" className={cls}>Admin</NavLink>}
    </>
  ) : (
    <>
      <NavLink to="/" end className={cls}>Home</NavLink>
      <NavLink to="/issues" className={cls}>Issues</NavLink>
      <NavLink to="/login" className={cls}>Login</NavLink>
      <NavLink to="/register" className={cls}>Register</NavLink>
    </>
  );

  const handleLogout = async () => {
    await logout();
    setDropdown(false);
    toast.success("Logged out successfully");
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-2xl font-bold text-emerald-600">🌿 CleanCity</Link>

        <div className="hidden items-center gap-1 md:flex">{links}</div>

        <div className="flex items-center gap-3">
          {user && (
            <div className="relative">
              <button onClick={() => setDropdown(!dropdown)}>
                <img
                  src={user.photoURL || "/avatar.png"}
                  alt="profile"
                  className="h-10 w-10 rounded-full border-2 border-emerald-500 bg-slate-200 object-cover"
                />
              </button>
              {dropdown && (
                <div className="absolute right-0 mt-2 w-52 rounded-lg bg-white p-3 shadow-lg">
                  <p className="font-semibold">{user.displayName}</p>
                  <p className="mb-2 truncate text-xs text-slate-500">{user.email}</p>
                  <button onClick={handleLogout} className="btn w-full">Logout</button>
                </div>
              )}
            </div>
          )}
          <button className="md:hidden" onClick={() => setMenu(!menu)} aria-label="menu">
            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </nav>
      {menu && (
        <div onClick={() => setMenu(false)} className="flex flex-col gap-1 border-t px-4 pb-3 md:hidden">
          {links}
        </div>
      )}
    </header>
  );
}