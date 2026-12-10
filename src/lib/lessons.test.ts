import { describe, expect, it } from "vitest";
import { certifications } from "../data/certifications";
import { DOMAIN_SLUGS, lessonHref, lessonsForDomain, resolveLesson, shortTitle } from "./lessons";

const ccar = certifications.find((c) => c.id === "ccar-f")!;

describe("shortTitle", () => {
  it("cuts at the first preposition", () => {
    expect(shortTitle("Agentic loops for autonomous task execution")).toBe("Agentic Loops");
    expect(shortTitle("Multi-step workflows with enforcement")).toBe("Multi-step Workflows");
    expect(shortTitle("Session state, resumption, and forking")).toBe("Session State, Resumption");
  });

  it("falls back to four words when the cut would leave one", () => {
    expect(shortTitle("Prompts with explicit criteria")).toBe("Prompts with Explicit Criteria");
    expect(shortTitle("Validation and retry loops")).toBe("Validation and Retry Loops");
  });

  it("keeps short titles intact and title-cases them", () => {
    expect(shortTitle("Multi-agent orchestration")).toBe("Multi-agent Orchestration");
    expect(shortTitle("Path-specific rules")).toBe("Path-specific Rules");
  });
});

describe("lesson routes", () => {
  it("gives every objective exactly one slug", () => {
    const all = ccar.domains.flatMap((d) => lessonsForDomain(ccar, d.id));
    expect(all).toHaveLength(ccar.domains.reduce((s, d) => s + d.objectives.length, 0));
    const slugs = all.map((l) => `${l.domainSlug}/${l.slug}`);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("resolves the first lesson of domain 1 like the reference URL", () => {
    const first = lessonsForDomain(ccar, "D1")[0];
    expect(first.domainSlug).toBe("agentic-architecture");
    expect(first.slug).toBe("1-1-agentic-loops");
    const resolved = resolveLesson(ccar, "agentic-architecture", "1-1-agentic-loops");
    expect(resolved?.objective.id).toBe("1.1");
    expect(resolved?.note).toBeDefined();
  });

  it("returns undefined for unknown domains and lessons", () => {
    expect(resolveLesson(ccar, "not-a-domain", "1-1-agentic-loops")).toBeUndefined();
    expect(resolveLesson(ccar, "agentic-architecture", "9-9-nope")).toBeUndefined();
  });

  it("builds a hash-safe href for every objective", () => {
    for (const domain of ccar.domains) {
      for (const objective of domain.objectives) {
        const href = lessonHref(ccar, domain.id, objective);
        expect(href.startsWith(`/c/ccar-f/learn/${DOMAIN_SLUGS[domain.id]}/${objective.id.replace(".", "-")}-`)).toBe(
          true,
        );
        // The href resolves back to the same lesson: /c/ccar-f/learn/<domain>/<lesson>
        const parts = href.split("/");
        const slugDomain = parts[4];
        const slugLesson = parts[5];
        expect(resolveLesson(ccar, slugDomain, slugLesson)?.objective.id).toBe(objective.id);
      }
    }
  });

  it("has a note for every lesson", () => {
    const all = ccar.domains.flatMap((d) => lessonsForDomain(ccar, d.id));
    for (const lesson of all) expect(lesson.note, lesson.objective.id).toBeDefined();
  });
});
