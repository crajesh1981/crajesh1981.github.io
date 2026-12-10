import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { certificationsByFamily } from "../data/certifications";
import { ThemeToggle } from "./Theme";

function Caret({ open }: { open: boolean }) {
  return (
    <svg
      width="10"
      height="10"
      viewBox="0 0 12 12"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={`transition-transform ${open ? "rotate-180" : ""}`}
    >
      <path d="M2.5 4.5 6 8l3.5-3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const navLinkClass = ({ isActive }: { isActive: boolean }) =>
  `ui rounded-md px-2.5 py-1.5 text-[13.5px] no-underline transition-colors ${
    isActive ? "text-ink" : "text-muted hover:text-ink"
  }`;

export function NavBar() {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const location = useLocation();
  const inCert = location.pathname.startsWith("/c/");

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const onClick = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onClick);
    };
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-paper/95 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-page items-center gap-4 px-5">
        <Link to="/" className="group flex items-center gap-2.5 no-underline">
          <span
            aria-hidden="true"
            className="flex h-7 w-7 items-center justify-center rounded border border-rule bg-surface font-serif text-[15px] font-semibold text-accent"
          >
            R
          </span>
          <span className="flex flex-col leading-none">
            <span className="ui whitespace-nowrap text-[13.5px] font-semibold tracking-[-0.01em] text-ink">Rajesh</span>
            <span className="eyebrow mt-1 whitespace-nowrap !text-[9px] !tracking-[0.18em]">Personal site</span>
          </span>
        </Link>

        <nav aria-label="Primary" className="ml-2 flex min-w-0 items-center gap-1 sm:ml-4">
          <NavLink
            to="/"
            end
            className={({ isActive }) => `${navLinkClass({ isActive })} hidden sm:block`}
          >
            Home
          </NavLink>

          <div className="relative" ref={wrapRef}>
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-haspopup="menu"
              aria-controls="cert-menu"
              className={`ui inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors ${
                inCert || open ? "text-ink" : "text-muted hover:text-ink"
              }`}
            >
              Certifications
              <Caret open={open} />
            </button>

            {open ? (
              <div
                id="cert-menu"
                role="menu"
                aria-label="Certifications"
                className="fixed inset-x-4 top-[3.7rem] rounded-card border border-rule bg-surface p-2 md:absolute md:inset-x-auto md:left-0 md:top-[calc(100%+8px)] md:w-[364px]"
              >
                {certificationsByFamily().map((group, gi) => (
                  <div
                    key={group.family}
                    role="group"
                    aria-label={group.family}
                    className={gi > 0 ? "mt-1 border-t border-rule pt-1" : ""}
                  >
                    <p className="eyebrow px-3 pb-1.5 pt-1.5 !text-[9.5px] !tracking-[0.16em]">{group.family}</p>
                    {group.items.map((cert) => (
                      <Link
                        key={cert.id}
                        to={cert.route}
                        role="menuitem"
                        className="block rounded-md px-3 py-2.5 no-underline transition-colors hover:bg-surface-2"
                      >
                        <div className="flex items-center justify-between gap-3">
                          <span className="ui text-[13px] font-semibold text-ink">{cert.code}</span>
                          <span className="ui text-[10.5px] uppercase tracking-[0.1em] text-muted">
                            {cert.status === "live" ? "Live" : "Planned"}
                          </span>
                        </div>
                        <p className="mt-1 text-[12.5px] leading-snug text-muted">{cert.name}</p>
                        <p className="ui mt-1.5 text-[10.5px] text-muted">
                          {cert.domains.length} domains · {cert.questions.length} questions
                        </p>
                      </Link>
                    ))}
                  </div>
                ))}
                <div className="mt-1 border-t border-rule px-3 py-2">
                  <Link to="/certifications" className="ui text-[11.5px] text-muted no-underline hover:text-accent">
                    All certifications →
                  </Link>
                </div>
              </div>
            ) : null}
          </div>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-2">
          <a
            href="https://docs.anthropic.com"
            target="_blank"
            rel="noreferrer"
            className="ui hidden text-[12.5px] text-muted no-underline hover:text-accent sm:block"
          >
            Anthropic docs
          </a>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}

export function Footer() {
  return (
    <footer className="mt-20 border-t border-rule">
      <div className="mx-auto flex max-w-page flex-col gap-2 px-5 py-8 text-[12px] text-muted sm:flex-row sm:items-center sm:justify-between">
        <p className="ui">
          Personal study hub · progress stored locally in your browser · not affiliated with any certification body
        </p>
        <p className="ui">Exam facts follow each issuer&apos;s public exam guide · questions are original practice content</p>
      </div>
    </footer>
  );
}
