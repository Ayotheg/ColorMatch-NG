import { createContext, useContext, useEffect, useState, useCallback, useRef } from "react";
import posthog from "posthog-js";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { syncLocalMatchesToSupabase } from "../utils/matchesService";

const AuthContext = createContext(null);

const PENDING_OPTIN_KEY = "colormatch_ng_pending_optin_v1";

const DEFAULT_PROFILE = {
  full_name: "",
  preferred_brand: "Finecoat & Prestige",
  auto_save: true,
  marketing_opt_in: false,
};

function savePendingOptIn(val) {
  try {
    if (val === true) {
      localStorage.setItem(PENDING_OPTIN_KEY, "true");
    } else {
      localStorage.removeItem(PENDING_OPTIN_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function peekPendingOptIn() {
  try {
    return localStorage.getItem(PENDING_OPTIN_KEY) === "true" ? true : undefined;
  } catch {
    return undefined;
  }
}

function clearPendingOptIn() {
  try {
    localStorage.removeItem(PENDING_OPTIN_KEY);
  } catch {
    // ignore storage errors
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const welcomeTriggeredRef = useRef(new Set());

  const triggerWelcomeEmail = useCallback(async (session, { explicitOptIn } = {}) => {
    const accessToken = session?.access_token;
    const authUser = session?.user;
    if (!accessToken || !authUser?.id) return;
    if (welcomeTriggeredRef.current.has(authUser.id)) return;
    welcomeTriggeredRef.current.add(authUser.id);

    const pendingOptIn =
      explicitOptIn === true ? true : peekPendingOptIn();
    const resolvedOptIn =
      pendingOptIn === true
        ? true
        : authUser.user_metadata?.marketing_opt_in === true
        ? true
        : undefined;

    if (resolvedOptIn === true) {
      setProfile((prev) => ({ ...prev, marketing_opt_in: true }));
    }

    try {
      const res = await fetch("/api/welcome-email", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({
          action: "welcome",
          fullName: authUser.user_metadata?.full_name || authUser.user_metadata?.name || "",
          ...(resolvedOptIn === true ? { marketingOptIn: true } : {}),
        }),
      });
      if (res.ok) {
        clearPendingOptIn();
      } else {
        welcomeTriggeredRef.current.delete(authUser.id);
      }
    } catch {
      // Allow retry later if transient network error occurred
      welcomeTriggeredRef.current.delete(authUser.id);
    }
  }, []);

  const loadProfile = useCallback(async (authUser) => {
    if (!authUser || !supabase) {
      setProfile(DEFAULT_PROFILE);
      return null;
    }

    const fallbackName =
      authUser.user_metadata?.full_name ||
      authUser.user_metadata?.name ||
      authUser.email?.split("@")[0] ||
      "Studio Member";

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", authUser.id)
        .maybeSingle();

      if (!error && data) {
        const pendingOptIn = peekPendingOptIn();
        setProfile({
          full_name: data.full_name || fallbackName,
          preferred_brand: data.preferred_brand || "Finecoat & Prestige",
          auto_save: data.auto_save ?? true,
          marketing_opt_in: pendingOptIn === true ? true : Boolean(data.marketing_opt_in),
        });
        return data;
      }
    } catch {
      // Fall through to metadata defaults
    }

    setProfile({
      ...DEFAULT_PROFILE,
      full_name: fallbackName,
      marketing_opt_in: Boolean(authUser.user_metadata?.marketing_opt_in),
    });
    return null;
  }, []);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let mounted = true;

    supabase.auth
      .getSession()
      .then(async ({ data, error }) => {
        if (!mounted) return;
        if (error) {
          await supabase.auth.signOut({ scope: "local" }).catch(() => {});
          setUser(null);
          setProfile(DEFAULT_PROFILE);
          return;
        }
        const currentSession = data?.session ?? null;
        const currentUser = currentSession?.user ?? null;
        setUser(currentUser);
        const loaded = await loadProfile(currentUser);
        if (currentSession && currentUser && !loaded?.welcome_email_sent_at) {
          triggerWelcomeEmail(currentSession);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setUser(null);
        setProfile(DEFAULT_PROFILE);
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      const nextUser = session?.user ?? null;
      setUser(nextUser);
      if (mounted) setLoading(false);

      // Defer Supabase DB calls outside the auth lock to prevent supabase-js v2 deadlocks
      setTimeout(async () => {
        if (!mounted) return;
        let loaded = null;
        if (event !== "PASSWORD_RECOVERY") {
          loaded = await loadProfile(nextUser);
        }
        if (event === "SIGNED_IN" && nextUser) {
          await syncLocalMatchesToSupabase(nextUser).catch(() => {});
          if (!loaded?.welcome_email_sent_at) {
            triggerWelcomeEmail(session);
          } else if (peekPendingOptIn() === true) {
            triggerWelcomeEmail(session, { explicitOptIn: true });
          }
        }
      }, 0);
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [loadProfile, triggerWelcomeEmail]);

  // Keep PostHog's identity in step with the Supabase session: covers password,
  // OAuth, magic link and restored sessions, plus sign-out from any source.
  const userId = user?.id;
  const userEmail = user?.email;
  const userName = user?.user_metadata?.full_name || user?.user_metadata?.name;

  useEffect(() => {
    if (loading) return;
    const wasIdentified = posthog.get_property("$user_state") === "identified";

    // Reset only when leaving an identified session, so anonymous history is kept
    if (wasIdentified && posthog.get_distinct_id() !== userId) {
      posthog.reset();
    }
    if (userId) {
      posthog.identify(userId, {
        ...(userEmail ? { email: userEmail } : {}),
        ...(userName ? { name: userName } : {}),
      });
    }
  }, [loading, userId, userEmail, userName]);

  const signUp = async ({ email, password, fullName, marketingOptIn = false }) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    savePendingOptIn(Boolean(marketingOptIn));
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

  const signInWithProvider = async (provider, { marketingOptIn } = {}) => {
    if (!isSupabaseConfigured || !supabase) {
      throw new Error(
        "Supabase isn't connected yet. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to your .env file."
      );
    }
    if (marketingOptIn === true) {
      savePendingOptIn(true);
    }
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider,
      options: { redirectTo: `${window.location.origin}/start` },
    });
    if (error) {
      clearPendingOptIn();
      throw error;
    }
    return data;
  };

  const signOut = async () => {
    if (supabase) {
      await supabase.auth.signOut();
    }
    welcomeTriggeredRef.current.clear();
    clearPendingOptIn();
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
        marketing_opt_in: Boolean(next.marketing_opt_in),
        updated_at: new Date().toISOString(),
      });

      if (typeof updates.marketing_opt_in === "boolean") {
        try {
          const { data } = await supabase.auth.getSession();
          const accessToken = data?.session?.access_token;
          if (accessToken) {
            fetch("/api/welcome-email", {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${accessToken}`,
              },
              body: JSON.stringify({
                action: "sync_preferences",
                fullName: next.full_name,
                marketingOptIn: Boolean(updates.marketing_opt_in),
              }),
            }).catch(() => {});
          }
        } catch {
          // ignore sync errors
        }
      }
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
