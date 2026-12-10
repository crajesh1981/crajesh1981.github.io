import type { ReactNode } from "react";
import { Link } from "react-router-dom";

type ButtonKind = "primary" | "secondary" | "ghost";

const kindClass: Record<ButtonKind, string> = {
  primary:
    "bg-accent text-[var(--accent-ink)] border border-accent hover:brightness-95",
  secondary:
    "bg-surface text-ink border border-rule hover:border-accent hover:text-accent",
  ghost: "bg-transparent text-muted border border-transparent hover:text-ink",
};

export function Btn({
  children,
  onClick,
  kind = "secondary",
  disabled,
  type = "button",
  className = "",
}: {
  children: ReactNode;
  onClick?: () => void;
  kind?: ButtonKind;
  disabled?: boolean;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={`ui inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-[13.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-45 ${kindClass[kind]} ${className}`}
    >
      {children}
    </button>
  );
}

export function LinkBtn({
  to,
  children,
  kind = "secondary",
  className = "",
}: {
  to: string;
  children: ReactNode;
  kind?: ButtonKind;
  className?: string;
}) {
  return (
    <Link
      to={to}
      className={`ui inline-flex items-center justify-center gap-2 rounded-md px-3.5 py-2 text-[13.5px] font-medium no-underline transition-colors ${kindClass[kind]} ${className}`}
    >
      {children}
    </Link>
  );
}

export function Chip({
  children,
  active = false,
  onClick,
  title,
}: {
  children: ReactNode;
  active?: boolean;
  onClick?: () => void;
  title?: string;
}) {
  const interactive = Boolean(onClick);
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      aria-pressed={interactive ? active : undefined}
      disabled={!interactive}
      className={`ui rounded-full border px-3 py-1 text-[12px] font-medium transition-colors ${
        active
          ? "border-accent bg-accent-soft text-accent"
          : "border-rule text-muted hover:border-accent hover:text-accent"
      } ${interactive ? "cursor-pointer" : "cursor-default"}`}
    >
      {children}
    </button>
  );
}

export function Tag({ children, tone = "muted" }: { children: ReactNode; tone?: "muted" | "accent" | "good" | "bad" | "warn" }) {
  const toneClass = {
    muted: "border-rule text-muted",
    accent: "border-accent text-accent bg-accent-soft",
    good: "border-[var(--good)] text-[var(--good)] bg-good-soft",
    bad: "border-[var(--bad)] text-[var(--bad)] bg-bad-soft",
    warn: "border-[var(--warn)] text-[var(--warn)] bg-warn-soft",
  }[tone];
  return (
    <span className={`ui inline-flex items-center rounded border px-1.5 py-0.5 text-[10.5px] font-medium uppercase tracking-[0.09em] ${toneClass}`}>
      {children}
    </span>
  );
}

export function Card({
  children,
  className = "",
  as = "div",
}: {
  children: ReactNode;
  className?: string;
  as?: "div" | "section" | "article";
}) {
  const El = as;
  return <El className={`rounded-card border border-rule bg-surface ${className}`}>{children}</El>;
}

export function ProgressBar({ value, max = 100, tone = "accent" }: { value: number; max?: number; tone?: "accent" | "good" | "bad" }) {
  const pct = max === 0 ? 0 : Math.min(100, Math.max(0, (value / max) * 100));
  const bg = tone === "good" ? "bg-[var(--good)]" : tone === "bad" ? "bg-[var(--bad)]" : "bg-accent";
  return (
    <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div className={`h-full rounded-full ${bg} transition-[width] duration-300`} style={{ width: `${pct}%` }} />
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  lede,
  children,
}: {
  eyebrow?: string;
  title: string;
  lede?: string;
  children?: ReactNode;
}) {
  return (
    <header className="border-b border-rule pb-8 pt-10">
      {eyebrow ? <p className="eyebrow mb-3">{eyebrow}</p> : null}
      <h1 className="font-serif text-[clamp(1.9rem,3.6vw,2.9rem)] font-semibold leading-[1.12] tracking-[-0.015em]">{title}</h1>
      {lede ? <p className="mt-4 max-w-prose2 text-pretty text-[16.5px] leading-[1.72] text-muted">{lede}</p> : null}
      {children ? <div className="mt-6">{children}</div> : null}
    </header>
  );
}

export function Stat({ label, value, sub }: { label: string; value: ReactNode; sub?: string }) {
  return (
    <div className="border-l border-rule pl-4 first:border-l-0 first:pl-0">
      <p className="eyebrow mb-1">{label}</p>
      <p className="score text-[1.55rem] leading-none">{value}</p>
      {sub ? <p className="ui mt-1.5 text-[11.5px] text-muted">{sub}</p> : null}
    </div>
  );
}

export function Divider({ className = "" }: { className?: string }) {
  return <hr className={`border-0 border-t border-rule ${className}`} />;
}

export function EmptyState({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-card border border-dashed border-rule px-6 py-10 text-center">
      <p className="font-serif text-lg">{title}</p>
      {children ? <p className="ui mt-2 text-[13px] text-muted">{children}</p> : null}
    </div>
  );
}
