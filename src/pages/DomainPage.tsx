import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { Page } from "../components/Layout";
import { Btn, Card, Divider, EmptyState, PageHeader, ProgressBar, Tag } from "../components/ui";
import type { DomainId, StudyNote } from "../data/types";
import { useCert } from "../lib/hooks";
import { markNoteRead } from "../lib/progress";
import { useCertProgress } from "../lib/useProgress";

function NoteBlock({ note, certId }: { note: StudyNote; certId: string }) {
  const progress = useCertProgress(certId);
  const isRead = Boolean(progress.notesRead[note.objectiveId]);
  const anchor = `obj-${note.objectiveId.replace(".", "-")}`;

  return (
    <article id={anchor} className="scroll-mt-32 border-t border-rule pt-8 first:border-0 first:pt-0">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="mono text-[11px] text-accent">Objective {note.objectiveId}</p>
          <h3 className="mt-1 max-w-[54ch] font-serif text-[1.22rem] font-semibold leading-snug">{note.title}</h3>
        </div>
        <Btn
          kind={isRead ? "secondary" : "primary"}
          onClick={() => markNoteRead(certId, note.objectiveId, !isRead)}
          className="shrink-0"
        >
          {isRead ? "✓ Read" : "Mark as read"}
        </Btn>
      </div>

      <div className="rounded-card border-l-2 border-accent bg-accent-soft/60 px-4 py-3">
        <p className="eyebrow mb-1 !text-[9.5px]">TL;DR</p>
        <p className="text-[14.5px] leading-[1.7]">{note.tldr}</p>
      </div>

      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div>
          <p className="eyebrow mb-2">Key concepts</p>
          <dl className="grid gap-2.5">
            {note.keyConcepts.map((kc) => (
              <div key={kc.term} className="border-l border-rule pl-3">
                <dt className="ui text-[12.5px] font-semibold text-ink">{kc.term}</dt>
                <dd className="text-[13.2px] leading-[1.62] text-muted">{kc.explanation}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <p className="eyebrow mb-2">Must know</p>
          <ul className="grid gap-2">
            {note.mustKnow.map((m, i) => (
              <li key={i} className="flex gap-2 text-[13.2px] leading-[1.6]">
                <span className="mono shrink-0 text-[10px] text-accent">{String(i + 1).padStart(2, "0")}</span>
                <span>{m}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="mt-5 rounded-card border border-[var(--bad)]/30 bg-bad-soft/50 px-4 py-3">
        <p className="eyebrow mb-2 !text-[9.5px]">Exam traps</p>
        <ul className="grid gap-1.5">
          {note.commonPitfalls.map((p, i) => (
            <li key={i} className="flex gap-2 text-[13px] leading-[1.6] text-muted">
              <span className="mt-[3px] shrink-0 text-[var(--bad)]" aria-hidden="true">
                ✕
              </span>
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>

      {note.tradeoffs && note.tradeoffs.length > 0 ? (
        <div className="mt-5">
          <p className="eyebrow mb-2">Trade-offs</p>
          <div className="grid gap-2.5">
            {note.tradeoffs.map((t, i) => (
              <div key={i} className="rounded-card border border-rule p-3">
                <p className="ui text-[12px] text-muted">{t.scenario}</p>
                <p className="mt-1 text-[13.5px] leading-[1.55]">
                  Choose <span className="font-medium text-accent">{t.choose}</span> over{" "}
                  <span className="text-muted line-through decoration-1">{t.over}</span>
                </p>
                <p className="mt-1 text-[12.8px] leading-[1.6] text-muted">{t.because}</p>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {note.codeOrConfigExample ? (
        <div className="mt-5">
          <p className="eyebrow mb-1.5">{note.codeOrConfigExample.label}</p>
          <pre className="code-block">{note.codeOrConfigExample.body}</pre>
        </div>
      ) : null}

      {note.furtherReading.length > 0 ? (
        <p className="ui mt-4 flex flex-wrap gap-x-4 gap-y-1 text-[11.5px] text-muted">
          <span className="eyebrow !text-[9.5px]">Read the source</span>
          {note.furtherReading.map((r) => (
            <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="text-accent no-underline hover:underline">
              {r.title} ↗
            </a>
          ))}
        </p>
      ) : null}
    </article>
  );
}

export function DomainPage() {
  const cert = useCert();
  const { domainId } = useParams();
  const domain = cert.domains.find((d) => d.id === domainId);
  const progress = useCertProgress(cert.id);

  useEffect(() => {
    if (window.location.hash.includes("#obj-")) {
      const id = window.location.hash.split("#")[1];
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [domainId]);

  if (!domain) {
    return (
      <Page>
        <div className="py-16">
          <EmptyState title="Unknown domain">
            <Link to={`${cert.route}/study`} className="link-accent">
              Back to the study guide
            </Link>
          </EmptyState>
        </div>
      </Page>
    );
  }

  const notes = cert.notes.filter((n) => n.domainId === (domain.id as DomainId));
  const read = domain.objectives.filter((o) => progress.notesRead[o.id]).length;
  const questionCount = cert.questions.filter((q) => q.domain === domain.id).length;

  return (
    <Page>
      <div className="pt-6">
        <Link to={`${cert.route}/study`} className="ui text-[12px] text-muted no-underline hover:text-accent">
          ← All domains
        </Link>
      </div>

      <PageHeader eyebrow={`${cert.code} · domain ${domain.number} · ${domain.weight}% of the exam`} title={domain.name} lede={domain.blurb}>
        <div className="flex flex-wrap items-center gap-4">
          <Tag tone="accent">{domain.objectives.length} objectives</Tag>
          <Tag>{questionCount} questions</Tag>
          <div className="min-w-[180px]">
            <div className="ui mb-1 flex items-baseline justify-between text-[11px]">
              <span className="text-muted">Read</span>
              <span className="mono">
                {read}/{domain.objectives.length}
              </span>
            </div>
            <ProgressBar value={read} max={domain.objectives.length} tone="good" />
          </div>
        </div>
      </PageHeader>

      <div className="grid gap-10 py-10 lg:grid-cols-[1fr_210px]">
        <div className="grid gap-10">
          {notes.map((note) => (
            <NoteBlock key={note.objectiveId} note={note} certId={cert.id} />
          ))}
          {notes.length === 0 ? <EmptyState title="No notes for this domain yet" /> : null}
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-32">
            <p className="eyebrow mb-2.5">On this page</p>
            <nav aria-label="Objectives" className="grid gap-1.5">
              {domain.objectives.map((o) => {
                const done = Boolean(progress.notesRead[o.id]);
                return (
                  <a
                    key={o.id}
                    href={`#obj-${o.id.replace(".", "-")}`}
                    className="ui flex gap-2 text-[11.5px] leading-snug text-muted no-underline hover:text-accent"
                  >
                    <span className={`mono shrink-0 ${done ? "text-[var(--good)]" : "text-accent"}`}>{o.id}</span>
                    <span>{o.title}</span>
                  </a>
                );
              })}
            </nav>
            <Divider className="my-4" />
            <Card className="p-3">
              <p className="ui text-[11.5px] leading-relaxed text-muted">
                Drill this domain:{" "}
                <Link to={`${cert.route}/quiz?domain=${domain.id}`} className="text-accent no-underline hover:underline">
                  practice questions →
                </Link>
              </p>
            </Card>
          </div>
        </aside>
      </div>
    </Page>
  );
}
