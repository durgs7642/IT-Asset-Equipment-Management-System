import { NavLink } from "react-router-dom";
import { ChevronLeft, ChevronRight, PackageCheck } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { getNavigationForRoles, roleCodes } from "./navigation";

function AppSidebar({
  roles,
  collapsed,
  mobileOpen,
  onToggleCollapsed,
  onNavigate,
}) {

  const items = getNavigationForRoles(roles);
  const groups = [...new Set(items.map((item) => item.group))];

  const primaryRole = roleCodes.find((role) =>
    roles.includes(role)
  );

  return (
    <aside
      className={cn(
        "fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width,transform] duration-200 motion-reduce:transition-none max-[900px]:w-64 max-[900px]:-translate-x-full",
        collapsed && "w-19",
        mobileOpen && "max-[900px]:translate-x-0"
      )}
      aria-label="Main navigation"
    >
      <div
        className={cn(
          "flex min-h-16 items-center gap-3 border-b border-sidebar-border px-5 py-3",
          collapsed && "justify-center px-2.5 max-[900px]:justify-start max-[900px]:px-5"
        )}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-sidebar-primary text-sidebar-primary-foreground">
          <PackageCheck aria-hidden="true" className="size-4.75" />
        </span>
        <span className={cn("grid min-w-0 gap-0.5", collapsed && "hidden max-[900px]:grid")}>
          <strong>AssetDesk</strong>
          <small className="text-[11px] text-muted-foreground">IT management</small>
        </span>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4.5">
        {groups.map((group) => (
          <section
            aria-label={group}
            className="mt-6 first:mt-0"
            key={group}
          >
            <h2
              className={cn(
                "mx-2 mb-2 text-[11px] font-semibold uppercase tracking-wide text-muted-foreground",
                collapsed && "hidden max-[900px]:block"
              )}
            >
              {group}
            </h2>
            {items.filter((item) => item.group === group).map((item) => {
              const Icon = item.icon;
              const label = primaryRole === "EMPLOYEE" && item.employeeLabel
                            ? item.employeeLabel
                            : item.label;

              return (
                <NavLink
                  aria-label={label}
                  className={({ isActive }) => cn(
                    "my-0.5 flex min-h-10 items-center gap-3 rounded-lg text-[13px] transition-colors duration-150 motion-reduce:transition-none focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
                    isActive
                      ? "bg-sidebar-primary font-semibold text-sidebar-primary-foreground"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    collapsed
                      ? "justify-center px-0 max-[900px]:justify-start max-[900px]:px-2.5"
                      : "px-2.5"
                  )
                  }
                  end
                  key={item.path}
                  onClick={onNavigate}
                  title={collapsed ? label : undefined}
                  to={item.path}
                >
                  <Icon aria-hidden="true" className="size-4.5 shrink-0" />
                  <span className={cn(collapsed && "hidden max-[900px]:inline")}>{label}</span>
                </NavLink>
              );
            })}
          </section>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <Button
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn(
            "w-full justify-start text-sidebar-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
            collapsed && "justify-center px-0 max-[900px]:justify-start max-[900px]:px-2.5"
          )}
          onClick={onToggleCollapsed}
          size="sm"
          variant="ghost"
        >
          {collapsed
            ? <ChevronRight aria-hidden="true" className="size-4 shrink-0" />
            : <ChevronLeft aria-hidden="true" className="size-4 shrink-0" />}
          <span className={cn(collapsed && "hidden max-[900px]:inline")}>
            {collapsed ? "Expand sidebar" : "Collapse sidebar"}
          </span>
        </Button>
      </div>
    </aside>
  );
}

export default AppSidebar;
