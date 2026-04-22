import { cn } from "@/lib/utils";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  BarChart3,
  BookOpen,
  CalendarCheck,
  FileText,
  GraduationCap,
  LayoutDashboard,
  Sparkles,
  UserCircle,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "../hooks/use-auth";
import { SchoolRole } from "../types";

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const adminTeacherNav = [
  { label: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  { label: "Students", path: "/students", icon: Users },
  { label: "Marks", path: "/marks", icon: BookOpen },
  { label: "Attendance", path: "/attendance", icon: CalendarCheck },
  { label: "AI Comments", path: "/ai-comments", icon: Sparkles },
  { label: "Reports", path: "/reports", icon: BarChart3 },
];

const studentNav = [
  { label: "My Records", path: "/my-records", icon: FileText },
  { label: "My Attendance", path: "/my-attendance", icon: CalendarCheck },
  { label: "My Performance", path: "/my-performance", icon: BarChart3 },
];

const parentNav = [
  { label: "Child Records", path: "/child-records", icon: GraduationCap },
  { label: "Child Attendance", path: "/child-attendance", icon: CalendarCheck },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  const { role } = useAuth();
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;

  const navItems =
    role === SchoolRole.student
      ? studentNav
      : role === SchoolRole.parent
        ? parentNav
        : adminTeacherNav;

  const sidebarContent = (
    <div className="flex flex-col h-full bg-card border-r border-border">
      {/* Logo */}
      <div className="flex items-center justify-between h-16 px-5 border-b border-border shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center">
            <GraduationCap className="h-4.5 w-4.5 text-primary-foreground" />
          </div>
          <span className="text-lg font-display font-bold text-foreground tracking-tight">
            EduTrack
          </span>
        </div>
        {/* Mobile close */}
        <button
          type="button"
          data-ocid="sidebar.close_button"
          onClick={onClose}
          className="md:hidden p-1.5 rounded-md hover:bg-muted transition-colors"
          aria-label="Close sidebar"
        >
          <X className="h-4 w-4 text-muted-foreground" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            currentPath === item.path ||
            (item.path !== "/" && currentPath.startsWith(item.path));
          return (
            <Link
              key={item.path}
              to={item.path}
              data-ocid={`sidebar.nav_${item.label.toLowerCase().replace(/\s+/g, "_")}`}
              onClick={onClose}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
                isActive
                  ? "bg-primary text-primary-foreground shadow-xs"
                  : "text-muted-foreground hover:bg-muted hover:text-foreground",
              )}
            >
              <Icon className="h-4.5 w-4.5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Profile link at bottom */}
      <div className="px-3 py-4 border-t border-border">
        <Link
          to="/profile"
          data-ocid="sidebar.profile_link"
          onClick={onClose}
          className={cn(
            "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-smooth",
            currentPath === "/profile"
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground",
          )}
        >
          <UserCircle className="h-4.5 w-4.5 shrink-0" />
          Profile
        </Link>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 shrink-0 h-screen sticky top-0">
        {sidebarContent}
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div
            role="button"
            tabIndex={0}
            className="absolute inset-0 bg-foreground/30 backdrop-blur-sm"
            onClick={onClose}
            onKeyDown={(e) => e.key === "Escape" && onClose()}
          />
          <aside className="relative z-50 w-64 h-full translate-x-0 animate-in slide-in-from-left-full duration-200">
            {sidebarContent}
          </aside>
        </div>
      )}
    </>
  );
}
