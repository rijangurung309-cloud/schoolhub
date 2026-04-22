import { useQueryClient } from "@tanstack/react-query";
import { Outlet } from "@tanstack/react-router";
import { useState } from "react";
import { useAuth } from "../hooks/use-auth";
import { Header } from "./Header";
import { RoleSetupModal } from "./RoleSetupModal";
import { Sidebar } from "./Sidebar";

export function Layout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { needsProfileSetup } = useAuth();
  const queryClient = useQueryClient();

  const handleProfileSetupComplete = () => {
    queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
  };

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar open={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
        <Header onMenuClick={() => setSidebarOpen(true)} />

        <main className="flex-1 overflow-y-auto bg-background">
          <Outlet />
        </main>
        <footer className="shrink-0 border-t border-border bg-muted/40 px-6 py-3 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()}.{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(typeof window !== "undefined" ? window.location.hostname : "")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-foreground transition-colors"
          >
            Built with love using caffeine.ai
          </a>
        </footer>
      </div>

      <RoleSetupModal
        open={needsProfileSetup}
        onComplete={handleProfileSetupComplete}
      />
    </div>
  );
}
