import type { Domain, DomainId, Objective } from "../types";

const d = (
  id: DomainId,
  number: number,
  name: string,
  short: string,
  weight: number,
  blurb: string,
  objectives: [string, string, string][],
): Domain => ({
  id,
  number,
  name,
  short,
  weight,
  blurb,
  objectives: objectives.map<Objective>(([oid, title, summary]) => ({
    id: oid,
    domainId: id,
    title,
    summary,
  })),
});

export const ccarFDomains: Domain[] = [
  d(
    "D1",
    1,
    "Agentic Architecture & Orchestration",
    "Agentic & orchestration",
    27,
    "The heaviest domain. Designing agentic loops that terminate correctly, orchestrating multi-agent systems with isolated context, and enforcing workflow order in code rather than in prompts.",
    [
      [
        "1.1",
        "Agentic loops for autonomous task execution",
        "Loop control driven by stop_reason, accumulating tool results, and bounding every loop so it cannot spin.",
      ],
      [
        "1.2",
        "Multi-agent orchestration",
        "Coordinator/subagent (hub-and-spoke) topologies, isolated subagent context, decomposition, iterative refinement.",
      ],
      [
        "1.3",
        "Subagent invocation and spawning",
        "Task tool configuration, allowedTools scoping, explicit context passing, parallel spawning.",
      ],
      [
        "1.4",
        "Multi-step workflows with enforcement",
        "Programmatic enforcement versus prompt guidance, prerequisite gates, structured handoff between steps.",
      ],
      [
        "1.5",
        "Agent SDK hooks for interception",
        "PostToolUse hooks for normalization and blocking, and why hooks give guarantees prompts cannot.",
      ],
      [
        "1.6",
        "Task decomposition strategies",
        "Prompt chaining versus adaptive decomposition, and attention dilution in long single prompts.",
      ],
      [
        "1.7",
        "Session state, resumption, and forking",
        "Resume versus fork, stale tool results after a resume, and explicitly telling the model what changed.",
      ],
    ],
  ),
  d(
    "D2",
    2,
    "Tool Design & MCP Integration",
    "Tools & MCP",
    18,
    "Tool descriptions are the selection mechanism. This domain tests scoped tool access, structured MCP error contracts, and where MCP servers get configured in Claude Code.",
    [
      [
        "2.1",
        "Tool interface design",
        "Descriptions as the model's only selection signal, eliminating overlap, splitting over-broad tools.",
      ],
      [
        "2.2",
        "Structured MCP error responses",
        "isError, errorCategory, isRetryable, and distinguishing transient, validation, business, and permission failures.",
      ],
      [
        "2.3",
        "Tool distribution and tool_choice",
        "Scoped per-agent tool access, and auto versus any versus forced tool_choice.",
      ],
      [
        "2.4",
        "MCP server integration",
        "Project .mcp.json versus user ~/.claude.json, environment variable expansion, resources, multi-server discovery.",
      ],
      [
        "2.5",
        "Built-in tool selection",
        "Choosing Read, Write, Edit, Bash, Grep, and Glob deliberately rather than defaulting to Bash.",
      ],
    ],
  ),
  d(
    "D3",
    3,
    "Claude Code Configuration & Workflows",
    "Claude Code",
    20,
    "Configuration is architecture. Tests cover the CLAUDE.md hierarchy, scoped commands and skills, path-specific rules, plan mode as a gate, and headless CI/CD invocation.",
    [
      [
        "3.1",
        "CLAUDE.md hierarchy and organization",
        "Global, project, and directory scope, @import composition, .claude/rules/, and the /memory command.",
      ],
      [
        "3.2",
        "Custom slash commands and skills",
        "Project versus user scope, SKILL.md frontmatter including context: fork, allowed-tools, argument-hint.",
      ],
      [
        "3.3",
        "Path-specific rules",
        "YAML path globs that load conventions only for the files they govern.",
      ],
      [
        "3.4",
        "Plan mode versus direct execution",
        "Matching the ceremony to the blast radius of the change.",
      ],
      [
        "3.5",
        "Iterative refinement",
        "Input/output examples, test-driven iteration, the interview pattern, sequential versus parallel fixes.",
      ],
      [
        "3.6",
        "CI/CD integration",
        "Headless -p invocation, --output-format json, --json-schema, and isolating review sessions.",
      ],
    ],
  ),
  d(
    "D4",
    4,
    "Prompt Engineering & Structured Output",
    "Prompts & output",
    20,
    "Precision over persuasion. Explicit criteria, few-shot anchoring, schema-enforced extraction, retry-with-feedback, batch economics, and independent multi-pass review.",
    [
      [
        "4.1",
        "Prompts with explicit criteria",
        "Replacing vague instructions with testable criteria to raise precision and cut false positives.",
      ],
      [
        "4.2",
        "Few-shot prompting",
        "Using examples to pin down format, edge-case handling, and judgement consistency.",
      ],
      [
        "4.3",
        "Structured output via schemas",
        "Tool use and JSON schemas, tool_choice modes, nullable/enum/optional fields, syntax versus semantic errors.",
      ],
      [
        "4.4",
        "Validation and retry loops",
        "Retry with error feedback, knowing when retrying is futile, and capturing detected_pattern.",
      ],
      [
        "4.5",
        "Batch processing strategies",
        "Message Batches API economics, the 24-hour window, no multi-turn, custom_id correlation.",
      ],
      [
        "4.6",
        "Multi-instance review architectures",
        "Why self-review is blind, independent instances, per-file plus integration passes.",
      ],
    ],
  ),
  d(
    "D5",
    5,
    "Context Management & Reliability",
    "Context & reliability",
    15,
    "What survives a long run. Preserving case facts through compaction, escalation triggers, structured error propagation across agents, and honest confidence calibration.",
    [
      [
        "5.1",
        "Preserving critical context",
        "Progressive summarization risks, lost-in-the-middle, pinning a case-facts block, position effects.",
      ],
      [
        "5.2",
        "Escalation and ambiguity resolution",
        "Explicit escalation triggers, honouring customer preference, policy gaps, multiple matches.",
      ],
      [
        "5.3",
        "Error propagation in multi-agent systems",
        "Structured error context, access failure versus empty result, and the anti-patterns that hide failures.",
      ],
      [
        "5.4",
        "Context in large codebase exploration",
        "Context degradation, scratchpads, subagent delegation, crash-recovery manifests, /compact.",
      ],
      [
        "5.5",
        "Human review and confidence calibration",
        "Aggregate metrics that mask per-field failure, stratified sampling, field-level confidence.",
      ],
      [
        "5.6",
        "Provenance and uncertainty in synthesis",
        "Claim-to-source mappings, annotating conflicts instead of resolving them away, temporal data.",
      ],
    ],
  ),
];

export const domainById = (id: DomainId): Domain => {
  const found = ccarFDomains.find((x) => x.id === id);
  if (!found) throw new Error(`Unknown domain: ${id}`);
  return found;
};

export const domainWeightTotal = ccarFDomains.reduce((sum, x) => sum + x.weight, 0);
