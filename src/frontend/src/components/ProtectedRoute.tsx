import { Skeleton } from "@/components/ui/skeleton";
import { Navigate } from "@tanstack/react-router";
import { useAuth } from "../hooks/use-auth";
import { SchoolRole } from "../types";
import type { AppRole } from "../types";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: AppRole[];
}

export function ProtectedRoute({
  children,
  allowedRoles,
}: ProtectedRouteProps) {
  const { isAuthenticated, isInitializing, profileLoading, role } = useAuth();

  if (isInitializing || profileLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="space-y-3 w-64">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" />;
  }

  if (allowedRoles && role && !allowedRoles.includes(role as AppRole)) {
    // Role mismatch — redirect to a safe default page
    const roleRedirects: Record<string, string> = {
      [SchoolRole.admin]: "/dashboard",
      [SchoolRole.teacher]: "/dashboard",
      [SchoolRole.student]: "/my-records",
      [SchoolRole.parent]: "/child-records",
    };
    const redirect = roleRedirects[role] ?? "/dashboard";
    return <Navigate to={redirect} />;
  }

  return <>{children}</>;
}
