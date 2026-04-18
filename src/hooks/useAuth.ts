import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

const ADMIN_FLAG = "admin_logged_in";

export type AuthState = {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
};

export function useAuth(): AuthState {
  const [state, setState] = useState<AuthState>(() => {
    // Optimistic: if we previously logged in as admin, assume true until verified.
    const cached =
      typeof window !== "undefined" && localStorage.getItem(ADMIN_FLAG) === "true";
    return { user: null, isAdmin: cached, loading: true };
  });

  useEffect(() => {
    let mounted = true;

    const checkRole = async (uid: string | undefined) => {
      if (!uid) return false;
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", uid)
        .eq("role", "admin")
        .maybeSingle();
      return !!data;
    };

    const apply = async (u: User | null) => {
      if (!mounted) return;
      const isAdmin = await checkRole(u?.id);
      if (!mounted) return;
      if (isAdmin) localStorage.setItem(ADMIN_FLAG, "true");
      else localStorage.removeItem(ADMIN_FLAG);
      setState({ user: u, isAdmin, loading: false });
    };

    // Subscribe FIRST so we don't miss events.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null;
      // Don't flip loading back to true on token refresh / initial events;
      // just reconcile in the background.
      if (event === "SIGNED_OUT") {
        localStorage.removeItem(ADMIN_FLAG);
        setState({ user: null, isAdmin: false, loading: false });
        return;
      }
      // Defer to avoid deadlock with Supabase internals.
      setTimeout(() => {
        void apply(u);
      }, 0);
    });

    // Then hydrate from existing session.
    supabase.auth.getSession().then(({ data: { session } }) => {
      void apply(session?.user ?? null);
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  return state;
}
