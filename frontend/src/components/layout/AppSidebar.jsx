import { NavLink } from "react-router-dom";
import { ChevronLeft, ChevronRight, PackageCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getNavigationForRoles } from "./navigation";

function AppSidebar({ roles, collapsed, onToggleCollapsed, onNavigate }) {
  const items = getNavigationForRoles(roles);
  const groups = [...new Set(items.map((item) => item.group))];

  return (
    <aside className="app-sidebar" aria-label="Main navigation">
      <div className="app-sidebar-brand">
        <span className="app-brand-mark"><PackageCheck aria-hidden="true" /></span>
        <span className="app-brand-copy">
          <strong>AssetDesk</strong>
          <small>IT management</small>
        </span>
      </div>

      <nav className="app-sidebar-nav">
        {groups.map((group) => (
          <section aria-label={group} className="app-nav-group" key={group}>
            <h2 className="app-nav-group-title">{group}</h2>
            {items.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const label = roles.includes("EMPLOYEE") && item.employeeLabel
                ? item.employeeLabel
                : item.label;

              return (
                <NavLink
                  aria-label={label}
                  className={({ isActive }) =>
                    `app-nav-link${isActive ? " is-active" : ""}`
                  }
                  end
                  key={item.path}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  to={item.path}
                >
                  <Icon aria-hidden="true" />
                  <span className="app-nav-link-label">{label}</span>
                </NavLink>
              );
            })}
          </section>
        ))}
      </nav>

      <div className="app-sidebar-footer">
        <Button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="app-sidebar-collapse"
          onClick={onToggleCollapsed}
          size="sm"
          variant="ghost"
        >
          {collapsed
            ? <ChevronRight aria-hidden="true" />
            : <ChevronLeft aria-hidden="true" />}
          <span className="app-nav-link-label">
            {collapsed ? "Expand sidebar" : "Collapse sidebar"}
          </span>
        </Button>
      </div>
    </aside>
  );
}

export default AppSidebar;
