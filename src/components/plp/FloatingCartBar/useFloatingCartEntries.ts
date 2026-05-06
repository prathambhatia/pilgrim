"use client";

import { useEffect, useReducer, useRef } from "react";

export type FloatingCartEntry = {
  id: string;
  qty: number;
  image: string;
};

export type AnimatedCartEntry = FloatingCartEntry & {
  phase: "entering" | "present" | "exiting";
};

type Action =
  | { type: "sync"; entries: FloatingCartEntry[] }
  | { type: "mark_present"; id: string }
  | { type: "remove"; id: string };

export const FLOATING_CART_ENTRY_IN_ANIMATION_MS = 360;
export const FLOATING_CART_ENTRY_OUT_ANIMATION_MS = 220;

const ENTRY_IN_START_DELAY_MS = 20;

const reducer = (state: AnimatedCartEntry[], action: Action): AnimatedCartEntry[] => {
  if (action.type === "sync") {
    const incomingById = new Map(action.entries.map((e) => [e.id, e]));
    const seenIds = new Set<string>();

    const next = state.map((prev) => {
      const incoming = incomingById.get(prev.id);

      if (!incoming) {
        return prev.phase === "exiting" ? prev : { ...prev, phase: "exiting" as const };
      }

      seenIds.add(prev.id);

      if (prev.phase === "exiting") {
        return { ...incoming, phase: "entering" as const };
      }

      return { ...incoming, phase: prev.phase };
    });

    for (const entry of action.entries) {
      if (!seenIds.has(entry.id)) {
        next.push({ ...entry, phase: "entering" as const });
      }
    }

    return next;
  }

  if (action.type === "mark_present") {
    return state.map((e) =>
      e.id === action.id && e.phase === "entering" ? { ...e, phase: "present" } : e
    );
  }

  if (action.type === "remove") {
    return state.filter((e) => e.id !== action.id);
  }

  return state;
};

type TimerEntry = { timer: ReturnType<typeof setTimeout>; phase: AnimatedCartEntry["phase"] };

export const useFloatingCartEntries = (cartEntries: FloatingCartEntry[]) => {
  const [entries, dispatch] = useReducer(reducer, cartEntries, (init) =>
    init.map((e) => ({ ...e, phase: "present" as const }))
  );
  const timers = useRef<Map<string, TimerEntry>>(new Map());

  useEffect(() => {
    dispatch({ type: "sync", entries: cartEntries });
  }, [cartEntries]);

  useEffect(() => {
    for (const entry of entries) {
      const existing = timers.current.get(entry.id);
      if (existing?.phase === entry.phase) continue;

      if (existing) {
        clearTimeout(existing.timer);
        timers.current.delete(entry.id);
      }

      if (entry.phase === "entering") {
        timers.current.set(entry.id, {
          phase: "entering",
          timer: setTimeout(() => {
            dispatch({ type: "mark_present", id: entry.id });
            timers.current.delete(entry.id);
          }, ENTRY_IN_START_DELAY_MS),
        });
      } else if (entry.phase === "exiting") {
        timers.current.set(entry.id, {
          phase: "exiting",
          timer: setTimeout(() => {
            dispatch({ type: "remove", id: entry.id });
            timers.current.delete(entry.id);
          }, FLOATING_CART_ENTRY_OUT_ANIMATION_MS),
        });
      }
    }

    // Clean up timers for entries no longer displayed
    const activeIds = new Set(entries.map((e) => e.id));
    const currentTimers = timers.current;
    currentTimers.forEach(({ timer }, id) => {
      if (!activeIds.has(id)) {
        clearTimeout(timer);
        currentTimers.delete(id);
      }
    });
  }, [entries]);

  useEffect(() => {
    const currentTimers = timers.current;
    return () => {
      currentTimers.forEach(({ timer }) => clearTimeout(timer));
      currentTimers.clear();
    };
  }, []);

  return {
    visibleEntries: entries.slice(-3),
    totalItems: cartEntries.reduce((sum, e) => sum + e.qty, 0),
  };
};
