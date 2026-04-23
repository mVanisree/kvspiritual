import { createFileRoute, Link, Outlet, useNavigate, useLocation } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { LogOut } from "lucide-react";
import logo from "@/assets/kv-logo.jpeg";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const PUBLIC_PATHS = ["/admin/login", "/admin/forgot-password", "/admin/reset-password"];
  const isPublicRoute = PUBLIC_PATHS.includes(location.pathname);

  useEffect(() => {
    if (loading) return;
    if ((!user || !isAdmin) && !isPublicRoute) {
      navigate({ to: "/admin/login", replace: true });
    }
    if (user && isAdmin && location.pathname === "/admin/login") {
      navigate({ to: "/admin", replace: true });
    }
  }, [user, isAdmin, loading, isPublicRoute, location.pathname, navigate]);

  // While auth is resolving, show spinner — never render login or dashboard.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-hero text-white">
        <div className="flex items-center gap-3 font-display text-lg opacity-80">
          <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-gold" />
          Checking access…
        </div>
      </div>
    );
  }

  // Public auth routes render standalone (no shell) — only after loading completes.
  if (isPublicRoute) return <Outlet />;

  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-hero text-white">
        <div className="font-display text-lg opacity-70">Redirecting…</div>
      </div>
    );
  }

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login", replace: true });
  };

  return (
    <div className="min-h-screen bg-[oklch(0.97_0.01_285)]">
      <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <img src={logo} alt="KV Spiritual" className="h-9 w-9 rounded-full object-cover" />
            <span className="font-display text-lg font-semibold text-indigo-deep">
              KV Admin
            </span>
          </Link>
          <div className="flex items-center gap-3 text-sm">
            <span className="hidden text-muted-foreground sm:inline">{user.email}</span>
            <Link to="/" className="rounded-full border border-border px-4 py-2 text-foreground hover:border-gold">
              View Site
            </Link>
            <button
              onClick={logout}
              className="flex items-center gap-2 rounded-full bg-indigo-grad px-4 py-2 text-white hover:opacity-90"
            >
              <LogOut size={14} /> Logout
            </button>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-7xl px-5 py-10">
        <Outlet />
      </main>
    </div>
  );
}
