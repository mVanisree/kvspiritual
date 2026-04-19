import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AuthState = {
  user: User | null;
  isAdmin: boolean;
  loading: boolean;
};

export function useAuth(): AuthState {
  // Always start in loading=true. Never trust localStorage for auth gating —
  // it caused dashboard-flash-then-redirect-to-login flicker.
  const [state, setState] = useState<AuthState>({
    user: null,
    isAdmin: false,
    loading: true,
  });

  useEffect(() => {
    let mounted = true;

    const checkRole = async (uid: string | undefined): Promise<boolean> => {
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
      if (!u) {
        setState({ user: null, isAdmin: false, loading: false });
        return;
      }
      const isAdmin = await checkRole(u.id);
      if (!mounted) return;
      setState({ user: u, isAdmin, loading: false });
    };

    // Subscribe FIRST so we don't miss events.
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      const u = session?.user ?? null;
      if (event === "SIGNED_OUT") {
        setState({ user: null, isAdmin: false, loading: false });
        return;
      }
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
