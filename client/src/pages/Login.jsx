import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthProvider";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

export default function Login() {
  useTitle("Login");
  const { login, googleLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";
  const [busy, setBusy] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    const { email, password } = e.target;
    try {
      setBusy(true);
      await login(email.value, password.value);
      toast.success("Welcome back!");
      navigate(from, { replace: true });
    } catch {
      toast.error("Invalid email or password");
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    try {
      const res = await googleLogin();
      const u = res.user;
      await api.post("/users", { email: u.email, name: u.displayName, photoURL: u.photoURL });
      toast.success("Logged in with Google");
      navigate(from, { replace: true });
    } catch {
      toast.error("Google login failed");
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={handleLogin} className="space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-center text-3xl font-bold">Login</h1>
        <input name="email" type="email" required placeholder="Email" className="input" />
        <input name="password" type="password" required placeholder="Password" className="input" />
        <button disabled={busy} className="btn w-full">{busy ? "Logging in..." : "Login"}</button>
        <button type="button" onClick={handleGoogle} className="btn-outline w-full">
          Continue with Google
        </button>
        <p className="text-center text-sm">
          New here? <Link to="/register" className="text-emerald-600 underline">Register</Link>
        </p>
      </form>
    </div>
  );
}