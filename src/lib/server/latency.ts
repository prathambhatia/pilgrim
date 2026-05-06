/**
 * Artificial latency to simulate a real network round-trip.
 * This is what makes the optimistic UI demo compelling — without
 * latency, the user can't feel the difference between a synchronous
 * mutation and an optimistic-then-synced one.
 */
export const SIMULATED_LATENCY_MS = 350;

export const wait = (ms: number = SIMULATED_LATENCY_MS) =>
  new Promise<void>((r) => setTimeout(r, ms));
