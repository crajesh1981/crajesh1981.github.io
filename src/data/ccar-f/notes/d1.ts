import type { StudyNote } from "../../types";

export const d1Notes: StudyNote[] = [
  {
    objectiveId: "1.1",
    title: "Design and implement agentic loops for autonomous task execution",
    domainId: "D1",
    tldr: "An agent is a model running tools in a loop until the task finishes. The core control signal is the API stop_reason, not prose in the response: loop while stop_reason indicates tool use, feed each tool result back as a user message, and exit on end_turn, max_tokens, or refusal.",
    keyConcepts: [
      {
        term: "Agentic loop",
        explanation:
          "A while loop that sends the conversation (including accumulated tool results) to the model, executes any requested tool calls, appends their outputs, and repeats until the model returns a terminal stop_reason such as end_turn.",
      },
      {
        term: "stop_reason",
        explanation:
          "The structured field on the Anthropic Messages API response that tells you why generation stopped: tool_use means the model wants tool results, max_tokens means output was truncated, end_turn means the model believes the task is complete.",
      },
      {
        term: "Tool result feedback",
        explanation:
          "Every executed tool call must produce a user message containing a tool_result block with the matching tool_use_id; omitting or mismatching results breaks the protocol and causes an API error.",
      },
      {
        term: "Termination conditions",
        explanation:
          "Explicit exit criteria beyond stop_reason: an iteration cap, a wall-clock or token budget, and a defined failure path so the loop cannot spin indefinitely on repeated errors.",
      },
    ],
    mustKnow: [
      "Loop on the machine-readable stop_reason field; never parse the assistant's natural-language text to decide whether to continue the loop.",
      "stop_reason === \"tool_use\" requires executing the tools and continuing; end_turn signals completion; max_tokens signals truncation that needs handling (continuation, summarization, or a larger budget).",
      "Each iteration must append both the assistant message (with tool_use blocks) and the corresponding tool_result messages before the next request, or the API rejects the transcript.",
      "Bound every autonomous loop with a maximum iteration count and/or budget; unbounded loops burn tokens and can repeat failing actions forever.",
      "Keep tool definitions and system prompt stable across iterations unless you intentionally want to change behavior mid-task.",
    ],
    commonPitfalls: [
      "Parsing natural language output for loop control (e.g., regexing for 'DONE' in the text) instead of branching on stop_reason, which produces fragile, nondeterministic termination.",
      "Running an unbounded retry when a tool fails: without a retry cap or escalation path, one persistently failing tool traps the agent in an infinite expensive loop.",
      "Ignoring stop_reason === \"max_tokens\" and treating truncated output as a finished result.",
      "Sending tool results as plain text instead of properly typed tool_result blocks keyed by tool_use_id.",
    ],
    tradeoffs: [
      {
        scenario: "Choosing between a simple single-agent loop and pre-planned step orchestration for a task",
        choose: "A single agentic loop with well-designed tools",
        over: "Hard-coded multi-step pipelines",
        because:
          "The loop lets the model adapt its plan to intermediate observations, which handles ambiguous inputs better than a static sequence of calls.",
      },
    ],
    codeOrConfigExample: {
      label: "Minimal agentic loop against the Messages API",
      body: `while (true) {
  const res = await client.messages.create({
    model: "claude-sonnet-4-5",
    max_tokens: 4096,
    system: SYSTEM_PROMPT,
    tools: TOOLS,
    messages,
  });
  messages.push({ role: "assistant", content: res.content });
  if (res.stop_reason !== "tool_use") break;
  const results = await executeTools(res.content);
  messages.push({ role: "user", content: results });
}`,
    },
    furtherReading: [
      {
        title: "Claude Agent SDK overview",
        url: "https://docs.claude.com/en/docs/agents-and-tools/claude-agent-sdk",
      },
      {
        title: "Agentic patterns: routing, parallelization, orchestrator-workers",
        url: "https://docs.claude.com/en/docs/build-with-claude/agentic-patterns",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "1.2",
    title: "Orchestrate multi-agent systems with coordinator-subagent patterns",
    domainId: "D1",
    tldr: "In a coordinator-subagent architecture a lead agent plans, decomposes work, and dispatches focused subagents that each run their own isolated context window. Subagents report distilled results back to the coordinator, which keeps the lead context small and lets independent subtasks proceed in parallel.",
    keyConcepts: [
      {
        term: "Hub-and-spoke topology",
        explanation:
          "The coordinator sits at the hub holding overall goal and state; each spoke subagent sees only the slice of the task it was assigned plus the minimal context needed to do it.",
      },
      {
        term: "Context isolation",
        explanation:
          "Subagents run in separate context windows, so their exploratory noise (file dumps, failed searches) never pollutes the main thread; only summarized findings return to the coordinator.",
      },
      {
        term: "Parallel fan-out",
        explanation:
          "Independent subtasks are dispatched concurrently to multiple subagents, trading extra token usage for lower latency and better per-task focus.",
      },
      {
        term: "Result synthesis",
        explanation:
          "The coordinator merges, deduplicates, and reconciles subagent outputs into the final deliverable, resolving conflicts between spokes.",
      },
    ],
    mustKnow: [
      "Subagents should receive only the task-relevant context; inheriting the full parent conversation wastes tokens and distracts them from their narrow objective.",
      "The coordinator owns global state and the final answer; subagents own local exploration within their scoped instructions.",
      "Fan out only genuinely independent subtasks; tasks with data dependencies must be sequenced or chained instead of parallelized.",
      "Require subagents to return concise structured summaries rather than raw transcripts so the coordinator's context stays manageable.",
      "Scale matters: this pattern pays off for broad parallelizable problems (multi-file research, multi-source review), not trivial single-step tasks.",
    ],
    commonPitfalls: [
      "Letting subagents inherit unrelated parent context, which dilutes attention on their actual assignment and inflates cost across every spawn.",
      "Having subagents talk directly to each other in ad-hoc chains instead of routing all coordination through the hub, producing unmaintainable spaghetti topologies.",
      "Fanning out subtasks that secretly share state or ordering requirements, then debugging race-like inconsistencies in merged results.",
      "Returning full raw outputs from every subagent, blowing up the coordinator's context window and defeating the purpose of isolation.",
    ],
    tradeoffs: [
      {
        scenario: "Deciding whether a research question should be answered by one agent or fanned out to parallel subagents",
        choose: "Coordinator-subagent fan-out",
        over: "One long single-context session",
        because:
          "Isolated contexts keep each search focused and prevent early exploration noise from degrading later reasoning, at the cost of roughly higher total token spend.",
      },
    ],
    furtherReading: [
      {
        title: "Building effective agents",
        url: "https://www.anthropic.com/research/building-effective-agents",
      },
      {
        title: "Claude Agent SDK overview",
        url: "https://docs.claude.com/en/docs/agents-and-tools/claude-agent-sdk",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "1.3",
    title: "Configure subagent invocation, context passing, and spawning",
    domainId: "D1",
    tldr: "Subagents are spawned through Task-tool-style invocations that carry a self-contained prompt, an optional model choice, and a scoped set of permitted tools. Getting invocation right means writing each subagent brief as if it were a fresh employee: complete objective, relevant data, and an explicit allowlist of tools via allowedTools.",
    keyConcepts: [
      {
        term: "Task-style spawning",
        explanation:
          "The coordinator invokes a generic 'spawn subagent' tool whose description parameter contains the entire standalone brief; the subagent starts with no memory of the parent conversation beyond what is passed in.",
      },
      {
        term: "allowedTools scoping",
        explanation:
          "Each subagent declaration restricts which tools it may call, following least privilege: a read-only researcher gets search/read tools but not write or bash execution.",
      },
      {
        term: "Context passing contract",
        explanation:
          "The spawning prompt should include the objective, necessary file paths or identifiers, constraints, and the expected output format so the subagent needs no follow-up questions.",
      },
      {
        term: "Model selection per subagent",
        explanation:
          "Subagents can run on cheaper or faster models when their task is mechanical, reserving the stronger model for the coordinating reasoning.",
      },
    ],
    mustKnow: [
      "Every spawned subagent prompt must be self-contained: restate the goal and paste in any required facts, since it cannot see the parent transcript.",
      "Use allowedTools to scope each subagent to the minimum toolset; unrestricted inheritance is both a security risk and a source of off-task behavior.",
      "Specify the exact return format in the spawn brief (e.g., bullet summary with citations) to make coordinator synthesis deterministic.",
      "Custom subagents are typically declared declaratively (in SDK configuration or markdown definitions) with name, description, tools, and optionally a dedicated model or system prompt.",
      "Pass file paths, IDs, and prior findings explicitly in the brief rather than assuming shared memory between sibling subagents.",
    ],
    commonPitfalls: [
      "Writing vague spawn prompts like 'look into the auth bug' without paths, symptoms, or expected output, forcing the subagent to guess scope.",
      "Granting every subagent the parent's full toolset, enabling accidental destructive writes and violating least privilege.",
      "Assuming sibling subagents can see each other's outputs; without explicit relay through the coordinator they operate blind.",
      "Omitting the desired output structure, causing free-form responses that the coordinator must re-parse unreliably.",
    ],
    codeOrConfigExample: {
      label: "Declarative subagent definition with scoped tools (Agent SDK style)",
      body: `{
  "subagents": [
    {
      "name": "code-researcher",
      "description": "Read-only codebase investigation. Returns a cited summary.",
      "tools": ["Grep", "Glob", "Read"],
      "model": "sonnet"
    }
  ]
}

const result = await query({
  prompt:
    "Investigate how sessions are validated. Files of interest: src/auth/*." +
    " Return <=10 bullets, each with a file:line citation.",
  options: { agents: { "code-researcher": { allowedTools: ["Read", "Grep", "Glob"] } } },
});`,
    },
    furtherReading: [
      {
        title: "Claude Agent SDK reference",
        url: "https://docs.claude.com/en/docs/agents-and-tools/claude-agent-sdk",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "1.4",
    title: "Implement multi-step workflows with enforcement and handoff",
    domainId: "D1",
    tldr: "Multi-step workflows chain stages where each stage's output feeds the next, and hard guarantees must come from structural mechanisms, not prompt politeness. Handoffs pass validated, structured payloads between steps or agents, with checkpoints so failures resume cleanly rather than restarting the whole workflow.",
    keyConcepts: [
      {
        term: "Prompt chaining",
        explanation:
          "Decomposing a fixed pipeline into sequential model calls where each call transforms the previous output; simpler to validate and debug than one giant prompt.",
      },
      {
        term: "Structural enforcement",
        explanation:
          "Guarantees implemented outside the prompt: schema validation gates between stages, hooks that block disallowed actions, and permission modes — prompts alone cannot promise compliance.",
      },
      {
        term: "Handoff payload",
        explanation:
          "The explicit, usually JSON-structured artifact passed from one stage or agent to the next, ideally validated before acceptance so downstream stages fail fast on malformed input.",
      },
      {
        term: "Checkpointing",
        explanation:
          "Persisting stage outputs so a failed late stage resumes from the last good checkpoint instead of re-running the entire workflow.",
      },
    ],
    mustKnow: [
      "Use prompt chaining when steps are known ahead of time; use an adaptive agentic loop when the model itself must decide the next step from observations.",
      "Any requirement stated only in the system prompt ('never delete files') is best-effort, not enforced; real enforcement needs PreToolUse-style blocking or permission configuration.",
      "Validate handoff payloads against a schema at each boundary; reject and retry or escalate rather than propagating malformed data downstream.",
      "Design idempotent stages so checkpoint-based retries don't double-apply side effects.",
      "Keep each chained stage single-purpose with clear success criteria, making failures attributable to one stage.",
    ],
    commonPitfalls: [
      "Relying on prompt-only enforcement for hard guarantees like 'never push to production', then discovering the model complies most but not all of the time.",
      "Chaining stages that share no explicit contract, so an innocuous upstream wording change silently corrupts downstream parsing.",
      "Restarting the whole workflow on late-stage failure because no intermediate checkpoints were persisted.",
      "Making every workflow agentic when the steps are actually deterministic; fixed chains are cheaper, faster, and easier to test.",
    ],
    tradeoffs: [
      {
        scenario: "Fixed document-generation pipeline versus letting an agent improvise its own steps",
        choose: "A fixed prompt chain with validation gates",
        over: "A fully autonomous agent deciding each next action",
        because:
          "When steps are predictable, the chain gives consistent latency, testable stages, and enforceable quality gates; autonomy only earns its cost when the path is genuinely unknown.",
      },
    ],
    codeOrConfigExample: {
      label: "Enforced gate between workflow stages",
      body: `async function handoff(prev: unknown): Promise<Analysis> {
  const parsed = AnalysisSchema.safeParse(prev);
  if (!parsed.success) throw new Error("handoff rejected: " + parsed.error.message);
  return parsed.data;
}`,
    },
    furtherReading: [
      {
        title: "Building effective agents",
        url: "https://www.anthropic.com/research/building-effective-agents",
      },
      {
        title: "Agentic patterns",
        url: "https://docs.claude.com/en/docs/build-with-claude/agentic-patterns",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "1.5",
    title: "Apply Agent SDK hooks for tool interception and data normalization",
    domainId: "D1",
    tldr: "Hooks are user-defined callbacks fired at deterministic lifecycle points — before a tool runs (PreToolUse), after it completes (PostToolUse), and around other events. They enable policy enforcement (blocking calls by exiting with a decision JSON) and normalization (rewriting messy tool output into clean, compact data before it enters the model's context).",
    keyConcepts: [
      {
        term: "PreToolUse hook",
        explanation:
          "Runs before a tool executes with the tool name and input; returning a deny/block decision (exit code 2 in CLI hook semantics, or a JSON decision object programmatically) prevents the call entirely and feeds the reason back to the model.",
      },
      {
        term: "PostToolUse hook",
        explanation:
          "Runs after a tool succeeds, receiving the tool's output so it can transform, redact, truncate, or normalize it before the result is appended to the conversation.",
      },
      {
        term: "Deterministic enforcement point",
        explanation:
          "Unlike prompt instructions, hook decisions are evaluated in your code every time, making them suitable for compliance rules, guardrails, and audit logging.",
      },
      {
        term: "Data normalization",
        explanation:
          "Converting heterogeneous tool outputs (verbose logs, HTML, huge JSON) into minimal structured form so the model spends context on signal instead of noise.",
      },
    ],
    mustKnow: [
      "PreToolUse receives the exact tool_name and tool_input, so policies can be precise: allow Read everywhere but block Bash commands matching dangerous patterns.",
      "Blocking from PreToolUse must communicate a reason; the block reason is returned to the model so it can adapt instead of flailing.",
      "PostToolUse is the right place to strip secrets, compress large outputs, or coerce formats (e.g., parse JSON strings into objects) before the model sees them.",
      "Hook logic is ordinary code: version it, test it, and log its decisions for observability and auditing.",
      "Hooks complement but do not replace allowedTools scoping; combine static allowlists with dynamic PreToolUse rules for defense in depth.",
    ],
    commonPitfalls: [
      "Implementing safety-critical restrictions only as prompt text instead of a blocking PreToolUse hook, leaving the rule unenforced whenever the model deviates.",
      "Writing hooks that swallow errors or always exit successfully, turning a supposed enforcement layer into a no-op.",
      "Normalizing too aggressively in PostToolUse (dropping fields the model needed), causing downstream confusion and hallucinated values.",
      "Putting slow network calls in hot-path hooks without timeouts, stalling every tool invocation.",
    ],
    codeOrConfigExample: {
      label: "Settings JSON registering PreToolUse/PostToolUse hooks",
      body: `{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Bash",
        "hooks": [
          { "type": "command", "command": "./scripts/guard-bash.sh" }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "*",
        "hooks": [
          { "type": "command", "command": "node ./scripts/normalize-output.js" }
        ]
      }
    ]
  }
}`,
    },
    furtherReading: [
      {
        title: "Claude Code hooks reference",
        url: "https://docs.claude.com/en/docs/claude-code/hooks",
      },
      {
        title: "Claude Agent SDK overview",
        url: "https://docs.claude.com/en/docs/agents-and-tools/claude-agent-sdk",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "1.6",
    title: "Design task decomposition strategies",
    domainId: "D1",
    tldr: "Good decomposition splits work into pieces sized to preserve coherence: each subtask needs enough surrounding context to be done correctly, yet few enough concerns that attention isn't diluted. Choose static decomposition when structure is known, adaptive decomposition when the agent must discover the shape of the problem.",
    keyConcepts: [
      {
        term: "Attention dilution",
        explanation:
          "The degradation that occurs when a single context carries too many unrelated goals, files, or instructions; the model satisfies each less reliably, so decomposition exists largely to fight this.",
      },
      {
        term: "Static decomposition",
        explanation:
          "Predefined split of the task into stages or parallel slices decided by the developer before execution — ideal when dependencies are clear and stable.",
      },
      {
        term: "Adaptive decomposition",
        explanation:
          "Letting the planning model decide how to break down the problem at runtime based on what it observes — better for open-ended tasks, harder to predict or test.",
      },
      {
        term: "Dependency-aware slicing",
        explanation:
          "Partitioning along interfaces with minimal coupling (per module, per dataset shard, per question list) so subtasks can be verified independently and merged deterministically.",
      },
    ],
    mustKnow: [
      "Split along natural seams (files, modules, documents, questions) rather than arbitrary line counts, so each piece remains semantically coherent.",
      "Size subtasks so none exceeds a comfortable single-context working set; a subtask requiring knowledge spread across dozens of files is still too big.",
      "Identify shared assumptions up front (naming conventions, versions, schemas) and inject them into every subtask to avoid inconsistent merge results.",
      "Static decomposition for known pipelines, adaptive decomposition for exploratory work — mixing them is normal: plan adaptively, execute statically.",
      "Define the merge strategy before spawning: who reconciles conflicts, in what order, and against what final-format spec.",
    ],
    commonPitfalls: [
      "Over-decomposing into micro-tasks whose inter-context overhead and merge complexity exceed the benefit of splitting.",
      "Cutting through coupled code or tightly related documents, so each subagent makes locally reasonable but globally contradictory choices.",
      "Decomposing without a merge plan, then discovering conflicting outputs that nobody was assigned to reconcile.",
      "Using one monolithic context for a sprawling multi-part task and suffering attention dilution — instructions from part one quietly ignored by part nine.",
    ],
    tradeoffs: [
      {
        scenario: "Large refactoring across many independent modules versus one tightly coupled subsystem",
        choose: "Parallel subtask decomposition by module",
        over: "Single-session sequential editing",
        because:
          "Independent modules verify and merge cleanly in isolation; a tightly coupled subsystem would need one coherent context precisely because its parts must change together.",
      },
    ],
    furtherReading: [
      {
        title: "Building effective agents",
        url: "https://www.anthropic.com/research/building-effective-agents",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "1.7",
    title: "Manage session state, resumption, and forking",
    domainId: "D1",
    tldr: "Long-lived agents need durable session state: the transcript is persisted under a session ID and can be resumed with --resume (or fork_session / resume semantics in the SDK) to continue exactly where things stopped. Forking creates a new branch of an existing session so alternative paths can be explored without mutating the original history.",
    keyConcepts: [
      {
        term: "Session persistence",
        explanation:
          "Messages, tool calls, and results are recorded per session ID, allowing an interrupted run — crash, timeout, or deliberate pause — to be restored with full conversational memory.",
      },
      {
        term: "--resume / resume",
        explanation:
          "CLI flag and SDK option that reloads a previous session's transcript and continues appending to it; optionally resuming a specific message position rather than just the tail.",
      },
      {
        term: "--fork-session / fork_session",
        explanation:
          "Creates a new session branched from a chosen point of an existing one: the original stays untouched while the copy explores a variant approach or different instruction set.",
      },
      {
        term: "Externalized state",
        explanation:
          "State that must survive beyond the transcript (progress trackers, checkpoints, artifacts) lives in files or a store, since context windows are finite even with resumption.",
      },
    ],
    mustKnow: [
      "Resumption restores conversation history but you should pair it with external progress notes/checkpoint files, because very long transcripts still strain the context window.",
      "fork_session (SDK) and --fork-session (CLI) branch instead of continue: writes go to a new session ID, preserving the original as a rollback point.",
      "Resume is the mechanism for crash recovery and multi-turn human-in-the-loop workflows; design agents to be interruptible at any tool boundary.",
      "When forking to compare strategies, give each fork a distinct directive; otherwise both branches reproduce the same trajectory.",
      "Treat session IDs as operational keys: log them, name them meaningfully, and know which artifact store maps to which session.",
    ],
    commonPitfalls: [
      "Assuming --resume replays everything perfectly regardless of length, then hitting degraded performance on massive transcripts instead of compacting or externalizing state.",
      "Continuing (resuming) an original session when the intent was experimentation, overwriting a good trajectory that a fork would have preserved.",
      "Storing critical progress only inside the model's context, losing it when the session is abandoned instead of writing it to disk.",
      "Forking without changing the instruction or inputs and expecting divergent outcomes from identical histories.",
    ],
    codeOrConfigExample: {
      label: "Resume and fork with the Agent SDK / CLI",
      body: `await query({
  prompt: "Continue from the failing test.",
  options: { resume: sessionId },
});

await query({
  prompt: "Try approach B instead.",
  options: { resume: sessionId, forkSession: true },
});

# CLI equivalents:
# claude --resume <session-id>
# claude --resume <session-id> --fork-session`,
    },
    furtherReading: [
      {
        title: "Claude Code CLI reference (resume, fork-session)",
        url: "https://docs.claude.com/en/docs/claude-code/cli-reference",
      },
      {
        title: "Claude Agent SDK reference",
        url: "https://docs.claude.com/en/docs/agents-and-tools/claude-agent-sdk",
      },
    ],
    lastVerified: "2026-08",
  },
];
