import { useState } from "react";
import { api } from "../api.js";

export default function Login({ onLogin }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const data = await api(`/auth/${mode === "login" ? "login" : "register"}`, "POST", form);
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));
      onLogin(data.user);
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  };

  const input = "w-full border rounded-lg px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500";

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <form onSubmit={submit} className="bg-white w-full max-w-sm p-6 rounded-2xl shadow space-y-3">
        <h1 className="text-2xl font-bold">JobNest</h1>
        <p className="text-sm text-slate-500">{mode === "login" ? "Login to continue" : "Create your account"}</p>
        {mode === "register" && <input className={input} placeholder="Name" value={form.name} onChange={set("name")} />}
        <input className={input} type="email" placeholder="Email" value={form.email} onChange={set("email")} />
        <input className={input} type="password" placeholder="Password (min 6)" value={form.password} onChange={set("password")} />
        {error && <p className="text-red-600 text-sm">{error}</p>}
        <button disabled={loading} className="w-full bg-blue-600 text-white py-2 rounded-lg font-medium disabled:opacity-60">
          {loading ? "Please wait..." : mode === "login" ? "Login" : "Sign up"}
        </button>
        <button type="button" onClick={() => { setMode(mode === "login" ? "register" : "login"); setError(""); }} className="w-full text-sm text-blue-600">
          {mode === "login" ? "New here? Create account" : "Already have an account? Login"}
        </button>
      </form>
    </div>
  );
}
