import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../lib/api";

export default function AdminLogin() {
  const [form, setForm] = useState({ username: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!form.username || !form.password) {
      setError("Please enter username and password.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/api/admin/login", form);
      localStorage.setItem("st_token", response.data.token);
      navigate("/admin");
    } catch (err) {
      setError("Invalid credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] flex items-center justify-center px-6">
      <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-md w-full shadow-sm">
        <h1 className="text-2xl font-semibold text-brandBlueDark">Admin Login</h1>
        <p className="text-slate-600 text-sm mt-2">
          Secure access to manage pickup requests.
        </p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <input
            className="w-full px-4 py-3 rounded-lg border border-slate-200"
            placeholder="Username"
            name="username"
            value={form.username}
            onChange={handleChange}
          />
          <input
            className="w-full px-4 py-3 rounded-lg border border-slate-200"
            type="password"
            placeholder="Password"
            name="password"
            value={form.password}
            onChange={handleChange}
          />
          {error ? <p className="text-sm text-red-600">{error}</p> : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brandBlue text-white py-3 rounded-lg font-semibold disabled:opacity-70"
          >
            {loading ? "Signing in..." : "Sign In"}
          </button>
        </form>
      </div>
    </div>
  );
}
