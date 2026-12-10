import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { CertProgress } from "../components/CertProgress";
import { Card, Divider, LinkBtn, PageHeader, ProgressBar, Stat, Tag } from "../components/ui";
import { useCert } from "../lib/hooks";

export function CertOverview() {
  const cert = useCert();
  const objectiveCount = cert.domains.reduce((s, d) => s + d.objectives.length, 0);
  const heaviest = [...cert.domains].sort((a, b) => b.weight - a.weight)[0];

  return (
    <Page>
      <PageHeader eyebrow={`${cert.code} · ${cert.issuer}`} title={cert.name} lede={cert.tagline}>
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="good">Live</Tag>
          <Tag>{cert.domains.length} domains</Tag>
          <Tag>{objectiveCount} objectives</Tag>
          <Tag>{cert.questions.length} questions</Tag>
          <Tag>{cert.exam.scenariosTotal} scenarios</Tag>
        </div>
      </PageHeader>

      <section className="grid gap-4 border-b border-rule py-7 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Exam length" value={`${cert.exam.questionCount} q`} sub={`${cert.exam.minutes} minutes`} />
        <Stat label="Passing score" value={cert.exam.passingScore} sub={`of ${cert.exam.scoreMax} · ${cert.exam.passPercentage}%`} />
        <Stat label="Scenarios" value={`${cert.exam.scenariosShown} of ${cert.exam.scenariosTotal}`} sub="drawn at random" />
        <Stat label="Format" value="1 of 4" sub="scenario-anchored MCQ" />
      </section>

      <section className="grid gap-10 py-10 lg:grid-cols-[1.45fr_0.85fr]">
        <div>
          <div className="mb-5 flex items-baseline justify-between">
            <h2 className="font-serif text-[1.35rem] font-semibold">Domain weighting</h2>
            <Link to={`${cert.route}/blueprint`} className="ui text-[12.5px] text-accent no-underline hover:underline">
              Full blueprint →
            </Link>
          </div>

          <div className="overflow-hidden rounded-card border border-rule">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-2">
                  <th className="ui px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-muted">Domain</th>
                  <th className="ui px-4 py-2 text-[10.5px] font-medium uppercase tracking-[0.1em] text-muted">Topic</th>
                  <th className="ui px-4 py-2 text-right text-[10.5px] font-medium uppercase tracking-[0.1em] text-muted">Weight</th>
                  <th className="ui px-4 py-2 text-right text-[10.5px] font-medium uppercase tracking-[0.1em] text-muted">~ Qs</th>
                </tr>
              </thead>
              <tbody>
                {cert.domains.map((d) => (
                  <tr key={d.id} className="border-t border-rule">
                    <td className="px-4 py-3">
                      <span className="mono text-[11.5px] text-accent">D{d.number}</span>
                    </td>
                    <td className="px-4 py-3">
                      <Link to={`${cert.route}/study/${d.id}`} className="text-[14.5px] no-underline hover:text-accent">
                        {d.name}
                      </Link>
                      <p className="ui mt-0.5 text-[11px] text-muted">{d.objectives.length} objectives</p>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="score text-[13px]">{d.weight}%</span>
                        <div className="w-14">
                          <ProgressBar value={d.weight} max={heaviest?.weight ?? 27} />
                        </div>
                      </div>
                    </td>
                    <td className="mono px-4 py-3 text-right text-[12px] text-muted">
                      {Math.round((d.weight / 100) * cert.exam.questionCount)}
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t border-rule bg-surface-2">
                  <td className="ui px-4 py-2 text-[11px] text-muted" colSpan={2}>
                    Weights sum to 100
                  </td>
                  <td className="score px-4 py-2 text-right text-[12px]">
                    {cert.domains.reduce((s, d) => s + d.weight, 0)}%
                  </td>
                  <td className="mono px-4 py-2 text-right text-[12px] text-muted">{cert.exam.questionCount}</td>
                </tr>
              </tfoot>
            </table>
          </div>

          <p className="mt-4 text-[13.5px] leading-[1.65] text-muted">
            {heaviest ? (
              <>
                <span className="text-ink">{heaviest.name}</span> is the heaviest domain at {heaviest.weight}%. If time
                is short, study D1 and D3 first — together they are{" "}
                {cert.domains
                  .filter((d) => d.number === 1 || d.number === 3)
                  .reduce((s, d) => s + d.weight, 0)}
                % of the paper.
              </>
            ) : null}
          </p>

          <Divider className="my-8" />

          <h2 className="mb-4 font-serif text-[1.35rem] font-semibold">Study path</h2>
          <ol className="grid gap-3">
            {[
              { t: "Read the blueprint", d: "Know the six scenarios and where the marks sit.", to: `${cert.route}/blueprint` },
              { t: "Work the domain guides", d: `${objectiveCount} objectives, each with a TL;DR, must-knows and pitfalls.`, to: `${cert.route}/study` },
              { t: "Drill the anti-patterns", d: "The seven wrong answers the exam reuses.", to: `${cert.route}/anti-patterns` },
              { t: "Quiz by domain and difficulty", d: `${cert.questions.length} questions with per-distractor rebuttals.`, to: `${cert.route}/quiz` },
              { t: "Sit a timed mock", d: `${cert.exam.questionCount} questions, ${cert.exam.minutes} minutes, domain-weighted.`, to: `${cert.route}/mock` },
            ].map((step, i) => (
              <li key={step.t}>
                <Link to={step.to} className="group flex gap-4 rounded-card border border-rule px-4 py-3 no-underline transition-colors hover:border-accent">
                  <span className="mono mt-0.5 text-[11px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="ui block text-[13.5px] font-medium text-ink group-hover:text-accent">{step.t}</span>
                    <span className="block text-[13px] leading-snug text-muted">{step.d}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ol>
        </div>

        <aside className="grid content-start gap-5">
          <Card className="p-5">
            <p className="eyebrow mb-3">Your progress</p>
            <CertProgress certId={cert.id} />
            <LinkBtn to={`${cert.route}/progress`} className="mt-4 w-full">
              Open progress
            </LinkBtn>
          </Card>

          <Card className="p-5">
            <p className="eyebrow mb-3">The six scenarios</p>
            <p className="mb-3 text-[13px] leading-[1.6] text-muted">
              Four are drawn at random. Every question is anchored to one of them.
            </p>
            <ul className="grid gap-2.5">
              {cert.scenarios.map((s) => (
                <li key={s.id} className="border-t border-rule pt-2.5 first:border-0 first:pt-0">
                  <p className="ui text-[12.5px] font-medium leading-snug text-ink">
                    <span className="mono mr-1.5 text-[10.5px] text-accent">S{s.number}</span>
                    {s.title}
                  </p>
                  <p className="mono mt-0.5 text-[10px] text-muted">{s.domains.join(" · ")}</p>
                </li>
              ))}
            </ul>
          </Card>

          <div className="rounded-card border border-rule bg-surface-2 p-5">
            <p className="eyebrow mb-2">Note</p>
            <p className="text-[13px] leading-[1.62] text-muted">
              This is an independent study resource. Exam facts follow Anthropic&apos;s public exam guide; question
              content is original practice material, not leaked exam content.
            </p>
          </div>
        </aside>
      </section>
    </Page>
  );
}
