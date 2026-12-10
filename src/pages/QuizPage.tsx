import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Page } from "../components/Layout";
import { Btn, Card, Chip, Divider, EmptyState, PageHeader, ProgressBar, Tag } from "../components/ui";
import type { Difficulty, DomainId, Question } from "../data/types";
import { useCert } from "../lib/hooks";
import { recordAnswer, recordAttempt } from "../lib/progress";
import {
  DIFFICULTY_HINT,
  DIFFICULTY_LABEL,
  DIFFICULTY_ORDER,
  correctKeys,
  countByDifficulty,
  filterQuestions,
  isAnswerCorrect,
  scaledScore,
  scoreByDomain,
} from "../lib/exam";

type Phase = "setup" | "running" | "summary";

const SESSION_LENGTHS = [10, 25, 0]; // 0 = all matches

export function QuizPage() {
  const cert = useCert();
  const [params] = useSearchParams();
  const presetDomain = params.get("domain") as DomainId | null;

  const [domains, setDomains] = useState<DomainId[]>(presetDomain ? [presetDomain] : []);
  const [difficulties, setDifficulties] = useState<Difficulty[]>([]);
  const [length, setLength] = useState<number>(25);

  const [phase, setPhase] = useState<Phase>("setup");
  const [queue, setQueue] = useState<Question[]>([]);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string[]>([]);
  const [checked, setChecked] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});

  const pool = useMemo(
    () => filterQuestions(cert.questions, { domains, difficulties }),
    [cert.questions, domains, difficulties],
  );
  const byDifficulty = useMemo(() => countByDifficulty(pool), [pool]);

  const toggle = <T,>(list: T[], value: T, set: (v: T[]) => void) => {
    set(list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const start = () => {
    const randomized = [...pool].sort(() => Math.random() - 0.5);
    const session = length === 0 ? randomized : randomized.slice(0, length);
    setQueue(session);
    setIndex(0);
    setSelected([]);
    setChecked(false);
    setAnswers({});
    setPhase("running");
  };

  const current = queue[index];

  const check = () => {
    if (!current || selected.length === 0) return;
    setChecked(true);
    setAnswers((prev) => ({ ...prev, [current.id]: selected }));
    recordAnswer(cert.id, current.id, isAnswerCorrect(current, selected));
  };

  const next = () => {
    if (index + 1 >= queue.length) {
      const finalAnswers = { ...answers };
      const scored = scoreByDomain(queue, finalAnswers);
      const correct = queue.filter((q) => isAnswerCorrect(q, finalAnswers[q.id] ?? [])).length;
      recordAttempt(cert.id, {
        at: new Date().toISOString(),
        mode: "quiz",
        correct,
        total: queue.length,
        pct: queue.length ? (correct / queue.length) * 100 : 0,
        domainBreakdown: Object.fromEntries(scored.map((s) => [s.domainId, { correct: s.correct, total: s.total }])),
      });
      setPhase("summary");
      return;
    }
    setIndex((i) => i + 1);
    setSelected([]);
    setChecked(false);
  };

  if (phase === "setup") {
    return (
      <Page>
        <PageHeader
          eyebrow={`${cert.code} · practice quiz`}
          title="Filter, answer, read why"
          lede="Every question is scenario-anchored. After each answer you get the principle behind the correct choice and a rebuttal for each distractor — because the distractors are what the exam is really testing."
        />

        <div className="grid gap-8 py-9 lg:grid-cols-[1.5fr_0.8fr]">
          <div className="grid content-start gap-7">
            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="font-serif text-[1.12rem] font-semibold">Domain</h2>
                <button
                  type="button"
                  onClick={() => setDomains([])}
                  className="ui text-[11.5px] text-muted underline-offset-2 hover:text-accent hover:underline"
                >
                  All domains
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {cert.domains.map((d) => (
                  <Chip
                    key={d.id}
                    active={domains.includes(d.id)}
                    onClick={() => toggle(domains, d.id, setDomains)}
                    title={`${d.weight}% of the exam`}
                  >
                    <span className="mono mr-1.5 text-[10px]">{d.id}</span>
                    {d.short}
                    <span className="mono ml-1.5 text-[10px] opacity-70">{d.weight}%</span>
                  </Chip>
                ))}
              </div>
            </div>

            <div>
              <div className="mb-3 flex items-baseline justify-between">
                <h2 className="font-serif text-[1.12rem] font-semibold">Difficulty</h2>
                <button
                  type="button"
                  onClick={() => setDifficulties([])}
                  className="ui text-[11.5px] text-muted underline-offset-2 hover:text-accent hover:underline"
                >
                  All levels
                </button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {DIFFICULTY_ORDER.map((d) => {
                  const active = difficulties.includes(d);
                  return (
                    <button
                      key={d}
                      type="button"
                      onClick={() => toggle(difficulties, d, setDifficulties)}
                      aria-pressed={active}
                      className={`rounded-card border px-3 py-2.5 text-left transition-colors ${
                        active ? "border-accent bg-accent-soft" : "border-rule hover:border-accent"
                      }`}
                    >
                      <div className="flex items-baseline justify-between">
                        <span className={`ui text-[12.5px] font-medium ${active ? "text-accent" : "text-ink"}`}>
                          {DIFFICULTY_LABEL[d]}
                        </span>
                        <span className="mono text-[10.5px] text-muted">{byDifficulty[d]}</span>
                      </div>
                      <p className="ui mt-0.5 text-[10.5px] leading-snug text-muted">{DIFFICULTY_HINT[d]}</p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <h2 className="mb-3 font-serif text-[1.12rem] font-semibold">Session length</h2>
              <div className="flex flex-wrap gap-2">
                {SESSION_LENGTHS.map((n) => (
                  <Chip key={n} active={length === n} onClick={() => setLength(n)}>
                    {n === 0 ? `All matches (${pool.length})` : `${n} questions`}
                  </Chip>
                ))}
              </div>
            </div>

            <Divider />

            <div className="flex flex-wrap items-center gap-4">
              <Btn kind="primary" onClick={start} disabled={pool.length === 0} className="px-5 py-2.5">
                Start quiz · {length === 0 ? pool.length : Math.min(length, pool.length)} questions
              </Btn>
              <span className="ui text-[12px] text-muted">
                {pool.length} of {cert.questions.length} questions match your filters
              </span>
            </div>
            {pool.length === 0 ? (
              <EmptyState title="No questions match those filters">Loosen the difficulty or domain selection.</EmptyState>
            ) : null}
          </div>

          <aside className="grid content-start gap-4">
            <Card className="p-5">
              <p className="eyebrow mb-2">Question bank</p>
              <p className="score text-[1.6rem] leading-none">{cert.questions.length}</p>
              <p className="ui mt-1 text-[11.5px] text-muted">across {cert.domains.length} domains</p>
              <div className="mt-4 grid gap-1.5">
                {cert.domains.map((d) => {
                  const n = cert.questions.filter((q) => q.domain === d.id).length;
                  return (
                    <div key={d.id} className="flex items-center gap-2">
                      <span className="mono w-6 shrink-0 text-[10px] text-accent">{d.id}</span>
                      <div className="flex-1">
                        <ProgressBar value={n} max={Math.max(...cert.domains.map((x) => cert.questions.filter((q) => q.domain === x.id).length))} />
                      </div>
                      <span className="mono w-7 text-right text-[10.5px] text-muted">{n}</span>
                    </div>
                  );
                })}
              </div>
            </Card>
            <div className="rounded-card border border-rule bg-surface-2 p-4">
              <p className="eyebrow mb-1.5">How to use this</p>
              <p className="text-[12.5px] leading-[1.6] text-muted">
                Start unfiltered at Intermediate. When a domain drops below 80%, switch to that domain only — the
                filter is the study plan.
              </p>
            </div>
          </aside>
        </div>
      </Page>
    );
  }

  if (phase === "summary") {
    const scored = scoreByDomain(queue, answers);
    const correct = queue.filter((q) => isAnswerCorrect(q, answers[q.id] ?? [])).length;
    const pct = queue.length ? Math.round((correct / queue.length) * 100) : 0;

    return (
      <Page>
        <PageHeader eyebrow={`${cert.code} · quiz complete`} title="Session summary" lede="Read the domain rows, not the headline. A single domain under 70% is the next study session." />
        <div className="grid gap-8 py-9 lg:grid-cols-[1fr_320px]">
          <div>
            <Card className="p-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow mb-1">Score</p>
                  <p className="score text-[2.6rem] leading-none">
                    {pct}
                    <span className="ui text-[1rem] text-muted">%</span>
                  </p>
                  <p className="ui mt-1 text-[12px] text-muted">
                    {correct} correct of {queue.length}
                  </p>
                </div>
                <div className="text-right">
                  <p className="eyebrow mb-1">Equivalent scaled</p>
                  <p className="score text-[1.5rem]">
                    {scaledScore(correct, queue.length)}
                    <span className="ui text-[12px] text-muted"> / {cert.exam.scoreMax}</span>
                  </p>
                  <p className="ui mt-1 text-[11.5px] text-muted">
                    pass mark {cert.exam.passingScore}
                  </p>
                </div>
              </div>
              <Divider className="my-5" />
              <div className="grid gap-3">
                {scored.map((row) => {
                  const domain = cert.domains.find((d) => d.id === row.domainId);
                  return (
                    <div key={row.domainId}>
                      <div className="ui mb-1 flex items-baseline justify-between text-[12px]">
                        <span>
                          <span className="mono mr-1.5 text-[10.5px] text-accent">{row.domainId}</span>
                          {domain?.name ?? row.domainId}
                        </span>
                        <span className="mono">
                          {row.correct}/{row.total} · {Math.round(row.pct)}%
                        </span>
                      </div>
                      <ProgressBar value={row.pct} tone={row.pct >= 72 ? "good" : "bad"} />
                    </div>
                  );
                })}
              </div>
            </Card>

            <div className="mt-6 flex flex-wrap gap-3">
              <Btn kind="primary" onClick={() => setPhase("setup")}>
                New session
              </Btn>
              <Link to={`${cert.route}/progress`} className="ui inline-flex items-center rounded-md border border-rule px-3.5 py-2 text-[13.5px] no-underline hover:border-accent hover:text-accent">
                See progress
              </Link>
            </div>

            <div className="mt-8">
              <h2 className="mb-3 font-serif text-[1.15rem] font-semibold">Every question in this session</h2>
              <div className="grid gap-2">
                {queue.map((q) => {
                  const ok = isAnswerCorrect(q, answers[q.id] ?? []);
                  return (
                    <details key={q.id} className="rounded-card border border-rule px-3.5 py-2.5">
                      <summary className="ui cursor-pointer list-none text-[12.5px] text-ink">
                        <span className={`mono mr-2 ${ok ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>{ok ? "✓" : "✕"}</span>
                        <span className="mono mr-2 text-[10px] text-muted">{q.domain}</span>
                        {q.stem.slice(0, 96)}…
                      </summary>
                      <p className="mt-2 text-[13px] leading-[1.6] text-muted">{q.explanation}</p>
                    </details>
                  );
                })}
              </div>
            </div>
          </div>

          <aside className="grid content-start gap-4">
            <Card className="p-5">
              <p className="eyebrow mb-2">Next move</p>
              <p className="text-[13px] leading-[1.6] text-muted">
                {scored.some((s) => s.pct < 72)
                  ? "At least one domain is under the pass mark. Open that domain's guide, then re-quiz it filtered."
                  : "Every domain cleared the pass mark. Move to a timed mock exam to check pacing."}
              </p>
              {scored[0] ? (
                <Link
                  to={`${cert.route}/study/${scored.sort((a, b) => a.pct - b.pct)[0].domainId}`}
                  className="ui mt-3 inline-block text-[12.5px] text-accent no-underline hover:underline"
                >
                  Open weakest domain →
                </Link>
              ) : null}
            </Card>
          </aside>
        </div>
      </Page>
    );
  }

  if (!current) {
    return (
      <Page>
        <div className="py-16">
          <EmptyState title="No questions in this session" />
        </div>
      </Page>
    );
  }

  const ok = isAnswerCorrect(current, selected);
  const keys = correctKeys(current);

  return (
    <Page>
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-rule py-4">
        <div className="flex items-center gap-3">
          <span className="mono text-[11px] text-muted">
            {index + 1} / {queue.length}
          </span>
          <div className="w-32">
            <ProgressBar value={index} max={queue.length} />
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Tag>{current.domain}</Tag>
          <Tag>{DIFFICULTY_LABEL[current.difficulty]}</Tag>
          <Tag>{current.type === "MULTIPLE_RESPONSE" ? "Multiple answer" : "Single answer"}</Tag>
          <button type="button" onClick={() => setPhase("setup")} className="ui ml-2 text-[11.5px] text-muted hover:text-accent">
            Exit
          </button>
        </div>
      </div>

      <div className="mx-auto max-w-prose2 py-8">
        <p className="mono mb-2 text-[10.5px] text-muted">Objective {current.objective}</p>
        <h1 className="font-serif text-[1.3rem] font-medium leading-[1.5]">{current.stem}</h1>

        <div className="mt-6 grid gap-2">
          {current.options.map((opt) => {
            const chosen = selected.includes(opt.key);
            const isCorrectKey = keys.includes(opt.key);
            let tone = "border-rule hover:border-accent";
            if (checked && isCorrectKey) tone = "border-[var(--good)] bg-good-soft";
            else if (checked && chosen && !isCorrectKey) tone = "border-[var(--bad)] bg-bad-soft";
            else if (!checked && chosen) tone = "border-accent bg-accent-soft";
            const status = !checked
              ? null
              : isCorrectKey
                ? { text: "✓ Correct", cls: "text-[var(--good)]" }
                : chosen
                  ? { text: "✕ Your answer", cls: "text-[var(--bad)]" }
                  : null;
            return (
              <button
                key={opt.key}
                type="button"
                disabled={checked}
                onClick={() =>
                  current.type === "SINGLE_CHOICE" ? setSelected([opt.key]) : toggle(selected, opt.key, setSelected)
                }
                aria-pressed={chosen}
                className={`flex w-full items-start gap-3 rounded-card border px-3.5 py-3 text-left transition-colors disabled:cursor-default ${tone}`}
              >
                <span
                  className={`mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10.5px] ${
                    chosen || (checked && isCorrectKey) ? "border-current text-current" : "border-rule text-muted"
                  }`}
                >
                  {opt.key}
                </span>
                <span className="flex-1 text-[14px] leading-[1.6]">{opt.text}</span>
                {status ? (
                  <span className={`ui mt-0.5 shrink-0 text-[10px] font-semibold uppercase tracking-[0.06em] ${status.cls}`}>
                    {status.text}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {checked ? (
          <div className="mt-6">
            <div
              className={`rounded-card border px-4 py-3 ${
                ok ? "border-[var(--good)] bg-good-soft" : "border-[var(--bad)] bg-bad-soft"
              }`}
            >
              <p className="ui text-[12px] font-semibold uppercase tracking-[0.08em]">
                {ok ? "Correct" : `Incorrect · answer is ${keys.join(", ")}`}
              </p>
              <p className="ui mt-1 text-[11.5px] text-muted">
                You chose {selected.length ? selected.join(", ") : "nothing"}
                {ok ? "" : ` · correct answer ${keys.join(", ")}`}
              </p>
              {current.correctRationale ? (
                <p className="mt-1.5 text-[13.5px] leading-[1.65]">{current.correctRationale}</p>
              ) : null}
            </div>

            <div className="mt-4">
              <p className="eyebrow mb-1.5">Why</p>
              <p className="text-[14px] leading-[1.72]">{current.explanation}</p>
            </div>

            {current.whyIncorrect ? (
              <div className="mt-4">
                <p className="eyebrow mb-2">Each wrong option</p>
                <ul className="grid gap-2">
                  {Object.entries(current.whyIncorrect).map(([key, why]) => (
                    <li key={key} className="flex gap-2.5 text-[13px] leading-[1.6]">
                      <span className={`mono shrink-0 text-[10.5px] ${keys.includes(key) ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                        {key}
                      </span>
                      <span className="text-muted">{why}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            <div className="mt-4 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-3">
              <p className="ui text-[11.5px] text-muted">
                <span className="text-ink">Concept</span> · {current.keyConcept}
              </p>
              <p className="ui text-[11.5px] text-muted">
                <span className="text-ink">Trap</span> · {current.commonTrap}
              </p>
            </div>

            {current.references && current.references.length > 0 ? (
              <p className="ui mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[11px]">
                {current.references.map((r) => (
                  <a key={r.url} href={r.url} target="_blank" rel="noreferrer" className="text-accent no-underline hover:underline">
                    {r.title} ↗
                  </a>
                ))}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-7 flex items-center gap-3">
          {!checked ? (
            <Btn kind="primary" onClick={check} disabled={selected.length === 0} className="px-5">
              Check answer
            </Btn>
          ) : (
            <Btn kind="primary" onClick={next} className="px-5">
              {index + 1 >= queue.length ? "Finish" : "Next question"} →
            </Btn>
          )}
          <span className="ui text-[11.5px] text-muted">
            {current.type === "MULTIPLE_RESPONSE" ? "Select every correct option — partial marks do not exist." : "One correct answer."}
          </span>
        </div>
      </div>
    </Page>
  );
}
