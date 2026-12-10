import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { Divider } from "../components/ui";

/**
 * Site home. Deliberately not a certification page: no credential is named,
 * described or linked here. Certifications live one level down, behind the
 * Certifications menu (grouped by family), so the root URL can stay a plain
 * personal landing page as more certifications are added.
 */
export function HomePage() {
  return (
    <Page>
      <section className="border-b border-rule py-16 md:py-20">
        <h1 className="max-w-[18ch] font-serif text-[clamp(2.2rem,5.4vw,3.9rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
          Notes and study packs.
        </h1>
        <p className="mt-6 max-w-[54ch] text-pretty text-[17px] leading-[1.72] text-muted">
          A static workspace holding study packs for technical exams and the notes that go with them.
          Plain HTML and JavaScript — no backend to maintain, nothing tracked, nothing to sign up for.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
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

      <section className="grid gap-8 py-12 md:grid-cols-[260px_1fr]">
        <h2 className="font-serif text-[1.35rem] font-semibold tracking-[-0.01em]">On this site</h2>
        <div className="grid gap-3">
          <Link
            to="/certifications"
            className="group flex items-start justify-between gap-6 rounded-card border border-rule px-5 py-4 no-underline transition-colors hover:border-accent"
          >
            <span>
              <span className="ui block text-[14px] font-medium text-ink group-hover:text-accent">
                Certifications
              </span>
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

      <section className="grid gap-8 py-12 md:grid-cols-3">
        <div>
          <p className="eyebrow mb-2">Static by design</p>
          <p className="text-[14px] leading-[1.7] text-muted">
            Built at commit time and served from a CDN. No database, no server to keep alive, no analytics.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-2">Blueprint-shaped</p>
          <p className="text-[14px] leading-[1.7] text-muted">
            Study material follows each published exam blueprint rather than a course outline, so time spent
            tracks the marks.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-2">Independent</p>
          <p className="text-[14px] leading-[1.7] text-muted">
            Original practice content, not leaked exam items. Not affiliated with any certification body.
          </p>
        </div>
      </section>
    </Page>
  );
}
