import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { Btn, Card, Divider, PageHeader, ProgressBar, Tag } from "../components/ui";
import type { Question } from "../data/types";
import { useCert } from "../lib/hooks";
import { recordAnswer, recordAttempt } from "../lib/progress";
import {
  DIFFICULTY_LABEL,
  allocateByWeight,
  buildMockExam,
  correctKeys,
  formatClock,
  isAnswerCorrect,
  scaledScore,
  scoreByDomain,
} from "../lib/exam";

type Phase = "setup" | "running" | "summary";
type Mode = "exam" | "study";

export function MockExamPage() {
  const cert = useCert();
  const [phase, setPhase] = useState<Phase>("setup");
  const [mode, setMode] = useState<Mode>("exam");
  const [questions, setQuestions] = useState<Question[]>([]);
  const [answers, setAnswers] = useState<Record<string, string[]>>({});
  const [flags, setFlags] = useState<Set<string>>(new Set());
  const [index, setIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(cert.exam.minutes * 60);
  const [confirming, setConfirming] = useState(false);
  const submittedRef = useRef(false);

  const allocation = useMemo(
    () => allocateByWeight(cert.exam.questionCount, cert.domains),
    [cert.exam.questionCount, cert.domains],
  );

  const finish = useCallback(() => {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const scored = scoreByDomain(questions, answers);
    const correct = questions.filter((q) => isAnswerCorrect(q, answers[q.id] ?? [])).length;
    for (const q of questions) {
      recordAnswer(cert.id, q.id, isAnswerCorrect(q, answers[q.id] ?? []));
    }
    recordAttempt(cert.id, {
      at: new Date().toISOString(),
      mode: "mock",
      correct,
      total: questions.length,
      pct: questions.length ? (correct / questions.length) * 100 : 0,
      domainBreakdown: Object.fromEntries(scored.map((s) => [s.domainId, { correct: s.correct, total: s.total }])),
    });
    setPhase("summary");
  }, [answers, cert.id, questions]);

  useEffect(() => {
    if (phase !== "running") return;
    const id = window.setInterval(() => {
      setSecondsLeft((s) => {
        if (s <= 1) {
          window.clearInterval(id);
          finish();
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase, finish]);

  const start = () => {
    const exam = buildMockExam(cert.questions, cert.domains, cert.exam.questionCount);
    submittedRef.current = false;
    setQuestions(exam);
    setAnswers({});
    setFlags(new Set());
    setIndex(0);
    setSecondsLeft(cert.exam.minutes * 60);

    setConfirming(false);
    setPhase("running");
    window.scrollTo({ top: 0 });
  };

  const choose = (question: Question, key: string) => {
    setAnswers((prev) => {
      const existing = prev[question.id] ?? [];
      const nextSelection =
        question.type === "SINGLE_CHOICE"
          ? [key]
          : existing.includes(key)
            ? existing.filter((k) => k !== key)
            : [...existing, key];
      return { ...prev, [question.id]: nextSelection };
    });
  };

  const toggleFlag = (id: string) => {
    setFlags((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  /* ------------------------------ setup ------------------------------ */
  if (phase === "setup") {
    return (
      <Page>
        <PageHeader
          eyebrow={`${cert.code} · mock exam`}
          title="Simulate the real thing"
          lede={`${cert.exam.questionCount} domain-weighted questions, ${cert.exam.minutes} minutes, no feedback until you submit. The domain distribution below mirrors the published weighting, and the scaled score uses the ${cert.exam.passingScore}/${cert.exam.scoreMax} pass mark.`}
        />

        <div className="grid gap-8 py-9 lg:grid-cols-[1.4fr_0.85fr]">
          <div className="grid content-start gap-6">
            <Card className="overflow-hidden">
              <div className="border-b border-rule bg-surface-2 px-5 py-3">
                <p className="eyebrow">Exam composition</p>
              </div>
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr>
                    <th className="ui px-5 py-2 text-[10.5px] uppercase tracking-[0.1em] text-muted">Domain</th>
                    <th className="ui px-3 py-2 text-right text-[10.5px] uppercase tracking-[0.1em] text-muted">Weight</th>
                    <th className="ui px-5 py-2 text-right text-[10.5px] uppercase tracking-[0.1em] text-muted">Questions</th>
                  </tr>
                </thead>
                <tbody>
                  {cert.domains.map((d) => (
                    <tr key={d.id} className="border-t border-rule">
                      <td className="px-5 py-2.5 text-[13.5px]">
                        <span className="mono mr-2 text-[10.5px] text-accent">{d.id}</span>
                        {d.name}
                      </td>
                      <td className="mono px-3 py-2.5 text-right text-[12px] text-muted">{d.weight}%</td>
                      <td className="mono px-5 py-2.5 text-right text-[12.5px]">{allocation[d.id] ?? 0}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr className="border-t border-rule bg-surface-2">
                    <td className="ui px-5 py-2 text-[11px] text-muted">Total</td>
                    <td className="mono px-3 py-2 text-right text-[11.5px] text-muted">100%</td>
                    <td className="mono px-5 py-2 text-right text-[12px]">
                      {Object.values(allocation).reduce((s, n) => s + n, 0)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </Card>

            <div>
              <h2 className="mb-3 font-serif text-[1.12rem] font-semibold">Answer feedback</h2>
              <div className="grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setMode("exam")}
                  aria-pressed={mode === "exam"}
                  className={`rounded-card border px-4 py-3 text-left transition-colors ${
                    mode === "exam" ? "border-accent bg-accent-soft" : "border-rule hover:border-accent"
                  }`}
                >
                  <p className="ui text-[13px] font-medium">Exam mode</p>
                  <p className="ui mt-1 text-[11.5px] leading-snug text-muted">
                    No feedback until you submit — countdown timer, like the real exam.
                  </p>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("study")}
                  aria-pressed={mode === "study"}
                  className={`rounded-card border px-4 py-3 text-left transition-colors ${
                    mode === "study" ? "border-accent bg-accent-soft" : "border-rule hover:border-accent"
                  }`}
                >
                  <p className="ui text-[13px] font-medium">Study mode</p>
                  <p className="ui mt-1 text-[11.5px] leading-snug text-muted">
                    See correctness and the explanation after each answer; timer runs but does not force a submit.
                  </p>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Btn kind="primary" onClick={start} className="px-5 py-2.5">
                Start simulated exam →
              </Btn>
              <span className="ui text-[12px] text-muted">
                {cert.questions.length} questions in the bank · fresh draw each attempt
              </span>
            </div>
          </div>

          <aside className="grid content-start gap-4">
            <Card className="p-5">
              <p className="eyebrow mb-2">Rules</p>
              <ul className="grid gap-2 text-[12.5px] leading-[1.6] text-muted">
                <li>· Timer counts down from {formatClock(cert.exam.minutes * 60)}; at zero the exam submits itself.</li>
                <li>· Flag any question and return to it from the grid.</li>
                <li>· Multiple-answer questions score only when the selection is exact.</li>
                <li>· The score report breaks down every domain.</li>
              </ul>
            </Card>
            <div className="rounded-card border border-rule bg-surface-2 p-4">
              <p className="eyebrow mb-1.5">Before you start</p>
              <p className="text-[12.5px] leading-[1.6] text-muted">
                Finish a review pass first. A mock taken cold measures the bank, not your readiness.
              </p>
              <Link to={`${cert.route}/cheatsheet`} className="ui mt-2 inline-block text-[12px] text-accent no-underline hover:underline">
                Cheat sheet →
              </Link>
            </div>
          </aside>
        </div>
      </Page>
    );
  }

  /* ------------------------------ summary ------------------------------ */
  if (phase === "summary") {
    const scored = scoreByDomain(questions, answers);
    const correct = questions.filter((q) => isAnswerCorrect(q, answers[q.id] ?? [])).length;
    const pct = questions.length ? Math.round((correct / questions.length) * 100) : 0;
    const scaled = scaledScore(correct, questions.length);
    const passed = scaled >= cert.exam.passingScore;
    const elapsed = Math.max(0, cert.exam.minutes * 60 - secondsLeft);
    const weakest = [...scored].sort((a, b) => {
      if (a.pct !== b.pct) return a.pct - b.pct;
      const wa = cert.domains.find((d) => d.id === a.domainId)?.weight ?? 0;
      const wb = cert.domains.find((d) => d.id === b.domainId)?.weight ?? 0;
      return wb - wa;
    })[0];
    const answeredCount = questions.filter((q) => (answers[q.id] ?? []).length > 0).length;

    return (
      <Page>
        <section className="border-b border-rule py-10">
          <p className="eyebrow mb-3">Score report · {cert.code} mock exam</p>
          <div className="grid gap-8 md:grid-cols-[auto_1fr] md:items-end">
            <div>
              <p className="score text-[4.2rem] leading-none tracking-[-0.04em]">
                {scaled}
                <span className="ui text-[1rem] font-normal tracking-normal text-muted"> / {cert.exam.scoreMax}</span>
              </p>
              <p className="ui mt-1 text-[12px] text-muted">scaled score · pass mark {cert.exam.passingScore}</p>
            </div>
            <div className="grid gap-4">
              <div className={`inline-flex w-fit items-center gap-2 rounded border px-2.5 py-1 ${passed ? "border-[var(--good)] bg-good-soft text-[var(--good)]" : "border-[var(--bad)] bg-bad-soft text-[var(--bad)]"}`}>
                <span className="ui text-[11.5px] font-semibold uppercase tracking-[0.1em]">
                  {passed ? "Passed" : "Not passing"}
                </span>
              </div>
              {answeredCount < questions.length * 0.5 ? (
                <p className="ui max-w-[52ch] rounded border border-[var(--warn)] bg-warn-soft px-3 py-2 text-[11.5px] leading-relaxed text-[var(--warn)]">
                  Incomplete attempt: {questions.length - answeredCount} of {questions.length} questions were left
                  unanswered and scored as incorrect. Treat the domain breakdown below as partial, not a measurement.
                </p>
              ) : null}
              <div className="grid grid-cols-2 gap-x-8 gap-y-3 sm:grid-cols-4">
                <div>
                  <p className="eyebrow">Correct</p>
                  <p className="score text-[1.1rem]">
                    {correct}/{questions.length}
                  </p>
                </div>
                <div>
                  <p className="eyebrow">Percent</p>
                  <p className="score text-[1.1rem]">{pct}%</p>
                </div>
                <div>
                  <p className="eyebrow">Answered</p>
                  <p className="score text-[1.1rem]">
                    {answeredCount}/{questions.length}
                  </p>
                </div>
                <div>
                  <p className="eyebrow">Time used</p>
                  <p className="score text-[1.1rem]">{formatClock(elapsed)}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-8 py-9 lg:grid-cols-[1.4fr_0.85fr]">
          <div>
            <h2 className="mb-3 font-serif text-[1.2rem] font-semibold">By domain</h2>
            <Card className="p-5">
              <div className="grid gap-4">
                {scored.map((row) => {
                  const domain = cert.domains.find((d) => d.id === row.domainId);
                  return (
                    <div key={row.domainId}>
                      <div className="ui mb-1.5 flex items-baseline justify-between text-[12px]">
                        <span>
                          <span className="mono mr-2 text-[10.5px] text-accent">{row.domainId}</span>
                          {domain?.name}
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
                Retake
              </Btn>
              {weakest ? (
                <Link
                  to={`${cert.route}/study/${weakest.domainId}`}
                  className="ui inline-flex items-center rounded-md border border-rule px-3.5 py-2 text-[13.5px] no-underline hover:border-accent hover:text-accent"
                >
                  Study weakest domain
                </Link>
              ) : null}
              <Link
                to={`${cert.route}/progress`}
                className="ui inline-flex items-center rounded-md border border-rule px-3.5 py-2 text-[13.5px] no-underline hover:border-accent hover:text-accent"
              >
                Progress
              </Link>
            </div>

            <h2 className="mb-3 mt-9 font-serif text-[1.2rem] font-semibold">Review every question</h2>
            <div className="grid gap-2">
              {questions.map((q, i) => {
                const ok = isAnswerCorrect(q, answers[q.id] ?? []);
                const skipped = (answers[q.id] ?? []).length === 0;
                return (
                  <details key={q.id} className="rounded-card border border-rule px-4 py-3">
                    <summary className="ui cursor-pointer list-none text-[12.5px]">
                      <span className={`mono mr-2 ${skipped ? "text-muted" : ok ? "text-[var(--good)]" : "text-[var(--bad)]"}`}>
                        {skipped ? "–" : ok ? "✓" : "✕"}
                      </span>
                      <span className="mono mr-2 text-[10px] text-muted">
                        {String(i + 1).padStart(2, "0")}
                      </span>
                      <span className="text-ink">{q.stem.slice(0, 92)}…</span>
                    </summary>
                    <p className="ui mt-2 text-[11.5px] text-muted">
                      Your answer: {skipped ? "none" : (answers[q.id] ?? []).join(", ")} · Correct: {correctKeys(q).join(", ")}
                    </p>
                    <p className="mt-1.5 text-[13px] leading-[1.62]">{q.explanation}</p>
                    <p className="ui mt-1.5 text-[11px] text-muted">
                      {q.domain} · {DIFFICULTY_LABEL[q.difficulty]} · {q.keyConcept}
                    </p>
                  </details>
                );
              })}
            </div>
          </div>

          <aside className="grid content-start gap-4">
            <Card className="p-5">
              <p className="eyebrow mb-2">Reading this report</p>
              <p className="text-[12.8px] leading-[1.65] text-muted">
                {answeredCount < questions.length * 0.5
                  ? "Too much of this attempt was skipped to read as a result. Finish an entire exam before treating any domain figure as evidence."
                  : passed
                    ? `You cleared the pass mark with ${scaled - cert.exam.passingScore} points of headroom. Weighted domain gaps still matter: a strong domain can hide a weak one in the total.`
                    : `You were ${cert.exam.passingScore - scaled} points short. Priority is the weakest domain weighted by its share of the paper.`}
              </p>
              {weakest && answeredCount >= questions.length * 0.5 ? (
                <>
                  <Divider className="my-3" />
                  <p className="ui text-[11.5px] text-muted">
                    Weakest · <span className="mono text-ink">{weakest.domainId}</span> at {Math.round(weakest.pct)}%
                    {scored.filter((s) => s.pct === weakest.pct).length > 1 ? " (highest weight among ties)" : ""}
                  </p>
                </>
              ) : null}
            </Card>
            <div className="rounded-card border border-rule bg-surface-2 p-4">
              <p className="eyebrow mb-1.5">Note</p>
              <p className="text-[12px] leading-[1.6] text-muted">
                This report is stored locally. The scaled score is the raw percentage × 10, floored at{" "}
                {cert.exam.scoreMin}, so {cert.exam.passPercentage}% lands exactly on {cert.exam.passingScore} of{" "}
                {cert.exam.scoreMax}.
              </p>
            </div>
          </aside>
        </div>
      </Page>
    );
  }

  /* ------------------------------ running ------------------------------ */
  const current = questions[index];
  const lowTime = secondsLeft < 300;
  const answeredCount = questions.filter((q) => (answers[q.id] ?? []).length > 0).length;
  const showFeedback = mode === "study" && (answers[current.id] ?? []).length > 0;

  return (
    <div>
      <div className="sticky top-14 z-30 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-page flex-wrap items-center gap-4 px-5 py-2.5">
          <span className={`score text-[15px] ${lowTime ? "text-[var(--bad)]" : "text-ink"}`} aria-live="polite">
            {formatClock(secondsLeft)}
          </span>
          <div className="w-24">
            <ProgressBar value={secondsLeft} max={cert.exam.minutes * 60} tone={lowTime ? "bad" : "accent"} />
          </div>
          <span className="ui text-[11.5px] text-muted">
            {answeredCount}/{questions.length} answered · {flags.size} flagged
          </span>
          <div className="ml-auto flex items-center gap-2">
            <Tag>{mode === "exam" ? "Exam mode" : "Study mode"}</Tag>
            <Btn kind="primary" onClick={() => setConfirming(true)}>
              Submit exam
            </Btn>
          </div>
        </div>
      </div>

      {confirming ? (
        <div className="mx-auto mt-4 max-w-page px-5">
          <Card className="border-accent p-4">
            <p className="font-serif text-[1.05rem]">Submit now?</p>
            <p className="ui mt-1 text-[12.5px] text-muted">
              {questions.length - answeredCount} question{questions.length - answeredCount === 1 ? "" : "s"} unanswered
              will be marked incorrect.
            </p>
            <div className="mt-3 flex gap-2">
              <Btn kind="primary" onClick={finish}>
                Yes, submit
              </Btn>
              <Btn onClick={() => setConfirming(false)}>Keep working</Btn>
            </div>
          </Card>
        </div>
      ) : null}

      <div className="mx-auto grid max-w-page gap-8 px-5 py-8 lg:grid-cols-[1fr_268px]">
        <div className="mx-auto w-full max-w-prose2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mono text-[11px] text-muted">
              Q{index + 1}
            </span>
            <Tag>{current.domain}</Tag>
            <Tag>{DIFFICULTY_LABEL[current.difficulty]}</Tag>
            {current.type === "MULTIPLE_RESPONSE" ? <Tag tone="warn">Select all</Tag> : null}
            <button
              type="button"
              onClick={() => toggleFlag(current.id)}
              className={`ui ml-auto rounded border px-2 py-1 text-[11px] transition-colors ${
                flags.has(current.id) ? "border-[var(--warn)] bg-warn-soft text-[var(--warn)]" : "border-rule text-muted hover:text-ink"
              }`}
            >
              {flags.has(current.id) ? "⚑ Flagged" : "⚐ Flag for review"}
            </button>
          </div>

          <h1 className="mt-4 font-serif text-[1.28rem] font-medium leading-[1.5]">{current.stem}</h1>

          <div className="mt-6 grid gap-2">
            {current.options.map((opt) => {
              const chosen = (answers[current.id] ?? []).includes(opt.key);
              const isCorrectKey = correctKeys(current).includes(opt.key);
              let tone = "border-rule hover:border-accent";
              if (showFeedback && isCorrectKey) tone = "border-[var(--good)] bg-good-soft";
              else if (showFeedback && chosen && !isCorrectKey) tone = "border-[var(--bad)] bg-bad-soft";
              else if (chosen) tone = "border-accent bg-accent-soft";
              const status = !showFeedback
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
                  onClick={() => choose(current, opt.key)}
                  aria-pressed={chosen}
                  className={`flex w-full items-start gap-3 rounded-card border px-3.5 py-3 text-left transition-colors ${tone}`}
                >
                  <span className={`mono mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded border text-[10.5px] ${chosen ? "border-current" : "border-rule text-muted"}`}>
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

          {showFeedback ? (
            <div className="mt-5 rounded-card border border-rule bg-surface-2 p-4">
              <p className="ui text-[11.5px] font-semibold uppercase tracking-[0.08em] text-accent">
                {isAnswerCorrect(current, answers[current.id] ?? []) ? "Correct" : `Answer: ${correctKeys(current).join(", ")}`}
              </p>
              <p className="mt-1.5 text-[13px] leading-[1.62]">{current.explanation}</p>
            </div>
          ) : null}

          <div className="mt-6 flex items-center gap-2">
            <Btn onClick={() => setIndex((i) => Math.max(0, i - 1))} disabled={index === 0}>
              ← Previous
            </Btn>
            <Btn
              kind="primary"
              onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              disabled={index === questions.length - 1}
            >
              Next →
            </Btn>
            <span className="ui ml-auto text-[11px] text-muted">Answers save automatically</span>
          </div>
        </div>

        <aside className="grid content-start gap-4">
          <Card className="p-4">
            <p className="eyebrow mb-2.5">Question grid</p>
            <div className="grid grid-cols-6 gap-1.5">
              {questions.map((q, i) => {
                const isAnswered = (answers[q.id] ?? []).length > 0;
                const isFlagged = flags.has(q.id);
                const isCurrent = i === index;
                let cls = "border-rule text-muted";
                if (isAnswered) cls = "border-accent bg-accent-soft text-accent";
                if (isFlagged) cls = "border-[var(--warn)] bg-warn-soft text-[var(--warn)]";
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setIndex(i)}
                    aria-label={`Question ${i + 1}${isAnswered ? ", answered" : ""}${isFlagged ? ", flagged" : ""}`}
                    aria-current={isCurrent ? "true" : undefined}
                    className={`mono flex h-7 items-center justify-center rounded border text-[10.5px] transition-colors ${cls} ${
                      isCurrent ? "ring-2 ring-accent ring-offset-1 ring-offset-[var(--bg)]" : ""
                    }`}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <Divider className="my-3" />
            <ul className="ui grid gap-1 text-[10.5px] text-muted">
              <li>
                <span className="mr-1.5 inline-block h-2 w-2 rounded-sm border border-accent bg-accent-soft align-middle" />
                answered
              </li>
              <li>
                <span className="mr-1.5 inline-block h-2 w-2 rounded-sm border border-[var(--warn)] bg-warn-soft align-middle" />
                flagged
              </li>
              <li>
                <span className="mr-1.5 inline-block h-2 w-2 rounded-sm border border-rule align-middle" />
                untouched
              </li>
            </ul>
          </Card>

          <div className="rounded-card border border-rule bg-surface-2 p-3.5">
            <p className="eyebrow mb-1">Pacing</p>
            <p className="ui text-[11.5px] leading-[1.55] text-muted">
              {cert.exam.questionCount} questions in {cert.exam.minutes} minutes is about{" "}
              {Math.round((cert.exam.minutes * 60) / cert.exam.questionCount)} seconds each. If a stem needs longer, flag
              it and move.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
