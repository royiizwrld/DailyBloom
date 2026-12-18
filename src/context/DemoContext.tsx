import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { useAuth } from "./AuthContext";
import { demoEnabled, setDemoEnabled } from "@/lib/demo-mode";

const DemoContext = createContext<{ isDemo: boolean; startDemo: () => void; endDemo: () => void } | null>(null);

export function DemoProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [enabled, setEnabled] = useState(false);
  useEffect(() => { setEnabled(demoEnabled()); }, []);
  useEffect(() => {
    if (user) { setDemoEnabled(false); setEnabled(false); }
  }, [user]);
  return <DemoContext.Provider value={{
    isDemo: enabled && !user,
    startDemo: () => { setDemoEnabled(true); setEnabled(true); },
    endDemo: () => { setDemoEnabled(false); setEnabled(false); },
  }}>{children}</DemoContext.Provider>;
}

export function useDemo() {
  const context = useContext(DemoContext);
  if (!context) throw new Error("useDemo must be used inside DemoProvider");
  return context;
}