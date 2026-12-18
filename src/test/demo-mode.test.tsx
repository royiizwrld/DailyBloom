import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { buildDemoData, demoEnabled, readDemoData, setDemoEnabled, writeDemoData } from "@/lib/demo-mode";
import { completionKey, habitStats, toKey } from "@/lib/habit-logic";
import { HabitsProvider, useHabits } from "@/context/HabitsContext";
import { enqueue, flushQueue, writeCache } from "@/lib/sync-queue";
import { loadUserData } from "@/lib/cloud-data";

vi.mock("@/context/AuthContext", () => ({ useAuth: () => ({ user: null, profile: null }) }));
vi.mock("@/context/DemoContext", () => ({ useDemo: () => ({ isDemo: true }) }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));
vi.mock("@/lib/sync-queue", () => ({ enqueue: vi.fn(), flushQueue: vi.fn(), writeCache: vi.fn(), readCache: vi.fn(), readQueue: vi.fn(() => []) }));
vi.mock("@/lib/cloud-data", async (original) => ({ ...await original<typeof import("@/lib/cloud-data")>(), loadUserData: vi.fn() }));

afterEach(() => { cleanup(); sessionStorage.clear(); localStorage.clear(); vi.clearAllMocks(); });

describe("Demo Mode", () => {
  it("seeds realistic daily streaks and six weeks of calendar history", () => {
    const today = new Date(2026, 10, 10);
    const data = buildDemoData(today);
    for (const [name, expected] of [["Morning Water", 12], ["30-min Reading", 7], ["Evening Stretch", 5]] as const) {
      const habit = data.habits.find((h) => h.name === name)!;
      expect(habitStats(habit, data.completions, today).currentStreak).toBe(expected);
      expect(data.completions[completionKey(habit.id, toKey(today))]).toBeUndefined();
    }
    expect(new Set(Object.values(data.completions).map((c) => c.date)).size).toBeGreaterThan(30);
  });

  it("keeps demo snapshots separate and clears only demo data on exit", () => {
    const today = new Date(2026, 10, 10);
    localStorage.setItem("habit-tracker:v1", "real-device-data");
    setDemoEnabled(true);
    expect(demoEnabled()).toBe(true);
    const data = readDemoData(today);
    data.completions["s-water|2026-11-10"] = { habitId: "s-water", date: "2026-11-10" };
    writeDemoData(data);
    expect(readDemoData(today).completions["s-water|2026-11-10"]).toBeDefined();
    setDemoEnabled(false);
    expect(demoEnabled()).toBe(false);
    expect(readDemoData(today).completions["s-water|2026-11-10"]).toBeUndefined();
    expect(localStorage.getItem("habit-tracker:v1")).toBe("real-device-data");
  });

  it("allows check-ins and habit edits without cloud loads, writes or sync queues", async () => {
    function Explorer() {
      const data = useHabits();
      const day = toKey(data.today);
      return <>
        <span>{data.loaded ? "Ready" : "Loading"}</span>
        <span>{data.completions[completionKey("s-water", day)] ? "Water done" : "Water pending"}</span>
        <button onClick={() => data.toggle("s-water", day)}>Check water</button>
        <button onClick={() => data.updateHabit("s-water", { name: "My demo water" })}>Rename water</button>
        <span>{data.habits.find((h) => h.id === "s-water")?.name}</span>
      </>;
    }
    render(<HabitsProvider><Explorer /></HabitsProvider>);
    await screen.findByText("Ready");
    fireEvent.click(screen.getByRole("button", { name: "Check water" }));
    expect(screen.getByText("Water done")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Rename water" }));
    expect(screen.getByText("My demo water")).toBeInTheDocument();
    await waitFor(() => expect(readDemoData(new Date()).habits.find((h) => h.id === "s-water")?.name).toBe("My demo water"));
    expect(loadUserData).not.toHaveBeenCalled();
    expect(enqueue).not.toHaveBeenCalled();
    expect(flushQueue).not.toHaveBeenCalled();
    expect(writeCache).not.toHaveBeenCalled();
  });
});