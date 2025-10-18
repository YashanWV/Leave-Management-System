import { type ReactNode } from "react";
import { Navigate } from "react-router-dom";
import { useAppSelector } from "../hooks";

export default function RoleGuard({
  roles,
  children,
}: {
  roles: Array<"ADMIN" | "EMPLOYEE">;
  children: ReactNode;
}) {
  const { isAuthenticated, role } = useAppSelector((s) => s.auth);
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!role || !roles.includes(role))
    return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}
