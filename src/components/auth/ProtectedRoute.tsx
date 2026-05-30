"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";
import { UserRole } from "@/types/models";
import { useToast } from "@/providers/ToastProvider";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { Sparkles } from "lucide-react";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
}

export function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const { loading, isAuthenticated } = useAuth();
  const { role, hasRole } = useRole();
  const { error } = useToast();

  useEffect(() => {
    if (loading) return;

    if (!isAuthenticated) {
      error("Authentication required. Redirecting to login portal...");
      router.push("/login");
      return;
    }

    if (allowedRoles && allowedRoles.length > 0 && !hasRole(allowedRoles)) {
      error(`Access Denied: Your account role "${role}" lacks permissions to view this administrative viewport.`);
      
      // Smart redirect to respective default dashboard landing based on their active role
      if (role === "super_admin" || role === "admin") {
        router.push("/dashboard/admin");
      } else if (role === "staff") {
        router.push("/dashboard/staff");
      } else {
        router.push("/dashboard/customer");
      }
    }
  }, [loading, isAuthenticated, role, allowedRoles, hasRole, router, error]);

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 select-none">
        <div className="w-full max-w-lg space-y-6 text-center">
          {/* Glowing pulse brand */}
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-cyan-400 to-purple-600 flex items-center justify-center shadow-glass-glow shadow-[0_0_15px_rgba(0,240,255,0.15)] mx-auto animate-bounce">
            <Sparkles className="w-6 h-6 text-black stroke-[2.5]" />
          </div>
          
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-white tracking-wider uppercase animate-pulse">
              Syncing Security State...
            </h3>
            <p className="text-[10px] text-gray-500 font-medium">
              Verifying user permissions and role authorization keys
            </p>
          </div>

          <div className="p-6 rounded-3xl glass-panel border border-white/5 bg-black/40 space-y-4">
            <LoadingSkeleton className="h-5 w-1/3 bg-white/[0.04] rounded-lg" />
            <LoadingSkeleton className="h-10 w-full bg-white/[0.02] rounded-xl" />
            <div className="grid grid-cols-2 gap-4">
              <LoadingSkeleton className="h-14 w-full bg-white/[0.02] rounded-xl" />
              <LoadingSkeleton className="h-14 w-full bg-white/[0.02] rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Ensure content renders only if authenticated and has matching role permissions
  const isAuthorized = isAuthenticated && (!allowedRoles || (role && allowedRoles.includes(role)));
  return isAuthorized ? <>{children}</> : null;
}

export default ProtectedRoute;
