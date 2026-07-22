import React, {createContext, useContext, useEffect, useState} from 'react';
import type {Session} from '@supabase/supabase-js';
import {supabase} from '../lib/supabase';
import {isSupabaseConfigured} from '../config/env';
import type {Database} from '../types/database';

type Profile = Database['public']['Tables']['profiles']['Row'];

type AuthState = {
  initializing: boolean;
  session: Session | null;
  profile: Profile | null;
  configured: boolean;
  signIn: (email: string, password: string) => Promise<{error?: string}>;
  signUp: (input: {
    email: string;
    password: string;
    username: string;
    fullName: string;
  }) => Promise<{error?: string}>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

const AuthCtx = createContext<AuthState | null>(null);

export function AuthProvider({children}: {children: React.ReactNode}) {
  const [initializing, setInitializing] = useState(true);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);

  const loadProfile = async (userId: string) => {
    const {data} = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data ?? null);
  };

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setInitializing(false);
      return;
    }
    supabase.auth.getSession().then(({data}) => {
      setSession(data.session);
      if (data.session?.user) loadProfile(data.session.user.id);
      setInitializing(false);
    });

    const {data: sub} = supabase.auth.onAuthStateChange((_event, s) => {
      setSession(s);
      if (s?.user) loadProfile(s.user.id);
      else setProfile(null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const value: AuthState = {
    initializing,
    session,
    profile,
    configured: isSupabaseConfigured,
    signIn: async (email, password) => {
      const {error} = await supabase.auth.signInWithPassword({email, password});
      return {error: error?.message};
    },
    signUp: async ({email, password, username, fullName}) => {
      const {error} = await supabase.auth.signUp({
        email,
        password,
        options: {data: {username, full_name: fullName}},
      });
      return {error: error?.message};
    },
    signOut: async () => {
      await supabase.auth.signOut();
    },
    refreshProfile: async () => {
      if (session?.user) await loadProfile(session.user.id);
    },
  };

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthCtx);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
