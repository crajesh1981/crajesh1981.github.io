/**
 * Shared content model for the certifications hub.
 *
 * Every certification lives in `src/data/<cert>/` and is registered in
 * `src/data/certifications.ts`. Nothing here is specific to CCAR-F, so a new
 * certification only needs its own data folder plus one registry entry.
 */

export type DomainId = "D1" | "D2" | "D3" | "D4" | "D5";

/** Question difficulty buckets shown in the practice filters. */
export type Difficulty = "EASY" | "MEDIUM" | "HARD" | "EXAM_READY";

export type QuestionType = "SINGLE_CHOICE" | "MULTIPLE_RESPONSE";

export interface Objective {
  /** Dotted objective code, e.g. "1.4". */
  id: string;
  domainId: DomainId;
  title: string;
  summary: string;
}

export interface Domain {
  id: DomainId;
  /** 1-5, used for ordering and the "Domain N" labels. */
  number: number;
  name: string;
  /** Two-or-three word label for tight UI (nav chips, table cells). */
  short: string;
  /** Percentage of the exam. All domain weights sum to 100. */
  weight: number;
  blurb: string;
  objectives: Objective[];
}

export interface KeyConcept {
  term: string;
  explanation: string;
}

export interface Tradeoff {
  scenario: string;
  choose: string;
  over: string;
  because: string;
}

export interface Reference {
  title: string;
  url: string;
  sourceType?: string;
}

export interface StudyNote {
  objectiveId: string;
  title: string;
  domainId: DomainId;
  tldr: string;
  keyConcepts: KeyConcept[];
  mustKnow: string[];
  commonPitfalls: string[];
  tradeoffs?: Tradeoff[];
  codeOrConfigExample?: { label: string; body: string };
  furtherReading: Reference[];
  lastVerified: string;
}

export interface QuestionOption {
  key: string;
  text: string;
  correct: boolean;
  /** Optional per-option note carried over from the source bank. */
  explanation?: string;
}

export interface Question {
  id: string;
  domain: DomainId;
  objective: string;
  type: QuestionType;
  difficulty: Difficulty;
  stem: string;
  options: QuestionOption[];
  explanation: string;
  correctRationale?: string;
  /** Per-option rebuttal keyed by option key ("A", "B", ...). */
  whyIncorrect?: Record<string, string>;
  keyConcept: string;
  commonTrap: string;
  scenario?: string;
  decisionType?: string;
  concept?: string;
  references?: Reference[];
  origin?: string;
  sourceBasis?: string;
  createdBy?: string;
  status?: string;
}

export interface ExamScenario {
  id: string;
  number: number;
  title: string;
  description: string;
  /** Domains this scenario draws its questions from. */
  domains: DomainId[];
}

export interface AntiPattern {
  id: string;
  domain: DomainId;
  title: string;
  /** The plausible-but-wrong move the exam expects you to reject. */
  wrong: string;
  /** What to do instead. */
  right: string;
  why: string;
}

export interface CheatEntry {
  id: string;
  domain: DomainId;
  title: string;
  summary: string;
  code?: string;
}

export interface ExamSpec {
  questionCount: number;
  minutes: number;
  passingScore: number;
  scoreMin: number;
  scoreMax: number;
  passPercentage: number;
  format: string;
  scenariosShown: number;
  scenariosTotal: number;
}

export interface StudyProgressSummary {
  answered: number;
  correct: number;
  accuracy: number;
  byDomain: Record<string, { answered: number; correct: number; accuracy: number }>;
}

export interface Certification {
  id: string;
  /** Public certification code, e.g. CCAR-F. */
  code: string;
  name: string;
  issuer: string;
  /**
   * Credential family the nav groups under, e.g. "Claude". Several
   * certifications share a family (CCAR-F, CCAO-F, ...) and are listed as
   * items beneath one heading, so the menu never becomes a flat wall of exams.
   */
  family: string;
  tagline: string;
  status: "live" | "planned";
  /** Base hash route, e.g. "/c/ccar-f". */
  route: string;
  exam: ExamSpec;
  domains: Domain[];
  scenarios: ExamScenario[];
  notes: StudyNote[];
  questions: Question[];
  antiPatterns: AntiPattern[];
  cheatSheet: CheatEntry[];
  /** Display order in the nav dropdown. */
  order: number;
}
