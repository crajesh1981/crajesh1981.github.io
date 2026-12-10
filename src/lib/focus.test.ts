import { describe, expect, it } from "vitest";
import {
  blankState,
  durationFor,
  isRunning,
  loadState,
  pause,
  progressFraction,
  reset,
  resolve,
  saveState,
  setKind,
  start,
  FOCUS_STORAGE_KEY,
} from "./focus";

const T0 = 1_700_000_000_000;

describe("focus timer state machine", () => {
  it("starts a session by setting a wall-clock deadline", () => {
    const running = start(blankState(25), T0);
    expect(running.endsAt).toBe(T0 + durationFor(25) * 1000);
    expect(isRunning(running)).toBe(true);
  });

  it("never double-starts an already running session", () => {
    const once = start(blankState(25), T0);
    const twice = start(once, T0 + 5_000);
    expect(twice.endsAt).toBe(once.endsAt);
  });

  it("counts down from the deadline, not from a tick counter", () => {
    const running = start(blankState(25), T0);
    const { state, finished } = resolve(running, T0 + 60_000);
    expect(finished).toBe(false);
    expect(state.remaining).toBe(durationFor(25) - 60);
  });

  it("survives a tab sleep: a long gap lands on the right remaining time", () => {
    const running = start(blankState(50), T0);
    const { state } = resolve(running, T0 + 20 * 60_000); // tab slept 20 minutes
    expect(state.remaining).toBe(durationFor(50) - 20 * 60);
  });

  it("banks the session and resets when the deadline has passed", () => {
    const running = start(blankState(25), T0);
    const { state, finished } = resolve(running, T0 + durationFor(25) * 1000 + 1);
    expect(finished).toBe(true);
    expect(state.completed).toBe(1);
    expect(state.endsAt).toBeNull();
    expect(state.remaining).toBe(durationFor(25));
  });

  it("freezes remaining time on pause and resumes from there", () => {
    const running = start(blankState(25), T0);
    const paused = pause(running, T0 + 90_000);
    expect(paused.endsAt).toBeNull();
    expect(paused.remaining).toBe(durationFor(25) - 90);

    const resumed = start(paused, T0 + 3_600_000);
    expect(resumed.endsAt).toBe(T0 + 3_600_000 + (durationFor(25) - 90) * 1000);
  });

  it("resets to a full session without losing the completed count", () => {
    const banked = { ...blankState(25), completed: 4, remaining: 12 };
    const after = reset(banked);
    expect(after.remaining).toBe(durationFor(25));
    expect(after.completed).toBe(4);
  });

  it("switching length resets the remaining time", () => {
    const long = setKind(start(blankState(25), T0), 50);
    expect(long.kind).toBe(50);
    expect(long.remaining).toBe(durationFor(50));
    expect(long.endsAt).toBeNull();
  });

  it("reports progress as a 0-1 fraction", () => {
    expect(progressFraction(blankState(25))).toBe(0);
    expect(progressFraction({ ...blankState(25), remaining: durationFor(25) / 2 })).toBeCloseTo(0.5);
    expect(progressFraction({ ...blankState(25), remaining: 0 })).toBe(1);
  });

  it("round-trips through storage", () => {
    const state = { ...blankState(50), completed: 3, remaining: 1200 };
    saveState(state);
    expect(JSON.parse(localStorage.getItem(FOCUS_STORAGE_KEY) ?? "{}")).toMatchObject({ kind: 50, completed: 3 });
    expect(loadState()).toMatchObject({ kind: 50, completed: 3, remaining: 1200 });
  });

  it("falls back to a clean state when storage is corrupt", () => {
    localStorage.setItem(FOCUS_STORAGE_KEY, "{not json");
    expect(loadState()).toMatchObject({ kind: 25, completed: 0, endsAt: null });
  });
});
