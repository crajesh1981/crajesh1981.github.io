import { useState } from "react";
import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { Card, Chip, PageHeader, Tag } from "../components/ui";
import type { DomainId } from "../data/types";
import { useCert } from "../lib/hooks";

export function AntiPatternsPage() {
  const cert = useCert();
  const [domains, setDomains] = useState<DomainId[]>([]);
  const entries = domains.length ? cert.antiPatterns.filter((a) => domains.includes(a.domain)) : cert.antiPatterns;

  return (
    <Page>
      <PageHeader
        eyebrow={`${cert.code} · anti-patterns`}
        title="The seven wrong answers"
        lede="Every one of these is architecturally plausible, which is why the exam reuses them. Learn to recognise the shape of the distractor before you learn the right answer — it is the faster route to precision."
      >
        <div className="flex flex-wrap items-center gap-2">
          <Chip active={domains.length === 0} onClick={() => setDomains([])}>
            All domains
          </Chip>
          {cert.domains.map((d) => (
            <Chip
              key={d.id}
              active={domains.includes(d.id)}
              onClick={() =>
                setDomains((prev) => (prev.includes(d.id) ? prev.filter((x) => x !== d.id) : [...prev, d.id]))
              }
            >
              <span className="mono mr-1.5 text-[10px]">{d.id}</span>
              {d.short}
            </Chip>
          ))}
        </div>
      </PageHeader>

      <div className="grid gap-4 py-8">
        {entries.map((ap, i) => (
          <Card key={ap.id} as="article" className="p-5 md:p-6">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="mono text-[11px] text-accent">{String(i + 1).padStart(2, "0")}</span>
              <h2 className="font-serif text-[1.12rem] font-semibold">{ap.title}</h2>
              <Tag>{ap.domain}</Tag>
            </div>

            <div className="mt-4 grid gap-3 md:grid-cols-2">
              <div className="rounded-card border border-[var(--bad)]/35 bg-bad-soft/60 p-3.5">
                <p className="ui mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--bad)]">
                  What the distractor says
                </p>
                <p className="text-[13.3px] leading-[1.6]">{ap.wrong}</p>
              </div>
              <div className="rounded-card border border-[var(--good)]/35 bg-good-soft/60 p-3.5">
                <p className="ui mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-[var(--good)]">
                  What the exam wants
                </p>
                <p className="text-[13.3px] leading-[1.6]">{ap.right}</p>
              </div>
            </div>

            <p className="mt-3 text-[13.3px] leading-[1.65] text-muted">
              <span className="ui text-[11px] uppercase tracking-[0.1em] text-ink">Why · </span>
              {ap.why}
            </p>
          </Card>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-3 border-t border-rule py-6">
        <span className="eyebrow">Next</span>
        <Link to={`${cert.route}/quiz`} className="ui text-[13px] text-accent no-underline hover:underline">
          Practice quiz →
        </Link>
        <Link to={`${cert.route}/mock`} className="ui text-[13px] text-accent no-underline hover:underline">
          Mock exam →
        </Link>
        <Link to={`${cert.route}/cheatsheet`} className="ui text-[13px] text-accent no-underline hover:underline">
          Cheat sheet →
        </Link>
      </div>
    </Page>
  );
}
