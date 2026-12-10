import { Link } from "react-router-dom";
import { AgenticLoopDiagram } from "../components/AgenticLoopDiagram";
import { Page } from "../components/Layout";
import { Card, Divider, PageHeader, Stat, Tag } from "../components/ui";
import { useCert } from "../lib/hooks";

export function BlueprintPage() {
  const cert = useCert();
  const objectiveCount = cert.domains.reduce((s, d) => s + d.objectives.length, 0);

  return (
    <Page>
      <PageHeader
        eyebrow={`${cert.code} · exam blueprint`}
        title="What the exam actually tests"
        lede="The credential does not test whether you can use Claude. It tests whether you can architect production systems around it: agentic control flow, multi-agent topology, tool contracts, Claude Code configuration, prompt precision, and what survives a long context."
      />

      <section className="grid gap-4 border-b border-rule py-7 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Questions" value={cert.exam.questionCount} sub={cert.exam.format} />
        <Stat label="Duration" value={`${cert.exam.minutes} min`} sub="≈ 2 min per question" />
        <Stat label="Passing" value={`${cert.exam.passingScore}/${cert.exam.scoreMax}`} sub={`${cert.exam.passPercentage}% threshold`} />
        <Stat label="Scenarios" value={`${cert.exam.scenariosShown}/${cert.exam.scenariosTotal}`} sub="randomly selected" />
      </section>

      <section className="grid gap-10 py-10 lg:grid-cols-[1.5fr_0.8fr]">
        <div>
          <h2 className="mb-4 font-serif text-[1.4rem] font-semibold">The mental model that passes</h2>
          <p className="max-w-prose2 text-[15.5px] leading-[1.75] text-muted">
            Most wrong answers are architecturally plausible but miss one trade-off. The exam rewards a single
            consistent principle: <span className="text-ink">deterministic over probabilistic</span>. When a question
            asks how to guarantee ordering, compliance, or a policy limit, the answer is programmatic — a hook, a
            prerequisite, a schema — never a prompt instruction. Prompts guide; code enforces.
          </p>
          <p className="mt-3 max-w-prose2 text-[15.5px] leading-[1.75] text-muted">
            Everything else follows from that: <span className="mono text-[13.5px] text-ink">stop_reason</span> over
            text parsing, prerequisite gates over "please do this first", <span className="mono text-[13.5px] text-ink">isRetryable</span>{" "}
            over a blanket retry, schema enforcement over asking nicely for JSON, and scoped tools over giving every
            agent everything.
          </p>

          <Divider className="my-8" />

          <h2 className="mb-4 font-serif text-[1.4rem] font-semibold">Control flow, in one figure</h2>
          <AgenticLoopDiagram />

          <Divider className="my-8" />

          <h2 className="mb-4 font-serif text-[1.4rem] font-semibold">Domain breakdown</h2>
          <div className="grid gap-3">
            {cert.domains.map((d) => (
              <Card key={d.id} className="p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="font-serif text-[1.05rem] font-semibold">
                    <span className="mono mr-2 text-[12px] text-accent">D{d.number}</span>
                    <Link to={`${cert.route}/study/${d.id}`} className="no-underline hover:text-accent">
                      {d.name}
                    </Link>
                  </h3>
                  <span className="score text-[13px]">{d.weight}%</span>
                </div>
                <p className="mt-1.5 text-[13.5px] leading-[1.62] text-muted">{d.blurb}</p>
                <ul className="mt-3 grid gap-1 sm:grid-cols-2">
                  {d.objectives.map((o) => (
                    <li key={o.id} className="flex gap-2 text-[12.5px] leading-snug text-muted">
                      <span className="mono shrink-0 text-[10.5px] text-accent">{o.id}</span>
                      <span>{o.title}</span>
                    </li>
                  ))}
                </ul>
              </Card>
            ))}
          </div>
        </div>

        <aside className="grid content-start gap-5">
          <Card className="p-5">
            <p className="eyebrow mb-3">Format</p>
            <dl className="grid gap-2.5 text-[13px]">
              {[
                ["Questions", `${cert.exam.questionCount}`],
                ["Minutes", `${cert.exam.minutes}`],
                ["Passing", `${cert.exam.passingScore} / ${cert.exam.scoreMax}`],
                ["Scale", `${cert.exam.scoreMin}–${cert.exam.scoreMax}`],
                ["Scenarios", `${cert.exam.scenariosShown} of ${cert.exam.scenariosTotal}`],
                ["Objectives", `${objectiveCount}`],
              ].map(([k, v]) => (
                <div key={k} className="flex items-baseline justify-between border-b border-rule pb-2 last:border-0 last:pb-0">
                  <dt className="ui text-muted">{k}</dt>
                  <dd className="mono text-ink">{v}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-3 text-[12.5px] leading-relaxed text-muted">
              {cert.exam.format}. Scaled scoring means the pass mark is a fixed 720, not a curve.
            </p>
          </Card>

          <Card className="p-5">
            <p className="eyebrow mb-3">Target candidate</p>
            <p className="text-[13px] leading-[1.65] text-muted">
              The guide describes six months or more of hands-on production work with the Agent SDK and Claude Code:
              multi-agent orchestration, tool integration, hooks, and configuration for teams. The exam assumes that
              experience rather than teaching it.
            </p>
          </Card>

          <div className="rounded-card border border-rule bg-surface-2 p-5">
            <p className="eyebrow mb-2">Exam-day heuristic</p>
            <p className="text-[13px] leading-[1.65] text-muted">
              Read every stem for the constraint: auditability, cost, latency, or an absolute prohibition. Absolute
              prohibitions have exactly one right answer, and it is never a prompt.
            </p>
          </div>
        </aside>
      </section>

      <section className="border-t border-rule py-10">
        <div className="mb-5 flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-serif text-[1.4rem] font-semibold">The six scenarios</h2>
          <p className="ui text-[12px] text-muted">
            {cert.exam.scenariosShown} drawn at random · every question anchored to one
          </p>
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {cert.scenarios.map((s) => (
            <Card key={s.id} className="flex flex-col p-5">
              <div className="flex items-center justify-between">
                <span className="mono text-[11px] text-accent">S{s.number}</span>
                <div className="flex gap-1">
                  {s.domains.map((d) => (
                    <span key={d} className="mono rounded border border-rule px-1 py-px text-[9.5px] text-muted">
                      {d}
                    </span>
                  ))}
                </div>
              </div>
              <h3 className="mt-2 font-serif text-[1rem] font-semibold leading-snug">{s.title}</h3>
              <p className="mt-1.5 text-[13px] leading-[1.6] text-muted">{s.description}</p>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-t border-rule py-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="eyebrow mr-2">Next</span>
          <Link className="ui text-[13px] text-accent no-underline hover:underline" to={`${cert.route}/study`}>
            Study guide →
          </Link>
          <Tag>or</Tag>
          <Link className="ui text-[13px] text-accent no-underline hover:underline" to={`${cert.route}/anti-patterns`}>
            Anti-patterns →
          </Link>
          <Tag>or</Tag>
          <Link className="ui text-[13px] text-accent no-underline hover:underline" to={`${cert.route}/mock`}>
            Mock exam →
          </Link>
        </div>
      </section>
    </Page>
  );
}
