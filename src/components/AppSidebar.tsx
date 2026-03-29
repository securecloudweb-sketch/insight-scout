import { NavLink, useLocation, useNavigate } from "react-router-dom";
import {
  Radio,
  BarChart3,
  Search,
  Settings,
  Zap,
  Bell,
  Users,
  Target,
  LogOut,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/AuthContext";

const navItems = [
  { to: "/app", icon: Radio, label: "Signal Feed" },
  { to: "/analytics", icon: BarChart3, label: "Analytics" },
  { to: "/monitoring", icon: Search, label: "Monitoring" },
  { to: "/alerts", icon: Bell, label: "Alerts" },
  { to: "/icp", icon: Target, label: "ICP Config" },
  { to: "/team", icon: Users, label: "Team" },
  { to: "/settings", icon: Settings, label: "Settings" },
];

export function AppSidebar() {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate("/auth");
  };

  return (
    <aside className="fixed left-0 top-0 z-40 flex h-screen w-16 flex-col items-center border-r border-border bg-sidebar py-4 lg:w-56">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-2 px-4">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
          <Zap className="h-4 w-4 text-primary-foreground" />
        </div>
        <span className="hidden text-sm font-semibold tracking-tight text-foreground lg:block">
          IntentRadar
        </span>
      </div>

      {/* Nav */}
      <nav className="flex flex-1 flex-col gap-1 px-2 w-full">
        {navItems.map((item) => {
          const isActive = location.pathname === item.to;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              className={cn(
                "flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/60 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground"
              )}
            >
              <item.icon className="h-4 w-4 shrink-0" />
              <span className="hidden lg:block">{item.label}</span>
            </NavLink>
          );
        })}
      </nav>

      {/* User + Logout */}
      <div className="w-full space-y-2 px-2 pb-2">
        {user && (
          <div className="hidden lg:block truncate px-3 text-xs text-muted-foreground">
            {user.email}
          </div>
        )}
        <button
          onClick={handleSignOut}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-sidebar-foreground/60 transition-colors hover:bg-destructive/10 hover:text-destructive"
        >
          <LogOut className="h-4 w-4 shrink-0" />
          <span className="hidden lg:block">Sign Out</span>
        </button>
        <div className="flex items-center gap-2 px-3">
          <span className="h-2 w-2 rounded-full bg-primary animate-pulse-glow" />
          <span className="hidden text-xs text-muted-foreground lg:block">Live</span>
        </div>
      </div>
    </aside>
  );
}
