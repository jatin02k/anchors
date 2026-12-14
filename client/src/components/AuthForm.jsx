import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api } from "../lib/api.js";

export default function AuthForm() {
  const [signup, setSignup] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event) {
    event.preventDefault();
    setError("");
    setLoading(true);
    try {
      const result = await api(`/api/auth/${signup ? "signup" : "login"}`, {
        method: "POST",
        body: signup ? form : { email: form.email, password: form.password },
      });
      localStorage.setItem("token", result.token);
      localStorage.setItem("user", JSON.stringify(result.user));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const field = "mt-1 w-full rounded-lg border border-stone-300 px-3 py-2 outline-none focus:border-emerald-700";
  return (
    <main className="grid min-h-screen place-items-center bg-stone-100 p-4 text-stone-900">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-2xl bg-white p-6 shadow-sm">
        <div><p className="text-sm font-bold uppercase tracking-widest text-emerald-700">TurfUp</p><h1 className="mt-2 text-2xl font-bold">{signup ? "Create account" : "Welcome back"}</h1></div>
        {signup && <label className="block text-sm">Name<input className={field} required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>}
        <label className="block text-sm">Email<input className={field} type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
        <label className="block text-sm">Password<input className={field} type="password" minLength="8" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></label>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={loading} className="w-full rounded-lg bg-emerald-700 py-2.5 font-semibold text-white hover:bg-emerald-800 disabled:opacity-60">{loading ? (signup ? "Signing up…" : "Logging in…") : (signup ? "Sign up" : "Log in")}</button>
        <button type="button" disabled={loading} className="w-full text-sm text-emerald-800 disabled:opacity-60" onClick={() => { setSignup(!signup); setError(""); }}>{signup ? "Already have an account? Log in" : "New here? Create an account"}</button>
      </form>
    </main>
  );
}
