"use client";

import Link from "next/link";
import { useTheme } from "@/components/theme-provider";
import { useAuth } from "@/contexts/auth-context";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Sun, Moon, LogOut } from "lucide-react";

export function Header() {
  const router = useRouter();
  const { logout, user } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();

  const handleLogout = async () => {
    await logout();
    router.replace("/auth/login");
  };

  return (
    <header className="sticky top-0 z-50 flex h-12 items-center justify-between gap-4 px-6 border-b border-border bg-background/95 backdrop-blur">
      <Link href="/dashboard" className="flex items-center gap-2 shrink-0">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-primary text-primary-foreground font-bold text-sm">
          O
        </div>
        <span className="text-base font-bold tracking-tight">Dashboard</span>
      </Link>
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground truncate max-w-[120px]">
          {(user as { email?: string })?.email}
        </span>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          aria-label="Toggle theme"
        >
          <Sun className="h-4 w-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
          <Moon className="absolute h-4 w-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
        </Button>
        <Button variant="ghost" size="icon" className="h-8 w-8" onClick={handleLogout} aria-label="Log out">
          <LogOut className="h-4 w-4" />
        </Button>
      </div>
    </header>
  );
}
