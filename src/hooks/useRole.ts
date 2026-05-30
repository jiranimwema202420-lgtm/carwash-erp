"use client";

import { useAuth } from "./useAuth";
import { UserRole } from "@/types/models";

/**
 * Reusable React hook checking active user privileges and database roles.
 */
export function useRole() {
  const { role, profile } = useAuth();

  const isSuperAdmin = role === "super_admin";
  const isAdmin = role === "super_admin" || role === "admin";
  const isStaff = role === "staff";
  const isCustomer = role === "customer";

  const hasRole = (allowedRoles: UserRole[]) => {
    if (!role) return false;
    return allowedRoles.includes(role);
  };

  return {
    role,
    profile,
    isSuperAdmin,
    isAdmin,
    isStaff,
    isCustomer,
    hasRole,
  };
}

export default useRole;
