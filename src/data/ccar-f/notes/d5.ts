import type { StudyNote } from "../../types";

export const d5Notes: StudyNote[] = [
  {
    objectiveId: "5.1",
    title: "Manage conversation context to preserve critical information",
    domainId: "D5",
    tldr: "Preserve decisive facts by structuring context deliberately: pin case-critical details near the prompt start and treat progressive summaries as lossy, not authoritative.",
    keyConcepts: [
      {
        term: "Progressive summarization",
        explanation:
          "Older transcript turns get compressed to save tokens, and each compression pass tends to strip case-specific details such as identifiers, dates, amounts, and exact constraint wording.",
      },
      {
        term: "Lost-in-the-middle effect",
        explanation:
          "Model attention is strongest at the beginning and end of the context window; facts buried in the middle of a long transcript receive measurably weaker attention and can be silently dropped from reasoning.",
      },
      {
        term: "Pinned critical-fact block",
        explanation:
          "A dedicated, clearly labeled section placed near the start of the prompt that holds verbatim, decision-grade facts (IDs, agreed constraints, open commitments) independent of the conversational history.",
      },
      {
        term: "Position management",
        explanation:
          "Deliberate placement of high-value information at attention-favored positions, and re-placement of that information whenever the surrounding context is rewritten or compacted.",
      },
    ],
    mustKnow: [
      "Maintain a dedicated critical-fact block near the prompt start holding exact values (case IDs, deadlines, user constraints, prior commitments) copied verbatim from the conversation.",
      "Update the pinned block by editing it when facts change, not by relying on later chat messages to override earlier text buried in history.",
      "After any summarization or compaction step, re-verify that names, numbers, and statuses survived intact; assume summaries are lossy until checked against the source material.",
      "Separate durable state from conversational filler: only decision-grade information earns a slot in the pinned block, everything else can be summarized freely.",
      "Re-inject pinned facts after compaction because the summarizer optimizes for brevity, not for preserving your chosen critical fields.",
    ],
    commonPitfalls: [
      "Trusting rolling summaries that progressively replace exact values with paraphrases, corrupting identifiers and dates until downstream steps act on wrong data.",
      "Placing critical instructions or facts in the middle of a long prompt where attention is weakest, causing them to be ignored without any visible error.",
    ],
    tradeoffs: [
      {
        scenario: "Long multi-turn session approaching the context limit",
        choose: "Summarize low-stakes history aggressively while keeping the pinned fact block untouched",
        over: "Retaining the full verbatim transcript",
        because: "Token budget buys reasoning quality elsewhere, and lossy compression is harmless exactly where details do not drive decisions",
      },
    ],
    codeOrConfigExample: {
      label: "Prompt skeleton with a pinned critical-fact block",
      body: `SYSTEM:
You are assisting with an insurance claim.

=== CRITICAL FACTS (authoritative, edit-only) ===
claim_id: CLM-88213
policyholder: R. Okafor
incident_date: 2026-03-14
agreed_constraint: no payout discussion until adjuster report arrives
open_commitment: send status update by Friday
================================================

CONVERSATION HISTORY:
[summarized older turns]

CURRENT TURN:
[user message]`,
    },
    furtherReading: [
      {
        title: "Context windows",
        url: "https://docs.claude.com/en/docs/build-with-claude/context-windows",
      },
      {
        title: "Effective context engineering for AI agents",
        url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "5.2",
    title: "Design effective escalation and ambiguity resolution patterns",
    domainId: "D5",
    tldr: "Escalate on defined triggers instead of guessing, honor commitments already made, and resolve policy ambiguity by asking the user rather than silently choosing a match.",
    keyConcepts: [
      {
        term: "Escalation triggers",
        explanation:
          "Predefined conditions that transfer control to a human: the user explicitly asks for one, no applicable policy covers the situation, the same action keeps failing, or user sentiment turns strongly negative.",
      },
      {
        term: "Prior-commitment honoring",
        explanation:
          "Commitments made earlier in the conversation bind later behavior; a new instruction that contradicts them requires explicit user confirmation before the old promise is broken.",
      },
      {
        term: "Disambiguation by inquiry",
        explanation:
          "When several policies match the situation equally well, the correct move is a targeted clarifying question, not an arbitrary pick presented as settled fact.",
      },
    ],
    mustKnow: [
      "Recognize all four escalation trigger classes: explicit user request, policy gap, repeated failure of the same action, and deteriorating sentiment.",
      "When two or more policies apply with equal strength, ask the user which applies; silently selecting one converts an ambiguity you detected into an error the user inherits.",
      "Never abandon a commitment made earlier in the session just because a later instruction makes it inconvenient; surface the conflict and get explicit confirmation first.",
      "Treat repeated identical failures as a stop signal: halt retries, summarize what was attempted, and escalate rather than looping.",
      "Make escalations informative: hand over what was tried, which policies were considered, and why none clearly applied.",
    ],
    commonPitfalls: [
      "Interpreting ambiguity as permission to choose whichever matching policy is easiest to execute, then defending the choice retroactively.",
      "Retry loops with backoff that mask a systemic failure, delaying the human handoff until the user has already lost patience.",
    ],
    tradeoffs: [
      {
        scenario: "Borderline case where a plausible but imperfect policy match exists",
        choose: "Ask one focused disambiguating question",
        over: "Proceeding with the best-guess policy",
        because: "A single round-trip costs seconds, while executing the wrong policy costs trust and often requires manual rollback",
      },
    ],
    furtherReading: [
      {
        title: "Claude Code common workflows",
        url: "https://docs.claude.com/en/docs/claude-code/common-workflows",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "5.3",
    title: "Implement error propagation strategies across multi-agent systems",
    domainId: "D5",
    tldr: "Pass structured, typed error context between agents so downstream consumers can distinguish causes, and never collapse distinct failures into a generic 'no results' message.",
    keyConcepts: [
      {
        term: "Structured error envelope",
        explanation:
          "Errors travel as machine-readable objects carrying status category, affected resource, cause, and remediation hints, so receiving agents can branch programmatically instead of parsing prose.",
      },
      {
        term: "Access-failure versus empty result",
        explanation:
          "'Permission denied', 'resource not found', 'timeout', and 'query matched nothing' are different worlds: treating denied access as an empty dataset leads agents to conclude the data does not exist.",
      },
      {
        term: "Error-swallowing anti-pattern",
        explanation:
          "Catching exceptions and converting them into friendly generic strings destroys the diagnostic signal; the failure becomes invisible to every downstream agent and to the final answer.",
      },
    ],
    mustKnow: [
      "Propagate a consistent error schema across every agent hop: status category, source component, target resource, whether the error is retriable, and a suggested next action.",
      "Preserve the distinction between access failure, empty result, and transient unavailability end to end; each implies a completely different follow-up behavior.",
      "An agent that receives 'no data found' after an access-denied event will confidently assert the record does not exist, turning one bug into a fabricated conclusion.",
      "Surface errors loudly at orchestration level instead of letting intermediate agents absorb them and continue with partial input.",
      "Log the full structured error where humans can inspect it even when the automated path degrades gracefully.",
    ],
    commonPitfalls: [
      "Blanket exception handlers that rewrite every failure mode into 'something went wrong', erasing the difference between bugs, denials, and empty inputs.",
      "Reporting pipeline success because execution completed, while the payload actually carried embedded error text that downstream steps treated as valid data.",
    ],
    tradeoffs: [
      {
        scenario: "Downstream agent needs to proceed despite an upstream failure",
        choose: "Fail fast with a structured error propagated to the orchestrator",
        over: "Returning a default or placeholder value to keep the pipeline moving",
        because: "Placeholder-driven continuation produces confident answers built on missing evidence, which is far harder to detect than an explicit failure",
      },
    ],
    codeOrConfigExample: {
      label: "Structured error envelope passed between agents",
      body: `{
  "ok": false,
  "error": {
    "category": "ACCESS_DENIED",
    "source": "claims-db-reader",
    "resource": "claims/CLM-88213",
    "retriable": false,
    "hint": "request claims-ro scope or escalate to admin"
  }
}

{
  "ok": true,
  "data": [],
  "meta": { "category": "EMPTY_RESULT", "query": "claims?state=open" }
}`,
    },
    furtherReading: [
      {
        title: "Claude Code sub-agents",
        url: "https://docs.claude.com/en/docs/claude-code/sub-agents",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "5.4",
    title: "Manage context effectively in large codebase exploration",
    domainId: "D5",
    tldr: "Treat long exploration sessions as stateful work: offload findings to scratchpad files, delegate isolated lookups to subagents, checkpoint a recovery manifest, and compact at milestones.",
    keyConcepts: [
      {
        term: "Context degradation over long sessions",
        explanation:
          "As tool calls and file reads accumulate, early findings drift out of effective attention or get compressed away, so conclusions drawn late in a session can silently ignore evidence gathered early.",
      },
      {
        term: "Scratchpad files",
        explanation:
          "Externalizing working notes, hypotheses, and discovered facts into files on disk keeps them retrievable regardless of what remains inside the model's context window.",
      },
      {
        term: "Delegated isolated searches",
        explanation:
          "Subagents perform wide, noisy exploration in their own context and return only distilled conclusions, keeping the parent session's window lean.",
      },
      {
        term: "Crash-recovery manifest",
        explanation:
          "A persisted checklist recording the goal, what has been ruled out, current hypothesis, and next steps, allowing a fresh session to resume without redoing the investigation.",
      },
      {
        term: "/compact timing",
        explanation:
          "Running summarization at natural task boundaries preserves coherent narrative, whereas waiting until the hard token limit forces a mid-reasoning cut.",
      },
    ],
    mustKnow: [
      "Expect quality decay in very long sessions: earlier observations become unreliable memory, so important conclusions belong in files, not only in the transcript.",
      "Write findings to a scratchpad as they are discovered; the scratchpad, not the conversation, is the durable record of the investigation.",
      "Use subagents for breadth-first lookups (find usages, map modules, locate configs) and have them return short summaries instead of raw dumps flooding the parent context.",
      "Maintain a manifest with goal, completed checks, open questions, and next actions so a crashed or restarted session resumes cheaply.",
      "Invoke /compact at logical checkpoints between subtasks rather than reactively at the context ceiling.",
    ],
    commonPitfalls: [
      "Compacting in the middle of a delicate debugging thread, losing the hypothesis trail and forcing contradictory re-exploration.",
      "Letting subagent output stream fully into the parent session, recreating the same context bloat the delegation was meant to avoid.",
    ],
    tradeoffs: [
      {
        scenario: "Broad question like 'where is auth enforced?' across a large repo",
        choose: "Delegate to a subagent that returns a distilled answer",
        over: "Grep-and-read loops performed directly in the main session",
        because: "The direct approach spends scarce parent context on irrelevant file contents the question never needed",
      },
    ],
    codeOrConfigExample: {
      label: "Crash-recovery manifest kept in a scratchpad file",
      body: `# EXPLORATION MANIFEST
goal: locate all authorization checks for invoice export
ruled_out:
  - middleware/auth.ts (session only, no RBAC)
  - invoices/routes.ts (no guard found)
current_hypothesis: policy gate lives in services/export/policy.ts
next_steps:
  - read services/export/policy.ts
  - grep for requirePermission( callers
notes_file: ./scratchpad/auth-notes.md`,
    },
    furtherReading: [
      {
        title: "Claude Code common workflows",
        url: "https://docs.claude.com/en/docs/claude-code/common-workflows",
      },
      {
        title: "Claude Code sub-agents",
        url: "https://docs.claude.com/en/docs/claude-code/sub-agents",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "5.5",
    title: "Design human review workflows and confidence calibration",
    domainId: "D5",
    tldr: "Route work to human reviewers using field-level confidence thresholds and stratified sampling, because healthy aggregate accuracy routinely hides serious regressions in narrow slices.",
    keyConcepts: [
      {
        term: "Aggregate metrics hiding regressions",
        explanation:
          "A stable 95 percent overall accuracy can conceal one category collapsing from excellent to terrible while other categories improve, so averages alone cannot steer review effort.",
      },
      {
        term: "Stratified sampling",
        explanation:
          "Review samples drawn proportionally from defined strata such as document category, difficulty band, or recent change class, guaranteeing every slice stays observable.",
      },
      {
        term: "Field-level confidence thresholds",
        explanation:
          "Confidence scored per extracted field rather than per record, so only the individual weak fields queue for human verification while strong fields flow through automatically.",
      },
      {
        term: "Calibration loop",
        explanation:
          "Thresholds are tuned against observed reviewer-confirmed error rates and revisited as distributions drift, keeping 'low confidence' meaningfully correlated with 'actually wrong'.",
      },
    ],
    mustKnow: [
      "Overall accuracy is a summary, not a safety guarantee; segment metrics by category before deciding how much review a workflow needs.",
      "Draw review samples stratified across meaningful slices instead of uniformly at random, or rare-but-critical regressions stay invisible.",
      "Set confidence thresholds at field granularity and route only the failing fields to reviewers, not entire records, to keep human effort proportional to actual risk.",
      "Recalibrate thresholds periodically using confirmed-error feedback, because raw confidence scores shift as models and inputs change.",
      "Track review-queue composition over time; a queue filling with one document type is itself a regression signal worth investigating.",
    ],
    commonPitfalls: [
      "Uniform random sampling that misses a small document class whose accuracy quietly dropped to near zero behind a flat aggregate score.",
      "Record-level routing that sends confident fields back through human review because one unrelated field was uncertain, inflating cost and desensitizing reviewers.",
    ],
    tradeoffs: [
      {
        scenario: "Extraction pipeline processing mixed document types at scale",
        choose: "Field-level thresholds with stratified spot-checks",
        over: "Whole-record review gated on a single average confidence score",
        because: "It concentrates scarce human attention on the exact predictions likely wrong while preserving coverage of every population slice",
      },
    ],
    furtherReading: [
      {
        title: "Claude Code hooks",
        url: "https://docs.claude.com/en/docs/claude-code/hooks",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "5.6",
    title: "Preserve information provenance and handle uncertainty in synthesis",
    domainId: "D5",
    tldr: "Map every synthesized claim back to its source, annotate disagreements instead of averaging them away, respect the temporal validity of facts, and express genuine uncertainty in words rather than manufacturing false certainty.",
    keyConcepts: [
      {
        term: "Claim-to-source mapping",
        explanation:
          "Provenance attaches at the granularity of individual assertions, so each statement in a synthesis carries a pointer to the specific passage that supports it, not merely to a document consulted.",
      },
      {
        term: "Conflict annotation",
        explanation:
          "When retrieved sources disagree, the synthesis presents each version with its attribution; blending conflicting figures into one number fabricates a consensus nobody stated.",
      },
      {
        term: "Temporal validity",
        explanation:
          "Facts carry validity windows: versions, prices, and policy terms hold as-of a date, and a source's freshness determines whether its claim still binds.",
      },
      {
        term: "Uncertainty language",
        explanation:
          "Hedged phrasing such as 'sources indicate' or 'unverified' is reserved for genuinely unsupported statements, signaling epistemic state instead of performing confidence.",
      },
    ],
    mustKnow: [
      "Attach provenance per claim, because a document-level citation can hide that half the paragraph came from somewhere else or nowhere.",
      "Surface conflicting sources side by side with their attributions; resolution belongs to the reader or an explicit rule, not to silent averaging.",
      "Check temporal validity before reusing stored facts: a correct statement retrieved from stale material can still produce a wrong answer today.",
      "Use explicit uncertainty phrasing when evidence is thin, and never let stylistic hedging appear on claims that are in fact fully sourced.",
      "Report absent evidence as unknown rather than filling gaps with plausible-sounding inference presented as retrieved fact.",
    ],
    commonPitfalls: [
      "Reconciling two conflicting numbers into a single midpoint figure, producing an authoritative-looking answer no source ever contained.",
      "Presenting model recall from training data as if it were freshly retrieved, with no distinction drawn between cited evidence and background knowledge.",
    ],
    tradeoffs: [
      {
        scenario: "Synthesis drawing on multiple partially overlapping documents",
        choose: "Claim-level citations with explicit conflict callouts",
        over: "A single consolidated narrative citing documents collectively",
        because: "Per-claim traceability lets readers audit contested points directly, while collective citation launders disagreement into apparent agreement",
      },
    ],
    furtherReading: [
      {
        title: "Context windows",
        url: "https://docs.claude.com/en/docs/build-with-claude/context-windows",
      },
    ],
    lastVerified: "2026-08",
  },
];
