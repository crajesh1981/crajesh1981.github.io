import type { AntiPattern, CheatEntry, ExamScenario, ExamSpec } from "../types";

/**
 * Exam facts for CCAR-F (Claude Certified Architect - Foundations), the
 * credential also published as CCA-F. Figures follow the public exam guide:
 * 60 questions, 120 minutes, scaled 100-1000 with 720 to pass, and four of six
 * scenarios drawn at random at exam time.
 */
export const ccarFExam: ExamSpec = {
  questionCount: 60,
  minutes: 120,
  passingScore: 720,
  scoreMin: 100,
  scoreMax: 1000,
  passPercentage: 72,
  format: "Multiple choice, one correct answer, scenario-anchored",
  scenariosShown: 4,
  scenariosTotal: 6,
};

export const ccarFScenarios: ExamScenario[] = [
  {
    id: "sc-support",
    number: 1,
    title: "Customer Support Resolution Agent",
    description:
      "A support agent built on the Claude Agent SDK with MCP tools for customer lookup, order lookup, refunds, and human escalation. The target is 80%+ first-contact resolution without a wrong refund ever shipping.",
    domains: ["D1", "D2", "D5"],
  },
  {
    id: "sc-codegen",
    number: 2,
    title: "Code Generation with Claude Code",
    description:
      "Using Claude Code for generation, refactoring, debugging, and documentation across a real repository, with CLAUDE.md configuration, custom slash commands, and plan mode for risky changes.",
    domains: ["D3", "D5"],
  },
  {
    id: "sc-research",
    number: 3,
    title: "Multi-Agent Research System",
    description:
      "A coordinator delegating to specialist subagents for web search, document analysis, and synthesis to produce a cited report, where sources disagree and some claims must be flagged rather than resolved.",
    domains: ["D1", "D2", "D5"],
  },
  {
    id: "sc-devtools",
    number: 4,
    title: "Developer Productivity Tools",
    description:
      "An agent that helps engineers explore unfamiliar codebases, understand legacy systems, and automate repetitive tasks using built-in tools plus MCP servers.",
    domains: ["D1", "D2", "D3"],
  },
  {
    id: "sc-cicd",
    number: 5,
    title: "Claude Code in CI/CD",
    description:
      "Claude Code wired into pipelines for automated review, test generation, and PR feedback, where the design pressure is minimising false positives so developers keep trusting the signal.",
    domains: ["D3", "D4"],
  },
  {
    id: "sc-extraction",
    number: 6,
    title: "Structured Data Extraction",
    description:
      "Pulling structured records out of unstructured documents, validating against JSON schemas, and handling malformed and ambiguous documents with bounded retry loops.",
    domains: ["D4", "D5"],
  },
];

/**
 * The seven canonical wrong answers. Every one is architecturally plausible,
 * which is exactly why the exam reuses them.
 */
export const ccarFAntiPatterns: AntiPattern[] = [
  {
    id: "ap-1",
    domain: "D1",
    title: "Terminating the loop on prose",
    wrong: "Parse the assistant's text for \"DONE\" or \"finished\" and stop the agentic loop when it appears.",
    right: "Branch on the machine-readable stop_reason: continue on \"tool_use\", stop on \"end_turn\", and handle \"max_tokens\" explicitly.",
    why: "Natural language is neither exhaustive nor stable. The stop_reason field is the protocol's own state signal, so prose parsing turns a deterministic state machine into a probabilistic guess — and models sometimes write \"done with step 1\" mid-task.",
  },
  {
    id: "ap-2",
    domain: "D1",
    title: "Enforcing policy with prompt instructions",
    wrong: "Put \"never issue refunds above $500\" in the system prompt and treat compliance as solved.",
    right: "Intercept the tool call in a hook (or a prerequisite gate) and block it in code before execution.",
    why: "Prompts guide; code enforces. Instructions carry a non-zero failure rate that compounds over thousands of turns and adversarial inputs. Any requirement phrased as \"must never\" belongs in an interception point the model cannot talk its way past.",
  },
  {
    id: "ap-3",
    domain: "D1",
    title: "Hub-and-spoke violated",
    wrong: "Let specialist subagents message each other directly so they can \"coordinate faster\".",
    right: "Route all inter-subagent communication through the coordinator, which owns decomposition, aggregation, and error handling.",
    why: "Peer-to-peer traffic destroys the audit trail, makes failures unattributable, and leaks context that was supposed to stay isolated. Hub-and-spoke keeps one place that knows the whole plan.",
  },
  {
    id: "ap-4",
    domain: "D2",
    title: "One generic retry for every error",
    wrong: "Wrap all tool calls in retry-with-backoff regardless of why they failed.",
    right: "Categorise the error first: retry transient failures, return validation errors to the model for a corrected call, escalate business and permission failures to a human or an alternate path.",
    why: "Retrying a permission denial or a policy rejection just burns budget and time and can look like an attack. The structured error contract — errorCategory plus isRetryable — exists so the caller can branch instead of hoping.",
  },
  {
    id: "ap-5",
    domain: "D2",
    title: "Every agent gets every tool",
    wrong: "Attach the full MCP tool surface to each agent so nothing is ever missing.",
    right: "Scope tools per agent to the minimum the role needs, and use tool_choice deliberately.",
    why: "A bloated toolset degrades selection accuracy, widens the blast radius of a mistake, and makes each description compete with dozens of near-neighbours. A refund agent does not need document search.",
  },
  {
    id: "ap-6",
    domain: "D4",
    title: "Self-review as quality control",
    wrong: "Ask the same instance, in the same context, to review the output it just produced.",
    right: "Run a fresh instance with no stake in the first answer, or split per-file and integration passes across independent runs.",
    why: "An instance reviewing its own work re-reads its own reasoning and inherits the same blind spot. Independence, not effort, is what catches the error.",
  },
  {
    id: "ap-7",
    domain: "D5",
    title: "Aggregate accuracy that hides dead fields",
    wrong: "Report 96% field accuracy and ship, because the average looks excellent.",
    right: "Track per-field accuracy and confidence, and review the fields that are actually failing — a rare field can be wrong every time and barely move the average.",
    why: "Averages mask systematic failure on low-frequency fields, which are often the highest-value ones (a total, an identifier, a date). Calibration has to be measured where the decisions are made.",
  },
];

export const ccarFCheatSheet: CheatEntry[] = [
  {
    id: "cs-1",
    domain: "D1",
    title: "stop_reason controls the loop",
    summary:
      "Continue while stop_reason is \"tool_use\": execute the tools, append the assistant turn and the tool_result blocks, call again. Exit on \"end_turn\". Treat \"max_tokens\" as truncation to handle, not completion.",
    code: `while (true) {
  const res = await client.messages.create({ model, tools, messages });
  messages.push({ role: "assistant", content: res.content });

  if (res.stop_reason === "end_turn") break;
  if (res.stop_reason === "max_tokens") { /* continue or summarise */ }
  if (res.stop_reason !== "tool_use") break;

  const results = await runTools(res.content);
  messages.push({ role: "user", content: results });
  if (++iterations >= MAX_ITERATIONS) break;
}`,
  },
  {
    id: "cs-2",
    domain: "D1",
    title: "Hub-and-spoke, isolated context",
    summary:
      "The coordinator owns decomposition, delegation, aggregation, and error routing. Subagents receive an explicitly-written brief — they cannot see the parent's conversation — and never talk to each other.",
  },
  {
    id: "cs-3",
    domain: "D1",
    title: "Hooks are the guarantee",
    summary:
      "PostToolUse hooks normalise data between calls and block policy violations before execution. Use hooks wherever the requirement is \"must never\" — prompts only guide.",
    code: `hooks: {
  PostToolUse: [{
    matcher: "process_refund",
    handler: async ({ toolInput }) => {
      if (toolInput.amount > 500) throw new PolicyError("refund cap exceeded");
      return { ...toolInput, currency: normalise(toolInput.currency) };
    },
  }],
}`,
  },
  {
    id: "cs-4",
    domain: "D1",
    title: "Resume vs fork",
    summary:
      "Resume continues a named session when prior context still holds — and you must state which files changed since. Fork branches from a shared baseline to explore divergent approaches without contaminating either session.",
  },
  {
    id: "cs-5",
    domain: "D2",
    title: "Descriptions are the selection mechanism",
    summary:
      "The model picks tools from descriptions alone. Name the action, state when to use it and when not to, and remove overlaps — two tools that both sound right will be chosen at random.",
  },
  {
    id: "cs-6",
    domain: "D2",
    title: "Structured MCP errors",
    summary:
      "Return isError with errorCategory (transient | validation | business | permission) and isRetryable. Retry transient, feed validation back to the model, escalate business and permission.",
    code: `return {
  isError: true,
  errorCategory: "transient",
  isRetryable: true,
  message: "Order service timed out after 3s; safe to retry.",
  retryAfterMs: 1500,
};`,
  },
  {
    id: "cs-7",
    domain: "D2",
    title: "tool_choice modes",
    summary:
      "auto lets the model decide, any forces some tool, and a forced {\"type\":\"tool\",\"name\":...} pins one tool. Force the tool for schema-enforced extraction; leave auto for exploration.",
  },
  {
    id: "cs-8",
    domain: "D3",
    title: "CLAUDE.md hierarchy",
    summary:
      "User-level ~/.claude/CLAUDE.md holds personal preferences, the project ./CLAUDE.md holds team conventions, and directory-level files scope to a subtree. Compose with @import and .claude/rules/ rather than one giant file.",
  },
  {
    id: "cs-9",
    domain: "D3",
    title: "Skills and commands carry scope",
    summary:
      "Project .claude/commands and .claude/skills are shared via git; user scope is personal. SKILL.md frontmatter sets context: fork for isolation, allowed-tools for a scoped toolset, argument-hint for usage.",
  },
  {
    id: "cs-10",
    domain: "D3",
    title: "Plan mode is a blast-radius gate",
    summary:
      "Plan first for multi-file changes, migrations, and anything touching production config. Go direct for a single-file, well-understood edit. The cost of planning is trivial next to an unreviewed refactor.",
  },
  {
    id: "cs-11",
    domain: "D3",
    title: "Headless CI invocation",
    summary:
      "claude -p \"...\" --output-format json --json-schema schema.json gives machine-readable output in pipelines. Keep the review session isolated from any developer session so findings are reproducible.",
  },
  {
    id: "cs-12",
    domain: "D4",
    title: "Criteria beat adjectives",
    summary:
      "\"Review carefully\" is unfalsifiable. \"Flag a finding only when the change introduces a new nullable dereference, quoting file:line\" is checkable — and it is what moves precision.",
  },
  {
    id: "cs-13",
    domain: "D4",
    title: "Schema-enforced extraction",
    summary:
      "Use a tool with a JSON schema and a forced tool_choice rather than asking for JSON in prose. Mark genuinely-unknown fields nullable, enumerate categories, and keep required fields to what the document always contains.",
  },
  {
    id: "cs-14",
    domain: "D4",
    title: "Retry with feedback, then stop",
    summary:
      "On a validation failure, re-prompt with the specific schema violation appended. Cap the attempts — if the same violation repeats, the document or the schema is wrong, not the model's luck.",
  },
  {
    id: "cs-15",
    domain: "D5",
    title: "Pin the case facts",
    summary:
      "Progressive summarization erases the details that decide the answer. Keep a durable case-facts block (identifiers, amounts, dates, commitments) outside the summarized history and re-inject it every turn.",
  },
  {
    id: "cs-16",
    domain: "D5",
    title: "Failures must propagate as failures",
    summary:
      "An access failure is not an empty result. Return structured error context — what was attempted, which source failed, what is unknown — and never let a synthesis step read a failed lookup as \"nothing found\".",
  },
];
