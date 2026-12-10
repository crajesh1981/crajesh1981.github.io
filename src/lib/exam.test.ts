import { describe, expect, it } from "vitest";
import type { Question } from "../data/types";
import { ccarFDomains } from "../data/ccar-f/domains";
import {
  allocateByWeight,
  buildMockExam,
  formatClock,
  isAnswerCorrect,
  letterGrade,
  mulberry32,
  scaledScore,
  scoreByDomain,
  shuffle,
} from "./exam";

const q = (id: string, domain: Question["domain"], correctKeys: string[]): Question => ({
  id,
  domain,
  objective: "1.1",
  type: correctKeys.length > 1 ? "MULTIPLE_RESPONSE" : "SINGLE_CHOICE",
  difficulty: "MEDIUM",
  stem: "stem",
  options: ["A", "B", "C", "D"].map((key) => ({ key, text: key, correct: correctKeys.includes(key) })),
  explanation: "",
  keyConcept: "",
  commonTrap: "",
});

describe("allocateByWeight", () => {
  it("splits 60 questions to the published weighting and sums exactly", () => {
    const alloc = allocateByWeight(60, ccarFDomains);
    expect(alloc).toEqual({ D1: 16, D2: 11, D3: 12, D4: 12, D5: 9 });
    expect(Object.values(alloc).reduce((s, n) => s + n, 0)).toBe(60);
  });

  it("always returns exactly the requested total", () => {
    for (const total of [5, 13, 60, 100, 170]) {
      const alloc = allocateByWeight(total, ccarFDomains);
      expect(Object.values(alloc).reduce((s, n) => s + n, 0)).toBe(total);
    }
  });

  it("gives every domain at least one question at exam size", () => {
    const alloc = allocateByWeight(60, ccarFDomains);
    for (const d of ccarFDomains) expect(alloc[d.id]).toBeGreaterThan(0);
  });
});

describe("scaledScore", () => {
  it("puts the 72% threshold exactly on the 720 pass mark", () => {
    expect(scaledScore(72, 100)).toBe(720);
    expect(scaledScore(43, 60)).toBe(717);
    expect(scaledScore(44, 60)).toBe(733);
  });

  it("floors at 100 and tops out at 1000", () => {
    expect(scaledScore(0, 60)).toBe(100);
    expect(scaledScore(60, 60)).toBe(1000);
  });

  it("returns 0 for an empty exam rather than NaN", () => {
    expect(scaledScore(0, 0)).toBe(0);
  });
});

describe("letterGrade", () => {
  it("treats 72% as a pass at grade C", () => {
    expect(letterGrade(72)).toBe("C");
    expect(letterGrade(71.9)).toBe("D");
    expect(letterGrade(95)).toBe("A");
  });
});

describe("isAnswerCorrect", () => {
  const single = q("s1", "D1", ["B"]);
  const multi = q("m1", "D1", ["A", "C"]);

  it("requires an exact match on multiple-response", () => {
    expect(isAnswerCorrect(multi, ["A", "C"])).toBe(true);
    expect(isAnswerCorrect(multi, ["C", "A"])).toBe(true);
    expect(isAnswerCorrect(multi, ["A"])).toBe(false);
    expect(isAnswerCorrect(multi, ["A", "C", "D"])).toBe(false);
  });

  it("rejects an empty selection", () => {
    expect(isAnswerCorrect(single, [])).toBe(false);
  });

  it("ignores duplicate keys in the selection", () => {
    expect(isAnswerCorrect(multi, ["A", "A", "C"])).toBe(true);
  });
});

describe("buildMockExam", () => {
  const bank: Question[] = ccarFDomains.flatMap((d) =>
    Array.from({ length: 30 }, (_, i) => q(`${d.id}-${i}`, d.id, ["A"])),
  );

  it("returns exactly 60 unique questions", () => {
    const exam = buildMockExam(bank, ccarFDomains, 60, mulberry32(7));
    expect(exam).toHaveLength(60);
    expect(new Set(exam.map((x) => x.id)).size).toBe(60);
  });

  it("draws each domain close to its allocated share", () => {
    const exam = buildMockExam(bank, ccarFDomains, 60, mulberry32(3));
    const counts: Record<string, number> = {};
    for (const item of exam) counts[item.domain] = (counts[item.domain] ?? 0) + 1;
    expect(counts.D1).toBe(16);
    expect(counts.D2).toBe(11);
    expect(counts.D3).toBe(12);
    expect(counts.D4).toBe(12);
    expect(counts.D5).toBe(9);
  });

  it("still fills the exam when one domain is short", () => {
    const thin = bank.filter((x) => x.domain !== "D5").concat(bank.filter((x) => x.domain === "D5").slice(0, 2));
    const exam = buildMockExam(thin, ccarFDomains, 60, mulberry32(11));
    expect(exam).toHaveLength(60);
  });
});

describe("shuffle", () => {
  it("is deterministic for a given seed and keeps every element", () => {
    const input = Array.from({ length: 20 }, (_, i) => i);
    const a = shuffle(input, mulberry32(42));
    const b = shuffle(input, mulberry32(42));
    expect(a).toEqual(b);
    expect([...a].sort((x, y) => x - y)).toEqual(input);
    expect(a).not.toEqual(input);
  });
});

describe("scoreByDomain", () => {
  it("reports per-domain totals in domain order", () => {
    const questions = [q("a", "D1", ["A"]), q("b", "D1", ["A"]), q("c", "D2", ["B"])];
    const rows = scoreByDomain(questions, { a: ["A"], b: ["C"], c: ["B"] });
    expect(rows).toHaveLength(2);
    expect(rows[0]).toMatchObject({ domainId: "D1", correct: 1, total: 2, pct: 50 });
    expect(rows[1]).toMatchObject({ domainId: "D2", correct: 1, total: 1, pct: 100 });
  });
});

describe("formatClock", () => {
  it("formats mm:ss under an hour and h:mm:ss above it", () => {
    expect(formatClock(0)).toBe("00:00");
    expect(formatClock(125)).toBe("02:05");
    expect(formatClock(7200)).toBe("2:00:00");
    expect(formatClock(-5)).toBe("00:00");
  });
});
