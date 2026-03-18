import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { supabase } from '@/lib/supabase-client';
import { migrateLocalDataToSupabase, clearLocalData } from '@/lib/data-migration';

interface User {
  id: string;
  name: string | null;
  email: string;
}

interface Company {
  id: string;
  name: string;
  role: string;
}

interface MigrationStatus {
  isMigrating: boolean;
  assets: number;
  measurements: number;
  error?: string;
}

interface AuthState {
  user: User | null;
  company: Company | null;
  isAuthenticated: boolean;
  loading: boolean;
  migrationStatus: MigrationStatus;

  signup: (data: { name: string; email: string; password: string; companyName: string }) => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  loadSession: () => Promise<void>;
}

export const useCustomAuth = create<AuthState>((set) => ({
  user: null,
  company: null,
  isAuthenticated: false,
  loading: true,
  migrationStatus: {
    isMigrating: false,
    assets: 0,
    measurements: 0,
  },

  signup: async (data) => {
    try {
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError || !authData.user) {
        throw new Error(authError?.message || 'Signup failed');
      }

      const { error: profileError } = await supabase
        .from('user_profiles')
        .insert({
          id: authData.user.id,
          email: data.email,
          name: data.name,
        });

      if (profileError) {
        throw new Error('Failed to create user profile');
      }

      const { data: company, error: companyError } = await supabase
        .from('companies')
        .insert({ name: data.companyName })
        .select()
        .single();

      if (companyError || !company) {
        throw new Error('Failed to create company');
      }

      const { error: memberError } = await supabase
        .from('company_members')
        .insert({
          company_id: company.id,
          user_id: authData.user.id,
          role: 'admin',
        });

      if (memberError) {
        throw new Error('Failed to add user to company');
      }

      await SecureStore.setItemAsync('accessToken', authData.session?.access_token || '');
      await SecureStore.setItemAsync('refreshToken', authData.session?.refresh_token || '');

      set({
        user: { id: authData.user.id, email: data.email, name: data.name },
        company: { id: company.id, name: company.name, role: 'admin' },
        isAuthenticated: true,
        loading: false,
      });

      console.log('🔄 [signup] Iniciando migração de dados locais...');
      set({ migrationStatus: { isMigrating: true, assets: 0, measurements: 0 } });

      try {
        const migrationResult = await migrateLocalDataToSupabase();

        console.log('✅ [signup] Migração concluída:', migrationResult);

        set({
          migrationStatus: {
            isMigrating: false,
            assets: migrationResult.assets,
            measurements: migrationResult.measurements,
          },
        });

        if (migrationResult.success && (migrationResult.assets > 0 || migrationResult.measurements > 0)) {
          console.log('🗑️ [signup] Limpando dados locais após migração bem-sucedida...');
          await clearLocalData();
        }
      } catch (migrationError) {
        console.error('❌ [signup] Erro na migração:', migrationError);
        set({
          migrationStatus: {
            isMigrating: false,
            assets: 0,
            measurements: 0,
            error: migrationError instanceof Error ? migrationError.message : 'Erro na migração',
          },
        });
      }
    } catch (error) {
      console.error('Signup error:', error);
      throw error;
    }
  },

  login: async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error || !data.user || !data.session) {
        throw new Error(error?.message || 'Login failed');
      }

      const { data: profile } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', data.user.id)
        .maybeSingle();

      const { data: companyMember } = await supabase
        .from('company_members')
        .select('*, companies(*)')
        .eq('user_id', data.user.id)
        .maybeSingle();

      await SecureStore.setItemAsync('accessToken', data.session.access_token);
      await SecureStore.setItemAsync('refreshToken', data.session.refresh_token);

      set({
        user: {
          id: data.user.id,
          email: data.user.email || email,
          name: profile?.name || null,
        },
        company: companyMember && companyMember.companies
          ? {
              id: companyMember.companies.id,
              name: companyMember.companies.name,
              role: companyMember.role,
            }
          : null,
        isAuthenticated: true,
        loading: false,
      });

      console.log('🔄 [login] Iniciando migração de dados locais...');
      set({ migrationStatus: { isMigrating: true, assets: 0, measurements: 0 } });

      try {
        const migrationResult = await migrateLocalDataToSupabase();

        console.log('✅ [login] Migração concluída:', migrationResult);

        set({
          migrationStatus: {
            isMigrating: false,
            assets: migrationResult.assets,
            measurements: migrationResult.measurements,
          },
        });

        if (migrationResult.success && (migrationResult.assets > 0 || migrationResult.measurements > 0)) {
          console.log('🗑️ [login] Limpando dados locais após migração bem-sucedida...');
          await clearLocalData();
        }
      } catch (migrationError) {
        console.error('❌ [login] Erro na migração:', migrationError);
        set({
          migrationStatus: {
            isMigrating: false,
            assets: 0,
            measurements: 0,
            error: migrationError instanceof Error ? migrationError.message : 'Erro na migração',
          },
        });
      }
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  },

  logout: async () => {
    try {
      await supabase.auth.signOut();
      await SecureStore.deleteItemAsync('accessToken');
      await SecureStore.deleteItemAsync('refreshToken');

      set({
        user: null,
        company: null,
        isAuthenticated: false,
        loading: false,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  loadSession: async () => {
    try {
      const accessToken = await SecureStore.getItemAsync('accessToken');

      if (accessToken) {
        const { data: { user }, error } = await supabase.auth.getUser(accessToken);

        if (error || !user) {
          set({
            loading: false,
            isAuthenticated: false,
            user: null,
            company: null,
          });
          return;
        }

        const { data: profile } = await supabase
          .from('user_profiles')
          .select('*')
          .eq('id', user.id)
          .maybeSingle();

        const { data: companyMember } = await supabase
          .from('company_members')
          .select('*, companies(*)')
          .eq('user_id', user.id)
          .maybeSingle();

        set({
          user: {
            id: user.id,
            email: user.email || '',
            name: profile?.name || null,
          },
          company: companyMember && companyMember.companies
            ? {
                id: companyMember.companies.id,
                name: companyMember.companies.name,
                role: companyMember.role,
              }
            : null,
          isAuthenticated: true,
          loading: false,
        });
      } else {
        set({
          loading: false,
          isAuthenticated: false,
          user: null,
          company: null,
        });
      }
    } catch (error) {
      console.error('Load session error:', error);
      set({
        loading: false,
        isAuthenticated: false,
        user: null,
        company: null,
      });
    }
  },
}));
