"use client";

import * as React from "react";
import { useUser, useAuth as useClerkAuth } from "@clerk/nextjs";

type User = Record<string, unknown> | null;

type AuthContextValue = {
  user: User;
  isAuthenticated: boolean;
  isLoading: boolean;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const { user: clerkUser, isLoaded } = useUser();
  const { signOut } = useClerkAuth();

  const user: User = clerkUser
    ? {
        userId: clerkUser.id,
        email: clerkUser.primaryEmailAddress?.emailAddress ?? "",
        firstName: clerkUser.firstName ?? "",
        lastName: clerkUser.lastName ?? "",
        profileImageUrl: clerkUser.imageUrl ?? "",
        role: (clerkUser.publicMetadata?.role as string) ?? "user",
      }
    : null;

  const logout = React.useCallback(async () => {
    await signOut();
  }, [signOut]);

  // Clerk manages session state automatically; kept for API compatibility
  const refreshUser = React.useCallback(async () => {}, []);

  const value: AuthContextValue = {
    user,
    isAuthenticated: !!clerkUser,
    isLoading: !isLoaded,
    logout,
    refreshUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
