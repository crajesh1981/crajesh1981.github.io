import type { Difficulty, Domain, DomainId, Question } from "../data/types";

export const DIFFICULTY_ORDER: Difficulty[] = ["EASY", "MEDIUM", "HARD", "EXAM_READY"];

export const DIFFICULTY_LABEL: Record<Difficulty, string> = {
  EASY: "Basic",
  MEDIUM: "Intermediate",
  HARD: "Advanced",
  EXAM_READY: "Exam ready",
};

export const DIFFICULTY_HINT: Record<Difficulty, string> = {
  EASY: "Definition and recall — the concept itself.",
  MEDIUM: "Applied judgement on a familiar pattern.",
  HARD: "Trade-offs where two answers both look reasonable.",
  EXAM_READY: "Written at the length and ambiguity of the real exam.",
};

/** Deterministic PRNG so tests and the mock's first render are reproducible. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: T[], rng: () => number = Math.random): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/**
 * Scaled score on the 100-1000 band. The real exam reports 720/1000 at a 72%
 * threshold, so one percentage point is worth ten scaled points, floored at 100.
 */
export function scaledScore(correct: number, total: number): number {
  if (total <= 0) return 0;
  const pct = (correct / total) * 100;
  return Math.max(100, Math.round(pct * 10));
}

export function letterGrade(pct: number): string {
  if (pct >= 90) return "A";
  if (pct >= 80) return "B";
  if (pct >= 72) return "C";
  if (pct >= 60) return "D";
  return "F";
}

/**
 * Split `total` across weighted domains using largest-remainder so the parts
 * sum exactly to the total (60 questions at 27/18/20/20/15).
 */
export function allocateByWeight(total: number, domains: Pick<Domain, "id" | "weight">[]): Record<string, number> {
  const weightSum = domains.reduce((s, d) => s + d.weight, 0) || 1;
  const raw = domains.map((d) => ({ id: d.id as string, exact: (d.weight / weightSum) * total }));
  const base = raw.map((r) => ({ id: r.id, n: Math.floor(r.exact), rem: r.exact - Math.floor(r.exact) }));
  let assigned = base.reduce((s, b) => s + b.n, 0);
  const byRemainder = [...base].sort((a, b) => b.rem - a.rem);
  let i = 0;
  while (assigned < total && byRemainder.length > 0) {
    byRemainder[i % byRemainder.length].n += 1;
    assigned += 1;
    i += 1;
  }
  const out: Record<string, number> = {};
  for (const b of base) out[b.id] = b.n;
  return out;
}

/**
 * Build a domain-weighted exam. Each domain is sampled to its allocated share;
 * if a domain is short the shortfall is filled from the remaining pool so the
 * exam always reaches the requested length when the bank allows it.
 */
export function buildMockExam(
  questions: Question[],
  domains: Pick<Domain, "id" | "weight">[],
  total = 60,
  rng: () => number = Math.random,
): Question[] {
  const allocation = allocateByWeight(total, domains);
  const picked: Question[] = [];
  const used = new Set<string>();

  for (const domain of domains) {
    const want = allocation[domain.id] ?? 0;
    const pool = shuffle(
      questions.filter((q) => q.domain === domain.id && !used.has(q.id)),
      rng,
    ).slice(0, want);
    for (const q of pool) {
      picked.push(q);
      used.add(q.id);
    }
  }

  if (picked.length < total) {
    const rest = shuffle(
      questions.filter((q) => !used.has(q.id)),
      rng,
    ).slice(0, total - picked.length);
    picked.push(...rest);
  }

  // Interleave domains so a run of one domain does not telegraph the answers.
  return shuffle(picked, rng).slice(0, total);
}

/** Exact-match grading. Multiple-response requires every correct key and no extras. */
export function isAnswerCorrect(question: Question, selected: string[]): boolean {
  const correct = question.options.filter((o) => o.correct).map((o) => o.key).sort();
  const chosen = [...new Set(selected)].sort();
  return correct.length === chosen.length && correct.every((k, i) => k === chosen[i]);
}

export function correctKeys(question: Question): string[] {
  return question.options.filter((o) => o.correct).map((o) => o.key);
}

export interface DomainScore {
  domainId: DomainId;
  correct: number;
  total: number;
  pct: number;
}

export function scoreByDomain(questions: Question[], answers: Record<string, string[]>): DomainScore[] {
  const map = new Map<DomainId, { correct: number; total: number }>();
  for (const q of questions) {
    const cell = map.get(q.domain) ?? { correct: 0, total: 0 };
    cell.total += 1;
    if (isAnswerCorrect(q, answers[q.id] ?? [])) cell.correct += 1;
    map.set(q.domain, cell);
  }
  return [...map.entries()]
    .map(([domainId, v]) => ({
      domainId,
      correct: v.correct,
      total: v.total,
      pct: v.total ? (v.correct / v.total) * 100 : 0,
    }))
    .sort((a, b) => Number(a.domainId.slice(1)) - Number(b.domainId.slice(1)));
}

export function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(sec).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

export function countByDifficulty(questions: Question[]): Record<Difficulty, number> {
  const out = { EASY: 0, MEDIUM: 0, HARD: 0, EXAM_READY: 0 } as Record<Difficulty, number>;
  for (const q of questions) out[q.difficulty] = (out[q.difficulty] ?? 0) + 1;
  return out;
}

export function filterQuestions(
  questions: Question[],
  filters: { domains: DomainId[]; difficulties: Difficulty[]; type?: "SINGLE_CHOICE" | "MULTIPLE_RESPONSE" | "ALL" },
): Question[] {
  return questions.filter((q) => {
    if (filters.domains.length > 0 && !filters.domains.includes(q.domain)) return false;
    if (filters.difficulties.length > 0 && !filters.difficulties.includes(q.difficulty)) return false;
    if (filters.type && filters.type !== "ALL" && q.type !== filters.type) return false;
    return true;
  });
}
