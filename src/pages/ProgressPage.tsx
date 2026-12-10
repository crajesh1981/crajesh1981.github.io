import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { Btn, Card, Divider, PageHeader, ProgressBar, Stat, Tag } from "../components/ui";
import { useCert } from "../lib/hooks";
import { resetProgress } from "../lib/progress";
import { useCertProgress } from "../lib/useProgress";

export function ProgressPage() {
  const cert = useCert();
  const progress = useCertProgress(cert.id);
  const [confirming, setConfirming] = useState(false);

  const answered = Object.keys(progress.questions).length;
  const correctEver = Object.values(progress.questions).filter((q) => q.lastCorrect).length;
  const accuracy = answered ? Math.round((correctEver / answered) * 100) : 0;
  const totalObjectives = cert.domains.reduce((s, d) => s + d.objectives.length, 0);
  const read = Object.keys(progress.notesRead).length;

  const domainRows = useMemo(() => {
    const byDomain = new Map<string, { answered: number; correct: number; total: number }>();
    for (const domain of cert.domains) {
      const qs = cert.questions.filter((q) => q.domain === domain.id);
      let a = 0;
      let c = 0;
      for (const q of qs) {
        const cell = progress.questions[q.id];
        if (!cell) continue;
        a += 1;
        if (cell.lastCorrect) c += 1;
      }
      byDomain.set(domain.id, { answered: a, correct: c, total: qs.length });
    }
    return cert.domains.map((d) => ({ domain: d, ...(byDomain.get(d.id) ?? { answered: 0, correct: 0, total: 0 }) }));
  }, [cert, progress.questions]);

  const weakest = [...domainRows].filter((r) => r.answered > 0).sort((a, b) => a.correct / a.answered - b.correct / b.answered)[0];
  const readiness = Math.round((read * 0.4 + (answered / Math.max(1, cert.questions.length)) * 0.6) * 100);

  return (
    <Page>
      <PageHeader
        eyebrow={`${cert.code} · progress`}
        title="Where you actually are"
        lede="Answered questions, accuracy on the most recent attempt per question, objectives read, and every mock score. Stored in this browser only."
      >
        <div className="flex flex-wrap items-center gap-2">
          <Tag>{answered} of {cert.questions.length} questions attempted</Tag>
          <Tag>{progress.attempts.length} sessions recorded</Tag>
          {progress.mockBest !== null ? <Tag tone="good">Best mock {progress.mockBest}%</Tag> : null}
        </div>
      </PageHeader>

      <section className="grid gap-4 border-b border-rule py-7 sm:grid-cols-2 lg:grid-cols-4">
        <Stat label="Bank covered" value={`${Math.round((answered / Math.max(1, cert.questions.length)) * 100)}%`} sub={`${answered} / ${cert.questions.length}`} />
        <Stat label="Accuracy" value={answered ? `${accuracy}%` : "—"} sub="latest attempt per question" />
        <Stat label="Objectives read" value={`${read}/${totalObjectives}`} sub="marked in the study guide" />
        <Stat label="Readiness" value={`${readiness}%`} sub="40% reading · 60% coverage" />
      </section>

      <div className="grid gap-8 py-9 lg:grid-cols-[1.4fr_0.85fr]">
        <div>
          <h2 className="mb-3 font-serif text-[1.2rem] font-semibold">Per domain</h2>
          <Card className="overflow-hidden">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="bg-surface-2">
                  <th className="ui px-4 py-2 text-[10.5px] uppercase tracking-[0.1em] text-muted">Domain</th>
                  <th className="ui px-3 py-2 text-right text-[10.5px] uppercase tracking-[0.1em] text-muted">Seen</th>
                  <th className="ui px-3 py-2 text-right text-[10.5px] uppercase tracking-[0.1em] text-muted">Correct</th>
                  <th className="ui px-4 py-2 text-right text-[10.5px] uppercase tracking-[0.1em] text-muted">Accuracy</th>
                </tr>
              </thead>
              <tbody>
                {domainRows.map(({ domain, answered: a, correct: c, total }) => {
                  const pct = a ? Math.round((c / a) * 100) : 0;
                  return (
                    <tr key={domain.id} className="border-t border-rule">
                      <td className="px-4 py-2.5 text-[13px]">
                        <span className="mono mr-2 text-[10.5px] text-accent">{domain.id}</span>
                        <Link to={`${cert.route}/study/${domain.id}`} className="no-underline hover:text-accent">
                          {domain.name}
                        </Link>
                      </td>
                      <td className="mono px-3 py-2.5 text-right text-[11.5px] text-muted">
                        {a}/{total}
                      </td>
                      <td className="mono px-3 py-2.5 text-right text-[11.5px]">{c}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex items-center justify-end gap-2">
                          <span className="mono text-[11.5px]">{a ? `${pct}%` : "—"}</span>
                          <div className="w-16">
                            <ProgressBar value={pct} tone={pct >= 72 ? "good" : "bad"} />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </Card>

          <h2 className="mb-3 mt-8 font-serif text-[1.2rem] font-semibold">Session history</h2>
          {progress.attempts.length === 0 ? (
            <p className="rounded-card border border-dashed border-rule px-4 py-8 text-center text-[13px] text-muted">
              No sessions yet. A quiz or mock exam will appear here.
            </p>
          ) : (
            <div className="grid gap-2">
              {progress.attempts.slice(0, 12).map((a, i) => (
                <div key={`${a.at}-${i}`} className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-rule px-4 py-2.5">
                  <div className="flex items-center gap-3">
                    <span className="ui rounded border border-rule px-1.5 py-0.5 text-[10px] uppercase tracking-[0.08em] text-muted">
                      {a.mode}
                    </span>
                    <span className="mono text-[11.5px] text-muted">
                      {new Date(a.at).toLocaleDateString(undefined, { day: "2-digit", month: "short" })} ·{" "}
                      {new Date(a.at).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="mono text-[11.5px] text-muted">
                      {a.correct}/{a.total}
                    </span>
                    <span className={`score text-[13px] ${a.pct >= 72 ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                      {Math.round(a.pct)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <aside className="grid content-start gap-5">
          <Card className="p-5">
            <p className="eyebrow mb-2">Recommendation</p>
            {weakest ? (
              <>
                <p className="text-[13px] leading-[1.65] text-muted">
                  Your weakest measured domain is{" "}
                  <span className="text-ink">{weakest.domain.name}</span> at{" "}
                  {Math.round((weakest.correct / Math.max(1, weakest.answered)) * 100)}%. With a {weakest.domain.weight}%
                  exam weight, that is the highest-value hour you can spend.
                </p>
                <Link
                  to={`${cert.route}/study/${weakest.domain.id}`}
                  className="ui mt-3 inline-block text-[12.5px] text-accent no-underline hover:underline"
                >
                  Open the domain guide →
                </Link>
              </>
            ) : (
              <p className="text-[13px] leading-[1.65] text-muted">
                No answers recorded yet, so there is nothing to rank. Start with a{" "}
                <Link to={`${cert.route}/quiz`} className="text-accent no-underline hover:underline">
                  filtered quiz
                </Link>{" "}
                at Intermediate to calibrate.
              </p>
            )}
          </Card>

          <Card className="p-5">
            <p className="eyebrow mb-3">Mock exams</p>
            <div className="flex items-baseline justify-between">
              <span className="ui text-[12px] text-muted">Best score</span>
              <span className="score text-[1.2rem]">{progress.mockBest === null ? "—" : `${progress.mockBest}%`}</span>
            </div>
            {progress.mockBestAt ? (
              <p className="ui mt-1 text-[11px] text-muted">
                set {new Date(progress.mockBestAt).toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" })}
              </p>
            ) : null}
            <Divider className="my-3" />
            <Link
              to={`${cert.route}/mock`}
              className="ui text-[12.5px] text-accent no-underline hover:underline"
            >
              Take a timed mock →
            </Link>
          </Card>

          <div className="rounded-card border border-rule bg-surface-2 p-5">
            <p className="eyebrow mb-2">Reset</p>
            <p className="text-[12.5px] leading-[1.6] text-muted">
              Clears every answer, read objective, and session for {cert.code} in this browser. It cannot be undone.
            </p>
            {confirming ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <Btn
                  kind="primary"
                  onClick={() => {
                    resetProgress(cert.id);
                    setConfirming(false);
                  }}
                >
                  Yes, reset everything
                </Btn>
                <Btn onClick={() => setConfirming(false)}>Cancel</Btn>
              </div>
            ) : (
              <Btn onClick={() => setConfirming(true)} className="mt-3">
                Reset progress
              </Btn>
            )}
          </div>
        </aside>
      </div>
    </Page>
  );
}
