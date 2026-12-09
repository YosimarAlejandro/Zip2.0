import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from "react";
import type { User } from "@supabase/supabase-js";
import { supabase, isSupabaseConfigured } from "../lib/supabase";
import { sanitizeDisplayText } from "../utils/security";
import { ROUTES } from "../routes/routeConfig";

export interface AppUser {
    id: string;
    email: string;
    name: string;
    role: string;
}

interface AuthContextType {
    user: AppUser | null;
    loading: boolean;
    isAuthenticated: boolean;
    isSupabaseReady: boolean;
    signInWithEmail: (email: string, password: string) => Promise<void>;
    signUpWithEmail: (name: string, email: string, password: string) => Promise<{ needsEmailConfirm: boolean }>;
    signInWithGoogle: () => Promise<void>;
    updateDisplayName: (newName: string) => Promise<void>;
    logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

function mapSupabaseUser(supaUser: User, profileName?: string): AppUser {
    const metaName =
        profileName ||
        (supaUser.user_metadata?.name as string | undefined) ||
        (supaUser.user_metadata?.full_name as string | undefined) ||
        supaUser.email?.split("@")[0] ||
        "Usuario ZipFlow";

    return {
        id: supaUser.id,
        email: supaUser.email ?? "",
        name: metaName,
        role: "Supporter",
    };
}

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AppUser | null>(null);
    const [loading, setLoading] = useState(isSupabaseConfigured && !!supabase);

    useEffect(() => {
        if (!isSupabaseConfigured || !supabase) {
            return;
        }

        const client = supabase;
        let mounted = true;

        const hydrateSession = async () => {
            try {
                const { data } = await client.auth.getSession();
                const supaUser = data.session?.user;
                if (supaUser && mounted) {
                    const { data: profile } = await client
                        .from("profiles")
                        .select("name")
                        .eq("id", supaUser.id)
                        .maybeSingle();
                    if (mounted) {
                        setUser(mapSupabaseUser(supaUser, profile?.name));
                    }
                }
            } finally {
                if (mounted) setLoading(false);
            }
        };

        hydrateSession();

        const { data: authListener } = client.auth.onAuthStateChange(
            async (_event, session) => {
                if (!mounted) return;
                if (session?.user) {
                    const { data: profile } = await client
                        .from("profiles")
                        .select("name")
                        .eq("id", session.user.id)
                        .maybeSingle();
                    if (mounted) {
                        setUser(mapSupabaseUser(session.user, profile?.name));
                    }
                } else {
                    setUser(null);
                }
            }
        );

        return () => {
            mounted = false;
            authListener.subscription.unsubscribe();
        };
    }, []);

    const signInWithEmail = async (email: string, password: string) => {
        if (!isSupabaseConfigured || !supabase) {
            throw new Error(
                "Supabase aún no está configurado en .env. Puedes usar ZipFlow gratis sin cuenta mientras tanto."
            );
        }

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        if (error) throw new Error(error.message);
    };

    const signUpWithEmail = async (
        name: string,
        email: string,
        password: string
    ) => {
        if (!isSupabaseConfigured || !supabase) {
            throw new Error(
                "Supabase aún no está configurado en .env. Puedes usar ZipFlow gratis sin cuenta mientras tanto."
            );
        }

        const cleanName = sanitizeDisplayText(name, 80);
        if (!cleanName) {
            throw new Error("Ingresa un nombre válido.");
        }

        const { data, error } = await supabase.auth.signUp({
            email: email.trim().toLowerCase(),
            password,
            options: {
                data: { name: cleanName },
            },
        });
        if (error) throw new Error(error.message);

        return {
            needsEmailConfirm: !data.session,
        };
    };

    const signInWithGoogle = async () => {
        if (!isSupabaseConfigured || !supabase) {
            throw new Error("Supabase no configurado aún.");
        }
        const { error } = await supabase.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: `${window.location.origin}${ROUTES.DASHBOARD}`,
            },
        });
        if (error) throw new Error(error.message);
    };

    const updateDisplayName = async (newName: string) => {
        if (!user || !isSupabaseConfigured || !supabase) return;

        const cleanName = sanitizeDisplayText(newName, 80);
        if (!cleanName) {
            throw new Error("Nombre inválido.");
        }

        const { error } = await supabase
            .from("profiles")
            .upsert({ id: user.id, name: cleanName });
        if (error) throw new Error(error.message);

        setUser({ ...user, name: cleanName });
    };

    const logout = async () => {
        if (isSupabaseConfigured && supabase) {
            await supabase.auth.signOut();
        }
        setUser(null);
    };

    return (
        <AuthContext.Provider
            value={{
                user,
                loading,
                isAuthenticated: !!user,
                isSupabaseReady: isSupabaseConfigured,
                signInWithEmail,
                signUpWithEmail,
                signInWithGoogle,
                updateDisplayName,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth debe usarse dentro de un AuthProvider");
    }
    return context;
}
