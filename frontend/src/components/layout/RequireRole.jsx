import { useAuth } from "@/features/auth/hooks/useAuth";
import AccessDeniedPage from "./AccessDeniedPage";

function RequireRole({ allowedRoles, children }) {
  const { user } = useAuth();
  const roles = user?.roles || [];

  if (!roles.some((role) => allowedRoles.includes(role))) {
    return <AccessDeniedPage />;
  }

  return children;
}

export default RequireRole;
