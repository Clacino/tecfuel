import { useState, useEffect, useCallback } from "react";
import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";
import { supabase } from "@/lib/supabase-client";

interface AuthUser {
  id: string;
  name: string;
  email: string;
  companyId: string;
  companyName: string;
  role: string;
}

interface AuthState {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

const storage = {
  async getItem(key: string): Promise<string | null> {
    if (Platform.OS === "web") {
      return localStorage.getItem(key);
    }
    return await SecureStore.getItemAsync(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.setItem(key, value);
    } else {
      await SecureStore.setItemAsync(key, value);
    }
  },
  async removeItem(key: string): Promise<void> {
    if (Platform.OS === "web") {
      localStorage.removeItem(key);
    } else {
      await SecureStore.deleteItemAsync(key);
    }
  },
};

export function useAuthBackend() {
  const [authState, setAuthState] = useState<AuthState>({
    user: null,
    token: null,
    isAuthenticated: false,
    isLoading: true,
  });

  useEffect(() => {
    loadSession();
  }, []);

  const loadSession = useCallback(async () => {
    try {
      const { data: { session } } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: userProfile } = await supabase
          .from("user_profiles")
          .select("name, email")
          .eq("id", session.user.id)
          .maybeSingle();

        const { data: membership } = await supabase
          .from("company_members")
          .select("company_id, role, companies(name)")
          .eq("user_id", session.user.id)
          .maybeSingle();

        if (userProfile && membership) {
          const user: AuthUser = {
            id: session.user.id,
            name: userProfile.name || session.user.email || "",
            email: userProfile.email || session.user.email || "",
            companyId: membership.company_id,
            companyName: (membership.companies as any)?.name || "",
            role: membership.role,
          };

          setAuthState({
            user,
            token: session.access_token,
            isAuthenticated: true,
            isLoading: false,
          });
        } else {
          setAuthState({
            user: null,
            token: null,
            isAuthenticated: false,
            isLoading: false,
          });
        }
      } else {
        setAuthState({
          user: null,
          token: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error("Error loading session:", error);
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  }, []);

  const signup = async (name: string, email: string, password: string, companyName: string) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
      });

      if (authError) throw authError;
      if (!authData.user) throw new Error("User creation failed");

      await supabase.from("user_profiles").insert({
        id: authData.user.id,
        name,
        email,
      });

      const { data: company } = await supabase
        .from("companies")
        .insert({ name: companyName })
        .select()
        .single();

      if (company) {
        await supabase.from("company_members").insert({
          company_id: company.id,
          user_id: authData.user.id,
          role: "admin",
        });
      }

      const user: AuthUser = {
        id: authData.user.id,
        name,
        email,
        companyId: company?.id || "",
        companyName,
        role: "admin",
      };

      return { success: true, user };
    } catch (error: any) {
      console.error("Signup error:", error);
      return {
        success: false,
        error: error.message || "Erro ao criar conta. Tente novamente.",
      };
    }
  };

  const login = async (email: string, password: string) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
      if (!data.session) throw new Error("Login failed");

      const { data: userProfile } = await supabase
        .from("user_profiles")
        .select("name, email")
        .eq("id", data.session.user.id)
        .maybeSingle();

      const { data: membership } = await supabase
        .from("company_members")
        .select("company_id, role, companies(name)")
        .eq("user_id", data.session.user.id)
        .maybeSingle();

      if (!userProfile || !membership) throw new Error("User profile not found");

      const user: AuthUser = {
        id: data.session.user.id,
        name: userProfile.name || email,
        email: userProfile.email || email,
        companyId: membership.company_id,
        companyName: (membership.companies as any)?.name || "",
        role: membership.role,
      };

      return { success: true, user };
    } catch (error: any) {
      console.error("Login error:", error);
      return {
        success: false,
        error: error.message || "E-mail ou senha incorretos.",
      };
    }
  };

  const logout = async () => {
    try {
      await supabase.auth.signOut();
      setAuthState({
        user: null,
        token: null,
        isAuthenticated: false,
        isLoading: false,
      });
    } catch (error) {
      console.error("Logout error:", error);
    }
  };

  return {
    ...authState,
    signup,
    login,
    logout,
    refreshSession: loadSession,
  };
}
