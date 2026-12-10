import { useMemo, useState } from "react";
import { Page } from "../components/Layout";
import { Btn, Card, Chip, PageHeader, ProgressBar, Tag } from "../components/ui";
import type { DomainId } from "../data/types";
import { useCert } from "../lib/hooks";
import { recordAttempt } from "../lib/progress";

interface Flashcard {
  id: string;
  domain: DomainId;
  objective: string;
  term: string;
  explanation: string;
}

export function FlashcardsPage() {
  const cert = useCert();
  const [domains, setDomains] = useState<DomainId[]>([]);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [known, setKnown] = useState<Set<string>>(new Set());
  const [shuffleSeed, setShuffleSeed] = useState(1);

  const allCards = useMemo<Flashcard[]>(
    () =>
      cert.notes.flatMap((note) =>
        note.keyConcepts.map((kc, i) => ({
          id: `${note.objectiveId}-${i}`,
          domain: note.domainId,
          objective: note.objectiveId,
          term: kc.term,
          explanation: kc.explanation,
        })),
      ),
    [cert.notes],
  );

  const cards = useMemo(() => {
    const filtered = domains.length ? allCards.filter((c) => domains.includes(c.domain)) : allCards;
    // Deterministic pseudo-shuffle: stable per seed, no reorder on every render.
    return [...filtered].sort((a, b) => {
      const ha = (a.id.charCodeAt(0) * 31 + a.id.length * 7 + shuffleSeed * 13) % 97;
      const hb = (b.id.charCodeAt(0) * 31 + b.id.length * 7 + shuffleSeed * 13) % 97;
      return ha - hb;
    });
  }, [allCards, domains, shuffleSeed]);

  const card = cards[Math.min(index, Math.max(0, cards.length - 1))];

  const toggleDomain = (id: DomainId) => {
    setDomains((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
    setIndex(0);
    setFlipped(false);
  };

  const move = (delta: number) => {
    setFlipped(false);
    setIndex((i) => {
      const next = i + delta;
      if (next < 0) return 0;
      if (next >= cards.length) {
        if (cards.length > 0) {
          recordAttempt(cert.id, {
            at: new Date().toISOString(),
            mode: "flashcard",
            correct: known.size,
            total: cards.length,
            pct: cards.length ? (known.size / cards.length) * 100 : 0,
            domainBreakdown: {},
          });
        }
        return cards.length - 1;
      }
      return next;
    });
  };

  return (
    <Page>
      <PageHeader
        eyebrow={`${cert.code} · flashcards`}
        title="Terms, then definitions"
        lede="Every key concept from the domain guides, one card each. Read the term, say the definition out loud, then flip. Mark the ones you cannot state — those are the ones worth a second pass."
      />

      <div className="flex flex-wrap items-center gap-2 border-b border-rule py-4">
        <span className="eyebrow mr-1">Domain</span>
        {cert.domains.map((d) => (
          <Chip key={d.id} active={domains.includes(d.id)} onClick={() => toggleDomain(d.id)}>
            <span className="mono mr-1.5 text-[10px]">{d.id}</span>
            {d.short}
          </Chip>
        ))}
        <button
          type="button"
          onClick={() => {
            setShuffleSeed((s) => s + 1);
            setIndex(0);
            setFlipped(false);
          }}
          className="ui ml-auto text-[11.5px] text-muted hover:text-accent"
        >
          Reshuffle
        </button>
      </div>

      <div className="grid gap-8 py-8 lg:grid-cols-[1fr_260px]">
        <div>
          <div className="ui mb-2 flex items-center justify-between text-[11.5px] text-muted">
            <span>
              Card {cards.length === 0 ? 0 : index + 1} of {cards.length}
            </span>
            <span>
              {known.size} marked known
            </span>
          </div>
          <ProgressBar value={cards.length === 0 ? 0 : index + 1} max={cards.length} />

          {card ? (
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="mt-4 block w-full rounded-card border border-rule bg-surface p-7 text-left transition-colors hover:border-accent"
              aria-live="polite"
            >
              <div className="flex items-center justify-between">
                <span className="mono text-[10.5px] text-accent">{card.objective}</span>
                <Tag>{card.domain}</Tag>
              </div>
              <p className="mt-6 font-serif text-[1.6rem] font-medium leading-snug">{card.term}</p>
              <div className="mt-5 min-h-[92px] border-t border-rule pt-4">
                {flipped ? (
                  <p className="text-[14.5px] leading-[1.72] text-muted">{card.explanation}</p>
                ) : (
                  <p className="ui text-[12px] text-muted">Click the card to reveal the definition.</p>
                )}
              </div>
            </button>
          ) : (
            <p className="mt-6 rounded-card border border-dashed border-rule p-10 text-center text-muted">
              No cards for that filter.
            </p>
          )}

          <div className="mt-4 flex flex-wrap items-center gap-2">
            <Btn onClick={() => move(-1)} disabled={index === 0}>
              ← Back
            </Btn>
            <Btn kind="primary" onClick={() => move(1)} disabled={cards.length === 0}>
              Next →
            </Btn>
            {card ? (
              <Btn
                onClick={() => {
                  setKnown((prev) => {
                    const next = new Set(prev);
                    if (next.has(card.id)) next.delete(card.id);
                    else next.add(card.id);
                    return next;
                  });
                }}
                className="ml-auto"
              >
                {known.has(card.id) ? "✓ Known" : "Mark known"}
              </Btn>
            ) : null}
          </div>
        </div>

        <aside className="grid content-start gap-4">
          <Card className="p-5">
            <p className="eyebrow mb-2">Deck</p>
            <dl className="grid gap-2 text-[12px]">
              <div className="flex justify-between">
                <dt className="ui text-muted">Total cards</dt>
                <dd className="mono">{allCards.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="ui text-muted">In this deck</dt>
                <dd className="mono">{cards.length}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="ui text-muted">Marked known</dt>
                <dd className="mono">{known.size}</dd>
              </div>
            </dl>
          </Card>
          <div className="rounded-card border border-rule bg-surface-2 p-4">
            <p className="eyebrow mb-1.5">Why terms first</p>
            <p className="text-[12.5px] leading-[1.6] text-muted">
              Most missed questions are not reasoning failures — they are vocabulary failures. If you cannot state what{" "}
              <span className="mono text-[11.5px] text-ink">stop_reason</span> means, no amount of scenario practice
              will help.
            </p>
          </div>
        </aside>
      </div>
    </Page>
  );
}
