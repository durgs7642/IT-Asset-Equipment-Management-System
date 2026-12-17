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
    <header className="sticky top-0 z-20 flex h-16 items-center gap-4 border-b border-border bg-card px-7 max-[900px]:px-4 max-[520px]:gap-2 max-[520px]:px-2">
      <Button
        aria-label="Open navigation"
        className="hidden max-[900px]:inline-flex"
        onClick={onOpenNavigation}
        size="icon"
        variant="ghost"
      >
        <Menu aria-hidden="true" />
      </Button>

      <div className="min-w-0">
        <p className="mb-0.5 text-[11px] leading-tight text-muted-foreground">Workspace</p>
        <h1 className="m-0 text-base font-semibold leading-snug text-foreground">{title}</h1>
      </div>

      <details className="group relative ml-auto">
        <summary
          aria-label="Open account menu"
          className="flex cursor-pointer list-none items-center gap-2.5 rounded-lg px-2 py-1 hover:bg-muted focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 group-open:bg-muted [&::-webkit-details-marker]:hidden"
        >
          <span className="grid size-[34px] shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-accent-foreground" aria-hidden="true">
            {getInitials(user.fullName)}
          </span>
          <span className="grid max-w-[180px] gap-0.5 max-[520px]:hidden">
            <strong className="overflow-hidden text-ellipsis whitespace-nowrap text-xs font-semibold text-foreground">
              {user.fullName}
            </strong>
            <small className="text-[11px] text-muted-foreground">{getRoleName(roles)}</small>
          </span>
          <ChevronDown aria-hidden="true" className="size-[15px] text-muted-foreground max-[520px]:hidden" />
        </summary>
        <div className="absolute right-0 top-[calc(100%+8px)] z-40 w-60 rounded-lg border border-border bg-popover p-2 shadow-lg">
          <p className="mx-2 my-1 mb-2 overflow-hidden text-ellipsis whitespace-nowrap text-xs text-muted-foreground">
            {user.email}
          </p>
          <Button
            className="w-full justify-start"
            onClick={onSignOut}
            variant="ghost"
          >
            <LogOut aria-hidden="true" className="size-4" />
            Sign out
          </Button>
        </div>
      </details>
    </header>
  );
}

export default AppHeader;
