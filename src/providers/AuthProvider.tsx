"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { 
  AuthUser,
  subscribeToAuthChanges, 
  loginUser as firebaseLogin, 
  registerCustomer as firebaseRegister,
  loginWithGoogle as firebaseGoogleLogin,
  logoutUser as firebaseLogout,
  resetPassword as firebaseResetPassword
} from "@/lib/firebase/auth";
import { getDocById, setDocById } from "@/lib/firebase/firestore";
import { User, UserRole } from "@/types/models";
import { logger } from "@/lib/observability/logger";
import { trackAuthFailure } from "@/lib/observability/firebaseTracker";

interface AuthContextType {
  user: AuthUser | null;
  profile: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (email: string, password: string, displayName: string, phoneNumber?: string) => Promise<User>;
  loginWithGoogle: () => Promise<AuthUser>;
  logout: () => Promise<void>;
  resetPassword: (email: string) => Promise<void>;
  updateProfile: (displayName: string, phoneNumber?: string) => Promise<void>;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isStaff: boolean;
  role: UserRole | null;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<User | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  // Sync / Retrieve Firestore profile when AuthState alters
  const syncProfile = useCallback(async (authUser: AuthUser | null) => {
    if (!authUser) {
      setProfile(null);
      setLoading(false);
      return;
    }

    try {
      const userDoc = await getDocById<User>("users", authUser.uid);
      if (userDoc) {
        setProfile(userDoc);
      } else {
        // Fallback placeholder profile inside client session if missing
        setProfile({
          id: authUser.uid,
          email: authUser.email || "",
          displayName: authUser.displayName || "User",
          role: (authUser as { role?: UserRole }).role || "customer", // Sandbox role parsing
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        });
      }
    } catch (err) {
      console.error("Failed to sync user Firestore profile:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    setLoading(true);
    // Subscribe to auth state updates
    const unsubscribe = subscribeToAuthChanges(async (authUser) => {
      setUser(authUser);
      await syncProfile(authUser);
    });

    return () => unsubscribe();
  }, [syncProfile]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    try {
      const authUser = await firebaseLogin(email, password);
      setUser(authUser);
      await syncProfile(authUser);
      return authUser;
    } catch (error) {
      setLoading(false);
      const errMsg = error instanceof Error ? error.message : String(error);
      logger.error("security", `Auth login failed for ${email}: ${errMsg}`, { email });
      trackAuthFailure(email, "login_failure");
      throw error;
    }
  };

  const register = async (email: string, password: string, displayName: string, phoneNumber?: string) => {
    setLoading(true);
    try {
      const userProfile = await firebaseRegister(email, password, displayName, phoneNumber);
      // Auth changes callback will automatically handle session sync
      return userProfile;
    } catch (error) {
      setLoading(false);
      const errMsg = error instanceof Error ? error.message : String(error);
      logger.error("security", `Auth registration failed for ${email}: ${errMsg}`, { email, displayName });
      trackAuthFailure(email, "register_failure");
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    try {
      const authUser = await firebaseGoogleLogin();
      setUser(authUser);
      await syncProfile(authUser);
      return authUser;
    } catch (error) {
      setLoading(false);
      const errMsg = error instanceof Error ? error.message : String(error);
      logger.error("security", `Google auth login failed: ${errMsg}`);
      trackAuthFailure("google-auth@google.com", "google_failure");
      throw error;
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await firebaseLogout();
      setUser(null);
      setProfile(null);
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (email: string) => {
    await firebaseResetPassword(email);
  };

  const updateProfile = async (displayName: string, phoneNumber?: string) => {
    if (!user || !profile) throw new Error("No active session or profile synced.");

    const updatedProfile: User = {
      ...profile,
      displayName,
      phoneNumber,
      updatedAt: new Date().toISOString()
    };

    await setDocById("users", user.uid, updatedProfile);
    setProfile(updatedProfile);
  };

  const role = profile?.role || null;
  const isAuthenticated = !!user;
  const isAdmin = role === "super_admin" || role === "admin";
  const isStaff = role === "staff";

  return (
    <AuthContext.Provider value={{
      user,
      profile,
      loading,
      login,
      register,
      loginWithGoogle,
      logout,
      resetPassword,
      updateProfile,
      isAuthenticated,
      isAdmin,
      isStaff,
      role
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuthContext must be used inside an AuthProvider");
  }
  return context;
}
