import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthProvider";
import api from "../api/api";
import useTitle from "../hooks/useTitle";

export default function Register() {
  useTitle("Register");
  const { register, googleLogin, updateUserProfile } = useAuth();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);

  // Save user profile to our DB; failure here should not block registration
  const saveUser = (data) =>
    api.post("/users", data).catch((err) => {
      console.error("Saving user to server failed:", err);
      toast.error("Account created, but server is unreachable. Is the backend running?");
    });

  const handleRegister = async (e) => {
    e.preventDefault();
    const { name, email, photoURL, password } = e.target;

    if (!/[A-Z]/.test(password.value)) return toast.error("Password must contain an uppercase letter");
    if (!/[a-z]/.test(password.value)) return toast.error("Password must contain a lowercase letter");
    if (password.value.length < 6) return toast.error("Password must be at least 6 characters");

    try {
      setBusy(true);
      await register(email.value, password.value);
      await updateUserProfile(name.value, photoURL.value);
      toast.success("Registration successful!");
      saveUser({ email: email.value, name: name.value, photoURL: photoURL.value });
      navigate("/");
    } catch (err) {
      console.error("Register error:", err);
      const messages = {
        "auth/email-already-in-use": "Email already registered",
        "auth/invalid-email": "Invalid email address",
        "auth/weak-password": "Password is too weak",
        "auth/operation-not-allowed": "Email/Password sign-in is not enabled in Firebase",
        "auth/network-request-failed": "Network error, check your internet",
      };
      toast.error(messages[err.code] || `Registration failed: ${err.message}`);
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    try {
      const res = await googleLogin();
      const u = res.user;
      toast.success("Registered with Google");
      saveUser({ email: u.email, name: u.displayName, photoURL: u.photoURL });
      navigate("/");
    } catch (err) {
      console.error("Google sign-in error:", err);
      if (err.code !== "auth/popup-closed-by-user") toast.error(`Google sign-in failed: ${err.code || err.message}`);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={handleRegister} className="space-y-4 rounded-xl bg-white p-6 shadow">
        <h1 className="text-center text-3xl font-bold">Register</h1>
        <input name="name" required placeholder="Full Name" className="input" />
        <input name="email" type="email" required placeholder="Email" className="input" />
        <input name="photoURL" type="url" required placeholder="Photo URL" className="input" />
        <input name="password" type="password" required placeholder="Password" className="input" />
        <button disabled={busy} className="btn w-full">
          {busy ? "Creating account..." : "Register"}
        </button>
        <button type="button" onClick={handleGoogle} className="btn-outline w-full">
          Continue with Google
        </button>
        <p className="text-center text-sm">
          Already have an account? <Link to="/login" className="text-emerald-600 underline">Login</Link>
        </p>
      </form>
    </div>
  );
}