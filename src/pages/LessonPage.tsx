import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Page } from "../components/Layout";
import { EmptyState } from "../components/ui";
import { useCert } from "../lib/hooks";
import { markNoteRead } from "../lib/progress";
import { useCertProgress } from "../lib/useProgress";
import { resolveLesson } from "../lib/lessons";

const SECTIONS = [
  { id: "objectives", label: "Official Exam Guide Objectives" },
  { id: "know", label: "What You Need to Know" },
  { id: "deep-dive", label: "Deep Dive" },
  { id: "quick-reference", label: "Quick Reference" },
  { id: "exam-traps", label: "Exam Traps" },
  { id: "tested", label: "How This Is Tested" },
  { id: "scenario", label: "Practice Scenario" },
  { id: "practice", label: "Practice Questions" },
  { id: "sources", label: "Sources" },
];

type Helpful = "yes" | "no" | null;

export function LessonPage() {
  const cert = useCert();
  const { domainSlug = "", lessonSlug = "" } = useParams();
  const lesson = resolveLesson(cert, domainSlug, lessonSlug);
  const progress = useCertProgress(cert.id);
  const [active, setActive] = useState(SECTIONS[0].id);
  const [helpful, setHelpful] = useState<Helpful>(null);

  useEffect(() => {
    const elements = SECTIONS.map((s) => document.getElementById(s.id)).filter(Boolean) as HTMLElement[];
    if (elements.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-100px 0px -65% 0px", threshold: 0 },
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [lesson?.slug]);

  if (!lesson) {
    return (
      <Page>
        <div className="py-16">
          <EmptyState title="Lesson not found">
            <Link to={`${cert.route}/study`} className="link-accent">
              Back to the study guide
            </Link>
          </EmptyState>
        </div>
      </Page>
    );
  }

  const { objective, note, domainId, domainNumber, domainName, title } = lesson;
  const domain = cert.domains.find((d) => d.id === domainId)!;
  const isRead = Boolean(progress.notesRead[objective.id]);

  const questions = cert.questions.filter((q) => q.objective === objective.id);
  const traps = [...new Set(questions.map((q) => q.commonTrap))].slice(0, 4);
  const concepts = [...new Set(questions.map((q) => q.keyConcept))].slice(0, 4);
  const scenario = cert.scenarios.find((s) => s.domains.includes(domainId));

  return (
    <div className="lesson-doc">
      <div className="mx-auto w-full max-w-[1148px] px-5 pb-20 pt-7">
        <nav aria-label="Breadcrumb" className="lesson-crumb mb-5">
          <Link to={`${cert.route}/study`}>Curriculum</Link>
          <span aria-hidden="true"> / </span>
          <Link to={`${cert.route}/study/${domainId}`}>{domainName}</Link>
        </nav>

        <span className="lesson-badge">
          Task Statement {objective.id} · Domain {domainNumber} · {domain.weight}% of exam
        </span>

        <h1 className="mt-4">{title}</h1>
        <p className="lesson-deck">{objective.title}</p>

        <div className="mt-6 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => markNoteRead(cert.id, objective.id, !isRead)}
            className={`lesson-btn ${isRead ? "lesson-btn-on" : ""}`}
            aria-pressed={isRead}
          >
            {isRead ? "✓ Completed" : "Mark as complete"}
          </button>
          <Link to={`${cert.route}/quiz?domain=${domainId}`} className="lesson-btn">
            Jump to practice →
          </Link>
        </div>

        <hr className="lesson-rule mt-7" />

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,1fr)_244px]">
          <article>
            <section id="objectives" className="lesson-section">
              <h2>Official Exam Guide Objectives</h2>
              <p>
                <em>
                  The objectives below summarise the published exam guide for {cert.name.replace(" — Foundations", "")}.
                </em>
              </p>
              <p>
                <em>Task {objective.id}: {objective.title}.</em>
              </p>
              <h3>Knowledge of</h3>
              <ul>
                <li>{objective.summary}</li>
                {note ? <li>{note.mustKnow[0]}</li> : null}
              </ul>
            </section>

            <section id="know" className="lesson-section">
              <h2>What You Need to Know</h2>
              {note ? (
                <>
                  <p>{note.tldr}</p>
                  {(note.keyConcepts ?? []).slice(0, 2).map((kc) => (
                    <div key={kc.term}>
                      <h3>{kc.term}</h3>
                      <p>{kc.explanation}</p>
                    </div>
                  ))}
                </>
              ) : (
                <p>{objective.summary}</p>
              )}
            </section>

            <section id="deep-dive" className="lesson-section">
              <h2>Deep Dive</h2>
              {note ? (
                <>
                  {(note.keyConcepts ?? []).slice(2).map((kc) => (
                    <div key={kc.term}>
                      <h3>{kc.term}</h3>
                      <p>{kc.explanation}</p>
                    </div>
                  ))}
                  {note.tradeoffs && note.tradeoffs.length > 0 ? (
                    <table>
                      <thead>
                        <tr>
                          <th>Scenario</th>
                          <th>Choose</th>
                          <th>Over</th>
                        </tr>
                      </thead>
                      <tbody>
                        {note.tradeoffs.map((t) => (
                          <tr key={t.scenario}>
                            <td>{t.scenario}</td>
                            <td>{t.choose}</td>
                            <td>{t.over}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ) : null}
                  {note.codeOrConfigExample ? (
                    <>
                      <h3>{note.codeOrConfigExample.label}</h3>
                      <pre>
                        <code>{note.codeOrConfigExample.body}</code>
                      </pre>
                    </>
                  ) : null}
                </>
              ) : null}
            </section>

            <section id="quick-reference" className="lesson-section">
              <h2>Quick Reference</h2>
              {note ? (
                <ul>
                  {note.mustKnow.map((m) => (
                    <li key={m}>{m}</li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section id="exam-traps" className="lesson-section">
              <h2>Exam Traps</h2>
              {note ? (
                <ul className="lesson-traps">
                  {note.commonPitfalls.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section id="tested" className="lesson-section">
              <h2>How This Is Tested</h2>
              <p>
                {questions.length > 0
                  ? `${questions.length} practice question${questions.length === 1 ? "" : "s"} in the bank cover this objective. The recurring shapes:`
                  : "This objective has no dedicated practice questions yet."}
              </p>
              {traps.length > 0 ? (
                <ul>
                  {traps.map((t) => (
                    <li key={t}>{t}</li>
                  ))}
                </ul>
              ) : null}
              {concepts.length > 0 ? (
                <p className="lesson-note">
                  Concepts tested: {concepts.join(" · ")}
                </p>
              ) : null}
            </section>

            <section id="scenario" className="lesson-section">
              <h2>Practice Scenario</h2>
              {scenario ? (
                <>
                  <h3>
                    Scenario {scenario.number} — {scenario.title}
                  </h3>
                  <p>{scenario.description}</p>
                </>
              ) : (
                <p>Questions for this objective are not tied to a published scenario.</p>
              )}
            </section>

            <section id="practice" className="lesson-section">
              <h2>Practice Questions</h2>
              <p>
                Drill this objective in the question bank — filters are preset to {domainName}.
              </p>
              <p>
                <Link to={`${cert.route}/quiz?domain=${domainId}`} className="lesson-btn">
                  Open practice questions →
                </Link>
              </p>
            </section>

            <section id="sources" className="lesson-section">
              <h2>Sources</h2>
              <ul>
                {(note?.furtherReading ?? []).map((r) => (
                  <li key={r.url}>
                    <a href={r.url} target="_blank" rel="noreferrer">
                      {r.title}
                    </a>
                  </li>
                ))}
                {note?.furtherReading?.length ? null : <li>The published exam guide for this certification.</li>}
              </ul>
            </section>

            <hr className="lesson-rule my-10" />

            <section>
              <h2>Did this lesson help?</h2>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setHelpful("yes")}
                  aria-pressed={helpful === "yes"}
                  className={`lesson-btn ${helpful === "yes" ? "lesson-btn-on" : ""}`}
                >
                  Yes
                </button>
                <button
                  type="button"
                  onClick={() => setHelpful("no")}
                  aria-pressed={helpful === "no"}
                  className={`lesson-btn ${helpful === "no" ? "lesson-btn-on" : ""}`}
                >
                  Not yet
                </button>
              </div>
              {helpful ? (
                <p className="lesson-note mt-3">
                  {helpful === "yes"
                    ? "Noted locally. Move on to the next objective."
                    : "Fair — re-read the traps, then drill the objective."}
                </p>
              ) : null}
            </section>
          </article>

          <aside className="hidden lg:block">
            <div className="sticky top-28 max-h-[calc(100vh-9rem)] overflow-y-auto pr-1">
              <p className="lesson-rail-label">On this page</p>
              <nav aria-label="On this page" className="lesson-toc">
                {SECTIONS.map((s) => (
                  <a key={s.id} href={`#${s.id}`} className={active === s.id ? "is-active" : ""}>
                    {s.label}
                  </a>
                ))}
              </nav>

              <hr className="lesson-rule my-6" />

              <p className="lesson-rail-label">Revise domain {domainNumber}</p>
              <nav aria-label={`Revise domain ${domainNumber}`} className="lesson-toc lesson-toc-plain">
                <Link to={`${cert.route}/quiz?domain=${domainId}`}>Practice questions</Link>
                <Link to={`${cert.route}/flashcards`}>Flashcards</Link>
                <Link to={`${cert.route}/cheatsheet`}>Cheat sheet</Link>
              </nav>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
