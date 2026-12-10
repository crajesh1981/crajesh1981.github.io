import { Link } from "react-router-dom";
import { BuildPipelineDiagram } from "../components/BuildPipelineDiagram";
import { FocusTimer } from "../components/FocusTimer";
import { Page } from "../components/Layout";
import { Divider } from "../components/ui";
import { useSiteTotals } from "../lib/useSiteTotals";

/**
 * Site home. Nothing here names a credential: it is a personal landing with
 * two working pieces — a focus timer and a readout of what this browser has
 * recorded — plus a short explanation of how the site is built.
 */
export function HomePage() {
  const totals = useSiteTotals();
  const hasData = totals.attempted > 0;

  return (
    <Page>
      <section className="border-b border-rule py-14 md:py-16">
        <h1 className="max-w-[18ch] font-serif text-[clamp(2.2rem,5.4vw,3.9rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
          Notes and study packs.
        </h1>
        <p className="mt-5 max-w-[54ch] text-pretty text-[17px] leading-[1.72] text-muted">
          A static workspace holding study packs for technical exams and the notes that go with them.
          Plain HTML and JavaScript — no backend, nothing tracked, nothing to sign up for.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-3">
          <Link
            to="/certifications"
            className="ui inline-flex items-center gap-2 rounded-md border border-accent bg-accent px-5 py-2.5 text-[13.5px] font-medium text-[var(--accent-ink)] no-underline transition-colors hover:brightness-95"
          >
            Certifications →
          </Link>
          <a
            href="https://github.com/crajesh1981"
            target="_blank"
            rel="noreferrer"
            className="ui inline-flex items-center gap-2 rounded-md border border-rule bg-surface px-5 py-2.5 text-[13.5px] font-medium text-ink no-underline transition-colors hover:border-accent hover:text-accent"
          >
            GitHub ↗
          </a>
        </div>
      </section>

      <section className="py-10">
        <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-serif text-[1.35rem] font-semibold tracking-[-0.01em]">Study desk</h2>
          <p className="ui text-[11.5px] text-muted">Runs in this browser · no account</p>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.12fr_0.88fr]">
          <FocusTimer />

          <div className="flex flex-col justify-center rounded-card border border-rule bg-surface p-5">
            <p className="eyebrow">This browser</p>

            {hasData ? (
              <>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
                  <div>
                    <dt className="ui text-[11px] uppercase tracking-[0.1em] text-muted">Answered</dt>
                    <dd className="score text-[1.6rem] leading-none">{totals.attempted}</dd>
                  </div>
                  <div>
                    <dt className="ui text-[11px] uppercase tracking-[0.1em] text-muted">Accuracy</dt>
                    <dd className="score text-[1.6rem] leading-none">{totals.accuracy}%</dd>
                  </div>
                  <div>
                    <dt className="ui text-[11px] uppercase tracking-[0.1em] text-muted">Mocks</dt>
                    <dd className="score text-[1.6rem] leading-none">{totals.mockExams}</dd>
                  </div>
                  <div>
                    <dt className="ui text-[11px] uppercase tracking-[0.1em] text-muted">Best score</dt>
                    <dd className="score text-[1.6rem] leading-none">
                      {totals.bestMock === null ? "—" : `${totals.bestMock}%`}
                    </dd>
                  </div>
                </dl>
                <Divider className="my-4" />
                <p className="ui text-[11.5px] leading-relaxed text-muted">
                  <span className="mono text-ink">{totals.objectivesRead}</span> objectives marked read. Stored
                  on this device only — clearing site data resets it.
                </p>
              </>
            ) : (
              <>
                <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-4">
                  {["Answered", "Accuracy", "Mocks", "Best score"].map((label) => (
                    <div key={label}>
                      <dt className="ui text-[11px] uppercase tracking-[0.1em] text-muted">{label}</dt>
                      <dd className="score text-[1.6rem] leading-none text-muted" style={{ opacity: 0.45 }}>
                        —
                      </dd>
                    </div>
                  ))}
                </dl>
                <Divider className="my-4" />
                <p className="ui text-[11.5px] leading-relaxed text-muted">
                  Nothing recorded yet. Work through a study pack and these fill in.
                </p>
                <Link
                  to="/certifications"
                  className="ui mt-2 inline-flex items-center gap-1.5 text-[12.5px] text-accent no-underline hover:underline"
                >
                  Open a study pack →
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      <Divider />

      <section className="grid gap-8 py-10 md:grid-cols-[260px_1fr]">
        <h2 className="font-serif text-[1.35rem] font-semibold tracking-[-0.01em]">On this site</h2>
        <div className="grid gap-3">
          <Link
            to="/certifications"
            className="group flex items-start justify-between gap-6 rounded-card border border-rule px-5 py-4 no-underline transition-colors hover:border-accent"
          >
            <span>
              <span className="ui block text-[14px] font-medium text-ink group-hover:text-accent">Certifications</span>
              <span className="mt-1 block max-w-[58ch] text-[13.5px] leading-[1.6] text-muted">
                Study packs for technical certifications, organised by credential family.
              </span>
            </span>
            <span aria-hidden="true" className="ui mt-0.5 shrink-0 text-muted group-hover:text-accent">
              →
            </span>
          </Link>

          <a
            href="https://github.com/crajesh1981"
            target="_blank"
            rel="noreferrer"
            className="group flex items-start justify-between gap-6 rounded-card border border-rule px-5 py-4 no-underline transition-colors hover:border-accent"
          >
            <span>
              <span className="ui block text-[14px] font-medium text-ink group-hover:text-accent">GitHub</span>
              <span className="mt-1 block max-w-[58ch] text-[13.5px] leading-[1.6] text-muted">
                The source for this site, plus the other projects these notes come from.
              </span>
            </span>
            <span aria-hidden="true" className="ui mt-0.5 shrink-0 text-muted group-hover:text-accent">
              ↗
            </span>
          </a>
        </div>
      </section>

      <Divider />

      <section className="grid gap-8 py-10 md:grid-cols-[260px_1fr]">
        <div>
          <h2 className="font-serif text-[1.35rem] font-semibold tracking-[-0.01em]">How this is built</h2>
          <p className="mt-2 max-w-[32ch] text-[13px] leading-[1.6] text-muted">
            Four steps, no runtime. The whole site is files.
          </p>
        </div>
        <BuildPipelineDiagram />
      </section>
    </Page>
  );
}
