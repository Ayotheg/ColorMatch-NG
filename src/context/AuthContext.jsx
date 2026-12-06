import { createContext, useContext, useEffect, useState, useCallback } from "react";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { syncLocalMatchesToSupabase } from "../utils/matchesService";

const AuthContext = createContext(null);

const DEFAULT_PROFILE = {
  full_name: "",
  preferred_brand: "Finecoat & Prestige",
  auto_save: true,
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      setProfile(DEFAULT_PROFILE);
      return;
    }

    const fallbackName =
      authUser.user_metadata?.full_name ||
      authUser.user_metadata?.name ||
      authUser.email?.split("@")[0] ||
      "Studio Member";

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", authUser.id)
      .maybeSingle();

    if (!error && data) {
      setProfile({
        full_name: data.full_name || fallbackName,
        preferred_brand: data.preferred_brand || "Finecoat & Prestige",
        auto_save: data.auto_save ?? true,
      });
    } else {
      setProfile({
        ...DEFAULT_PROFILE,
        full_name: fallbackName,
      });
    }
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const currentUser = data?.session?.user ?? null;
      setUser(currentUser);
      loadProfile(currentUser).finally(() => {
        if (mounted) setLoading(false);
      });
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (event !== "PASSWORD_RECOVERY") {
        await loadProfile(nextUser);
      }
      if (event === "SIGNED_IN" && nextUser) {
        await syncLocalMatchesToSupabase(nextUser);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile]);

  const signUp = async ({ email, password, fullName, marketingOptIn = false }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          full_name: fullName.trim(),
          marketing_opt_in: Boolean(marketingOptIn),
        },
      },
    });
    if (error) throw error;
    return data;
  };

  const signIn = async ({ email, password }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    const { data, error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) throw error;
    return data;
  };

  const checkEmailStatus = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      return null;
    }
    try {
      const { data, error } = await supabase.rpc("auth_email_status", {
        p_email: email.trim(),
      });
      if (error) return null;
      if (data === "none" || data === "password" || data === "oauth") {
        return data;
      }
      return null;
    } catch {
      return null;
    }
  };

  const sendRecoveryCode = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    const { data, error } = await supabase.auth.resetPasswordForEmail(email.trim());
    if (error) throw error;
    return data;
  };

  const verifyRecoveryCode = async ({ email, token }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    const { data, error } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: token.trim(),
      type: "recovery",
    });
    if (error) throw error;
    return data;
  };

  const updatePassword = async (newPassword) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) throw error;
    return data;
  };

  const signInWithMagicLink = async (email) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    const { data, error } = await supabase.auth.signInWithOtp({
      email: email.trim(),
      options: { emailRedirectTo: window.location.origin },
    });
    if (error) throw error;
    return data;
  };

  const signInWithProvider = async (provider) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/saved` },
    });
    if (error) throw error;
    return data;
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    setUser(null);
    setProfile(DEFAULT_PROFILE);
  };

  const updateProfile = async (updates) => {
    const next = { ...profile, ...updates };
    setProfile(next);

    if (user && isSupabaseConfigured && supabase) {
      await supabase.from("profiles").upsert({
        id: user.id,
        full_name: next.full_name,
        preferred_brand: next.preferred_brand,
        auto_save: next.auto_save,
        updated_at: new Date().toISOString(),
      });
    }
  };

  const initials = (profile.full_name || user?.email || "Guest")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        initials: initials || "CM",
        loading,
        isSupabaseConfigured,
        signUp,
        signIn,
        checkEmailStatus,
        sendRecoveryCode,
        verifyRecoveryCode,
        updatePassword,
        signInWithMagicLink,
        signInWithProvider,
        signOut,
        updateProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
