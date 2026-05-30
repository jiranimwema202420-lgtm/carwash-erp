"use client";

import { useAuthContext } from "@/providers/AuthProvider";

/**
 * Reusable React hook interfacing with AuthProvider parameters.
 */
export function useAuth() {
  return useAuthContext();
}

export default useAuth;
