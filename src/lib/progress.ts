/**
 * All study state lives in localStorage under a single versioned key per
 * certification. Nothing leaves the browser.
 */

export interface Attempt {
  at: string;
  mode: "quiz" | "mock" | "flashcard";
  correct: number;
  total: number;
  /** Percentage, 0-100. */
  pct: number;
  domainBreakdown: Record<string, { correct: number; total: number }>;
}

export interface CertProgress {
  /** questionId -> { attempts, correct } (latest outcome per question). */
  questions: Record<string, { attempts: number; correct: number; lastCorrect: boolean; lastAt: string }>;
  /** objectiveId -> ISO timestamp first marked complete. */
  notesRead: Record<string, string>;
  /** Objective ids explicitly marked done by reading. */
  attempts: Attempt[];
  mockBest: number | null;
  mockBestAt: string | null;
}

const VERSION = "v1";
const key = (certId: string) => `hub.progress.${VERSION}.${certId}`;

const empty = (): CertProgress => ({
  questions: {},
  notesRead: {},
  attempts: [],
  mockBest: null,
  mockBestAt: null,
});

function loadRaw(certId: string): CertProgress {
  if (typeof localStorage === "undefined") return empty();
  try {
    const raw = localStorage.getItem(key(certId));
    if (!raw) return empty();
    const parsed = JSON.parse(raw) as Partial<CertProgress>;
    return {
      questions: parsed.questions ?? {},
      notesRead: parsed.notesRead ?? {},
      attempts: parsed.attempts ?? [],
      mockBest: parsed.mockBest ?? null,
      mockBestAt: parsed.mockBestAt ?? null,
    };
  } catch {
    return empty();
  }
}

const listeners = new Set<() => void>();

function write(certId: string, value: CertProgress): void {
  if (typeof localStorage !== "undefined") {
    try {
      localStorage.setItem(key(certId), JSON.stringify(value));
    } catch {
      /* quota or private mode: keep the session usable, just do not persist */
    }
  }
  listeners.forEach((fn) => fn());
}

export function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

export function getProgress(certId: string): CertProgress {
  return loadRaw(certId);
}

export function recordAnswer(certId: string, questionId: string, correct: boolean): CertProgress {
  const state = loadRaw(certId);
  const prev = state.questions[questionId];
  state.questions[questionId] = {
    attempts: (prev?.attempts ?? 0) + 1,
    correct: (prev?.correct ?? 0) + (correct ? 1 : 0),
    lastCorrect: correct,
    lastAt: new Date().toISOString(),
  };
  write(certId, state);
  return state;
}

export function recordAttempt(certId: string, attempt: Attempt): CertProgress {
  const state = loadRaw(certId);
  state.attempts = [attempt, ...state.attempts].slice(0, 40);
  if (attempt.mode === "mock") {
    if (state.mockBest === null || attempt.pct > state.mockBest) {
      state.mockBest = Math.round(attempt.pct);
      state.mockBestAt = attempt.at;
    }
  }
  write(certId, state);
  return state;
}

export function markNoteRead(certId: string, objectiveId: string, read: boolean): CertProgress {
  const state = loadRaw(certId);
  if (read) state.notesRead[objectiveId] = state.notesRead[objectiveId] ?? new Date().toISOString();
  else delete state.notesRead[objectiveId];
  write(certId, state);
  return state;
}

export function resetProgress(certId: string): CertProgress {
  const fresh = empty();
  write(certId, fresh);
  return fresh;
}

export function weakDomains(state: CertProgress, domainOf: (questionId: string) => string | undefined) {
  const map = new Map<string, { correct: number; total: number }>();
  for (const [qid, cell] of Object.entries(state.questions)) {
    const domain = domainOf(qid);
    if (!domain) continue;
    const row = map.get(domain) ?? { correct: 0, total: 0 };
    row.total += 1;
    row.correct += cell.lastCorrect ? 1 : 0;
    map.set(domain, row);
  }
  return [...map.entries()]
    .map(([domain, v]) => ({ domain, ...v, pct: v.total ? (v.correct / v.total) * 100 : 0 }))
    .sort((a, b) => a.pct - b.pct);
}
