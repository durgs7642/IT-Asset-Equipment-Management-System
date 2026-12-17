import { Menu, ChevronDown, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getRoleName } from "./navigation";

function getInitials(name = "") {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "U";
}

function AppHeader({ title, user, roles, onOpenNavigation, onSignOut }) {
  return (
    <header className="app-header">
      <Button
        aria-label="Open navigation"
        className="app-mobile-menu"
        onClick={onOpenNavigation}
        size="icon"
        variant="ghost"
      >
        <Menu aria-hidden="true" />
      </Button>

      <div className="app-header-title">
        <p className="app-header-breadcrumb">Workspace</p>
        <h1>{title}</h1>
      </div>

      <details className="app-profile">
        <summary aria-label="Open account menu">
          <span className="app-profile-avatar" aria-hidden="true">
            {getInitials(user.fullName)}
          </span>
          <span className="app-profile-copy">
            <strong>{user.fullName}</strong>
            <small>{getRoleName(roles)}</small>
          </span>
          <ChevronDown aria-hidden="true" className="app-profile-chevron" />
        </summary>
        <div className="app-profile-menu">
          <p className="app-profile-email">{user.email}</p>
          <Button
            className="app-sign-out"
            onClick={onSignOut}
            variant="ghost"
          >
            <LogOut aria-hidden="true" />
            Sign out
          </Button>
        </div>
      </details>
    </header>
  );
}

export default AppHeader;
