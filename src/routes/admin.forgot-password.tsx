import { createFileRoute, Link } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/kv-logo.jpeg";
import { Loader2, ArrowLeft, MailCheck } from "lucide-react";

export const Route = createFileRoute("/admin/forgot-password")({
  component: ForgotPassword,
});

const ALLOWED_EMAIL = "imaginationnandyala@gmail.com";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();
    if (!cleanEmail) {
      setError("Please enter your email.");
      return;
    }
    if (cleanEmail !== ALLOWED_EMAIL) {
      setError("This email is not authorised for password reset.");
      return;
    }

    setBusy(true);
    try {
      const { error: resetErr } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
        redirectTo: `${window.location.origin}/admin/reset-password`,
      });
      if (resetErr) {
        setError(resetErr.message);
        return;
      }
      setSent(true);
    } catch {
      setError("Could not send reset email. Please try again.");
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
              <span className="gold-text-grad">Forgot Password</span>
            </h1>
            <p className="text-xs text-white/60">Reset your admin password</p>
          </div>
        </div>

        {sent ? (
          <div className="mt-8 space-y-4 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-gold/15 text-gold">
              <MailCheck size={28} />
            </div>
            <p className="font-display text-lg text-white">
              Password reset link sent to your email
            </p>
            <p className="text-xs text-white/60">
              Check your inbox at <span className="text-gold">{ALLOWED_EMAIL}</span> and follow the link to set a new password.
            </p>
            <Link
              to="/admin/login"
              className="mt-2 inline-flex items-center justify-center rounded-full border border-white/20 px-5 py-2 text-sm text-white/80 transition-smooth hover:border-gold hover:text-gold"
            >
              Return to login
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-6 space-y-4" autoComplete="off">
            <label className="block">
              <span className="text-xs uppercase tracking-wider text-white/60">Admin Email</span>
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
                  <Loader2 size={16} className="animate-spin" /> Sending…
                </>
              ) : (
                "Send Reset Link"
              )}
            </button>

            <p className="pt-1 text-center text-[11px] leading-relaxed text-white/40">
              Reset is restricted to the registered admin email only.
            </p>
          </form>
        )}
      </div>
    </div>
  );
}
