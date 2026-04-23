import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/kv-logo.jpeg";
import { Loader2, Eye, EyeOff, ArrowLeft, CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/admin/reset-password")({
  component: ResetPassword,
});

function ResetPassword() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [validLink, setValidLink] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  // Supabase places the recovery session in the URL hash; the JS client picks
  // it up automatically. We simply wait for an active session to appear.
  useEffect(() => {
    let cancelled = false;

    const init = async () => {
      const { data } = await supabase.auth.getSession();
      if (cancelled) return;
      if (data.session) {
        setValidLink(true);
        setReady(true);
      } else {
        // Wait briefly for client to parse the recovery hash
        const { data: sub } = supabase.auth.onAuthStateChange((_evt, session) => {
          if (session) {
            setValidLink(true);
            setReady(true);
            sub.subscription.unsubscribe();
          }
        });
        setTimeout(() => {
          if (!cancelled) {
            setReady(true);
            sub.subscription.unsubscribe();
          }
        }, 1500);
      }
    };

    void init();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setBusy(true);
    try {
      const { error: updErr } = await supabase.auth.updateUser({ password });
      if (updErr) {
        setError(updErr.message);
        return;
      }
      setDone(true);
      await supabase.auth.signOut();
      setTimeout(() => navigate({ to: "/admin/login", replace: true }), 1800);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl shadow-elegant">
        <Link
          to="/admin/login"
          className="inline-flex items-center gap-1 text-xs text-white/60 transition-smooth hover:text-gold"
        >
          <ArrowLeft size={12} /> Back to login
        </Link>
        <div className="mt-4 flex items-center gap-3">
          <img
            src={logo}
            alt="KV Spiritual"
            className="h-12 w-12 rounded-full object-cover ring-1 ring-gold/40"
          />
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight">
              <span className="gold-text-grad">Set New Password</span>
            </h1>
            <p className="text-xs text-white/60">Choose a strong password</p>
          </div>
        </div>

        {!ready ? (
          <div className="mt-10 flex items-center justify-center gap-2 text-sm text-white/60">
            <Loader2 size={14} className="animate-spin" /> Verifying link…
          </div>
        ) : !validLink ? (
          <div className="mt-8 space-y-3 text-center">
            <p className="text-sm text-white/80">
              This reset link is invalid or has expired.
            </p>
            <Link
              to="/admin/forgot-password"
              className="inline-flex items-center justify-center rounded-full bg-gold-grad px-5 py-2 text-sm font-semibold text-[oklch(0.18_0.05_280)]"
            >
              Request a new link
            </Link>
          </div>
        ) : done ? (
          <div className="mt-8 space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold">
              <CheckCircle2 size={28} />
            </div>
            <p className="font-display text-lg">Password updated</p>
            <p className="text-xs text-white/60">Redirecting you to login…</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-white/60">New Password</span>
              <div className="relative mt-1">
                <input
                  type={showPwd ? "text" : "password"}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 pr-11 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  aria-label={showPwd ? "Hide password" : "Show password"}
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/60 hover:text-gold"
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-white/60">Confirm Password</span>
              <input
                type={showPwd ? "text" : "password"}
                required
                minLength={6}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
              />
            </label>

            {error && (
              <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-white">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={busy}
              className="flex w-full items-center justify-center gap-2 rounded-full bg-gold-grad px-6 py-3 font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.02] disabled:opacity-50"
            >
              {busy ? (
                <>
                  <Loader2 size={16} className="animate-spin" /> Updating…
                </>
              ) : (
                "Update Password"
              )}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
