import type { StudyNote } from "../../types";

export const d2Notes: StudyNote[] = [
  {
    objectiveId: "2.1",
    title: "Design effective tool interfaces with clear descriptions and boundaries",
    domainId: "D2",
    tldr:
      "Tool descriptions are the primary signal Claude uses to decide when and how to call a tool, so interface quality is selection quality. Write descriptions that state purpose, inputs, outputs, and explicit boundaries, and keep the surface area free of overlapping tools.",
    keyConcepts: [
      {
        term: "Description-driven selection",
        explanation:
          "The model never sees your implementation; it reasons purely from names, parameter schemas, and descriptions. A precise description of what the tool does and when to reach for it is therefore the mechanism by which correct calls happen.",
      },
      {
        term: "Non-overlapping boundaries",
        explanation:
          "Each tool should own one clearly delimited capability. When two tools could plausibly handle the same task, the description should state the dividing line, and genuinely redundant tools should be removed rather than documented around.",
      },
      {
        term: "Consolidate vs split",
        explanation:
          "Prefer eliminating overlapping tools entirely; splitting generic tools into many hyper-specific variants multiplies choice confusion. One well-bounded tool with parameters beats several near-duplicates with slightly different defaults.",
      },
      {
        term: "Typed input schemas",
        explanation:
          "JSON Schema definitions constrain arguments before execution. Required fields, enums, and descriptive parameter text reduce malformed calls and let validation errors point at a specific property.",
      },
    ],
    mustKnow: [
      "Descriptions are read by the model at selection time, not by humans at review time; phrase them as guidance to a decision maker choosing among alternatives.",
      "If two tool descriptions answer the same query, the model picks semi-arbitrarily; ambiguity in the catalog is the root cause, not a prompting failure.",
      "Removing a redundant tool usually improves reliability more than adding extra instructions telling the model which one to prefer.",
      "State side effects explicitly (read-only vs mutating, idempotent vs not) so the model can sequence calls safely without guessing.",
      "Keep tool count per agent deliberately small; every addition raises the chance of mis-selection because each name and description competes for attention.",
      "Parameter descriptions matter as much as the top-level description; models copy their phrasing into argument values more often than you expect.",
    ],
    commonPitfalls: [
      "Accumulating 30+ overlapping tools in one agent's catalog, diluting selection accuracy until the model frequently calls the wrong one or none at all.",
      "Splitting one generic search tool into near-duplicate variants (search_users, search_users_by_email, search_active_users) instead of consolidating into one tool with filter parameters.",
      "Writing descriptions that restate the function name ('get_user: gets a user') while omitting when to use it, what it returns, and what it does not cover.",
    ],
    tradeoffs: [
      {
        scenario: "A single flexible tool versus multiple specialized ones",
        choose: "One consolidated tool with discriminating parameters",
        over: "Many narrow wrappers around the same backend",
        because:
          "Selection errors scale with catalog size; consolidation keeps the decision binary while parameters carry the specificity",
      },
    ],
    codeOrConfigExample: {
      label: "Well-bounded tool definition with explicit boundary language",
      body: `{
  "name": "search_orders",
  "description": "Search customer orders by status, date range, or customer ID. Use this instead of query_database for any order-related lookup. Returns up to 50 order summaries; does not return line items (use get_order_detail). Read-only.",
  "input_schema": {
    "type": "object",
    "properties": {
      "status": { "type": "string", "enum": ["pending", "shipped", "refunded"] },
      "customer_id": { "type": "string" },
      "since": { "type": "string", "description": "ISO 8601 date" }
    },
    "required": []
  }
}`,
    },
    furtherReading: [
      {
        title: "Tool use overview",
        url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use",
      },
      {
        title: "Implementing tool use",
        url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use/implement-tool-use",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "2.2",
    title: "Implement structured error responses for MCP tools",
    domainId: "D2",
    tldr:
      "MCP tools report failures through the isError flag in CallToolResult rather than protocol-level exceptions, letting the model see and react to the failure. Wrap errors in a typed taxonomy with an isRetryable marker so the agent can distinguish retrying from asking the user from giving up.",
    keyConcepts: [
      {
        term: "isError flag semantics",
        explanation:
          "A tool result with isError true carries an error message as ordinary content the model can read; the transport itself still succeeded. This keeps failures inside the conversation loop where recovery decisions happen.",
      },
      {
        term: "errorCategory taxonomy",
        explanation:
          "Classify failures as transient (timeout, connection reset), validation (bad arguments), business (insufficient inventory, rule violation), or permission (unauthorized). Each category implies a different next action for the agent.",
      },
      {
        term: "isRetryable marker",
        explanation:
          "An explicit boolean tells the model whether repeating the identical call can succeed. Transient errors set isRetryable true; validation, business, and permission errors do not.",
      },
      {
        term: "Actionable message content",
        explanation:
          "Error text should say what failed, why at the category level, and what would fix it ('start_date is after end_date; pass an earlier start_date'), not dump internal diagnostics.",
      },
    ],
    mustKnow: [
      "Return isError true with readable content for expected operational failures; reserve transport-level errors for cases where the tool result round-trip cannot happen at all.",
      "Permission errors are terminal from the agent's perspective: the caller lacks access and retrying the same request will fail identically, so isRetryable must be false.",
      "Transient categories (network blips, upstream timeouts) are the only ones where automatic retry makes sense; consider suggesting backoff in the message.",
      "Validation errors should echo which parameter was wrong and why, enabling the model to self-correct its next call without human intervention.",
      "Business-rule errors mean the request parsed fine but the domain rejected it; the model should relay options to the user rather than mutate arguments blindly.",
      "Never leak stack traces, SQL, or host details into tool results; they add tokens without decision value and expose internals.",
    ],
    commonPitfalls: [
      "Returning raw stack traces as the error content instead of a typed category plus actionable message, which wastes context and gives the model nothing to act on.",
      "Treating permission errors as retryable, producing infinite retry loops against an authorization wall that no number of attempts will change.",
      "Throwing exceptions out of the tool handler so the client surfaces a protocol error, removing the model's ability to see and recover from the failure.",
    ],
    tradeoffs: [
      {
        scenario: "Rich diagnostic detail versus minimal safe messages",
        choose: "Category, retryability, and a short remediation hint",
        over: "Full stack traces and internal error chains",
        because:
          "The model needs just enough structure to pick a recovery path; detail beyond that burns tokens and risks leaking sensitive internals",
      },
    ],
    codeOrConfigExample: {
      label: "Structured MCP tool error payload",
      body: `{
  "content": [
    {
      "type": "text",
      "text": "Order lookup failed: start_date (2030-01-01) is after end_date (2029-01-01). Retry with an earlier start_date."
    }
  ],
  "isError": true,
  "errorCategory": "validation",
  "isRetryable": false
}`,
    },
    furtherReading: [
      {
        title: "Model Context Protocol",
        url: "https://docs.claude.com/en/docs/agents-and-tools/mcp",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "2.3",
    title: "Distribute tools appropriately across agents and configure tool choice",
    domainId: "D2",
    tldr:
      "Two levers control tool usage: which tools each agent sees (scoped distribution across coordinator and subagents) and how strongly a given request pushes the model toward calling them (tool_choice auto, any, or a forced specific tool). Forcing trades judgment for determinism.",
    keyConcepts: [
      {
        term: "tool_choice auto",
        explanation:
          "The default. The model decides whether to call a tool based on context. Best whenever the task mixes reasoning with action, since some turns need no tool at all.",
      },
      {
        term: "tool_choice any",
        explanation:
          "The model must call some tool but may pick which. Useful for structured workflows where every turn produces an action, while preserving routing judgment.",
      },
      {
        term: "Forced specific tool",
        explanation:
          "tool_choice pins exactly one tool by name, guaranteeing a call shape. Ideal for extraction pipelines where output must land in a fixed schema every time, regardless of prompt phrasing.",
      },
      {
        term: "Scoped distribution",
        explanation:
          "Give a coordinator agent only orchestration-level tools and push domain-specific tools down to subagents. Each agent's small focused catalog improves selection accuracy and limits blast radius.",
      },
    ],
    mustKnow: [
      "auto is right when the model needs judgment about if and when to act; forcing removes that judgment and degrades tasks with conditional paths.",
      "Forced tool_choice shines in deterministic pipelines: classification into a schema, form extraction, or routing where every input must yield a structured call.",
      "any forces action without dictating destination; pair it with a small catalog or the model may route to the wrong tool under pressure.",
      "Subagents should receive only the tools their slice of the task requires; a coordinator holding every leaf tool recreates the giant-catalog selection problem.",
      "Tool visibility is a security boundary as much as a UX concern: scoping write-capable tools away from agents that never need them reduces risk.",
      "When forcing a tool, its input schema becomes the contract; invest in schema clarity because there is no alternative path for the response.",
    ],
    commonPitfalls: [
      "Setting forced tool_choice on conversational or exploratory tasks where the model needs judgment about whether acting is appropriate, yielding nonsensical mandatory calls.",
      "Mounting the full tool set on the coordinator agent and again on every subagent, so catalogs stay huge everywhere and selection accuracy collapses.",
      "Using any with a large mixed-purpose catalog, forcing a tool call even when the correct behavior was to answer directly.",
    ],
    tradeoffs: [
      {
        scenario: "Extraction pipeline needing guaranteed structured output",
        choose: "Force the extractor tool on every request",
        over: "auto mode hoping the model always chooses extraction",
        because:
          "Determinism dominates when every input must produce a record; the schema guarantees parseability and downstream systems depend on it",
      },
      {
        scenario: "Multi-step assistant handling open-ended requests",
        choose: "auto with scoped per-agent catalogs",
        over: "any or forced choices globally",
        because:
          "Turns vary between pure reasoning and tool work, and judgment about tool necessity is itself part of the task",
      },
    ],
    codeOrConfigExample: {
      label: "tool_choice modes in a Messages API request",
      body: `{ "tool_choice": { "type": "auto" } }
{ "tool_choice": { "type": "any" } }
{ "tool_choice": { "type": "tool", "name": "extract_invoice_fields" } }`,
    },
    furtherReading: [
      {
        title: "Implementing tool use",
        url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use/implement-tool-use",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "2.4",
    title: "Integrate MCP servers into Claude Code and agent workflows",
    domainId: "D2",
    tldr:
      "Claude Code consumes MCP servers declared in project-scoped .mcp.json or user-scoped ~/.claude.json, supports environment-variable expansion like ${VAR} for secrets, and exposes server capabilities as tools plus browsable resources. Scope servers deliberately instead of mounting everything globally.",
    keyConcepts: [
      {
        term: "Project vs user scope",
        explanation:
          ".mcp.json at the repo root declares servers shared with the whole team through version control, while ~/.claude.json holds personal servers available across all projects. Project scope wins for anything the workflow depends on.",
      },
      {
        term: "Environment variable expansion",
        explanation:
          "MCP configuration values support ${VAR} substitution, so credentials live in environment variables or secret managers and never in committed config files.",
      },
      {
        term: "Resources alongside tools",
        explanation:
          "Beyond callable tools, MCP servers can expose resources such as documents or data records that clients can list and read, turning servers into both action and knowledge providers.",
      },
      {
        term: "Deliberate mounting",
        explanation:
          "Each added server injects its full tool catalog into every session it reaches; connecting a server only where its capabilities are relevant keeps contexts lean and selection sharp.",
      },
    ],
    mustKnow: [
      "Project .mcp.json files are meant to be checked in, making team-wide server setup reproducible from a fresh clone.",
      "~/.claude.json is the user-level home for personal integrations; putting machine-specific or credential-bearing entries there avoids leaking them via git.",
      "${VAR} placeholders expand from your shell environment at launch time, so a committed .mcp.json can reference ${GITHUB_TOKEN} without embedding the value.",
      "Servers are added, inspected, and managed through claude mcp subcommands, and each server's tools appear in-session prefixed by the server name.",
      "Resources give read-only access to server-held content; prefer exposing reference data as resources and mutations as tools.",
      "Approve and mount servers selectively per project; global availability of every server maximizes tool pollution and attack surface simultaneously.",
    ],
    commonPitfalls: [
      "Mounting every MCP server globally in ~/.claude.json so every session carries dozens of irrelevant tools, inflating context and degrading tool selection.",
      "Hardcoding API keys directly in a committed .mcp.json instead of using ${VAR} expansion against local environment variables.",
      "Assuming project-scope servers auto-activate everywhere without review; unvetted project configs are an approval step precisely because they define executable surface.",
    ],
    codeOrConfigExample: {
      label: "Project .mcp.json with env-var expansion",
      body: `{
  "mcpServers": {
    "github": {
      "command": "npx",
      "args": ["-y", "@modelcontextprotocol/server-github"],
      "env": {
        "GITHUB_TOKEN": "\${GITHUB_TOKEN}"
      }
    }
  }
}`,
    },
    furtherReading: [
      {
        title: "MCP in Claude Code",
        url: "https://docs.claude.com/en/docs/claude-code/mcp",
      },
      {
        title: "Model Context Protocol",
        url: "https://docs.claude.com/en/docs/agents-and-tools/mcp",
      },
      {
        title: "Claude Code settings",
        url: "https://docs.claude.com/en/docs/claude-code/settings",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "2.5",
    title: "Select and apply built-in tools effectively",
    domainId: "D2",
    tldr:
      "Claude Code ships with built-in tools covering reading, writing, editing, searching, and command execution. Knowing each tool's strengths lets you route tasks correctly and design custom MCP tools that complement rather than duplicate them.",
    keyConcepts: [
      {
        term: "Read, Write, Edit",
        explanation:
          "Read pulls file contents (with offset/limit for large files), Write creates or replaces files wholesale, and Edit applies targeted string replacements to existing files. Whole-file creation favors Write; surgical modification favors Edit after a Read.",
      },
      {
        term: "Bash",
        explanation:
          "General-purpose shell execution for builds, package management, git, and process control. The escape hatch when no specialized tool fits, and the most powerful tool to scope carefully.",
      },
      {
        term: "Grep and Glob",
        explanation:
          "Grep searches file contents with regular expressions; Glob matches path patterns to enumerate files. Together they replace ad-hoc find/grep pipelines for codebase navigation and are fast even in large repositories.",
      },
      {
        term: "Complementary design",
        explanation:
          "Custom MCP tools earn their place only where built-ins stop: external APIs, proprietary systems, domain operations. Reimplementing file editing as an MCP tool duplicates a solved problem and adds selection noise.",
      },
    ],
    mustKnow: [
      "Read before Edit is the required pattern: Edit matches exact current file content, so stale assumptions produce failed replacements.",
      "Grep/Glob are read-only and safe to run freely, while Bash and Write/Edit mutate state and deserve tighter permissions.",
      "Glob answers 'which files match this shape' (src/**/*.ts) and Grep answers 'where does this string appear', making them the first moves for orientation in an unfamiliar codebase.",
      "Edit performs literal or regex-targeted replacement, not fuzzy matching; uniqueness of the target string determines success.",
      "Bash handles everything else (installing dependencies, running tests, networked CLIs) but is the slowest and riskiest built-in, so prefer specialized tools when they fit.",
      "Built-ins are always available and require zero configuration, which is why custom tool catalogs should start empty and grow only on proven gaps.",
    ],
    commonPitfalls: [
      "Wrapping trivial file operations (read a file, patch a line) as custom MCP tools, duplicating Read/Edit and bloating the catalog the model must choose from.",
      "Reaching for Bash grep/find loops for searches that Grep or Glob perform faster, more safely, and without shell-quoting hazards.",
      "Calling Edit without a prior Read in the same session, so the replacement target no longer matches reality and the edit fails or misfires.",
    ],
    furtherReading: [
      {
        title: "Claude Code settings",
        url: "https://docs.claude.com/en/docs/claude-code/settings",
      },
    ],
    lastVerified: "2026-08",
  },
];
