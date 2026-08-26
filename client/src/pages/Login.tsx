import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import AppShell from "../components/layout/AppShell";
import { useAuth } from "../hooks/useAuth";
import Logo from "../components/layout/Logo";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await login(email, password);
      navigate("/dashboard");
    } catch (err: any) {
      setError(err?.response?.data?.error || "That didn't go through. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell hideFooter>
      <div className="min-h-[80vh] grid lg:grid-cols-2">
        <div className="hidden lg:flex flex-col justify-center bg-ink text-white px-16 relative overflow-hidden">
          <div className="flex items-center gap-2 font-display font-extrabold text-2xl mb-6">
            <Logo /> RescueGrid
          </div>
          <p className="text-cream-100/80 text-lg leading-relaxed max-w-sm">
            "Every flood report, in one place, in real time."
          </p>
          <div className="mt-10 font-mono text-4xl font-bold text-brown-300">1,204</div>
          <div className="text-sm text-cream-100/60">reports coordinated this year</div>
        </div>

        <div className="flex items-center justify-center px-6 py-16">
          <form onSubmit={onSubmit} className="w-full max-w-sm">
            <h1 className="font-display font-extrabold text-2xl text-ink mb-1">Welcome back</h1>
            <p className="text-sm text-ink-soft mb-6">Log in to claim and update rescue requests.</p>

            {error && (
              <div className="mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-sm px-3 py-2">
                {error}
              </div>
            )}

            <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-1.5">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input mb-4"
              placeholder="you@example.com"
            />

            <label className="block text-xs font-bold uppercase tracking-wide text-ink-soft mb-1.5">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input mb-6"
              placeholder="••••••••"
            />

            <button type="submit" disabled={loading} className="btn-primary w-full !py-3">
              {loading ? "Signing in..." : "Sign In"}
            </button>

            <p className="text-sm text-ink-soft mt-6 text-center">
              Don't have a volunteer account?{" "}
              <Link to="/signup" className="text-accent font-semibold hover:underline">
                Register as a Volunteer
              </Link>
            </p>
            <p className="text-xs text-ink-soft/70 mt-2 text-center">
              Reporting an emergency never requires an account —{" "}
              <Link to="/report" className="underline">report one now</Link>.
            </p>
            <p className="text-[11px] text-ink-soft/60 mt-6 text-center border-t border-border pt-4">
              Demo: coordinator@rescuegrid.demo / arjun@rescuegrid.demo — password: Password123
            </p>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
