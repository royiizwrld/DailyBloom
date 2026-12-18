import { addDays } from "date-fns";
import { buildSeed } from "./seed";
import { completionKey, toKey } from "./habit-logic";
import type { HabitData } from "@/types/habit";

const MODE_KEY = "daily-bloom:demo-mode";
const DATA_KEY = "daily-bloom:demo-data";

/** A browser-only exploration flag, never an authentication credential. */
export function demoEnabled(): boolean {
  try { return typeof window !== "undefined" && sessionStorage.getItem(MODE_KEY) === "1"; }
  catch { return false; }
}

export function setDemoEnabled(enabled: boolean) {
  if (enabled) sessionStorage.setItem(MODE_KEY, "1");
  else {
    sessionStorage.removeItem(MODE_KEY);
    sessionStorage.removeItem(DATA_KEY);
  }
}

export function buildDemoData(today: Date): HabitData {
  const data = buildSeed(today);
  const names: Record<string, string> = {
    "s-water": "Morning Water", "s-read": "30-min Reading", "s-stretch": "Evening Stretch",
  };
  data.habits = data.habits.map((h) => ({ ...h, name: names[h.id] ?? h.name, ...(h.id === "s-stretch" ? { routineId: "evening" } : {}) }));
  // Guaranteed recent daily streaks alongside the varied six-week calendar.
  for (const [id, days] of [["s-water", 12], ["s-read", 7], ["s-stretch", 5]] as const) {
    for (let i = 1; i <= days; i++) {
      const date = toKey(addDays(today, -i));
      data.completions[completionKey(id, date)] = { habitId: id, date };
    }
    delete data.completions[completionKey(id, toKey(addDays(today, -days - 1)))];
  }
  data.goals = [{ id: "demo-reading-goal", name: "30 days of reading", habitId: "s-read", target: 30, startDate: toKey(addDays(today, -29)) }];
  return data;
}

export function readDemoData(today: Date): HabitData {
  try {
    const raw = sessionStorage.getItem(DATA_KEY);
    if (raw) return JSON.parse(raw) as HabitData;
  } catch { /* Storage is optional for demo exploration. */ }
  return buildDemoData(today);
}

export function writeDemoData(data: HabitData) {
  try { sessionStorage.setItem(DATA_KEY, JSON.stringify(data)); }
  catch { /* In-memory exploration still works when storage is unavailable. */ }
}