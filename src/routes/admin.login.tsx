import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/kv-logo.jpeg";
import { Loader2, Eye, EyeOff, ArrowLeft } from "lucide-react";

export const Route = createFileRoute("/admin/login")({
  component: AdminLogin,
});

const ADMIN_EMAIL = "imaginationnandyala@gmail.com";

function AdminLogin() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate({ to: "/admin", replace: true });
    }
  }, [user, isAdmin, loading, navigate]);

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    console.log("[admin-login] submit");

    const cleanEmail = email.trim().toLowerCase();
    if (cleanEmail !== ADMIN_EMAIL || !password) {
      setError("Invalid credentials");
      return;
    }

    setBusy(true);
    try {
      // Try sign in
      let { data, error: signInErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      // If user doesn't exist yet, bootstrap the single admin account
      if (signInErr && /invalid login credentials/i.test(signInErr.message)) {
        console.log("[admin-login] bootstrapping admin account");
        const { error: signUpErr } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (signUpErr && !/registered/i.test(signUpErr.message)) {
          console.error("[admin-login] signup failed", signUpErr);
          setError("Invalid credentials");
          return;
        }
        const retry = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        data = retry.data;
        signInErr = retry.error;
      }

      if (signInErr || !data?.user) {
        console.error("[admin-login] sign-in failed", signInErr);
        setError("Invalid credentials");
        return;
      }

      // Ensure admin role exists
      const { data: existing } = await supabase
        .from("user_roles")
        .select("id")
        .eq("user_id", data.user.id)
        .eq("role", "admin")
        .maybeSingle();
      if (!existing) {
        await supabase.from("user_roles").insert({ user_id: data.user.id, role: "admin" });
      }

      localStorage.setItem("admin_logged_in", "true");
      console.log("[admin-login] success → /admin");
      navigate({ to: "/admin", replace: true });
    } catch (err) {
      console.error("[admin-login] unexpected", err);
      setError("Invalid credentials");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl shadow-elegant">
        <Link
          to="/"
          className="inline-flex items-center gap-1 text-xs text-white/60 transition-smooth hover:text-gold"
        >
          <ArrowLeft size={12} /> Back to site
        </Link>
        <div className="mt-4 flex items-center gap-3">
          <img
            src={logo}
            alt="KV Spiritual"
            className="h-12 w-12 rounded-full object-cover ring-1 ring-gold/40"
          />
          <div>
            <h1 className="font-display text-2xl font-semibold leading-tight">
              <span className="gold-text-grad">Admin Login</span>
            </h1>
            <p className="text-xs text-white/60">Restricted access</p>
          </div>
        </div>

        <form onSubmit={handleSignIn} className="mt-6 space-y-4" autoComplete="off">
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-white/60">Email</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="off"
              placeholder="you@example.com"
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
            />
          </label>
          <label className="block">
            <span className="text-xs uppercase tracking-wider text-white/60">Password</span>
            <div className="relative mt-1">
              <input
                type={showPwd ? "text" : "password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                placeholder="Enter password"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 pr-11 text-white placeholder:text-white/30 focus:border-gold focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowPwd((s) => !s)}
                aria-label={showPwd ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-white/60 hover:text-gold transition-smooth"
              >
                {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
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
                <Loader2 size={16} className="animate-spin" /> Logging in…
              </>
            ) : (
              "Admin Login"
            )}
          </button>

          <p className="pt-1 text-center text-[11px] leading-relaxed text-white/40">
            Restricted area. Only the site administrator can sign in.
          </p>
        </form>
      </div>
    </div>
  );
}
