import { Link } from "@tanstack/react-router";
import { BarChart3, CalendarDays, CheckCircle2, ListChecks, Target, PanelLeftClose, PanelLeftOpen, Settings } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { useDemo } from "@/context/DemoContext";
import { useHabits } from "@/context/HabitsContext";
import { Button } from "@/components/ui/button";
import { CoachPanel } from "./coach/CoachPanel";

const NAV = [
  { to: "/today", label: "Today", icon: CheckCircle2 },
  { to: "/habits", label: "Habits", icon: ListChecks },
  { to: "/history", label: "History", icon: CalendarDays },
  { to: "/goals", label: "Goals", icon: Target },
  { to: "/stats", label: "Stats", icon: BarChart3 },
  { to: "/settings", label: "Settings", icon: Settings },
] as const;

const COLLAPSE_KEY = "habit-tracker:sidebar-collapsed";

export function AppShell({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  useEffect(() => setCollapsed(localStorage.getItem(COLLAPSE_KEY) === "1"), []);
  const { profile } = useAuth();
  const { isDemo, endDemo } = useDemo();
  const { loadError, reload, pendingSync, syncNow } = useHabits();
  const [online, setOnline] = useState(true);
  useEffect(() => {
    const u = () => setOnline(navigator.onLine);
    u();
    window.addEventListener("online", u);
    window.addEventListener("offline", u);
    return () => { window.removeEventListener("online", u); window.removeEventListener("offline", u); };
  }, []);
  const first = profile?.first_name;
  const toggle = () => setCollapsed((c) => { localStorage.setItem(COLLAPSE_KEY, c ? "0" : "1"); return !c; });
  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className={cn("hidden md:flex md:flex-col md:border-r md:bg-sidebar md:sticky md:top-0 md:h-screen transition-[width] duration-200", collapsed ? "md:w-[72px] md:p-3" : "md:w-60 md:p-5")}>
        <div className={cn("mb-8 flex items-center", collapsed ? "flex-col gap-2 [&>div]:flex-col" : "justify-between")}>
          {collapsed ? (
            <span className="font-display text-xl font-bold text-primary" title="Daily Bloom">B</span>
          ) : (
            <span className="font-display text-xl font-bold">
              Daily <span className="text-primary">Bloom</span>
            </span>
          )}
        </div>
        {!collapsed && first && <p className="-mt-5 mb-6 truncate text-sm text-muted-foreground">Hi, {first} 👋</p>}
        <nav className="flex flex-col gap-1">
          {NAV.map(({ to, label, icon: Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              title={collapsed ? label : undefined}
              className={cn("flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-accent-foreground", collapsed && "justify-center px-0")}
            >
              <Icon className="size-5 shrink-0" /> {!collapsed && label}
            </Link>
          ))}
        </nav>
        <button
          type="button"
          onClick={toggle}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className={cn("mt-auto flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-muted-foreground hover:bg-sidebar-accent", collapsed && "justify-center px-0")}
        >
          {collapsed ? <PanelLeftOpen className="size-5" /> : <><PanelLeftClose className="size-5" /> Collapse</>}
        </button>
      </aside>

      <header className="sticky top-0 z-30 flex items-center justify-between border-b bg-background/85 px-4 py-3 backdrop-blur md:hidden">
        <span className="font-display text-lg font-bold">
          Daily <span className="text-primary">Bloom</span>
        </span>
        {first && <span className="truncate text-sm text-muted-foreground">Hi, {first}</span>}
      </header>

      <main className="mx-auto w-full max-w-3xl flex-1 px-4 pb-28 pt-5 md:px-8 md:pb-12 md:pt-10">
        {isDemo && <div role="status" className="mb-5 flex flex-wrap items-center gap-x-1 gap-y-2 rounded-2xl border bg-accent/50 px-4 py-3 text-sm text-muted-foreground">
          <span>You are exploring in Demo Mode.</span>
          <Link to="/signup" onClick={endDemo} className="font-medium text-primary underline underline-offset-4">Create an Account</Link>
          <span>to save your habits permanently.</span>
        </div>}
        {loadError && (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 bg-card p-4 text-sm">
            <span>{typeof navigator !== "undefined" && !navigator.onLine ? "You're offline, so your habits couldn't load." : "Your habits couldn't load."}</span>
            <Button size="sm" onClick={reload}>Retry</Button>
          </div>
        )}
        {!isDemo && (!online || pendingSync > 0) && (
          <div role="status" className="mb-4 flex items-center justify-between gap-3 rounded-2xl border bg-card px-4 py-2 text-sm text-muted-foreground">
            <span>
              {online ? "Syncing" : "Offline"}
              {pendingSync > 0 ? ` · ${pendingSync} change${pendingSync > 1 ? "s" : ""} waiting to sync` : " · changes will save on this device"}
            </span>
            {online && pendingSync > 0 && <Button size="sm" variant="outline" onClick={syncNow}>Sync now</Button>}
          </div>
        )}
        {children}
        <footer className="mt-12 flex flex-wrap gap-4 border-t pt-4 text-xs text-muted-foreground">
          <Link to="/terms" className="hover:text-foreground">Terms</Link>
          <Link to="/privacy" className="hover:text-foreground">Privacy</Link>
        </footer>
      </main>

      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-6 border-t bg-card/95 backdrop-blur [padding-bottom:env(safe-area-inset-bottom)] md:hidden">
        {NAV.map(({ to, label, icon: Icon }) => (
          <Link
            key={to}
            to={to}
            activeOptions={{ exact: true }}
            className="flex min-w-0 flex-col items-center gap-1 py-2.5 text-[11px] font-medium text-muted-foreground data-[status=active]:text-primary"
          >
            <Icon className="size-6" />
            {label}
          </Link>
        ))}
      </nav>

      <CoachPanel />
    </div>
  );
}
