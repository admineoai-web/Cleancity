import { Link } from "react-router-dom";
import useTitle from "../hooks/useTitle";

export default function NotFound() {
  useTitle("404 Not Found");
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="text-8xl font-bold text-emerald-600">404</h1>
      <p className="mt-3 text-xl">This page doesn't exist.</p>
      <Link to="/" className="btn mt-6">Back to Home</Link>
    </div>
  );
}