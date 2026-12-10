import type { Question } from "../../types";

export const d4Extra: Question[] = [
  {
    id: "q-d4-101",
    domain: "D4",
    objective: "4.1",
    type: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    stem:
      "A claims-triage pipeline flags suspicious expense reports for human audit, and reviewers complain that roughly 40 percent of flags turn out to be legitimate expenses with full receipts attached. The system prompt currently says to be careful and only flag genuinely suspicious reports. Which change most directly reduces these false positives?",
    options: [
      {
        key: "A",
        text: "Replace the vague instruction with explicit inclusion and exclusion criteria, plus a worked example of a legitimate expense that must not be flagged",
        correct: true,
      },
      {
        key: "B",
        text: "Set temperature to 0 so the model stops improvising marginal flags",
        correct: false,
      },
      {
        key: "C",
        text: "Instruct the model to flag no more than 10 percent of each batch",
        correct: false,
      },
      {
        key: "D",
        text: "Repeat the be-careful instruction in every user turn as well as the system prompt",
        correct: false,
      },
    ],
    explanation:
      "The complaint describes a decision-boundary problem: the model lacks a definition of suspicious, so it resolves borderline cases generously. Explicit criteria for what counts, paired with an exclusion rule and a negative example, give the model a testable rule instead of an adjective. Temperature and repetition change sampling and emphasis, not the definition, and a numeric quota suppresses true positives along with false ones. Precision improves when the prompt states the rule, not when it restates the mood.",
    correctRationale:
      "Precision rises when inclusion and exclusion criteria turn a vague adjective into a checkable rule, and negative examples anchor the boundary.",
    whyIncorrect: {
      B: "Temperature controls sampling variance; at 0 the same over-broad definition of suspicious still produces the same flags.",
      C: "A per-batch quota caps volume without teaching the boundary and will suppress genuine findings to hit the number.",
      D: "Repetition adds emphasis, not criteria; the model still has no operational definition of suspicious.",
    },
    keyConcept: "Explicit criteria and negative examples raise precision",
    commonTrap: "Restating a vague instruction more forcefully instead of writing testable criteria.",
    decisionType: "PROMPTING",
    concept: "precision through explicit criteria",
    references: [
      {
        title: "Be clear and direct",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/be-clear-direct",
      },
      {
        title: "Prompt engineering overview",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-102",
    domain: "D4",
    objective: "4.1",
    type: "MULTIPLE_RESPONSE",
    difficulty: "HARD",
    stem:
      "You are rewriting the system prompt for a contract-clause reviewer. Every flag costs a lawyer twenty minutes, so precision matters far more than recall, and legal has asked for the exact clause to be quoted on each objection. Which changes are likely to raise precision? (Select all that apply.)",
    options: [
      {
        key: "A",
        text: "Replace the phrase flag risky language with a numbered rubric listing the clause patterns that count as risky and the patterns that are explicitly out of scope",
        correct: true,
      },
      {
        key: "B",
        text: "Require a verbatim quote from the source document for every flag, and treat the absence of a quote as a reason not to flag",
        correct: true,
      },
      {
        key: "C",
        text: "Allow a flag only when the clause conflicts with a named policy rule supplied in the context",
        correct: true,
      },
      {
        key: "D",
        text: "Append an instruction to double-check the answer carefully before responding",
        correct: false,
      },
    ],
    explanation:
      "All three accepted changes narrow the decision boundary in a way the model can verify. A rubric with an out-of-scope list tells the model which plausible-looking clauses are not findings, a mandatory quote forces each flag to be grounded in text that actually exists, and a named policy rule replaces judgment with a lookup. The self-check instruction adds no new information, so it mostly increases confidence in whatever the model already produced. Precision work is about defining the boundary, not about asking for more care.",
    correctRationale:
      "Rubric scoping, quote grounding, and a policy anchor each supply a checkable condition that excludes borderline cases.",
    whyIncorrect: {
      D: "Asking the model to double-check without new criteria reinforces its existing reasoning rather than correcting an over-broad definition.",
    },
    keyConcept: "Precision is bought with exclusions, not emphasis",
    commonTrap: "Adding review instructions when the missing piece is a definition of what should not be flagged.",
    decisionType: "PROMPTING",
    concept: "precision rubric design",
    references: [
      {
        title: "Be clear and direct",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/be-clear-direct",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-103",
    domain: "D4",
    objective: "4.2",
    type: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    stem:
      "A support-ticket classifier is 96 percent accurate on common billing questions but consistently mislabels refund disputes that mention chargebacks, a pattern that appears in about 2 percent of traffic. The instruction set is clear and the output already conforms to a JSON schema. What is the most effective next step?",
    options: [
      {
        key: "A",
        text: "Add a small set of diverse few-shot examples that includes correctly labeled chargeback refund disputes",
        correct: true,
      },
      {
        key: "B",
        text: "Add fifty more examples of the common billing questions the model already handles",
        correct: false,
      },
      {
        key: "C",
        text: "Raise the temperature so rarer labels have a chance of being sampled",
        correct: false,
      },
      {
        key: "D",
        text: "Add an other label to the enum so ambiguous tickets have somewhere to go",
        correct: false,
      },
    ],
    explanation:
      "The failure is concentrated in one rare pattern, so the examples should cover that decision boundary rather than add volume on the majority class. A handful of diverse, correctly labeled chargeback cases shows the model how to distinguish a refund dispute from a routine billing question, which instructions alone left ambiguous. More easy examples reinforce the majority pattern, temperature adds randomness rather than knowledge, and a catch-all label hides the error instead of fixing it. This is the standard few-shot move: exemplars for exactly the behavior the base prompt fails to produce.",
    correctRationale:
      "Few-shot examples targeted at the failing edge case demonstrate the correct decision boundary where prose instructions stayed ambiguous.",
    whyIncorrect: {
      B: "Adding more majority-class examples strengthens the pattern that already works and does nothing for the rare mislabeled case.",
      C: "Temperature changes sampling randomness; it does not supply the missing distinction between refund disputes and billing questions.",
      D: "A catch-all label absorbs the error rather than teaching the correct classification, and it degrades the label set for downstream routing.",
    },
    keyConcept: "Few-shot examples should target edge cases",
    commonTrap: "Adding more examples of what already works instead of examples of the case that fails.",
    decisionType: "PROMPTING",
    concept: "few-shot example selection",
    references: [
      {
        title: "Multishot prompting",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/multishot-prompting",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-104",
    domain: "D4",
    objective: "4.2",
    type: "SINGLE_CHOICE",
    difficulty: "EXAM_READY",
    stem:
      "An extraction prompt ships four few-shot examples inside example tags. The model keeps reproducing the vendor name Acme Corp from the second example in outputs for unrelated invoices, even though the instructions state that every field must come from the document being processed. What is the best fix?",
    options: [
      {
        key: "A",
        text: "Rebuild the examples so every output value is visibly traceable to its own paired input, removing any value the model has to invent",
        correct: true,
      },
      {
        key: "B",
        text: "Remove the example tags and present the examples as plain prose instead",
        correct: false,
      },
      {
        key: "C",
        text: "Add a fifth example that uses a different vendor name",
        correct: false,
      },
      {
        key: "D",
        text: "Add a negative instruction telling the model never to output Acme Corp",
        correct: false,
      },
    ],
    explanation:
      "The examples contradict the written rule: their outputs contain vendor names that are not present in their inputs, so the model learns that inventing a plausible vendor is part of the task. Models follow demonstrated behavior over stated instructions when the two disagree. Rebuilding the examples so each output field is copied from its own input makes the demonstration agree with the rule, which is what removes the leakage. Tag hygiene and a bigger blacklist treat symptoms; the sample data is the actual defect.",
    correctRationale:
      "The examples taught value invention; making each example output traceable to its own input aligns the demonstration with the instruction.",
    whyIncorrect: {
      B: "Delimiters affect parsing, not the behavior being demonstrated; the examples still show invented values.",
      C: "Another example with a different literal name adds one more copyable string rather than removing the invented-value pattern.",
      D: "A blacklist suppresses one observed string while the examples continue to demonstrate invention with other names.",
    },
    keyConcept: "Examples override instructions when they conflict",
    commonTrap: "Patching the symptom with a negative instruction instead of fixing examples that demonstrate the wrong behavior.",
    decisionType: "PROMPTING",
    concept: "few-shot example consistency",
    references: [
      {
        title: "Multishot prompting",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/multishot-prompting",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-105",
    domain: "D4",
    objective: "4.3",
    type: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    stem:
      "An assistant has four tools: search the knowledge base, fetch a document, run a calculation, and write a record. On some requests it should call no tool at all and simply answer from the context already provided. Which tool_choice configuration fits this design?",
    options: [
      {
        key: "A",
        text: "tool_choice auto, leaving the model free to answer directly or select any tool",
        correct: true,
      },
      {
        key: "B",
        text: "tool_choice any, requiring at least one tool call on every turn",
        correct: false,
      },
      {
        key: "C",
        text: "tool_choice forced on run_calculation, since arithmetic is the most common need",
        correct: false,
      },
      {
        key: "D",
        text: "Remove the tool definitions and describe the four operations in prose instead",
        correct: false,
      },
    ],
    explanation:
      "The requirement explicitly includes a no-tool path, and auto is the only setting that permits it. Any forces the model to emit at least one tool call, so a question answerable from context would be routed into an unnecessary tool. Forcing a named tool guarantees that tool on every turn, which is the right choice only for single-purpose extraction endpoints. Dropping the definitions discards the schema enforcement the tools provide.",
    correctRationale:
      "Auto preserves both branches of the design: a direct answer when no tool is needed, and free tool selection when one is.",
    whyIncorrect: {
      B: "Any guarantees a tool call, so the legitimate answer-from-context path becomes impossible and the agent makes pointless calls.",
      C: "A forced named tool fires on every turn regardless of intent, turning a general assistant into a calculator.",
      D: "Prose descriptions lose the input schemas and the structured tool_use blocks the application relies on.",
    },
    keyConcept: "tool_choice auto vs any vs forced",
    commonTrap: "Forcing a tool to improve reliability when the task legitimately includes turns with no tool at all.",
    decisionType: "STRUCTURED_OUTPUT",
    concept: "tool_choice selection",
    references: [
      {
        title: "Tool use with Claude",
        url: "https://docs.claude.com/en/docs/build-with-claude/tool-use/overview",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-106",
    domain: "D4",
    objective: "4.3",
    type: "SINGLE_CHOICE",
    difficulty: "HARD",
    stem:
      "You force a tool whose input_schema requires vendor, total, a currency enum, and an ISO 8601 due_date. Validation against the schema passes on 99.7 percent of responses, yet downstream reconciliation rejects about 3 percent because the total does not equal the sum of the line items. What does this pattern show?",
    options: [
      {
        key: "A",
        text: "Schema enforcement guarantees shape and types, not business correctness, so semantic validation with a repair path is still required",
        correct: true,
      },
      {
        key: "B",
        text: "The schema is too permissive and needs more required fields to constrain the model",
        correct: false,
      },
      {
        key: "C",
        text: "The model is ignoring tool_choice and occasionally returning free text instead of tool arguments",
        correct: false,
      },
      {
        key: "D",
        text: "The currency enum is causing the model to miscompute line-item arithmetic",
        correct: false,
      },
    ],
    explanation:
      "The responses are structurally perfect and factually wrong in a way no schema can express: a cross-field arithmetic invariant is not part of JSON Schema validation. This is the syntactic versus semantic split. Forced tool use removes malformed output, but the model can still populate a valid number field with a plausible wrong total, so the application must run business-rule checks and either repair or escalate. Adding required fields would not express the sum constraint, and nothing here suggests free text or the enum is involved.",
    correctRationale:
      "A valid shape says nothing about whether the values satisfy cross-field business rules, which remain the application's responsibility.",
    whyIncorrect: {
      B: "More required fields tighten presence, not meaning; no field count expresses the requirement that total equals the line-item sum.",
      C: "Validation passes on 99.7 percent of responses, which is consistent with schema-conforming tool arguments rather than free text.",
      D: "The enum constrains a label; it has no bearing on whether the model computes or copies the correct total.",
    },
    keyConcept: "Syntactic vs semantic validation",
    commonTrap: "Treating schema-valid output as correct output and skipping business-rule checks.",
    decisionType: "STRUCTURED_OUTPUT",
    concept: "semantic validation after schema enforcement",
    references: [
      {
        title: "Tool use with Claude",
        url: "https://docs.claude.com/en/docs/build-with-claude/tool-use/overview",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-107",
    domain: "D4",
    objective: "4.3",
    type: "SINGLE_CHOICE",
    difficulty: "EXAM_READY",
    stem:
      "An invoice extractor must emit a purchase_order field that is absent on roughly a third of documents, plus a status field limited to approved, pending, or rejected. A reviewer objects that the current schema marks purchase_order required and types status as a free string. Which redesign is correct?",
    options: [
      {
        key: "A",
        text: "Keep purchase_order required but nullable, and constrain status with an enum of the three allowed values",
        correct: true,
      },
      {
        key: "B",
        text: "Make purchase_order optional, drop status from the schema, and parse it from a notes field",
        correct: false,
      },
      {
        key: "C",
        text: "Keep purchase_order required and instruct the model to write N/A when the number is missing",
        correct: false,
      },
      {
        key: "D",
        text: "Type both fields as optional strings and rely on downstream cleanup",
        correct: false,
      },
    ],
    explanation:
      "Two distinct problems are being solved. A required-but-nullable field keeps the key present on every response while letting the model state honestly that the document has no purchase order, so consumers can tell absence-in-document apart from skipped extraction. An enum collapses the status space to the three legal values and removes free-text drift entirely. Writing N/A creates a sentinel that every consumer must special-case, dropping the field loses information, and optional strings defer the whole contract to cleanup code.",
    correctRationale:
      "Nullable models genuine absence without fabrication, and an enum removes invalid categories by construction.",
    whyIncorrect: {
      B: "Dropping status from the schema gives up the constraint entirely and pushes parsing into fragile text handling.",
      C: "A sentinel string pollutes a typed field and forces every downstream consumer to special-case it.",
      D: "Optional free strings defeat the point of the schema and move validation into code that has no contract to check against.",
    },
    keyConcept: "Nullable fields and enums shrink the output space",
    commonTrap: "Using placeholder strings instead of nullable types to represent data that is genuinely absent.",
    decisionType: "STRUCTURED_OUTPUT",
    concept: "nullable and enum schema design",
    references: [
      {
        title: "Tool use with Claude",
        url: "https://docs.claude.com/en/docs/build-with-claude/tool-use/overview",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-108",
    domain: "D4",
    objective: "4.4",
    type: "SINGLE_CHOICE",
    difficulty: "MEDIUM",
    stem:
      "A nightly extraction job returns schema-valid JSON for every document, but about 4 percent fail the business rule that due_date must fall within 90 days of invoice_date. Your retry wrapper currently resends the identical request and sees the same failure. Which change makes retries effective?",
    options: [
      {
        key: "A",
        text: "Append the validator message and the offending values as a user turn, then retry with the same document and conversation state",
        correct: true,
      },
      {
        key: "B",
        text: "Increase the retry cap from three to twenty attempts on the identical request",
        correct: false,
      },
      {
        key: "C",
        text: "Relax the 90-day rule so fewer documents fail validation",
        correct: false,
      },
      {
        key: "D",
        text: "Switch the output to free text so the dates can be interpreted more loosely",
        correct: false,
      },
    ],
    explanation:
      "Retries on an unchanged prompt reproduce an unchanged failure, because nothing in the request tells the model what was wrong. Error-as-feedback works by carrying the validator's specific message, such as due_date must fall within 90 days of invoice_date, into the next attempt along with the prior response, so the model has a concrete correction target. More attempts at the same input just multiply the same mistake. Relaxing the rule or abandoning structure changes the requirement rather than fixing the extraction.",
    correctRationale:
      "Targeted error feedback gives the model an actionable correction, which is what distinguishes a useful retry from a repeat.",
    whyIncorrect: {
      B: "Attempts without new information converge on the same output; a higher cap only increases cost and latency.",
      C: "Weakening the rule changes the business requirement instead of correcting the extraction.",
      D: "Free text cannot express the date relationship any better and discards the schema guarantees the pipeline depends on.",
    },
    keyConcept: "Retry with error feedback",
    commonTrap: "Retrying the identical prompt and expecting a different result.",
    decisionType: "ERROR_HANDLING",
    concept: "error-as-feedback retry",
    references: [
      {
        title: "Chain prompts for larger workflows",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-109",
    domain: "D4",
    objective: "4.4",
    type: "SINGLE_CHOICE",
    difficulty: "HARD",
    stem:
      "A pipeline extracts a tax_id from scanned forms. In a sample of 200 forms, 12 contain no tax_id at all, and every retry for those 12 fails the same required-field validation. The loop is capped at three attempts and then routes to a manual queue. What is the correct diagnosis?",
    options: [
      {
        key: "A",
        text: "The schema requires a field those documents do not contain, so retries are futile and the contract or the routing must change",
        correct: true,
      },
      {
        key: "B",
        text: "The model needs more attempts, so raise the cap to ten before escalating",
        correct: false,
      },
      {
        key: "C",
        text: "The validator is too strict, so disable it for forms that lack a tax_id",
        correct: false,
      },
      {
        key: "D",
        text: "The batch should be rerun at a higher temperature so the model produces different answers",
        correct: false,
      },
    ],
    explanation:
      "A retry loop assumes the failure is a correctable generation error. Here the same rule fails on the same documents every time, which is the detected_pattern signal that the requirement is impossible for that input class: the source form has no tax_id to extract. Feeding that error back cannot help, because the model cannot invent a value without fabricating one. The fix is upstream, either a nullable field with an explicit absent value or a routing rule that sends forms without tax identifiers down a separate path. Disabling validation would let fabricated or missing values through.",
    correctRationale:
      "Systematic failure on inputs that cannot satisfy a constraint is a contract defect, not a generation defect, so no retry count will resolve it.",
    whyIncorrect: {
      B: "Additional attempts cannot extract a value the document does not contain; a higher cap only delays escalation.",
      C: "Disabling the check admits invalid records into the pipeline rather than modeling the absence honestly.",
      D: "Temperature adds sampling variance, not information; no setting makes an absent field present.",
    },
    keyConcept: "Recognizing when retry is futile",
    commonTrap: "Raising the retry cap when telemetry shows the same validation failing on the same inputs every time.",
    decisionType: "ERROR_HANDLING",
    concept: "futile retry detection",
    references: [
      {
        title: "Chain prompts for larger workflows",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      },
      {
        title: "Tool use with Claude",
        url: "https://docs.claude.com/en/docs/build-with-claude/tool-use/overview",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-110",
    domain: "D4",
    objective: "4.4",
    type: "MULTIPLE_RESPONSE",
    difficulty: "EXAM_READY",
    stem:
      "You are writing the validate-and-retry layer for a document extraction service that runs unattended overnight and feeds a finance system. A wrong value is far worse than a missing one, and no human watches the run. Which practices belong in that layer? (Select all that apply.)",
    options: [
      {
        key: "A",
        text: "Cap attempts at two or three, then route the item to a dead-letter queue with the failure recorded",
        correct: true,
      },
      {
        key: "B",
        text: "Feed the validator's specific error text and offending values back to the model on the next attempt",
        correct: true,
      },
      {
        key: "C",
        text: "Log validation failures grouped by rule so recurring defects get fixed in the prompt or schema",
        correct: true,
      },
      {
        key: "D",
        text: "Retry indefinitely until the output validates, since the model eventually converges on a passing answer",
        correct: false,
      },
    ],
    explanation:
      "A sound retry layer needs a bounded attempt budget, informative feedback, and telemetry. The cap protects cost and guarantees termination, routing failures to a queue preserves the rule that nothing unvalidated reaches finance, and the error text is what makes the second attempt different from the first. Grouping failures by rule turns individual retries into a signal about the prompt or schema, which is where systematic defects belong. Unbounded retries hide those defects and can loop forever on an item that will never validate.",
    correctRationale:
      "Bounded attempts, specific feedback, and rule-level logging together make the loop terminate, converge, and improve over time.",
    whyIncorrect: {
      D: "Unbounded retries burn budget, delay the run, and mask systematic defects that should be fixed upstream.",
    },
    keyConcept: "Anatomy of a validate-and-retry loop",
    commonTrap: "Treating retries as a fix for defects that belong in the prompt or the schema.",
    decisionType: "ERROR_HANDLING",
    concept: "validation retry design",
    references: [
      {
        title: "Chain prompts for larger workflows",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-111",
    domain: "D4",
    objective: "4.5",
    type: "MULTIPLE_RESPONSE",
    difficulty: "HARD",
    stem:
      "A team plans to move a 400,000-document classification backfill onto the Message Batches API, replacing work that currently runs through synchronous calls over several days. Before they commit, which properties of the Batch API should shape the design? (Select all that apply.)",
    options: [
      {
        key: "A",
        text: "Batch requests are priced at roughly half the cost of equivalent synchronous requests",
        correct: true,
      },
      {
        key: "B",
        text: "Results may take up to 24 hours, so the pipeline has to tolerate delay rather than expect a prompt reply",
        correct: true,
      },
      {
        key: "C",
        text: "Each request is independent and single-turn, so any history the model needs must be carried inside that request",
        correct: true,
      },
      {
        key: "D",
        text: "Requests sharing a custom_id are threaded into one multi-turn conversation by the API",
        correct: false,
      },
    ],
    explanation:
      "The Batch API trades latency for cost: half price, a completion window measured in hours up to 24, and no conversational state between entries. That combination suits a backfill and rules out anything interactive. Because each entry is a standalone single-turn call, an item that needs prior context must embed it in its own messages array. custom_id is a correlation key echoed back on the result, not a conversation identifier, and reusing one across requests does not merge them into a thread.",
    correctRationale:
      "The discount, the delay window, and single-turn independence are the three properties that determine whether and how a workload fits batching.",
    whyIncorrect: {
      D: "custom_id exists to join a result to its input record; it does not create or preserve multi-turn conversation state.",
    },
    keyConcept: "Batch API cost, latency, and independence",
    commonTrap: "Assuming a shared custom_id turns separate batch requests into a conversation.",
    decisionType: "COST",
    concept: "Message Batches characteristics",
    references: [
      {
        title: "Message Batches API",
        url: "https://docs.claude.com/en/docs/build-with-claude/message-batches",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-112",
    domain: "D4",
    objective: "4.5",
    type: "SINGLE_CHOICE",
    difficulty: "EXAM_READY",
    stem:
      "A product team wants a summarize-this-thread button in its support console that answers in about two seconds, and separately an overnight job that rescores 80,000 historical tickets. Licensing cost is a real concern for the overnight job. Which mechanism assignment is correct?",
    options: [
      {
        key: "A",
        text: "Synchronous or streaming calls for the button, Message Batches for the overnight rescore",
        correct: true,
      },
      {
        key: "B",
        text: "Message Batches for the button to keep cost low, synchronous calls for the rescore so it finishes sooner",
        correct: false,
      },
      {
        key: "C",
        text: "Message Batches for both, with the button polling for its result",
        correct: false,
      },
      {
        key: "D",
        text: "Synchronous calls for both, because batching is only available for a subset of models",
        correct: false,
      },
    ],
    explanation:
      "This is latency matching. The button is an interactive path with a two-second expectation, and the Batch API's completion window runs into hours, so polling can never satisfy it. The rescore is a large offline job that nobody waits on, which is exactly the profile where the 50 percent discount applies. Option B inverts both assignments and makes the interactive path unusable while wasting synchronous spend on bulk work. Batching is a pricing and throughput mechanism, not a universal default.",
    correctRationale:
      "Assign the interactive path to synchronous calls and the delay-tolerant bulk job to Batch, matching latency tolerance to mechanism.",
    whyIncorrect: {
      B: "This inverts the fit: the interactive button cannot wait for a batch, and the overnight job has no reason to pay synchronous prices.",
      C: "Polling does not shorten the batch completion window, so the two-second expectation still fails while the work is needlessly queued.",
      D: "The premise is false: the Batch API is designed for bulk offline work, and the cost problem on the rescore is exactly what it solves.",
    },
    keyConcept: "Match latency requirements to the mechanism",
    commonTrap: "Using Batch for interactive features because the discount looks attractive.",
    decisionType: "COST",
    concept: "batch vs synchronous selection",
    references: [
      {
        title: "Message Batches API",
        url: "https://docs.claude.com/en/docs/build-with-claude/message-batches",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-113",
    domain: "D4",
    objective: "4.6",
    type: "SINGLE_CHOICE",
    difficulty: "HARD",
    stem:
      "After generating a 900-line migration script, an engineer asks the same Claude conversation to review its own work. The review replies that it looks good, and the script later fails in production on a foreign-key ordering issue. What best explains the miss, and what should be done?",
    options: [
      {
        key: "A",
        text: "The reviewer inherited the generator's context and assumptions; a fresh instance given only the script and the acceptance criteria is more likely to catch it",
        correct: true,
      },
      {
        key: "B",
        text: "The model cannot review code at all, so only a deterministic linter should be trusted",
        correct: false,
      },
      {
        key: "C",
        text: "The script was too long, so reviewing each file separately would have caught the ordering issue",
        correct: false,
      },
      {
        key: "D",
        text: "The review needed a higher temperature to explore alternative interpretations of the schema",
        correct: false,
      },
    ],
    explanation:
      "Self-review inside the producing context tends to confirm prior reasoning: the same assumptions that produced the ordering bug are still present and still look correct. The failure here is cross-cutting rather than local, so it is precisely what an anchored reviewer misses. Independent instances with clean context and the rubric alone judge the artifact rather than the rationale, which is what surfaces this class of error. Per-file passes would make it worse, since the defect only appears in the interaction between statements.",
    correctRationale:
      "Clean-context reviewers break the shared blind spot; same-context review mostly measures the model's confidence in its own output.",
    whyIncorrect: {
      B: "Models can review code usefully, but only when the reviewer does not share the producer's assumptions; linters also cannot detect most ordering semantics.",
      C: "The defect is cross-cutting, so splitting the review into isolated fragments removes the context needed to see it.",
      D: "Temperature adjusts sampling; the problem is anchoring on the generator's rationale, not a lack of alternative interpretations.",
    },
    keyConcept: "Same-context self-review blindness",
    commonTrap: "Asking the producing instance to double-check its own answer and treating agreement as verification.",
    decisionType: "ORCHESTRATION",
    concept: "independent review instances",
    references: [
      {
        title: "Chain prompts for larger workflows",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
  {
    id: "q-d4-114",
    domain: "D4",
    objective: "4.6",
    type: "MULTIPLE_RESPONSE",
    difficulty: "EXAM_READY",
    stem:
      "A documentation team generates 60 API reference pages, one model call per page, and now needs a review stage before publishing. Previous releases shipped with contradictions between pages that nobody caught. Which design choices match the multi-instance review guidance? (Select all that apply.)",
    options: [
      {
        key: "A",
        text: "Review each page with a fresh instance that sees only that page and the acceptance criteria",
        correct: true,
      },
      {
        key: "B",
        text: "Follow the per-page pass with a holistic integration pass over the assembled set to catch contradictions between pages",
        correct: true,
      },
      {
        key: "C",
        text: "Return reviewer findings as targeted revision instructions to a fresh generator instance",
        correct: true,
      },
      {
        key: "D",
        text: "Have the generating instance re-read its own page in the same thread as the final gate",
        correct: false,
      },
    ],
    explanation:
      "The two-stage architecture exists because local and global defects need different passes. Per-page review with clean context and the rubric catches local errors cheaply, while a single holistic pass over the assembled set is the only thing that sees contradictions spanning pages, which is exactly the reported failure. Routing findings to a fresh generator avoids the original instance defending its own reasoning. Re-reading in the producing thread is the weakest option, since it reuses the assumptions that created the defect.",
    correctRationale:
      "Clean-context per-unit review, a single holistic pass, and revision by a fresh instance together cover local defects, cross-unit contradictions, and anchoring.",
    whyIncorrect: {
      D: "Same-thread self-review reuses the generator's assumptions and tends to confirm the output rather than challenge it.",
    },
    keyConcept: "Per-file pass plus integration pass",
    commonTrap: "Shipping with only isolated per-file reviews and missing cross-file contradictions.",
    decisionType: "ORCHESTRATION",
    concept: "multi-pass review architecture",
    references: [
      {
        title: "Chain prompts for larger workflows",
        url: "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/chain-prompts",
      },
    ],
    origin: "ORIGINAL",
    sourceBasis: "OFFICIAL_DOCUMENTATION",
    createdBy: "AI_ASSISTED",
    status: "PUBLISHED",
  },
];
