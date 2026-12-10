import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { LinkBtn } from "../components/ui";

/**
 * Landing page only. Certification content lives behind the Certifications
 * menu (and its index page) — nothing about a specific certification is
 * rendered here.
 */
export function HomePage() {
  return (
    <Page>
      <section className="border-b border-rule py-16 md:py-20">
        <p className="eyebrow mb-4">Personal study hub</p>
        <h1 className="max-w-[19ch] font-serif text-[clamp(2.2rem,5.4vw,3.9rem)] font-semibold leading-[1.05] tracking-[-0.02em]">
          Certification study, done properly.
        </h1>
        <p className="mt-6 max-w-[52ch] text-pretty text-[17px] leading-[1.72] text-muted">
          A quiet place to prepare for technical certifications: the exam blueprint first, structured notes
          for every objective, a question bank with real explanations, and a timed mock exam built to the
          published weighting.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-3">
          <LinkBtn to="/certifications" kind="primary" className="px-5 py-2.5">
            Browse certifications →
          </LinkBtn>
        </div>
      </section>

      <section className="grid gap-8 py-12 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="eyebrow mb-2">01 · Blueprint first</p>
          <p className="text-[14.5px] leading-[1.7] text-muted">
            Domain weightings come before content. The study order follows the marks, not the chapter order.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-2">02 · Notes per objective</p>
          <p className="text-[14.5px] leading-[1.7] text-muted">
            Each objective gets a TL;DR, the concepts you must be able to state, the traps, and the trade-off
            behind the design choice.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-2">03 · Questions, not vibes</p>
          <p className="text-[14.5px] leading-[1.7] text-muted">
            Every answer — right or wrong — explains the principle and rebuts each distractor, because the
            distractors are what the exam tests.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-2">04 · Local by default</p>
          <p className="text-[14.5px] leading-[1.7] text-muted">
            Progress lives in this browser only. No account, no telemetry, and one button to reset it.
          </p>
        </div>
      </section>

      <section className="grid gap-6 border-t border-rule py-10 md:grid-cols-[1fr_1.1fr] md:items-center">
        <div>
          <h2 className="font-serif text-[1.45rem] font-semibold tracking-[-0.01em]">Inside each certification</h2>
          <p className="mt-2 max-w-[46ch] text-[14px] leading-[1.68] text-muted">
            Every credential follows the same shape, so the second one is familiar on day one.
          </p>
        </div>
        <ul className="grid gap-2 sm:grid-cols-2">
          {[
            "Exam blueprint and format",
            "Domain study guides",
            "Cheat sheet and anti-patterns",
            "Filterable practice quiz",
            "Timed mock exam with score report",
            "Flashcards and local progress",
          ].map((item) => (
            <li key={item} className="ui flex items-start gap-2 text-[13px] leading-snug text-muted">
              <span aria-hidden="true" className="mt-[6px] h-1 w-1 shrink-0 rounded-full bg-accent" />
              {item}
            </li>
          ))}
        </ul>
      </section>

      <section className="border-t border-rule py-8">
        <p className="ui max-w-[70ch] text-[12px] leading-relaxed text-muted">
          Independent study material, not affiliated with any certification body. Exam facts follow each
          issuer&apos;s public exam guide; practice questions are original content, not leaked exam items.{" "}
          <Link to="/certifications" className="text-accent no-underline hover:underline">
            See what&apos;s available →
          </Link>
        </p>
      </section>
    </Page>
  );
}
