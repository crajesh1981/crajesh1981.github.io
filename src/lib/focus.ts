/**
 * Focus timer state, kept as a pure state machine so the behaviour can be
 * tested without a DOM or a clock. Time is always passed in as `now`, which
 * keeps the timer honest across tab sleeps and full page reloads.
 */

export type FocusKind = 25 | 50;

export interface FocusState {
  kind: FocusKind;
  /** Seconds left in the current session. */
  remaining: number;
  /** Wall-clock millisecond deadline while running, null while paused. */
  endsAt: number | null;
  /** Sessions completed, ever. */
  completed: number;
}

export const FOCUS_STORAGE_KEY = "hub.focus.v1";

export const durationFor = (kind: FocusKind): number => kind * 60;

export const blankState = (kind: FocusKind = 25): FocusState => ({
  kind,
  remaining: durationFor(kind),
  endsAt: null,
  completed: 0,
});

export const isRunning = (state: FocusState): boolean => state.endsAt !== null;

/**
 * Reconcile a state against the clock. A deadline in the past means the
 * session finished — possibly while the tab was closed — so the session is
 * banked and the timer resets to full.
 */
export function resolve(state: FocusState, now: number): { state: FocusState; finished: boolean } {
  if (state.endsAt === null) return { state, finished: false };

  const secondsLeft = Math.max(0, Math.ceil((state.endsAt - now) / 1000));
  if (secondsLeft > 0) return { state: { ...state, remaining: secondsLeft }, finished: false };

  return {
    state: { ...state, remaining: durationFor(state.kind), endsAt: null, completed: state.completed + 1 },
    finished: true,
  };
}

export function start(state: FocusState, now: number): FocusState {
  const current = resolve(state, now).state;
  if (current.endsAt !== null) return current;
  return { ...current, endsAt: now + current.remaining * 1000 };
}

/** Freeze the remaining seconds so resume continues where it stopped. */
export function pause(state: FocusState, now: number): FocusState {
  const current = resolve(state, now).state;
  return { ...current, endsAt: null };
}

export function reset(state: FocusState): FocusState {
  return { ...state, remaining: durationFor(state.kind), endsAt: null };
}

export function setKind(state: FocusState, kind: FocusKind): FocusState {
  return { ...state, kind, remaining: durationFor(kind), endsAt: null };
}

export function progressFraction(state: FocusState): number {
  const total = durationFor(state.kind);
  if (total === 0) return 0;
  return Math.min(1, Math.max(0, 1 - state.remaining / total));
}

/* --------------------------------- storage -------------------------------- */

export function loadState(): FocusState {
  if (typeof localStorage === "undefined") return blankState();
  try {
    const raw = localStorage.getItem(FOCUS_STORAGE_KEY);
    if (!raw) return blankState();
    const parsed = JSON.parse(raw) as Partial<FocusState>;
    const kind: FocusKind = parsed.kind === 50 ? 50 : 25;
    const completed = Number.isFinite(parsed.completed) ? Number(parsed.completed) : 0;
    const remaining = Number.isFinite(parsed.remaining) ? Number(parsed.remaining) : durationFor(kind);
    const endsAt = typeof parsed.endsAt === "number" ? parsed.endsAt : null;
    return {
      kind,
      completed: Math.max(0, completed),
      remaining: Math.min(durationFor(kind), Math.max(0, remaining)),
      endsAt,
    };
  } catch {
    return blankState();
  }
}

export function saveState(state: FocusState): void {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.setItem(FOCUS_STORAGE_KEY, JSON.stringify(state));
  } catch {
    /* private mode: the timer still works for this session */
  }
}
