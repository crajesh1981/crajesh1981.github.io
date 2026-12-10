import { certById } from "../data/certifications";
import { useCertProgress } from "../lib/useProgress";
import { ProgressBar } from "./ui";

/**
 * Compact progress readout for a certification, used on the hub card and in the
 * overview dashboard. Reads straight from localStorage-backed state.
 */
export function CertProgress({ certId, compact = false }: { certId: string; compact?: boolean }) {
  const cert = certById(certId);
  const state = useCertProgress(certId);
  if (!cert) return null;

  const answered = Object.keys(state.questions).length;
  const total = cert.questions.length;
  const correct = Object.values(state.questions).filter((q) => q.lastCorrect).length;
  const accuracy = answered ? Math.round((correct / answered) * 100) : 0;
  const objectives = cert.domains.reduce((s, d) => s + d.objectives.length, 0);
  const read = Object.keys(state.notesRead).length;
  const coverage = total ? Math.round((answered / total) * 100) : 0;

  if (compact) {
    return (
      <div className="ui text-[11px] text-muted">
        <div className="mb-1 flex items-center justify-between">
          <span>Bank coverage</span>
          <span className="mono text-ink">
            {answered}/{total}
          </span>
        </div>
        <ProgressBar value={answered} max={total} />
      </div>
    );
  }

  return (
    <div className="grid gap-4">
      <div>
        <div className="ui mb-1.5 flex items-baseline justify-between text-[11.5px]">
          <span className="text-muted">Questions attempted</span>
          <span className="mono text-ink">
            {answered} / {total} · {coverage}%
          </span>
        </div>
        <ProgressBar value={answered} max={total} />
      </div>
      <div>
        <div className="ui mb-1.5 flex items-baseline justify-between text-[11.5px]">
          <span className="text-muted">Objectives read</span>
          <span className="mono text-ink">
            {read} / {objectives}
          </span>
        </div>
        <ProgressBar value={read} max={objectives} tone="good" />
      </div>
      <div className="ui flex items-baseline justify-between border-t border-rule pt-3 text-[11.5px]">
        <span className="text-muted">Accuracy on attempted</span>
        <span className="mono text-ink">{answered ? `${accuracy}%` : "—"}</span>
      </div>
      <div className="ui flex items-baseline justify-between text-[11.5px]">
        <span className="text-muted">Best mock score</span>
        <span className="mono text-ink">{state.mockBest === null ? "—" : `${state.mockBest}%`}</span>
      </div>
    </div>
  );
}
