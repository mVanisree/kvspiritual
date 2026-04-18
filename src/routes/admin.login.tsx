import { createFileRoute, useNavigate } from "@tanstack/react-router";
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
  const [email, setEmail] = useState(ADMIN_EMAIL);
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!loading && user && isAdmin) {
      navigate({ to: "/admin", replace: true });
    }
  }, [user, isAdmin, loading, navigate]);

  const grantAdminRole = async (userId: string) => {
    const { data: existing } = await supabase
      .from("user_roles")
      .select("id")
      .eq("user_id", userId)
      .eq("role", "admin")
      .maybeSingle();
    if (!existing) {
      await supabase.from("user_roles").insert({ user_id: userId, role: "admin" });
    }
  };

  const handleSignIn = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setInfo("");
    setBusy(true);

    try {
      const cleanEmail = email.trim().toLowerCase();
      const isAdminEmail = cleanEmail === ADMIN_EMAIL;

      // Try sign-in first
      const { data: signInData, error: signInErr } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (signInErr) {
        // Auto-bootstrap admin if credentials look right but account doesn't exist
        if (isAdminEmail && /invalid login credentials/i.test(signInErr.message)) {
          setInfo("First-time admin setup — creating your account…");
          const { data: signUpData, error: signUpErr } = await supabase.auth.signUp({
            email: cleanEmail,
            password,
            options: { emailRedirectTo: `${window.location.origin}/admin` },
          });
          if (signUpErr) {
            setError(signUpErr.message);
            return;
          }
          if (signUpData.user) {
            await grantAdminRole(signUpData.user.id);
            // Try sign-in again
            const { data: retry, error: retryErr } = await supabase.auth.signInWithPassword({
              email: cleanEmail,
              password,
            });
            if (retryErr) {
              setError(
                "Account created — please check your email if confirmation is required, then sign in."
              );
              return;
            }
            if (retry.user) {
              await grantAdminRole(retry.user.id);
              setInfo("Admin account created — redirecting…");
            }
          }
          return;
        }
        setError(signInErr.message);
        return;
      }

      // Sign-in successful — ensure admin role exists
      if (signInData.user && isAdminEmail) {
        await grantAdminRole(signInData.user.id);
      }
      setInfo("Signed in — redirecting…");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-hero px-4 text-white">
      <div className="w-full max-w-md rounded-3xl border border-white/10 bg-white/[0.04] p-8 backdrop-blur-xl shadow-elegant">
        <a
          href="/"
          className="inline-flex items-center gap-1 text-xs text-white/60 transition-smooth hover:text-gold"
        >
          <ArrowLeft size={12} /> Back to site
        </a>
        <div className="mt-4 flex items-center gap-3">
          <img
            src={logo}
            alt="KV Spiritual"
            className="h-12 w-12 rounded-full object-cover ring-1 ring-gold/40"
          />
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
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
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
                autoComplete="current-password"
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
          {info && (
            <div className="rounded-lg border border-gold/40 bg-gold/10 p-3 text-sm text-gold-soft">
              {info}
            </div>
          )}

          <button
            type="submit"
            disabled={busy}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-gold-grad px-6 py-3 font-semibold text-[oklch(0.18_0.05_280)] shadow-glow-gold transition-smooth hover:scale-[1.02] disabled:opacity-50"
          >
            {busy ? (
              <>
                <Loader2 size={16} className="animate-spin" /> Please wait…
              </>
            ) : (
              "Sign In"
            )}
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
