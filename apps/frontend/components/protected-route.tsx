"use client";

import { useAuth } from "@/lib/auth-context";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles?: ("VET" | "OWNER" | "ADMIN")[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { isLoading, isAuthenticated } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // Only redirect to login if not authenticated and not already on login page
    if (!isLoading && !isAuthenticated && pathname !== "/login" && pathname !== "/register") {
      router.replace("/login");
    }
  }, [isLoading, isAuthenticated, pathname, router]);

  useEffect(() => {
    // Role-based access control currently disabled - user info not available in tokens
    // TODO: Implement user role fetching from backend
    if (!isLoading && isAuthenticated && allowedRoles) {
      // Role checking disabled until user info is added to auth context
    }
  }, [isLoading, isAuthenticated, allowedRoles, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen p-4 space-y-4">
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-64 w-full" />
        <Skeleton className="h-32 w-full" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return null;
  }

  // Role-based access control currently disabled - user info not available in tokens
  // TODO: Implement user role fetching from backend
  // if (allowedRoles && user && !allowedRoles.includes(user.role)) {
  //   return null;
  // }

  return <>{children}</>;
}
