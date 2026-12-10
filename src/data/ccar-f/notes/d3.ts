import type { StudyNote } from "../../types";

export const d3Notes: StudyNote[] = [
  {
    objectiveId: "3.1",
    title: "Configure CLAUDE.md hierarchy, scoping, and modular organization",
    domainId: "D3",
    tldr:
      "CLAUDE.md files form a layered memory system: enterprise policy instructions load first, then project-level CLAUDE.md plus untracked CLAUDE.local.md, then user-global ~/.claude/CLAUDE.md, so you scope shared conventions, personal preferences, and org mandates to the right level.",
    keyConcepts: [
      {
        term: "Memory hierarchy",
        explanation:
          "Instructions merge from enterprise/policy memory down through project ./CLAUDE.md and ./CLAUDE.local.md to user ~/.claude/CLAUDE.md, giving progressively broader scopes that coexist rather than override outright.",
      },
      {
        term: "Project vs local scoping",
        explanation:
          "./CLAUDE.md is checked into version control for team-wide conventions, while ./CLAUDE.local.md stays out of the repo (auto-gitignored) for machine- or developer-specific settings.",
      },
      {
        term: "@import modularity",
        explanation:
          "An @path/to/file syntax pulls additional markdown into a CLAUDE.md, letting large teams split conventions per topic (style, testing, architecture) instead of maintaining one monolithic file.",
      },
      {
        term: "/memory editing",
        explanation:
          "The /memory command opens available memory files for direct editing, and # prefix entries let Claude Code append quick notes to memory during a session.",
      },
    ],
    mustKnow: [
      "Enterprise/policy memory is managed centrally by the organization and takes precedence for governance-style directives.",
      "Project memory lives at ./CLAUDE.md (shared) and ./CLAUDE.local.md (personal, not committed); both apply only when working inside that directory tree.",
      "User memory at ~/.claude/CLAUDE.md applies across every project for that developer and suits personal style or tooling preferences.",
      "Imports are written as @paths relative to the containing memory file and support recursive imports for deep modular structures.",
      "/memory lists and edits all memory files in scope; launching Claude Code in a subdirectory changes which project memories load.",
      "Keep memory files concise and imperative since their contents consume context window on every request.",
    ],
    commonPitfalls: [
      "Committing CLAUDE.local.md or putting secrets in any CLAUDE.md, leaking personal config or credentials into the repository.",
      "Duplicating the same rule at multiple hierarchy levels, causing conflicting guidance that wastes context and confuses responses.",
      "Writing sprawling essays instead of terse bullet rules, diluting instruction adherence as file size grows.",
    ],
    tradeoffs: [
      {
        scenario: "A convention needed by exactly one developer",
        choose: "~/.claude/CLAUDE.md or CLAUDE.local.md",
        over: "./CLAUDE.md",
        because:
          "personal scope keeps the shared project file lean and avoids polluting teammates' contexts with irrelevant preferences",
      },
    ],
    codeOrConfigExample: {
      label: "Modular project CLAUDE.md with imports",
      body: `# Project Guidelines

## Toolchain
Use pnpm. Run checks with pnpm lint && pnpm typecheck.

## Detailed standards
@docs/claude/style.md
@docs/claude/testing.md
@docs/claude/api-conventions.md

# Quick capture appends here via "# <note>"`,
    },
    furtherReading: [
      {
        title: "Claude Code Memory documentation",
        url: "https://docs.claude.com/en/docs/claude-code/memory",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "3.2",
    title: "Create and configure custom slash commands and skills",
    domainId: "D3",
    tldr:
      "Custom slash commands are markdown prompt templates stored in .claude/commands/*.md with frontmatter for tools and arguments, while Skills are .claude/skills/<name>/SKILL.md directories using progressive disclosure to load richer instructions only when relevant.",
    keyConcepts: [
      {
        term: "Slash command files",
        explanation:
          "Each .md file in .claude/commands becomes an /invoke-able command whose filename names it; project commands are shared via git and user commands under ~/.claude/commands are personal.",
      },
      {
        term: "$ARGUMENTS templating",
        explanation:
          "$ARGUMENTS interpolates everything typed after the command name, and argument-hint frontmatter documents expected inputs for autocomplete hints.",
      },
      {
        term: "allowed-tools frontmatter",
        explanation:
          "YAML frontmatter restricts which tools a command may use, enabling safe automation like Bash(git add:*) without interactive approvals.",
      },
      {
        term: "Dynamic context with ! and @",
        explanation:
          "Lines prefixed with ! run bash inline before the prompt is sent, injecting live output, and @file references pull file contents directly into the expanded prompt.",
      },
      {
        term: "Skills and progressive disclosure",
        explanation:
          "A skill directory holds SKILL.md metadata that Claude scans cheaply and loads fully only when the task matches, keeping base context small while supporting complex multi-file workflows.",
      },
    ],
    mustKnow: [
      "Project slash commands belong in .claude/commands/*.md; nested subdirectories produce namespaced commands like /frontend:review.",
      "argument-hint improves discoverability but does not validate input; $ARGUMENTS receives the raw remainder text.",
      "allowed-tools accepts tool specifiers such as Bash(git log:*), Read, Write, and Grep to pre-authorize exactly what the command needs.",
      "!-prefixed bash execution requires the command to be permitted (via allowed-tools) or it prompts interactively.",
      "Skills use SKILL.md with name/description metadata; the description drives when Claude chooses to activate the skill.",
      "Commands compose well: a command can reference skills or other commands, and both support the same frontmatter model.",
    ],
    commonPitfalls: [
      "Forgetting $ARGUMENTS in the body so user input silently disappears from the executed prompt.",
      "Granting overly broad allowed-tools like unrestricted Bash, defeating the safety purpose of scoped permissions.",
      "Treating skills as always-loaded docs; stuffing everything into SKILL.md metadata bloats context instead of exploiting progressive disclosure.",
    ],
    tradeoffs: [
      {
        scenario: "Reusable parameterized workflow the whole team runs often",
        choose: "Custom slash command",
        over: "Skill",
        because:
          "commands give deterministic explicit invocation with argument templating, while skills suit implicit context-sensitive guidance loaded on demand",
      },
    ],
    codeOrConfigExample: {
      label: ".claude/commands/release-notes.md with frontmatter",
      body: `---
allowed-tools: Bash(git log:*), Bash(git diff:*), Read
argument-hint: [since-tag]
description: Draft release notes from recent commits
---

Review commits since tag \`$ARGUMENTS\`:

!git log --oneline "$ARGUMENTS"..HEAD

Summarize user-facing changes grouped by Added / Fixed / Breaking.
Reference details from @package.json when mentioning versions.`,
    },
    furtherReading: [
      {
        title: "Claude Code Slash commands",
        url: "https://docs.claude.com/en/docs/claude-code/slash-commands",
      },
      {
        title: "Claude Code Skills",
        url: "https://docs.claude.com/en/docs/claude-code/skills",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "3.3",
    title: "Apply path-specific rules for conditional convention loading",
    domainId: "D3",
    tldr:
      "Memory files can declare paths globs in YAML frontmatter so their conventions load only when Claude touches matching files, keeping global context lean while enforcing per-area standards like frontend versus backend rules.",
    keyConcepts: [
      {
        term: "Conditional loading",
        explanation:
          "Instead of loading every convention always, path-scoped instructions enter context only when relevant files match, reducing token spend and noise.",
      },
      {
        term: "Glob patterns",
        explanation:
          "Frontmatter paths accept glob patterns (e.g. src/components/**, *.test.ts) evaluated against the files Claude reads or edits during the session.",
      },
      {
        term: "Scoped convention sets",
        explanation:
          "Separate memory fragments can carry distinct rules per subsystem—React component rules, API handler rules, migration rules—activated independently by path.",
      },
    ],
    mustKnow: [
      "The paths key sits in YAML frontmatter delimited by --- at the top of the markdown file.",
      "Multiple glob entries are allowed; the file applies if any pattern matches the touched file.",
      "Path-specific rules complement the hierarchy—they still respect enterprise/project/user layering and imports.",
      "Use them for high-detail, low-relevance-everywhere guidance: naming schemes, framework idioms, lint exceptions.",
      "Universal rules (build commands, commit etiquette) belong in unconditional memory, not behind paths gates.",
      "Overlapping patterns across files merge; keep rule ownership disjoint to prevent contradictions.",
    ],
    commonPitfalls: [
      "Writing globs too narrowly (missing subdirectories) so rules never trigger when expected.",
      "Hiding critical build/test instructions behind a paths filter, leaving Claude without them for unrelated tasks that still need them.",
      "Conflicting conventions in overlapping path scopes producing inconsistent output depending on which file was touched first.",
    ],
    tradeoffs: [
      {
        scenario: "Repo with sharply different frontend/backend stacks",
        choose: "Path-gated memory fragments",
        over: "One large unconditional CLAUDE.md",
        because:
          "each task loads only the applicable stack's rules, improving relevance and conserving context",
      },
    ],
    codeOrConfigExample: {
      label: "Path-scoped memory fragment with globs",
      body: `---
paths:
  - src/components/**/*.tsx
  - src/hooks/**/*.ts
---

# Frontend Conventions
- Prefer function components; no default React import.
- Co-locate tests as ComponentName.test.tsx.
- Use cn() helper for conditional class merging.`,
    },
    furtherReading: [
      {
        title: "Claude Code Memory documentation",
        url: "https://docs.claude.com/en/docs/claude-code/memory",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "3.4",
    title: "Determine when to use plan mode versus direct execution",
    domainId: "D3",
    tldr:
      "Plan mode (Shift+Tab twice) makes Claude read and propose before writing anything, fitting complex features, refactors, and unknowns, while direct execution fits small, well-specified tasks where exploration overhead outweighs risk.",
    keyConcepts: [
      {
        term: "Plan mode behavior",
        explanation:
          "Claude investigates the codebase read-only and presents an implementation plan for approval before making any edits, surfacing assumptions early.",
      },
      {
        term: "Activation",
        explanation:
          "Toggle plan mode by pressing Shift+Tab twice (cycling permission modes) or starting a session in plan-first workflows.",
      },
      {
        term: "Direct execution",
        explanation:
          "Default mode where Claude acts immediately within permission rules—ideal for trivial fixes, formatting, and clearly scoped requests.",
      },
      {
        term: "Risk-based selection",
        explanation:
          "Choose planning proportionally to blast radius: broad refactors, unfamiliar modules, and architectural choices merit plans; one-line bugfixes do not.",
      },
    ],
    mustKnow: [
      "In plan mode Claude cannot edit files or run mutating commands—it explores, asks questions, and drafts steps.",
      "Plans are editable conversations: refine requirements in dialogue, then approve to switch into execution.",
      "Complex tasks benefit from plan mode's discovery phase revealing hidden dependencies before code changes.",
      "Small mechanical tasks suffer from plan overhead—approval round-trips slow simple work without adding safety.",
      "Permission modes cycle with Shift+Tab: default auto-accept and plan behaviors differ per environment setup.",
      "Headless runs replace interactive mode choice with explicit flags and permission configuration.",
    ],
    commonPitfalls: [
      "Using plan mode for trivial changes and drowning in ceremony, or skipping it for risky migrations and discovering breakage after edits land.",
      "Approving a vague plan without verifying file paths and edge cases, then fighting course corrections mid-execution.",
    ],
    tradeoffs: [
      {
        scenario: "Multi-service refactor touching shared types",
        choose: "Plan mode",
        over: "Direct execution",
        because:
          "read-only investigation first prevents cascading wrong edits and produces an auditable change strategy",
      },
    ],
    furtherReading: [
      {
        title: "Common workflows: plan mode",
        url: "https://docs.claude.com/en/docs/claude-code/common-workflows",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "3.5",
    title: "Apply iterative refinement techniques",
    domainId: "D3",
    tldr:
      "Improve outputs through tight feedback loops: supply concrete input/output examples, iterate test-first, interview Claude for clarifying questions up front, and sequence fixes so independent issues run parallel while dependent ones stay ordered.",
    keyConcepts: [
      {
        term: "Example-driven prompting",
        explanation:
          "Giving one or more input/output pairs anchors format and behavior far better than abstract descriptions, letting Claude infer precise expectations.",
      },
      {
        term: "Test-driven iteration",
        explanation:
          "Ask Claude to write failing tests first, confirm they fail, implement until green, then refactor—using the suite as an objective refinement signal each loop.",
      },
      {
        term: "Interview pattern",
        explanation:
          "Before coding, instruct Claude to interview you—asking clarifying questions about ambiguous requirements—so gaps surface before implementation rather than after review.",
      },
      {
        term: "Sequential vs parallel fixes",
        explanation:
          "Independent defects can be dispatched simultaneously (separate sessions/subagents), but interdependent fixes must be chained sequentially to avoid merge conflicts and compounding errors.",
      },
    ],
    mustKnow: [
      "Examples beat adjectives: show exact desired output shape, error message wording, or JSON structure rather than describing it loosely.",
      "TDD with Claude works best when you verify tests fail for the right reason before allowing implementation.",
      "The interview pattern converts vague briefs into specs; answer tersely and let Claude restate the plan afterward.",
      "Course-correct early and cheaply—press Escape, refine the instruction, and retry rather than accepting a wrong direction.",
      "Parallelize across independent files/features using separate Claude sessions or subagents; serialize changes sharing state or interfaces.",
      "Commit working checkpoints between refinement rounds so regressions have clear rollback points.",
    ],
    commonPitfalls: [
      "Stacking many corrections in one giant follow-up message instead of iterating incrementally, muddying which change caused which effect.",
      "Running dependent fixes in parallel branches, producing conflicts and double-implemented logic that must be untangled manually.",
      "Skipping the failing-test verification step, so tests that pass vacuously mask missing functionality.",
    ],
    tradeoffs: [
      {
        scenario: "Five unrelated lint violations across distinct modules",
        choose: "Parallel sessions per fix",
        over: "One sequential pass",
        because:
          "independent changes don't share state, so concurrent loops finish faster without interference",
      },
    ],
    furtherReading: [
      {
        title: "Claude Code best practices",
        url: "https://www.anthropic.com/engineering/claude-code-best-practices",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "3.6",
    title: "Integrate Claude Code into CI/CD pipelines",
    domainId: "D3",
    tldr:
      "Run Claude Code headlessly with claude -p for automation: select json or stream-json output formats, enforce structured results via --json-schema, pin versions and isolate review sessions, and wire it into GitHub Actions for PR review and maintenance bots.",
    keyConcepts: [
      {
        term: "Headless mode",
        explanation:
          "`claude -p \"prompt\"` executes non-interactively and exits when done, making Claude scriptable inside CI jobs, cron tasks, and build hooks.",
      },
      {
        term: "Machine-readable output",
        explanation:
          "--output-format json returns a single result object while stream-json emits incremental events, letting pipelines parse progress and results programmatically.",
      },
      {
        term: "--json-schema structured output",
        explanation:
          "Supplying a JSON Schema forces the final response into a validated structure, ideal for downstream tooling consuming findings arrays or verdict fields.",
      },
      {
        term: "Pinned, isolated review sessions",
        explanation:
          "Pin the Claude Code version in CI for reproducibility and grant least-privilege permissions; review sessions should run against isolated checkouts to avoid cross-contamination.",
      },
      {
        term: "GitHub Actions integration",
        explanation:
          "Anthropic's claude-code-action reacts to @claude mentions in issues/PRs and supports scheduled automation using secrets like ANTHROPIC_API_KEY or an OAuth token.",
      },
    ],
    mustKnow: [
      "CI needs non-interactive auth: set ANTHROPIC_API_KEY as a pipeline secret (or use supported token flows), never hardcode keys.",
      "-p/--print enables headless operation; combine with --output-format stream-json to stream intermediate events for long jobs.",
      "--json-schema guarantees parseable structured output—define enums for verdicts to make gating decisions deterministic.",
      "Restrict CI permissions explicitly (allowedTools or settings) so automated runs cannot execute destructive commands.",
      "Pin the CLI version in your workflow to survive breaking releases and keep builds reproducible.",
      "Typical automations: PR review comments, issue triage labels, dependency upgrade PR generation, doc freshness checks.",
    ],
    commonPitfalls: [
      "Parsing human-format text instead of requesting json output, yielding brittle regex-based pipelines.",
      "Running CI with full interactive-equivalent permissions, exposing the pipeline to unintended writes or network actions.",
      "Floating latest-version installs causing sudden failures when upstream releases change behavior mid-release-cycle.",
    ],
    tradeoffs: [
      {
        scenario: "Long-running audit emitting progressive logs plus final verdict",
        choose: "stream-json output",
        over: "single json blob",
        because:
          "incremental events enable live dashboards and earlier failure detection while retaining a machine-readable tail result",
      },
    ],
    codeOrConfigExample: {
      label: "Headless CI invocation with structured output",
      body: `ANTHROPIC_API_KEY="\${{ secrets.ANTHROPIC_API_KEY }}" \\
  claude -p "Audit src/auth for hardcoded secrets. Return findings." \\
  --output-format json \\
  --json-schema '{
    "type": "object",
    "properties": {
      "verdict": { "enum": ["pass", "fail"] },
      "findings": {
        "type": "array",
        "items": {
          "type": "object",
          "properties": {
            "file": { "type": "string" },
            "line": { "type": "number" },
            "severity": { "enum": ["low", "medium", "high"] }
          },
          "required": ["file", "severity"]
        }
      }
    },
    "required": ["verdict", "findings"]
  }' > audit-result.json`,
    },
    furtherReading: [
      {
        title: "Claude Code CI/CD guide",
        url: "https://docs.claude.com/en/docs/claude-code/ci-cd",
      },
      {
        title: "Claude Code CLI reference",
        url: "https://docs.claude.com/en/docs/claude-code/cli-reference",
      },
    ],
    lastVerified: "2026-08",
  },
];
