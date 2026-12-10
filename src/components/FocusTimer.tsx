import { useEffect, useRef, useState } from "react";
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
  type FocusKind,
  type FocusState,
} from "../lib/focus";
import { formatClock } from "../lib/exam";

const RADIUS = 76;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * A Pomodoro-style focus timer. The deadline is stored in localStorage, so a
 * session keeps running when you navigate into a study pack and is still
 * correct when you come back.
 */
export function FocusTimer() {
  const [state, setState] = useState<FocusState>(() => loadState());
  const [justFinished, setJustFinished] = useState(false);
  const previousCompleted = useRef(state.completed);

  useEffect(() => {
    saveState(state);
  }, [state]);

  useEffect(() => {
    if (state.endsAt === null) return;
    const id = window.setInterval(() => {
      setState((prev) => resolve(prev, Date.now()).state);
    }, 250);
    return () => window.clearInterval(id);
  }, [state.endsAt]);

  useEffect(() => {
    if (state.completed > previousCompleted.current) {
      previousCompleted.current = state.completed;
      setJustFinished(true);
    }
  }, [state.completed]);

  useEffect(() => {
    if (!justFinished) return;
    const id = window.setTimeout(() => setJustFinished(false), 6000);
    return () => window.clearTimeout(id);
  }, [justFinished]);

  const running = isRunning(state);
  const progress = progressFraction(state);
  const total = durationFor(state.kind);

  return (
    <div className="rounded-card border border-rule bg-surface p-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="eyebrow">Focus session</p>
          <p className="ui mt-1 text-[12.5px] text-muted">
            {running ? "Running — safe to navigate away" : justFinished ? "Session complete" : "One block, no tabs"}
          </p>
        </div>
        <div className="flex gap-1" role="group" aria-label="Session length">
          {([25, 50] as FocusKind[]).map((kind) => (
            <button
              key={kind}
              type="button"
              onClick={() => setState((s) => setKind(s, kind))}
              aria-pressed={state.kind === kind}
              className={`ui rounded border px-2 py-1 text-[11px] transition-colors ${
                state.kind === kind
                  ? "border-accent bg-accent-soft text-accent"
                  : "border-rule text-muted hover:border-accent hover:text-accent"
              }`}
            >
              {kind}m
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex flex-col items-center gap-4 sm:flex-row sm:items-center sm:gap-6">
        <div className="relative w-[164px] shrink-0" role="timer" aria-label={`${formatClock(state.remaining)} remaining`}>
          <svg viewBox="0 0 200 200" className="w-full" aria-hidden="true">
            <circle cx="100" cy="100" r={RADIUS} fill="none" stroke="var(--rule)" strokeWidth="8" />
            <circle
              cx="100"
              cy="100"
              r={RADIUS}
              fill="none"
              stroke="var(--accent)"
              strokeWidth="8"
              strokeLinecap="round"
              strokeDasharray={CIRCUMFERENCE}
              strokeDashoffset={CIRCUMFERENCE * (1 - progress)}
              transform="rotate(-90 100 100)"
              style={{ transition: "stroke-dashoffset 300ms linear" }}
            />
            <text
              x="100"
              y="104"
              textAnchor="middle"
              className="score"
              style={{ fontSize: 38, fill: "var(--ink)" }}
            >
              {formatClock(state.remaining)}
            </text>
          </svg>
        </div>

        <div className="flex w-full flex-col gap-2 sm:justify-center">
          <button
            type="button"
            onClick={() => setState((s) => (isRunning(s) ? pause(s, Date.now()) : start(s, Date.now())))}
            className="ui inline-flex w-full items-center justify-center gap-2 rounded-md border border-accent bg-accent px-4 py-2.5 text-[13.5px] font-medium text-[var(--accent-ink)] transition-colors hover:brightness-95"
          >
            {running ? "Pause" : state.remaining === total ? "Start focus" : "Resume"}
          </button>
          <button
            type="button"
            onClick={() => setState((s) => reset(s))}
            disabled={!running && state.remaining === total}
            className="ui inline-flex w-full items-center justify-center rounded-md border border-rule bg-surface px-4 py-2 text-[12.5px] text-muted transition-colors hover:border-accent hover:text-accent disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:border-rule disabled:hover:text-muted"
          >
            Reset
          </button>
          <p className="ui mt-1 text-center text-[11px] text-muted">
            <span className="mono text-ink">{state.completed}</span> session{state.completed === 1 ? "" : "s"} completed
          </p>
        </div>
      </div>

      <p aria-live="polite" className="ui mt-3 min-h-[16px] text-center text-[11.5px] text-[var(--good)]">
        {justFinished ? "Nice — that block is banked. Take a short break." : ""}
      </p>
    </div>
  );
}

/** Start from a clean slate — used by tests and by the progress reset. */
export const freshFocusState = blankState;
