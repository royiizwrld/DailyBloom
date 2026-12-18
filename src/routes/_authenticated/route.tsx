import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { HabitsProvider } from "@/context/HabitsContext";
import { AppShell } from "@/components/AppShell";
import { ImportPrompt } from "@/components/ImportPrompt";
import { InstallBanner } from "@/components/pwa/InstallBanner";
import { demoEnabled } from "@/lib/demo-mode";
import { useDemo } from "@/context/DemoContext";
import { useAuth } from "@/context/AuthContext";

export const Route = createFileRoute("/_authenticated")({
  ssr: false,
  beforeLoad: async ({ location }) => {
    // Demo grants local UI exploration only; every server handler still requires auth.
    if (demoEnabled()) return;
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/login", search: { redirect: location.href } });
  },
  component: AuthedLayout,
});

function AuthedLayout() {
  const { isDemo } = useDemo();
  const { user } = useAuth();
  return (
    <HabitsProvider key={user?.id ?? (isDemo ? "demo" : "guest")}>
      <AppShell>
        <Outlet />
      </AppShell>
      {!isDemo && <ImportPrompt />}
      {!isDemo && <InstallBanner />}
    </HabitsProvider>
  );
}
