import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { CertProgress } from "../components/CertProgress";
import { Card, EmptyState, LinkBtn, PageHeader, Tag } from "../components/ui";
import { certifications, certificationsByFamily } from "../data/certifications";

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

/**
 * The certification catalogue, grouped by credential family. Adding a second
 * Claude exam appends a card under the existing "Claude" heading rather than
 * reshaping the page.
 */
export function CertificationsPage() {
  const families = certificationsByFamily();
  const liveCount = certifications.filter((c) => c.status === "live").length;

  return (
    <Page>
      <PageHeader
        eyebrow="Catalogue"
        title="Certifications"
        lede="Grouped by credential family. Open a certification to start at its blueprint; everything below the overview is study material for that exam."
      >
        <div className="flex flex-wrap items-center gap-2">
          <Tag tone="good">{liveCount} live</Tag>
          {certifications.length > liveCount ? <Tag>{certifications.length - liveCount} planned</Tag> : null}
        </div>
      </PageHeader>

      {certifications.length === 0 ? (
        <div className="py-10">
          <EmptyState title="No certifications registered yet" />
        </div>
      ) : null}

      {families.map((group) => (
        <section key={group.family} className="py-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2 border-b border-rule pb-3">
            <h2 className="font-serif text-[1.3rem] font-semibold tracking-[-0.01em]">{group.family}</h2>
            <p className="ui text-[11.5px] text-muted">
              {group.items.length} credential{group.items.length === 1 ? "" : "s"}
            </p>
          </div>

          <div className="grid gap-5">
            {group.items.map((cert) => (
              <Card key={cert.id} as="article" className="overflow-hidden">
                <div className="grid gap-6 p-6 md:grid-cols-[1.4fr_0.6fr] md:p-7">
                  <div>
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="ui rounded border border-accent bg-accent-soft px-1.5 py-0.5 text-[11px] font-semibold tracking-[0.06em] text-accent">
                        {cert.code}
                      </span>
                      <Tag tone={cert.status === "live" ? "good" : "muted"}>
                        {cert.status === "live" ? "Live" : "Planned"}
                      </Tag>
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
                        {cert.status === "live" ? "Open overview" : "Preview"}
                      </LinkBtn>
                      {cert.status === "live" ? (
                        <div className="grid grid-cols-2 gap-2">
                          <LinkBtn to={`${cert.route}/study`} className="w-full">
                            Study
                          </LinkBtn>
                          <LinkBtn to={`${cert.route}/quiz`} className="w-full">
                            Quiz
                          </LinkBtn>
                        </div>
                      ) : null}
                    </div>
                    {cert.status === "live" ? <CertProgress certId={cert.id} compact /> : null}
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </section>
      ))}
    </Page>
  );
}
