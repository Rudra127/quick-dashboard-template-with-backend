"use client";

import { useAuth } from "@/contexts/auth-context";

export default function DashboardPage() {
  const { user } = useAuth();
  const name = (user?.firstName as string) || (user?.email as string) || "there";

  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[60vh] text-center">
      <h1 className="text-2xl font-bold text-foreground">
        Welcome, {name}
      </h1>
      <p className="mt-2 text-sm text-muted-foreground">
        Your workspace is ready. Start building here.
      </p>
    </div>
  );
}
