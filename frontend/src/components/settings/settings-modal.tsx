"use client";

import * as React from "react";
import { useUser, useAuth as useClerkAuth } from "@clerk/nextjs";
import {
  User, Palette, Bell, Shield, X, Check, Loader2,
  Sun, Moon, Monitor, Eye, EyeOff, LogOut,
} from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTheme } from "@/components/theme-provider";
import { cn } from "@/lib/utils";

/* ─── types ──────────────────────────────────────────────── */

type Tab = "profile" | "appearance" | "notifications" | "security";

export interface NotifPrefs {
  productUpdates: boolean;
  securityAlerts: boolean;
  marketing: boolean;
  weeklyDigest: boolean;
}

const DEFAULT_NOTIF: NotifPrefs = {
  productUpdates: true,
  securityAlerts: true,
  marketing: false,
  weeklyDigest: false,
};

/* ─── nav ────────────────────────────────────────────────── */

const TABS: { id: Tab; label: string; icon: React.ElementType; desc: string }[] = [
  { id: "profile",       label: "Profile",       icon: User,    desc: "Personal information"   },
  { id: "appearance",    label: "Appearance",     icon: Palette, desc: "Look and feel"          },
  { id: "notifications", label: "Notifications",  icon: Bell,    desc: "Alerts and updates"     },
  { id: "security",      label: "Security",       icon: Shield,  desc: "Password and sessions"  },
];

/* ─── Profile ────────────────────────────────────────────── */

function ProfilePanel() {
  const { user, isLoaded } = useUser();
  const [firstName, setFirstName] = React.useState("");
  const [lastName,  setLastName]  = React.useState("");
  const [saving,    setSaving]    = React.useState(false);
  const [saved,     setSaved]     = React.useState(false);

  React.useEffect(() => {
    if (isLoaded && user) {
      setFirstName(user.firstName ?? "");
      setLastName(user.lastName  ?? "");
    }
  }, [isLoaded, user]);

  const dirty =
    firstName.trim() !== (user?.firstName ?? "") ||
    lastName.trim()  !== (user?.lastName  ?? "");

  const initials = React.useMemo(() => {
    const f = firstName.trim().charAt(0).toUpperCase();
    const l = lastName.trim().charAt(0).toUpperCase();
    return (f + l) || (user?.primaryEmailAddress?.emailAddress?.slice(0, 2).toUpperCase() ?? "?");
  }, [firstName, lastName, user]);

  const handleSave = async () => {
    if (!user || !dirty) return;
    setSaving(true);
    try {
      await user.update({ firstName: firstName.trim(), lastName: lastName.trim() });
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setSaving(false);
    }
  };

  if (!isLoaded) {
    return <div className="flex h-40 items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const role  = (user?.publicMetadata?.role as string) ?? "user";

  return (
    <div className="space-y-7">
      <div className="flex items-center gap-4 rounded-xl border border-border bg-muted/30 px-4 py-4">
        {user?.imageUrl ? (
          <img src={user.imageUrl} alt={firstName} className="h-14 w-14 rounded-full object-cover ring-2 ring-border" />
        ) : (
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#E91E63] text-lg font-semibold text-white ring-2 ring-border">
            {initials}
          </div>
        )}
        <div className="min-w-0">
          <p className="font-semibold text-foreground">
            {firstName || lastName ? `${firstName} ${lastName}`.trim() : "Unnamed user"}
          </p>
          <p className="text-sm text-muted-foreground truncate">{email}</p>
          <span className="mt-1 inline-block rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium capitalize text-primary">
            {role}
          </span>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {[
          { id: "fn", label: "First name", value: firstName, set: setFirstName, ph: "First name" },
          { id: "ln", label: "Last name",  value: lastName,  set: setLastName,  ph: "Last name"  },
        ].map(({ id, label, value, set, ph }) => (
          <div key={id} className="space-y-1.5">
            <Label htmlFor={id} className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              {label}
            </Label>
            <Input id={id} value={value} onChange={(e) => set(e.target.value)} placeholder={ph} className="h-9" />
          </div>
        ))}
      </div>

      <div className="space-y-1.5">
        <Label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Email</Label>
        <div className="flex items-center gap-2">
          <Input value={email} readOnly className="h-9 flex-1 cursor-default opacity-60" />
          <span className="shrink-0 rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
            Primary
          </span>
        </div>
        <p className="text-xs text-muted-foreground">Email is managed through your connected account.</p>
      </div>

      <Button size="sm" onClick={handleSave} disabled={!dirty || saving} className="min-w-[110px]">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> :
         saved   ? <><Check className="mr-1.5 h-4 w-4" />Saved</> :
                   "Save changes"}
      </Button>
    </div>
  );
}

/* ─── Appearance ─────────────────────────────────────────── */

function AppearancePanel() {
  const { theme, setTheme } = useTheme();

  const options = [
    { value: "light",  label: "Light",  icon: Sun,     desc: "Always light" },
    { value: "dark",   label: "Dark",   icon: Moon,    desc: "Always dark"  },
    { value: "system", label: "System", icon: Monitor, desc: "Follows OS"   },
  ] as const;

  return (
    <div className="space-y-8">
      <div>
        <h3 className="text-sm font-semibold text-foreground">Theme</h3>
        <p className="mt-0.5 text-xs text-muted-foreground">Select your preferred color scheme.</p>
      </div>

      <div className="grid grid-cols-3 gap-3">
        {options.map(({ value, label, icon: Icon, desc }) => {
          const active = theme === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setTheme(value)}
              className={cn(
                "group flex flex-col items-center gap-3 rounded-xl border-2 p-4 text-center transition-all",
                active ? "border-primary bg-primary/5" : "border-border hover:border-border/60 hover:bg-accent/30"
              )}
            >
              <div className={cn(
                "w-full overflow-hidden rounded-lg border",
                value === "dark" ? "border-[#333]" : "border-[#e5e5e5]"
              )}>
                <div className={cn(
                  "flex items-start",
                  value === "light"  && "bg-white",
                  value === "dark"   && "bg-[#0a0a0a]",
                  value === "system" && "bg-gradient-to-r from-white to-[#0a0a0a]"
                )}>
                  <div className={cn(
                    "h-14 w-5 shrink-0 border-r",
                    value === "dark" ? "bg-[#111] border-[#222]" : "bg-[#f5f5f5] border-[#eee]"
                  )} />
                  <div className="flex-1 space-y-1.5 p-2 pt-2.5">
                    <div className={cn("h-1.5 w-3/4 rounded-full", value === "dark" ? "bg-[#333]" : "bg-[#e5e5e5]")} />
                    <div className={cn("h-1.5 w-1/2 rounded-full", value === "dark" ? "bg-[#222]" : "bg-[#eee]")} />
                    <div className={cn("h-1.5 w-2/3 rounded-full", value === "dark" ? "bg-[#1a1a1a]" : "bg-[#f0f0f0]")} />
                  </div>
                </div>
              </div>

              <div className={cn("flex items-center gap-1.5 text-sm font-medium", active ? "text-foreground" : "text-muted-foreground group-hover:text-foreground")}>
                <Icon className="h-3.5 w-3.5" />
                {label}
              </div>
              <p className="text-xs text-muted-foreground">{desc}</p>

              {active && (
                <span className="flex h-4 w-4 items-center justify-center rounded-full bg-primary">
                  <Check className="h-2.5 w-2.5 text-primary-foreground" />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="rounded-xl border border-border bg-muted/30 px-4 py-3.5">
        <p className="text-xs text-muted-foreground">
          <span className="font-medium text-foreground">System</span> follows your OS preference and switches automatically between light and dark.
        </p>
      </div>
    </div>
  );
}

/* ─── Notifications ──────────────────────────────────────── */

interface NotificationsPanelProps {
  prefs: NotifPrefs;
  loading: boolean;
  saving: keyof NotifPrefs | null;
  onToggle: (key: keyof NotifPrefs, value: boolean) => void;
}

function NotificationsPanel({ prefs, loading, saving, onToggle }: NotificationsPanelProps) {
  const rows: { key: keyof NotifPrefs; label: string; desc: string }[] = [
    { key: "productUpdates", label: "Product updates",  desc: "New features, improvements, and changelog" },
    { key: "securityAlerts", label: "Security alerts",  desc: "Sign-in from new devices, password changes" },
    { key: "marketing",      label: "Marketing",        desc: "Tips, offers, and promotional content" },
    { key: "weeklyDigest",   label: "Weekly digest",    desc: "Summary of activity from the past week" },
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <div className="mb-4 h-4 w-40 rounded bg-muted animate-pulse" />
          <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="flex items-center justify-between bg-background px-4 py-4">
                <div className="space-y-1.5">
                  <div className="h-3.5 w-32 rounded bg-muted animate-pulse" />
                  <div className="h-3 w-48 rounded bg-muted/60 animate-pulse" />
                </div>
                <div className="h-5 w-9 rounded-full bg-muted animate-pulse" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-1 text-sm font-semibold text-foreground">Email notifications</h3>
        <p className="mb-4 text-xs text-muted-foreground">Choose what you want to hear about.</p>
        <div className="divide-y divide-border rounded-xl border border-border overflow-hidden">
          {rows.map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between bg-background px-4 py-4">
              <div className="min-w-0 flex-1 pr-6">
                <p className="text-sm font-medium text-foreground">{label}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{desc}</p>
              </div>
              <div className="flex items-center gap-2">
                {saving === key && <Loader2 className="h-3.5 w-3.5 animate-spin text-muted-foreground" />}
                <Switch
                  checked={prefs[key]}
                  onCheckedChange={(v) => onToggle(key, v)}
                  disabled={saving !== null}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        Preferences sync to your account and apply across all devices.
      </p>
    </div>
  );
}

/* ─── Security ───────────────────────────────────────────── */

function PasswordForm({ user }: { user: ReturnType<typeof useUser>["user"] }) {
  const [current,  setCurrent]  = React.useState("");
  const [next,     setNext]     = React.useState("");
  const [confirm,  setConfirm]  = React.useState("");
  const [showPw,   setShowPw]   = React.useState(false);
  const [saving,   setSaving]   = React.useState(false);
  const [saved,    setSaved]    = React.useState(false);
  const [error,    setError]    = React.useState("");

  const valid = current && next && confirm && next === confirm && next.length >= 8;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !valid) return;
    setError("");
    setSaving(true);
    try {
      await (user as any).updatePassword({ currentPassword: current, newPassword: next, signOutOfOtherSessions: false });
      setSaved(true);
      setCurrent(""); setNext(""); setConfirm("");
      setTimeout(() => setSaved(false), 3000);
    } catch (err: any) {
      setError(err?.errors?.[0]?.longMessage ?? err?.message ?? "Failed to update password.");
    } finally {
      setSaving(false);
    }
  };

  const EyeBtn = ({ show, toggle }: { show: boolean; toggle: () => void }) => (
    <button type="button" onClick={toggle} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
      {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {[
        { id: "cur", label: "Current password",    value: current, set: setCurrent },
        { id: "new", label: "New password",         value: next,    set: setNext   },
        { id: "con", label: "Confirm new password", value: confirm, set: setConfirm },
      ].map(({ id, label, value, set }) => (
        <div key={id} className="space-y-1.5">
          <Label htmlFor={id} className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</Label>
          <div className="relative">
            <Input id={id} type={showPw ? "text" : "password"} value={value} onChange={(e) => set(e.target.value)} className="h-9 pr-10" />
            <EyeBtn show={showPw} toggle={() => setShowPw((s) => !s)} />
          </div>
        </div>
      ))}

      {next && confirm && next !== confirm && (
        <p className="text-xs text-destructive">Passwords do not match.</p>
      )}
      {next && next.length < 8 && next.length > 0 && (
        <p className="text-xs text-muted-foreground">Password must be at least 8 characters.</p>
      )}
      {error && <p className="text-xs text-destructive">{error}</p>}

      <Button size="sm" type="submit" disabled={!valid || saving} className="min-w-[130px]">
        {saving ? <Loader2 className="h-4 w-4 animate-spin" /> :
         saved   ? <><Check className="mr-1.5 h-4 w-4" />Updated</> :
                   "Update password"}
      </Button>
    </form>
  );
}

function SecurityPanel() {
  const { user, isLoaded } = useUser();
  const { signOut } = useClerkAuth();

  if (!isLoaded) {
    return <div className="flex h-40 items-center justify-center"><Loader2 className="h-5 w-5 animate-spin text-muted-foreground" /></div>;
  }

  const hasPassword   = (user as any)?.passwordEnabled;
  const connectedAcct = user?.externalAccounts?.[0];

  return (
    <div className="space-y-7">
      <div>
        <h3 className="mb-1 text-sm font-semibold text-foreground">Password</h3>
        {hasPassword ? (
          <>
            <p className="mb-4 text-xs text-muted-foreground">Change your account password.</p>
            <PasswordForm user={user} />
          </>
        ) : (
          <div className="rounded-xl border border-border bg-muted/30 px-4 py-3.5">
            <p className="text-sm text-muted-foreground">
              You signed in with{" "}
              <span className="font-medium text-foreground capitalize">{connectedAcct?.provider ?? "a social account"}</span>.
              Password management is handled by your identity provider.
            </p>
          </div>
        )}
      </div>

      {connectedAcct && (
        <div>
          <h3 className="mb-1 text-sm font-semibold text-foreground">Connected accounts</h3>
          <p className="mb-4 text-xs text-muted-foreground">External accounts linked to your profile.</p>
          <div className="rounded-xl border border-border overflow-hidden">
            <div className="flex items-center gap-3 bg-background px-4 py-3.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-muted text-sm font-semibold">
                {connectedAcct.provider.charAt(0).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium capitalize text-foreground">{connectedAcct.provider}</p>
                <p className="text-xs text-muted-foreground truncate">{connectedAcct.emailAddress}</p>
              </div>
              <span className="shrink-0 rounded-full bg-green-500/10 px-2 py-0.5 text-xs font-medium text-green-600 dark:text-green-400">
                Connected
              </span>
            </div>
          </div>
        </div>
      )}

      <div>
        <h3 className="mb-1 text-sm font-semibold text-foreground">Sessions</h3>
        <p className="mb-4 text-xs text-muted-foreground">Sign out of all devices including this one.</p>
        <Button
          size="sm"
          variant="destructive"
          onClick={() => signOut({ redirectUrl: "/auth/login" })}
          className="gap-2"
        >
          <LogOut className="h-4 w-4" />
          Sign out of all devices
        </Button>
      </div>
    </div>
  );
}

/* ─── shell ──────────────────────────────────────────────── */

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SettingsModal({ open, onOpenChange }: SettingsModalProps) {
  const [tab, setTab] = React.useState<Tab>("profile");
  const active = TABS.find((t) => t.id === tab)!;

  /* prefetch notification prefs as soon as modal opens */
  const [notifPrefs,   setNotifPrefs]   = React.useState<NotifPrefs>(DEFAULT_NOTIF);
  const [notifLoading, setNotifLoading] = React.useState(false);
  const [notifSaving,  setNotifSaving]  = React.useState<keyof NotifPrefs | null>(null);
  const fetchedRef = React.useRef(false);

  React.useEffect(() => {
    if (!open || fetchedRef.current) return;
    fetchedRef.current = true;
    setNotifLoading(true);
    fetch("/api/user/notification-prefs")
      .then((r) => r.json())
      .then((d) => { if (d.prefs) setNotifPrefs({ ...DEFAULT_NOTIF, ...d.prefs }); })
      .catch(() => {})
      .finally(() => setNotifLoading(false));
  }, [open]);

  const handleNotifToggle = async (key: keyof NotifPrefs, value: boolean) => {
    const next = { ...notifPrefs, [key]: value };
    setNotifPrefs(next);
    setNotifSaving(key);
    try {
      await fetch("/api/user/notification-prefs", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(next),
      });
    } catch {
      // keep optimistic update
    } finally {
      setNotifSaving(null);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-[820px] p-0 overflow-hidden rounded-2xl border border-border bg-background shadow-2xl [&>button]:hidden">
        <DialogTitle className="sr-only">Settings</DialogTitle>
        <div className="flex">

          {/* ── sidebar ── */}
          <aside className="flex w-48 shrink-0 flex-col border-r border-border bg-muted/20 dark:bg-[#0d0d0d]">
            <div className="px-4 py-5">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">
                Settings
              </p>
            </div>
            <nav className="flex flex-col gap-0.5 px-2">
              {TABS.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => setTab(id)}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors text-left",
                    tab === id
                      ? "bg-primary/10 text-primary dark:bg-white/[0.08] dark:text-white"
                      : "text-muted-foreground hover:bg-accent hover:text-foreground"
                  )}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" strokeWidth={2} />
                  {label}
                </button>
              ))}
            </nav>
          </aside>

          {/* ── content ── */}
          <div className="flex flex-1 flex-col min-w-0">
            <div className="flex shrink-0 items-center justify-between border-b border-border px-6 py-4">
              <div>
                <h2 className="text-sm font-semibold text-foreground">{active.label}</h2>
                <p className="text-xs text-muted-foreground">{active.desc}</p>
              </div>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close"
                className="flex h-7 w-7 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="overflow-y-auto px-6 py-6 min-h-[320px] max-h-[480px]">
              {tab === "profile"       && <ProfilePanel />}
              {tab === "appearance"    && <AppearancePanel />}
              {tab === "notifications" && (
                <NotificationsPanel
                  prefs={notifPrefs}
                  loading={notifLoading}
                  saving={notifSaving}
                  onToggle={handleNotifToggle}
                />
              )}
              {tab === "security"      && <SecurityPanel />}
            </div>
          </div>

        </div>
      </DialogContent>
    </Dialog>
  );
}
