import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export const Route = createFileRoute("/admin/login")({
  component: AdminLogin,
});

const ADMIN_EMAIL = "imaginationnandyala@gmail.com";

function AdminLogin() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate({ to: "/admin" });
    }
  }, [user, isAdmin, loading, navigate]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setInfo(""); setBusy(true);
    try {
      if (mode === "signup") {
        if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
          setError("Only the configured admin email can sign up.");
          return;
        }
        const { data, error: e1 } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/admin` },
        });
        if (e1) { setError(e1.message); return; }
        if (data.user) {
          // Grant admin role
          const { error: roleErr } = await supabase
            .from("user_roles")
            .insert({ user_id: data.user.id, role: "admin" });
          if (roleErr && !roleErr.message.includes("duplicate")) {
            setError("Account created but admin role failed: " + roleErr.message);
            return;
          }
          setInfo("Admin account created! Signing you in…");
          // Auto-confirm is on, so we can sign in directly
          await supabase.auth.signInWithPassword({ email, password });
        }
      } else {
        const { error: e1 } = await supabase.auth.signInWithPassword({ email, password });
        if (e1) { setError(e1.message); return; }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl shadow-elegant">
        <Link to="/" className="text-xs text-white/50 hover:text-gold">← Back to site</Link>
        <h1 className="mt-4 font-display text-3xl font-semibold">
          Admin <span className="gold-text-grad">Access</span>
        </h1>
        <p className="mt-1 text-sm text-white/60">
          {mode === "signin" ? "Sign in to manage content" : "Create the admin account (one-time)"}
        </p>

        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-white/60">Email</span>
            <input
              type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-white/60">Password</span>
            <input
              type="password" required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
            />
          </label>

          {error && <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive-foreground">{error}</div>}
          {info && <div className="rounded-lg border border-gold/40 bg-gold/10 p-3 text-sm text-gold-soft">{info}</div>}

          <button
            type="submit" disabled={busy}
            className="w-full rounded-full bg-gold-grad px-6 py-3 font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.02] disabled:opacity-50"
          >
            {busy ? "Please wait…" : mode === "signin" ? "Sign In" : "Create Admin Account"}
          </button>

          <button
            type="button"
            onClick={() => { setMode((m) => (m === "signin" ? "signup" : "signin")); setError(""); setInfo(""); }}
            className="w-full text-center text-xs text-white/50 hover:text-gold"
          >
            {mode === "signin" ? "First time? Create the admin account →" : "← Have an account? Sign in"}
          </button>
        </form>
      </div>
    </div>
  );
}
