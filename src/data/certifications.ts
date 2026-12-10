import type { Certification } from "./types";
import { ccarFDomains } from "./ccar-f/domains";
import { ccarFAntiPatterns, ccarFCheatSheet, ccarFExam, ccarFScenarios } from "./ccar-f/exam";
import { ccarFNotes } from "./ccar-f/notes";
import { ccarFQuestions } from "./ccar-f/questions";

/**
 * The certification registry.
 *
 * Adding a certification is two steps: create `src/data/<id>/` exporting the
 * same shapes, then append one object here. The nav dropdown, hub cards,
 * routes, quiz filters and progress tracking all derive from this array.
 */
export const certifications: Certification[] = [
  {
    id: "ccar-f",
    code: "CCAR-F",
    name: "Claude Certified Architect — Foundations",
    issuer: "Anthropic",
    tagline:
      "Architect production-grade Claude systems: agentic loops, multi-agent orchestration, tool design, Claude Code configuration, prompt engineering, and context management.",
    status: "live",
    route: "/c/ccar-f",
    exam: ccarFExam,
    domains: ccarFDomains,
    scenarios: ccarFScenarios,
    notes: ccarFNotes,
    questions: ccarFQuestions,
    antiPatterns: ccarFAntiPatterns,
    cheatSheet: ccarFCheatSheet,
    order: 1,
  },
];

export const certById = (id: string): Certification | undefined =>
  certifications.find((c) => c.id === id);

export const liveCertifications = (): Certification[] =>
  certifications.filter((c) => c.status === "live").sort((a, b) => a.order - b.order);
