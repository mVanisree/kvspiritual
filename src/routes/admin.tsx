import { createFileRoute, Link, Outlet, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { LogOut } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isAdmin, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && (!user || !isAdmin)) {
      navigate({ to: "/admin/login" });
    }
  }, [user, isAdmin, loading, navigate]);

  if (loading || !user || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-hero text-white">
        <div className="font-display text-lg opacity-70">Loading admin…</div>
      </div>
    );
  }

  const logout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/admin/login" });
  };

  return (
    <div className="min-h-screen bg-[oklch(0.97_0.01_285)]">
      <header className="sticky top-0 z-30 border-b border-border bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="flex items-center gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gold-grad text-[oklch(0.18_0.05_280)] font-bold">
              ॐ
            </span>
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
