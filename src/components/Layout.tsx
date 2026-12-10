import { NavLink, Outlet, useLocation, useParams } from "react-router-dom";
import { certById } from "../data/certifications";
import { Footer, NavBar } from "./NavBar";
import { EmptyState } from "./ui";

const tabs = [
  { to: "", label: "Overview", end: true },
  { to: "blueprint", label: "Blueprint" },
  { to: "study", label: "Study guide" },
  { to: "cheatsheet", label: "Cheat sheet" },
  { to: "quiz", label: "Practice quiz" },
  { to: "mock", label: "Mock exam" },
  { to: "flashcards", label: "Flashcards" },
  { to: "anti-patterns", label: "Anti-patterns" },
  { to: "progress", label: "Progress" },
];

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <NavBar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

export function CertLayout() {
  const { certId = "" } = useParams();
  const cert = certById(certId);
  const location = useLocation();

  if (!cert) {
    return (
      <div className="mx-auto max-w-page px-5 py-16">
        <EmptyState title="No such certification">
          <span>
            Check the <a className="link-accent" href="#/">hub</a> for the live list.
          </span>
        </EmptyState>
      </div>
    );
  }

  return (
    <div>
      <div className="sticky top-14 z-30 border-b border-rule bg-paper/95 backdrop-blur">
        <div className="mx-auto flex max-w-page items-center gap-4 overflow-x-auto px-5">
          <span className="ui shrink-0 border-r border-rule py-2 pr-4 text-[11px] font-semibold uppercase tracking-[0.12em] text-accent">
            {cert.code}
          </span>
          <nav aria-label={`${cert.code} sections`} className="flex items-center gap-0.5 py-2">
            {tabs.map((tab) => {
              const href = tab.to ? `${cert.route}/${tab.to}` : cert.route;
              // Lesson pages live under /learn but belong to the Study guide tab.
              const lessonRoute = tab.to === "study" && location.pathname.startsWith(`${cert.route}/learn`);
              const active = tab.end ? location.pathname === href : location.pathname === href || lessonRoute;
              return (
                <NavLink
                  key={tab.label}
                  to={href}
                  end={tab.end}
                  className={`ui whitespace-nowrap rounded-md px-2.5 py-1.5 text-[12.8px] no-underline transition-colors ${
                    active ? "bg-accent-soft text-accent" : "text-muted hover:bg-surface-2 hover:text-ink"
                  }`}
                >
                  {tab.label}
                </NavLink>
              );
            })}
          </nav>
        </div>
      </div>
      <Outlet context={{ cert }} />
    </div>
  );
}

export function Page({ children }: { children: React.ReactNode }) {
  return <div className="mx-auto max-w-page px-5 pb-16">{children}</div>;
}
