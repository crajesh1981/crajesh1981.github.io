import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { Card, PageHeader, ProgressBar, Tag } from "../components/ui";
import { useCert } from "../lib/hooks";
import { lessonHref } from "../lib/lessons";
import { useCertProgress } from "../lib/useProgress";

export function StudyGuidePage() {
  const cert = useCert();
  const progress = useCertProgress(cert.id);
  const totalObjectives = cert.domains.reduce((s, d) => s + d.objectives.length, 0);
  const readCount = Object.keys(progress.notesRead).length;

  return (
    <Page>
      <PageHeader
        eyebrow={`${cert.code} · study guide`}
        title="Domain study guides"
        lede={`${totalObjectives} objectives, written as exam notes rather than documentation: a TL;DR, the concepts you must be able to state, the pitfalls the exam dresses up as answers, and the trade-off behind each design choice.`}
      >
        <div className="flex flex-wrap items-center gap-4">
          <div className="min-w-[220px] flex-1">
            <div className="ui mb-1.5 flex items-baseline justify-between text-[11.5px]">
              <span className="text-muted">Objectives read</span>
              <span className="mono text-ink">
                {readCount} / {totalObjectives}
              </span>
            </div>
            <ProgressBar value={readCount} max={totalObjectives} tone="good" />
          </div>
          <Tag>{cert.questions.length} questions available</Tag>
        </div>
      </PageHeader>

      <section className="grid gap-5 py-10">
        {cert.domains.map((domain) => {
          const read = domain.objectives.filter((o) => progress.notesRead[o.id]).length;
          return (
            <Card key={domain.id} className="overflow-hidden">
              <div className="grid gap-5 p-5 md:grid-cols-[1fr_240px] md:p-6">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="mono text-[11.5px] text-accent">D{domain.number}</span>
                    <h2 className="font-serif text-[1.2rem] font-semibold leading-tight">{domain.name}</h2>
                    <Tag tone="accent">{domain.weight}%</Tag>
                  </div>
                  <p className="mt-2 max-w-[70ch] text-[13.8px] leading-[1.65] text-muted">{domain.blurb}</p>

                  <ul className="mt-4 grid gap-1.5">
                    {domain.objectives.map((o) => {
                      const isRead = Boolean(progress.notesRead[o.id]);
                      return (
                        <li key={o.id}>
                          <Link
                            to={lessonHref(cert, domain.id, o)}
                            className="group flex items-start gap-2.5 rounded px-1.5 py-1 no-underline transition-colors hover:bg-surface-2"
                          >
                            <span
                              aria-hidden="true"
                              className={`mt-1 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border text-[8px] ${
                                isRead ? "border-[var(--good)] bg-good-soft text-[var(--good)]" : "border-rule text-transparent"
                              }`}
                            >
                              ✓
                            </span>
                            <span className="mono mt-px shrink-0 text-[10.5px] text-accent">{o.id}</span>
                            <span className="ui text-[13px] leading-snug text-ink group-hover:text-accent">{o.title}</span>
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-rule pt-4 md:border-l md:border-t-0 md:pl-5 md:pt-0">
                  <div>
                    <p className="eyebrow mb-1.5">Read</p>
                    <p className="score text-[1.2rem]">
                      {read}
                      <span className="ui text-[11px] text-muted"> / {domain.objectives.length}</span>
                    </p>
                    <div className="mt-2">
                      <ProgressBar value={read} max={domain.objectives.length} tone="good" />
                    </div>
                  </div>
                  <div className="grid gap-2">
                    <Link
                      to={`${cert.route}/study/${domain.id}`}
                      className="ui rounded-md border border-rule px-3 py-2 text-center text-[12.5px] font-medium no-underline transition-colors hover:border-accent hover:text-accent"
                    >
                      Open domain guide
                    </Link>
                    <Link
                      to={`${cert.route}/quiz?domain=${domain.id}`}
                      className="ui rounded-md border border-rule px-3 py-2 text-center text-[12.5px] font-medium no-underline transition-colors hover:border-accent hover:text-accent"
                    >
                      Quiz this domain
                    </Link>
                  </div>
                </div>
              </div>
            </Card>
          );
        })}
      </section>
    </Page>
  );
}
