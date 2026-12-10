import { describe, expect, it } from "vitest";
import { certifications, certificationsByFamily } from "./certifications";
import { DIFFICULTY_ORDER } from "../lib/exam";

const ccar = certifications.find((c) => c.id === "ccar-f")!;

describe("certification registry", () => {
  it("registers CCAR-F as a live certification with a hash-safe route", () => {
    expect(ccar).toBeDefined();
    expect(ccar.status).toBe("live");
    expect(ccar.route).toBe("/c/ccar-f");
  });

  it("gives every certification a non-empty credential family", () => {
    for (const cert of certifications) {
      expect(cert.family.trim().length, `${cert.id} family`).toBeGreaterThan(0);
    }
  });

  it("groups certifications under their family with CCAR-F listed under Claude", () => {
    const families = certificationsByFamily();
    expect(families.map((f) => f.family)).toContain("Claude");
    const claude = families.find((f) => f.family === "Claude")!;
    expect(claude.items.map((c) => c.code)).toContain("CCAR-F");
    // Every registry entry appears exactly once across the groups.
    const grouped = families.flatMap((f) => f.items.map((c) => c.id));
    expect(grouped.sort()).toEqual(certifications.map((c) => c.id).sort());
  });

  it("has unique certification ids and routes", () => {
    expect(new Set(certifications.map((c) => c.id)).size).toBe(certifications.length);
    expect(new Set(certifications.map((c) => c.route)).size).toBe(certifications.length);
  });
});

describe("exam blueprint", () => {
  it("domain weights sum to 100", () => {
    const total = ccar.domains.reduce((s, d) => s + d.weight, 0);
    expect(total).toBe(100);
  });

  it("matches the published weighting", () => {
    expect(ccar.domains.map((d) => [d.id, d.weight])).toEqual([
      ["D1", 27],
      ["D2", 18],
      ["D3", 20],
      ["D4", 20],
      ["D5", 15],
    ]);
  });

  it("uses the published exam facts", () => {
    expect(ccar.exam).toMatchObject({
      questionCount: 60,
      minutes: 120,
      passingScore: 720,
      scoreMin: 100,
      scoreMax: 1000,
    });
  });

  it("describes six scenarios, each referencing real domains", () => {
    expect(ccar.scenarios).toHaveLength(6);
    const ids = new Set(ccar.domains.map((d) => d.id));
    for (const s of ccar.scenarios) {
      expect(s.domains.length).toBeGreaterThan(0);
      for (const d of s.domains) expect(ids.has(d)).toBe(true);
    }
  });
});

describe("study notes", () => {
  it("covers every objective exactly once", () => {
    const objectives = ccar.domains.flatMap((d) => d.objectives.map((o) => o.id));
    const covered = ccar.notes.map((n) => n.objectiveId);
    expect(new Set(covered).size).toBe(covered.length);
    expect(new Set(covered)).toEqual(new Set(objectives));
  });

  it("gives every note substantive content", () => {
    for (const note of ccar.notes) {
      expect(note.title.length).toBeGreaterThan(8);
      expect(note.tldr.length).toBeGreaterThan(60);
      expect(note.keyConcepts.length).toBeGreaterThanOrEqual(2);
      expect(note.mustKnow.length).toBeGreaterThanOrEqual(2);
      expect(note.commonPitfalls.length).toBeGreaterThanOrEqual(2);
      expect(note.furtherReading.length).toBeGreaterThan(0);
    }
  });
});

describe("question bank", () => {
  it("has at least the 170 questions the reference site offers", () => {
    expect(ccar.questions.length).toBeGreaterThanOrEqual(170);
  });

  it("has unique question ids", () => {
    const ids = ccar.questions.map((x) => x.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("places every question in a real domain and known objective", () => {
    const objectives = new Set(ccar.domains.flatMap((d) => d.objectives.map((o) => o.id)));
    for (const question of ccar.questions) {
      expect(ccar.domains.map((d) => d.id)).toContain(question.domain);
      expect(objectives.has(question.objective), `${question.id} has objective ${question.objective}`).toBe(true);
    }
  });

  it("gives every single-choice question exactly one correct option", () => {
    for (const question of ccar.questions.filter((x) => x.type === "SINGLE_CHOICE")) {
      const correct = question.options.filter((o) => o.correct);
      expect(correct.length, `${question.id} has ${correct.length} correct options`).toBe(1);
    }
  });

  it("gives every multiple-response question two or three correct options", () => {
    for (const question of ccar.questions.filter((x) => x.type === "MULTIPLE_RESPONSE")) {
      const correct = question.options.filter((o) => o.correct).length;
      expect(correct, `${question.id} has ${correct} correct options`).toBeGreaterThanOrEqual(2);
      expect(correct, `${question.id} has ${correct} correct options`).toBeLessThanOrEqual(3);
    }
  });

  it("gives every question at least four options with sequential keys from A", () => {
    for (const question of ccar.questions) {
      const keys = question.options.map((o) => o.key);
      expect(keys.length, `${question.id} option count`).toBeGreaterThanOrEqual(4);
      expect(keys, `${question.id} keys`).toEqual(keys.map((_, i) => String.fromCharCode(65 + i)));
      for (const option of question.options) expect(option.text.trim().length).toBeGreaterThan(0);
    }
  });

  it("explains every question and rebuts every wrong option", () => {
    for (const question of ccar.questions) {
      expect(question.explanation.length, `${question.id} explanation`).toBeGreaterThan(80);
      const wrongKeys = question.options.filter((o) => !o.correct).map((o) => o.key);
      expect(question.whyIncorrect, `${question.id} missing whyIncorrect`).toBeDefined();
      for (const key of wrongKeys) {
        const rebuttal = question.whyIncorrect?.[key];
        expect(rebuttal, `${question.id} missing rebuttal for ${key}`).toBeTruthy();
        expect((rebuttal ?? "").length).toBeGreaterThanOrEqual(10);
      }
    }
  });

  it("uses only known difficulty buckets", () => {
    for (const question of ccar.questions) expect(DIFFICULTY_ORDER).toContain(question.difficulty);
  });

  it("has enough questions per domain for a weighted 60-question mock", () => {
    for (const domain of ccar.domains) {
      const need = Math.round((domain.weight / 100) * ccar.exam.questionCount) + 1;
      const have = ccar.questions.filter((x) => x.domain === domain.id).length;
      expect(have, `${domain.id} has ${have}, needs ${need}`).toBeGreaterThanOrEqual(need);
    }
  });

  it("offers every difficulty bucket in every domain", () => {
    for (const domain of ccar.domains) {
      const buckets = new Set(ccar.questions.filter((x) => x.domain === domain.id).map((x) => x.difficulty));
      for (const bucket of DIFFICULTY_ORDER) {
        expect(buckets.has(bucket), `${domain.id} missing ${bucket}`).toBe(true);
      }
    }
  });
});

describe("anti-patterns and cheat sheet", () => {
  it("lists the seven canonical anti-patterns with all three fields", () => {
    expect(ccar.antiPatterns).toHaveLength(7);
    for (const ap of ccar.antiPatterns) {
      expect(ap.wrong.length).toBeGreaterThan(30);
      expect(ap.right.length).toBeGreaterThan(30);
      expect(ap.why.length).toBeGreaterThan(40);
      expect(ccar.domains.map((d) => d.id)).toContain(ap.domain);
    }
  });

  it("covers every domain in the cheat sheet", () => {
    expect(ccar.cheatSheet.length).toBeGreaterThanOrEqual(11);
    const covered = new Set(ccar.cheatSheet.map((e) => e.domain));
    for (const domain of ccar.domains) expect(covered.has(domain.id)).toBe(true);
  });
});
