import { Link } from "react-router-dom";
import { certifications } from "../data/certifications";
import { CertProgress } from "../components/CertProgress";
import { DIFFICULTY_LABEL } from "../lib/exam";
import { Page } from "../components/Layout";
import { Card, LinkBtn, Tag } from "../components/ui";

function WeightStrip({ cert }: { cert: (typeof certifications)[number] }) {
  const tones = ["var(--accent)", "var(--ink)", "var(--muted)", "var(--warn)", "var(--good)"];
  return (
    <div className="flex h-1.5 w-full overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
      {cert.domains.map((d, i) => (
        <div
          key={d.id}
          style={{ width: `${d.weight}%`, background: tones[i % tones.length], opacity: i === 0 ? 1 : 0.55 }}
          title={`${d.name} ${d.weight}%`}
        />
      ))}
    </div>
  );
}

export function HomePage() {
  const live = certifications.filter((c) => c.status === "live");
  const totalQuestions = live.reduce((s, c) => s + c.questions.length, 0);

  return (
    <Page>
      <section className="grid gap-10 border-b border-rule py-14 md:grid-cols-[1.15fr_0.85fr] md:items-end">
        <div>
          <p className="eyebrow mb-4">Personal study hub</p>
          <h1 className="font-serif text-[clamp(2.1rem,5vw,3.6rem)] font-semibold leading-[1.06] tracking-[-0.02em]">
            Certifications,
            <br />
            studied properly.
          </h1>
          <p className="mt-6 max-w-[46ch] text-[17px] leading-[1.72] text-muted">
            Exam blueprints, structured domain notes, a filterable question bank, and a timed mock exam
            built to the real weighting. Everything runs in the browser; progress stays on this device.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {live[0] ? (
              <LinkBtn to={live[0].route} kind="primary">
                Open {live[0].code} →
              </LinkBtn>
            ) : null}
            {live[0] ? (
              <LinkBtn to={`${live[0].route}/mock`}>Start a mock exam</LinkBtn>
            ) : null}
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-x-6 gap-y-5 border-l border-rule pl-6 sm:grid-cols-2">
          <div>
            <dt className="eyebrow">Credentials</dt>
            <dd className="score mt-1 text-[1.9rem] leading-none">{live.length}</dd>
          </div>
          <div>
            <dt className="eyebrow">Questions</dt>
            <dd className="score mt-1 text-[1.9rem] leading-none">{totalQuestions}</dd>
          </div>
          <div>
            <dt className="eyebrow">Study objectives</dt>
            <dd className="score mt-1 text-[1.9rem] leading-none">
              {live.reduce((s, c) => s + c.domains.reduce((n, d) => n + d.objectives.length, 0), 0)}
            </dd>
          </div>
          <div>
            <dt className="eyebrow">Cost</dt>
            <dd className="mt-1 font-serif text-[1.5rem] leading-none">Free</dd>
          </div>
        </dl>
      </section>

      <section className="py-12">
        <div className="mb-6 flex items-baseline justify-between gap-4">
          <h2 className="font-serif text-[1.5rem] font-semibold tracking-[-0.01em]">Available certifications</h2>
          <p className="ui text-[12px] text-muted">Registry-driven · add more in one file</p>
        </div>

        <div className="grid gap-5">
          {live.map((cert) => (
            <Card key={cert.id} as="article" className="group overflow-hidden">
              <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_0.6fr] md:p-7">
                <div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="ui rounded border border-accent bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-accent">
                      {cert.code}
                    </span>
                    <Tag tone="good">Live</Tag>
                    <span className="ui text-[11.5px] text-muted">Issuer · {cert.issuer}</span>
                  </div>

                  <h3 className="mt-3 font-serif text-[1.35rem] font-semibold leading-snug">
                    <Link to={cert.route} className="no-underline hover:text-accent">
                      {cert.name}
                    </Link>
                  </h3>
                  <p className="mt-2 max-w-[62ch] text-[14.5px] leading-[1.68] text-muted">{cert.tagline}</p>

                  <div className="mt-5">
                    <WeightStrip cert={cert} />
                    <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                      {cert.domains.map((d) => (
                        <span key={d.id} className="ui text-[11px] text-muted">
                          <span className="mono text-ink">D{d.number}</span> {d.short} {d.weight}%
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex flex-col justify-between gap-4 border-t border-rule pt-5 md:border-l md:border-t-0 md:pl-6 md:pt-0">
                  <dl className="grid grid-cols-2 gap-3">
                    <div>
                      <dt className="eyebrow">Questions</dt>
                      <dd className="score text-[1.1rem]">{cert.questions.length}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow">Exam Qs</dt>
                      <dd className="score text-[1.1rem]">{cert.exam.questionCount}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow">Minutes</dt>
                      <dd className="score text-[1.1rem]">{cert.exam.minutes}</dd>
                    </div>
                    <div>
                      <dt className="eyebrow">Pass</dt>
                      <dd className="score text-[1.1rem]">
                        {cert.exam.passingScore}
                        <span className="ui ml-0.5 text-[11px] text-muted">/{cert.exam.scoreMax}</span>
                      </dd>
                    </div>
                  </dl>
                  <div className="flex flex-col gap-2">
                    <LinkBtn to={cert.route} kind="primary" className="w-full">
                      Overview
                    </LinkBtn>
                    <div className="grid grid-cols-2 gap-2">
                      <LinkBtn to={`${cert.route}/study`} className="w-full">
                        Study
                      </LinkBtn>
                      <LinkBtn to={`${cert.route}/quiz`} className="w-full">
                        Quiz
                      </LinkBtn>
                    </div>
                  </div>
                  <CertProgress certId={cert.id} compact />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </section>

      <section className="grid gap-8 border-t border-rule py-12 md:grid-cols-3">
        <div>
          <p className="eyebrow mb-2">01 · Blueprint first</p>
          <p className="text-[14.5px] leading-[1.7] text-muted">
            Domain weightings come before content. D1 alone is {live[0]?.domains[0]?.weight ?? 27}% of the exam, so
            the study order follows the marks.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-2">02 · Questions, not vibes</p>
          <p className="text-[14.5px] leading-[1.7] text-muted">
            Every answer — right or wrong — explains the principle and rebuts each distractor, because the
            distractors are what the exam actually tests.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-2">03 · Local by default</p>
          <p className="text-[14.5px] leading-[1.7] text-muted">
            Quiz history, weak domains, and read objectives are kept in this browser only. No account, no
            telemetry, reset whenever you want.
          </p>
        </div>
      </section>

      <section className="border-t border-rule py-10">
        <p className="eyebrow mb-2">Question difficulty scale</p>
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {Object.entries(DIFFICULTY_LABEL).map(([key, label]) => (
            <span key={key} className="ui text-[12.5px] text-muted">
              <span className="text-ink">{label}</span>
              <span className="mono ml-1.5 text-[10.5px] text-muted">{key}</span>
            </span>
          ))}
        </div>
      </section>
    </Page>
  );
}
