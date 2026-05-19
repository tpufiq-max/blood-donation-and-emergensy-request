import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPw, setShowPw] = useState(false);

  // If already authenticated, jump straight to the dashboard
  useEffect(() => {
    if (!loading && user) {
      const dest = location.state?.from?.pathname || "/dashboard";
      navigate(dest, { replace: true });
    }
  }, [user, loading, navigate, location.state]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter both email and password");
      return;
    }
    setSubmitting(true);
    try {
      await login(email.trim().toLowerCase(), password);
      toast.success("Welcome back");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      toast.error(err.message || "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = () => {
    setEmail("admin@blood.com");
    setPassword("Admin@123");
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-rose-50 via-white to-slate-100 p-4">
      <div className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-xl md:grid-cols-2">
        {/* Brand panel */}
        <div className="hidden flex-col justify-between bg-gradient-to-br from-rose-600 to-rose-800 p-10 text-white md:flex">
          <div>
            <div className="flex items-center gap-2 text-2xl font-bold">
              <span aria-hidden>🩸</span>
              <span>BloodBank</span>
            </div>
            <p className="mt-2 text-rose-100/80 text-sm">
              Donation & Emergency Request Management
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-sm text-rose-50/90">
            <li className="flex items-start gap-2">
              <span aria-hidden>✓</span>
              <span>Real-time blood stock tracking with low-stock alerts</span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>✓</span>
              <span>Priority-based emergency request triage</span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>✓</span>
              <span>Donor eligibility & donation history</span>
            </li>
            <li className="flex items-start gap-2">
              <span aria-hidden>✓</span>
              <span>Atomic approval workflow — no overdraft</span>
            </li>
          </ul>

          <div className="text-xs text-rose-100/60">© BloodBank Admin Panel</div>
        </div>

        {/* Form panel */}
        <div className="p-8 md:p-10">
          <h1 className="text-2xl font-bold text-slate-800">Sign in</h1>
          <p className="mt-1 text-sm text-slate-500">
            Use your admin credentials to access the panel.
          </p>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label className="text-xs font-medium text-slate-600">Email</label>
              <input
                type="email"
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@blood.com"
                className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-slate-600">Password</label>
              <div className="relative mt-1">
                <input
                  type={showPw ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 pr-16 text-sm outline-none focus:border-rose-500 focus:ring-2 focus:ring-rose-100"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((v) => !v)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded px-2 py-1 text-xs text-slate-500 hover:bg-slate-100"
                >
                  {showPw ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full rounded-lg bg-rose-600 py-2.5 font-medium text-white transition hover:bg-rose-700 disabled:opacity-60"
            >
              {submitting ? "Signing in..." : "Sign in"}
            </button>
          </form>

          <div className="mt-6 rounded-lg border border-dashed border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
            <div className="font-semibold">Demo credentials</div>
            <div className="mt-1 flex items-center justify-between">
              <span>admin@blood.com / Admin@123</span>
              <button
                type="button"
                onClick={fillDemo}
                className="rounded bg-white px-2 py-1 text-xs font-medium text-rose-600 ring-1 ring-rose-200 hover:bg-rose-50"
              >
                Use demo
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
