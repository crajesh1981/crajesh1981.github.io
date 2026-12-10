import type { StudyNote } from "../../types";

export const d4Notes: StudyNote[] = [
  {
    objectiveId: "4.1",
    title: "Design prompts with explicit criteria to improve precision",
    domainId: "D4",
    tldr:
      "Precision improves when the system prompt spells out concrete success criteria and a rubric instead of vague adjectives, so the model judges against stated rules rather than vibes.",
    keyConcepts: [
      {
        term: "Success criteria",
        explanation:
          "An explicit list of conditions an output must satisfy, written into the system prompt so the model can check its own work before responding.",
      },
      {
        term: "Rubric",
        explanation:
          "A scored breakdown of dimensions (e.g., completeness, tone, factual grounding) with pass thresholds that turns subjective quality into checkable rules.",
      },
      {
        term: "False positive reduction",
        explanation:
          "Explicit criteria like 'flag only if the document states the amount in writing' stop the model from over-flagging borderline cases it would otherwise catch loosely.",
      },
      {
        term: "Role scoping",
        explanation:
          "Defining exactly what the model is and is not responsible for narrows interpretation space and reduces creative but unwanted behavior.",
      },
    ],
    mustKnow: [
      "Put success criteria in the system prompt, not the user turn, so they apply to every request consistently.",
      "Vague instructions like 'be accurate' produce inconsistent outputs; replace them with testable statements such as 'cite a quote from the source for every claim'.",
      "Numbered or bulleted criteria are easier for the model to verify one by one than prose paragraphs.",
      "Tell the model what counts as a match and what does not; defining negative cases is often more valuable than positives.",
      "Ask the model to evaluate its draft against the criteria before finalizing, which catches many precision failures at generation time.",
    ],
    commonPitfalls: [
      "Stacking too many criteria until they conflict; the model silently satisfies some and ignores others, so keep the set minimal and ordered by priority.",
      "Writing criteria that require information absent from the context, forcing the model to guess and hallucinate compliance.",
    ],
    tradeoffs: [
      {
        scenario: "Task needs exact adherence to business rules",
        choose: "Long explicit rubric in the system prompt",
        over: "Short prompt relying on model judgment",
        because:
          "Rubrics anchor evaluation to your definition of correct, dramatically cutting false positives on edge cases.",
      },
    ],
    furtherReading: [
      {
        title: "Prompt engineering overview",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview",
      },
      {
        title: "Be clear and direct",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/be-clear-direct",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "4.2",
    title: "Apply few-shot prompting to improve consistency and quality",
    domainId: "D4",
    tldr:
      "Few-shot examples show the model the exact input-to-output pattern you want; picking diverse, edge-case-covering examples inside XML-style tags makes format and quality far more consistent.",
    keyConcepts: [
      {
        term: "Few-shot prompting",
        explanation:
          "Including worked example pairs in the prompt so the model imitates their structure, style, and decision boundaries without fine-tuning.",
      },
      {
        term: "Example selection",
        explanation:
          "Choosing examples that represent the real input distribution, including typical cases and the ambiguous ones where correctness matters most.",
      },
      {
        term: "Edge-case coverage",
        explanation:
          "Deliberately including hard cases (empty fields, mixed sentiment, boundary values) so the model learns how to behave when inputs are unusual.",
      },
      {
        term: "XML-ish tags",
        explanation:
          "Wrapping examples in tags like <example> and <input>/<output> delimits them cleanly from instructions and helps the model parse prompt structure.",
      },
    ],
    mustKnow: [
      "Three to five well-chosen examples usually beat ten redundant ones; diversity of scenarios matters more than volume.",
      "Include at least one example that shows the desired handling of an edge case, because models default to the majority pattern they see.",
      "Wrap each example in tags such as <example><input>...</input><output>...</output></example> so examples cannot bleed into the actual request.",
      "Examples should match the target output format exactly, including JSON keys, casing, and punctuation, since the model copies formatting faithfully.",
      "Zero-shot first is a valid strategy: try without examples, then add few-shots only for behaviors the base prompt fails to produce.",
    ],
    commonPitfalls: [
      "Using only easy, similar examples, which makes the model confident on common cases and unreliable on rare or adversarial inputs.",
      "Letting example content contradict your written instructions; models often follow the examples over the rules, so keep them aligned.",
    ],
    tradeoffs: [
      {
        scenario: "Consistent structured extraction across varied documents",
        choose: "Curated diverse few-shot set",
        over: "Detailed instructions alone",
        because:
          "Concrete demonstrations resolve ambiguities that instructions leave open, at the cost of extra prompt tokens per call.",
      },
    ],
    furtherReading: [
      {
        title: "Multishot prompting",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/multishot-prompting",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "4.3",
    title: "Enforce structured output using tool use and JSON schemas",
    domainId: "D4",
    tldr:
      "The most reliable way to get valid JSON is to define a forced tool whose input_schema IS your JSON schema; the API then constrains generation to that shape syntactically, while semantic correctness stays your job to validate.",
    keyConcepts: [
      {
        term: "Forced tool use",
        explanation:
          "Setting tool_choice to force a specific tool makes the model emit arguments conforming to that tool's input_schema instead of free text.",
      },
      {
        term: "input_schema as contract",
        explanation:
          "The JSON Schema on the tool (types, required fields, enums, nullable) acts as the machine-checkable contract for the response arguments.",
      },
      {
        term: "Syntactic vs semantic validation",
        explanation:
          "Schema enforcement guarantees structure (right keys and types); meaning checks (valid date ranges, totals matching line items) need separate application validation.",
      },
      {
        term: "Enum and nullable constraints",
        explanation:
          "Constraining fields with enum lists and explicit nullable types shrinks the output space and removes whole classes of malformed responses.",
      },
    ],
    mustKnow: [
      "Define the tool with a precise description and input_schema, then force it via tool_choice so every response is schema-shaped JSON.",
      "Syntactic validity from schema enforcement does not imply semantic validity; always run business-rule checks on the parsed arguments.",
      "Mark optional fields nullable in the schema rather than omitting required, so the model explicitly returns null instead of inventing data.",
      "Treat the returned tool_use arguments as untrusted input: parse defensively even though the shape is guaranteed.",
      "Keep schemas flat where possible; deep nesting increases the chance of subtle type drift in complex structures.",
    ],
    commonPitfalls: [
      "Assuming schema-constrained output means correct content; the model can still fill a valid string field with a plausible-looking wrong value.",
      "Overly permissive schemas (everything optional strings) defeat the point; constrain with enums, formats, and required fields wherever the domain allows.",
    ],
    codeOrConfigExample: {
      label: "Forced tool whose input_schema is the extraction contract",
      body: `{
  "tools": [
    {
      "name": "record_invoice",
      "description": "Record extracted invoice details.",
      "input_schema": {
        "type": "object",
        "properties": {
          "vendor": { "type": "string" },
          "total": { "type": "number" },
          "currency": {
            "type": "string",
            "enum": ["USD", "EUR", "GBP"]
          },
          "due_date": {
            "type": "string",
            "format": "date",
            "nullable": true,
            "description": "ISO 8601 date, null if absent"
          }
        },
        "required": ["vendor", "total", "currency", "due_date"]
      }
    }
  ],
  "tool_choice": { "type": "tool", "name": "record_invoice" }
}`,
    },
    furtherReading: [
      {
        title: "Tool use with Claude",
        url: "https://docs.claude.com/en/docs/build-with-claude/tool-use/overview",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "4.4",
    title: "Implement validation, retry, and feedback loops for extraction quality",
    domainId: "D4",
    tldr:
      "When extracted output fails validation, feed the validator's specific error text back to the model as user feedback and retry, capping attempts so failures degrade gracefully instead of looping forever.",
    keyConcepts: [
      {
        term: "Validation step",
        explanation:
          "Deterministic post-processing code that checks the model output against schema plus semantic business rules and produces actionable error messages.",
      },
      {
        term: "Error-as-feedback retry",
        explanation:
          "Re-invoking the model with the original context plus the validator's error message appended as a user turn, telling it precisely what to fix.",
      },
      {
        term: "Attempt cap",
        explanation:
          "A maximum retry count after which the pipeline gives up, logs the failure, and routes the item to manual review or a fallback path.",
      },
      {
        term: "Feedback loop telemetry",
        explanation:
          "Tracking which validations fail and how often retries succeed, so recurring errors get fixed in the prompt or schema rather than patched by retries.",
      },
    ],
    mustKnow: [
      "Return validator messages verbatim to the model; 'due_date must be ISO 8601 and within 90 days of invoice_date' outperforms 'invalid output'.",
      "Always cap attempts (two to three is typical); unbounded retries burn tokens and hide systematic prompt defects.",
      "Preserve conversation state across retries so the model sees its prior attempt and the error, rather than restarting cold.",
      "Log every failed attempt with its validation errors to find patterns; if the same rule fails repeatedly, change the prompt or schema.",
      "On final failure, fail loudly to a dead-letter path or human queue; never silently accept unvalidated extraction.",
    ],
    commonPitfalls: [
      "Retrying with the identical prompt and no error feedback, which reproduces the same failure and wastes budget.",
      "Making the validator itself buggy or stricter than documented, causing the model to chase impossible requirements across all attempts.",
    ],
    tradeoffs: [
      {
        scenario: "Occasional malformed or semantically wrong extractions",
        choose: "Bounded validate-and-retry loop with error feedback",
        over: "Regenerating blindly or failing immediately",
        because:
          "Targeted feedback fixes most single-error cases in one retry while the cap bounds worst-case cost.",
      },
    ],
    furtherReading: [
      {
        title: "Chain prompts for larger workflows",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "4.5",
    title: "Design efficient batch processing strategies",
    domainId: "D4",
    tldr:
      "The Message Batches API halves token costs in exchange for results completing within 24 hours: submit many independent requests with custom_id correlation, then poll batch endpoints to retrieve outputs.",
    keyConcepts: [
      {
        term: "50% cost discount",
        explanation:
          "Batch requests cost half the price of synchronous calls on equivalent models, making large offline workloads substantially cheaper.",
      },
      {
        term: "24-hour completion window",
        explanation:
          "Batch jobs may take up to 24 hours to finish; they are for workloads tolerant of delay, not interactive features.",
      },
      {
        term: "custom_id correlation",
        explanation:
          "Each batch request carries a caller-defined custom_id echoed back on its result, letting you join outputs to source records reliably.",
      },
      {
        term: "Polling batch endpoints",
        explanation:
          "You create a batch, poll its status via the batches endpoints, then download individual results as they land inside the completed job.",
      },
      {
        term: "No multi-turn in batch jobs",
        explanation:
          "Each batch request is a standalone single-turn call; conversational back-and-forth must be managed by your own orchestration outside the batch.",
      },
    ],
    mustKnow: [
      "Match latency needs to the mechanism: use synchronous or streaming APIs for interactive paths and Batches for overnight or bulk jobs.",
      "Set a unique custom_id per request (e.g., derived from the row key) because it is the only link between a result and its input.",
      "Batch requests are independent; there is no multi-turn conversation within a batch job, so carry any needed history in the request itself.",
      "Check per-request status when reading results: individual items can succeed or fail independently of overall batch completion.",
      "At 50% off, batching is the default choice for any workload that tolerates hours of latency; reserve synchronous spend for time-sensitive traffic.",
    ],
    commonPitfalls: [
      "Putting interactive user-facing workloads in batches and being surprised by multi-minute to multi-hour waits versus the 24-hour worst case.",
      "Relying on array order instead of custom_id to correlate results, which breaks when items complete out of order or fail individually.",
    ],
    codeOrConfigExample: {
      label: "Message Batches request skeleton with custom_id",
      body: `{
  "requests": [
    {
      "custom_id": "invoice-2026-08-00142",
      "params": {
        "model": "claude-sonnet-4-5",
        "max_tokens": 1024,
        "messages": [
          {
            "role": "user",
            "content": [
              {
                "type": "text",
                "text": "Extract the invoice total and due date."
              },
              {
                "type": "document",
                "source": {
                  "type": "base64",
                  "media_type": "application/pdf",
                  "data": "<pdf-bytes>"
                }
              }
            ]
          }
        ]
      }
    }
  ]
}`,
    },
    furtherReading: [
      {
        title: "Message Batches API",
        url: "https://docs.claude.com/en/docs/build-with-claude/message-batches",
      },
    ],
    lastVerified: "2026-08",
  },
  {
    objectiveId: "4.6",
    title: "Design multi-instance and multi-pass review architectures",
    domainId: "D4",
    tldr:
      "A model reviewing its own output in the same context inherits blind spots; instead, have independent instances review each other's work, with a per-file pass followed by a holistic integration pass.",
    keyConcepts: [
      {
        term: "Same-context blind spots",
        explanation:
          "A self-review pass inside the same conversation tends to confirm prior reasoning and repeat the same mistakes because the original assumptions stay in context.",
      },
      {
        term: "Cross-instance review",
        explanation:
          "Fresh instances receive only the artifact and a review rubric, judging it without the producer's rationale, which surfaces errors the author instance cannot see.",
      },
      {
        term: "Per-file pass",
        explanation:
          "Each unit (file, document, record) is reviewed in isolation for local correctness, keeping context small and review focused.",
      },
      {
        term: "Holistic integration pass",
        explanation:
          "A second stage reviews the assembled whole for cross-cutting issues such as inconsistencies between units, duplicated logic, or mismatched interfaces.",
      },
    ],
    mustKnow: [
      "Self-review in the same thread adds little value; spawn independent reviewer instances with clean context and the rubric only.",
      "Give reviewers the acceptance criteria, not the generator's justifications, to avoid anchoring on the same flawed reasoning.",
      "Run the per-file pass first for cheap local fixes, then the integration pass once, since holistic review over everything is expensive.",
      "Feed reviewer findings back as targeted revision instructions to a fresh generator instance rather than asking the original to defend itself.",
      "Scale review breadth to risk: low-stakes content may need one reviewer, while critical artifacts justify multiple independent reviewers with disagreement escalation.",
    ],
    commonPitfalls: [
      "Asking the producing instance to 'double-check your answer' in-context and treating agreement as verification, which mostly measures confidence, not correctness.",
      "Running only isolated per-file reviews and shipping, missing cross-file contradictions that only a holistic pass catches.",
    ],
    tradeoffs: [
      {
        scenario: "High-stakes generated artifacts requiring audit-grade accuracy",
        choose: "Independent cross-instance reviewers plus a final integration pass",
        over: "Single-pass self-review in the generating context",
        because:
          "Clean-context reviewers break the shared blind spots of same-context checking at the cost of additional tokens and orchestration complexity.",
      },
    ],
    furtherReading: [
      {
        title: "Chain complex prompts effectively",
        url: "https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      },
    ],
    lastVerified: "2026-08",
  },
];
