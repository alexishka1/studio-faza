import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { loginUser, registerUser, loginWithGoogle } from '../lib/authService';

const AuthContext = createContext({
  user: null,
  loading: true,
  loginWithEmail: async () => {},
  registerWithEmail: async () => {},
  loginWithGoogleAccount: async () => {},
  signOut: async () => {},
  isAuthenticated: false,
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 1. Check local session
    const savedUser = localStorage.getItem('faza_google_user');
    if (savedUser) {
      try {
        setUser(JSON.parse(savedUser));
        setLoading(false);
      } catch (e) {
        localStorage.removeItem('faza_google_user');
      }
    }

    // 2. Check Supabase real session
    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          setUser(session.user);
        }
      } catch (err) {
        console.warn('[AuthContext] Session init error:', err);
      } finally {
        setLoading(false);
      }
    };

    initSession();

    // 3. Listen to Supabase Auth State Changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        setUser(session.user);
      } else if (!localStorage.getItem('faza_google_user')) {
        setUser(null);
      }
      setLoading(false);
    });

    return () => {
      subscription?.unsubscribe();
    };
  }, []);

  // Universal Email/Password Login
  const loginWithEmail = async (email, password) => {
    setLoading(true);
    try {
      const res = await loginUser({ email, password });
      if (res.success) {
        setUser(res.user);
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  // Instant Registration (Tanpa verifikasi Gmail)
  const registerWithEmail = async ({ name, email, password, phone }) => {
    setLoading(true);
    try {
      const res = await registerUser({ name, email, password, phone });
      if (res.success) {
        setUser(res.user);
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  // Google Account Login
  const loginWithGoogleAccount = async (email, name) => {
    setLoading(true);
    try {
      const res = await loginWithGoogle({ email, name });
      if (res.success) {
        setUser(res.user);
      }
      return res;
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    localStorage.removeItem('faza_google_user');
    try {
      await supabase.auth.signOut();
    } catch (e) {
      // ignore
    }
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginWithEmail,
        registerWithEmail,
        loginWithGoogleAccount,
        signOut,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

export default AuthContext;
