import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/kv-logo.jpeg";
import { Loader2 } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  component: AdminLogin,
});

const ADMIN_EMAIL = "imaginationnandyala@gmail.com";

function AdminLogin() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate({ to: "/admin", replace: true });
    }
  }, [user, isAdmin, loading, navigate]);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError(""); setInfo(""); setBusy(true);
    try {
      const { error: e1 } = await supabase.auth.signInWithPassword({ email, password });
      if (e1) {
        // Auto-bootstrap: if admin email and "invalid credentials", try sign-up
        if (
          email.trim().toLowerCase() === ADMIN_EMAIL &&
          /invalid login credentials/i.test(e1.message)
        ) {
          setInfo("Creating admin account…");
          const { data: signUp, error: e2 } = await supabase.auth.signUp({
            email,
            password,
            options: { emailRedirectTo: `${window.location.origin}/admin` },
          });
          if (e2) { setError(e2.message); return; }
          if (signUp.user) {
            await supabase.from("user_roles").insert({ user_id: signUp.user.id, role: "admin" });
            await supabase.auth.signInWithPassword({ email, password });
            setInfo("Admin account created — signing you in…");
          }
          return;
        }
        setError(e1.message);
        return;
      }
      // Successful sign-in → ensure admin role exists
      const { data: { user: u } } = await supabase.auth.getUser();
      if (u && email.trim().toLowerCase() === ADMIN_EMAIL) {
        const { data: roleRow } = await supabase
          .from("user_roles").select("id").eq("user_id", u.id).eq("role", "admin").maybeSingle();
        if (!roleRow) {
          await supabase.from("user_roles").insert({ user_id: u.id, role: "admin" });
        }
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl shadow-elegant">
        <Link to="/" className="text-xs text-white/50 hover:text-gold">← Back to site</Link>
        <div className="mt-4 flex items-center gap-3">
          <img src={logo} alt="KV Spiritual" className="h-12 w-12 rounded-full object-cover ring-1 ring-gold/40" />
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight">
              Admin <span className="gold-text-grad">Access</span>
            </h1>
            <p className="text-xs text-white/60">Sign in to manage your content</p>
          </div>
        </div>

        <form onSubmit={handleSignIn} className="mt-6 space-y-4">
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-white/60">Email</span>
            <input
              type="email" required value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-white/60">Password</span>
            <input
              type="password" required minLength={6} value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="current-password"
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
            />
          </label>

          {error && <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-white">{error}</div>}
          {info && <div className="rounded-lg border border-gold/40 bg-gold/10 p-3 text-sm text-gold-soft">{info}</div>}

          <button
            type="submit" disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gold-grad px-6 py-3 font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.02] disabled:opacity-50"
          >
            {busy ? <><Loader2 size={16} className="animate-spin" /> Please wait…</> : "Sign In"}
          </button>

          <p className="pt-1 text-center text-[11px] leading-relaxed text-white/40">
            First time? Just enter your admin email + password and click Sign In —
            the account will be created automatically.
          </p>
        </form>
      </div>
    </div>
  );
}
