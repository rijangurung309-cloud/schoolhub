import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bell, LogOut, Menu } from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import { SchoolRole } from "../types";

const ROLE_LABELS: Record<string, string> = {
  [SchoolRole.admin]: "Admin",
  [SchoolRole.teacher]: "Teacher",
  [SchoolRole.student]: "Student",
  [SchoolRole.parent]: "Parent",
};

const ROLE_COLORS: Record<string, string> = {
  [SchoolRole.admin]: "bg-primary/10 text-primary border-primary/20",
  [SchoolRole.teacher]: "bg-accent/10 text-accent border-accent/20",
  [SchoolRole.student]: "bg-secondary/10 text-secondary border-secondary/20",
  [SchoolRole.parent]: "bg-muted text-muted-foreground border-border",
};

interface HeaderProps {
  onMenuClick: () => void;
}

export function Header({ onMenuClick }: HeaderProps) {
  const { userProfile, role, logout, isAuthenticated } = useAuth();

  return (
    <header
      className="h-16 bg-card border-b border-border flex items-center px-4 gap-3 shrink-0 shadow-subtle"
      data-ocid="header.panel"
    >
      {/* Mobile menu toggle */}
      <button
        type="button"
        data-ocid="header.menu_toggle"
        onClick={onMenuClick}
        className="md:hidden p-2 rounded-md hover:bg-muted transition-colors"
        aria-label="Open navigation menu"
      >
        <Menu className="h-5 w-5 text-muted-foreground" />
      </button>

      {/* Page title spacer */}
      <div className="flex-1 min-w-0" />

      {/* Right-side actions */}
      <div className="flex items-center gap-3">
        {/* Notification bell */}
        <button
          type="button"
          data-ocid="header.notifications_button"
          className="p-2 rounded-md hover:bg-muted transition-colors relative"
          aria-label="Notifications"
        >
          <Bell className="h-5 w-5 text-muted-foreground" />
        </button>

        {/* User info */}
        {isAuthenticated && userProfile && (
          <div className="flex items-center gap-2.5">
            {/* Avatar */}
            <div className="h-8 w-8 rounded-full bg-primary/20 flex items-center justify-center shrink-0">
              <span className="text-sm font-semibold text-primary">
                {userProfile.name.charAt(0).toUpperCase()}
              </span>
            </div>
            {/* Name + role */}
            <div className="hidden sm:flex flex-col leading-none min-w-0">
              <span className="text-sm font-semibold text-foreground truncate max-w-[120px]">
                {userProfile.name}
              </span>
              {role && (
                <Badge
                  variant="outline"
                  className={`mt-0.5 text-[10px] px-1.5 py-0 h-4 border ${ROLE_COLORS[role] ?? ""}`}
                >
                  {ROLE_LABELS[role] ?? role}
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Logout */}
        {isAuthenticated && (
          <Button
            variant="ghost"
            size="sm"
            data-ocid="header.logout_button"
            onClick={logout}
            className="gap-1.5 text-muted-foreground hover:text-foreground"
          >
            <LogOut className="h-4 w-4" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        )}
      </div>
    </header>
  );
}
