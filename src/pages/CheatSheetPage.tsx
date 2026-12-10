import { useState } from "react";
import { Page } from "../components/Layout";
import { Btn, Card, Chip, PageHeader } from "../components/ui";
import type { DomainId } from "../data/types";
import { useCert } from "../lib/hooks";

export function CheatSheetPage() {
  const cert = useCert();
  const [domains, setDomains] = useState<DomainId[]>([]);

  const entries = domains.length ? cert.cheatSheet.filter((e) => domains.includes(e.domain)) : cert.cheatSheet;

  return (
    <Page>
      <PageHeader
        eyebrow={`${cert.code} · cheat sheet`}
        title="The last page before the exam"
        lede={`${cert.cheatSheet.length} reference entries across the five domains. Filter to a domain, or print the whole thing for exam-day review.`}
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
          <Btn onClick={() => window.print()} className="no-print ml-auto">
            Print
          </Btn>
        </div>
      </PageHeader>

      <div className="grid gap-4 py-8 md:grid-cols-2">
        {entries.map((entry) => (
          <Card key={entry.id} className="flex flex-col p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-serif text-[1.02rem] font-semibold leading-snug">{entry.title}</h2>
              <span className="mono shrink-0 rounded border border-accent px-1 text-[9.5px] text-accent">{entry.domain}</span>
            </div>
            <p className="mt-2 text-[13.4px] leading-[1.65] text-muted">{entry.summary}</p>
            {entry.code ? <pre className="code-block mt-3">{entry.code}</pre> : null}
          </Card>
        ))}
      </div>

      <p className="ui border-t border-rule py-6 text-[11.5px] text-muted">
        {entries.length} entries shown · independent study notes, not official exam material.
      </p>
    </Page>
  );
}
