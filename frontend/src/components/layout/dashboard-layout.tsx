"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Moon, Sun, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LeftSidebar } from "@/components/layout/left-sidebar";
import { SettingsModal } from "@/components/settings/settings-modal";
import { useAuth } from "@/contexts/auth-context";
import { useTheme } from "@/components/theme-provider";
import { usePageTitle } from "@/contexts/page-title-context";

export function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const { pageTitle } = usePageTitle();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    router.replace("/auth/login");
  };

  return (
    <div className="h-screen flex overflow-hidden bg-[var(--bg-hex)]">
      <div className="flex shrink-0 flex-col h-full min-w-0">
        <LeftSidebar
          settingsInitialPanel={null}
          settingsOpen={settingsOpen}
          onSettingsOpenChange={setSettingsOpen}
        />
      </div>

      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        <header className="shrink-0 flex h-12 items-center justify-end gap-2 px-6 border-b border-border bg-[var(--header-hex)] backdrop-blur">
          <div className="flex items-center gap-2">
            <span className="text-sm text-muted-foreground truncate max-w-[160px]">
              {(user as { email?: string })?.email}
            </span>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 relative"
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              aria-label="Toggle theme"
            >
              <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={handleLogout}
              aria-label="Log out"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </header>

        {pageTitle && (
          <div className="shrink-0 flex w-full items-center gap-3 border-b border-border bg-[var(--header-hex)] px-6 py-3 backdrop-blur">
            {pageTitle.backHref && (
              <Link href={pageTitle.backHref}>
                <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0" aria-label="Back">
                  <ArrowLeft className="h-4 w-4" />
                </Button>
              </Link>
            )}
            <div className="min-w-0 flex-1">
              <h1 className="truncate text-lg font-semibold tracking-tight text-foreground">
                {pageTitle.title}
              </h1>
              <p className="truncate text-xs text-muted-foreground">
                {pageTitle.description?.trim() || "No description"}
              </p>
            </div>
          </div>
        )}

        <div className="flex-1 min-h-0 flex flex-col overflow-hidden">
          <main className="flex-1 min-h-0 min-w-0 overflow-y-auto overflow-x-hidden pt-5 px-6 pb-6 scroll-smooth">
            {children}
          </main>
        </div>
      </div>

      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
    </div>
  );
}
