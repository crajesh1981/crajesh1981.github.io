import type { Certification, DomainId, Objective, StudyNote } from "../data/types";

/** URL slugs for the five domains, matching the reference site's shape. */
export const DOMAIN_SLUGS: Record<DomainId, string> = {
  D1: "agentic-architecture",
  D2: "tool-design-mcp",
  D3: "claude-code",
  D4: "prompt-engineering",
  D5: "context-management",
};

const CUT_WORDS = new Set([
  "for",
  "with",
  "and",
  "in",
  "to",
  "of",
  "via",
  "versus",
  "into",
  "across",
  "on",
  "at",
]);

const titleCase = (s: string): string =>
  s
    .split(" ")
    .map((w, i) => {
      const lower = w.toLowerCase();
      if (i > 0 && CUT_WORDS.has(lower)) return lower;
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");

/**
 * A lesson title short enough for a 36px serif line: cut the objective text at
 * the first preposition, falling back to four words when that leaves one.
 */
export function shortTitle(title: string): string {
  const words = title.replace(/\s+/g, " ").trim().split(" ");
  const cutAt = words.findIndex((w) => CUT_WORDS.has(w.toLowerCase()));
  const picked = cutAt > 1 ? words.slice(0, cutAt) : words.slice(0, Math.min(4, words.length));
  return titleCase(picked.join(" ").replace(/[,;:]$/, ""));
}

const slugify = (s: string): string =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

/** e.g. "1-1-agentic-loops" — objective id plus the short title. */
export function lessonSlug(objective: Objective): string {
  return `${objective.id.replace(/\./g, "-")}-${slugify(shortTitle(objective.title))}`;
}

export interface ResolvedLesson {
  domainId: DomainId;
  domainNumber: number;
  domainName: string;
  domainSlug: string;
  objective: Objective;
  note: StudyNote | undefined;
  slug: string;
  title: string;
}

export function domainBySlug(cert: Certification, slug: string): DomainId | undefined {
  const entry = (Object.entries(DOMAIN_SLUGS) as [DomainId, string][]).find(([, s]) => s === slug);
  if (!entry) return undefined;
  return cert.domains.some((d) => d.id === entry[0]) ? entry[0] : undefined;
}

export function resolveLesson(
  cert: Certification,
  domainSlug: string,
  lessonSlugValue: string,
): ResolvedLesson | undefined {
  const domainId = domainBySlug(cert, domainSlug);
  if (!domainId) return undefined;
  const domain = cert.domains.find((d) => d.id === domainId)!;

  for (const objective of domain.objectives) {
    if (lessonSlug(objective) === lessonSlugValue) {
      return {
        domainId,
        domainNumber: domain.number,
        domainName: domain.name,
        domainSlug,
        objective,
        note: cert.notes.find((n) => n.objectiveId === objective.id),
        slug: lessonSlugValue,
        title: shortTitle(objective.title),
      };
    }
  }
  return undefined;
}

export function lessonsForDomain(cert: Certification, domainId: DomainId): ResolvedLesson[] {
  const domain = cert.domains.find((d) => d.id === domainId);
  if (!domain) return [];
  return domain.objectives.map((objective) => ({
    domainId,
    domainNumber: domain.number,
    domainName: domain.name,
    domainSlug: DOMAIN_SLUGS[domainId],
    objective,
    note: cert.notes.find((n) => n.objectiveId === objective.id),
    slug: lessonSlug(objective),
    title: shortTitle(objective.title),
  }));
}

export function lessonHref(cert: Certification, domainId: DomainId, objective: Objective): string {
  return `${cert.route}/learn/${DOMAIN_SLUGS[domainId]}/${lessonSlug(objective)}`;
}
