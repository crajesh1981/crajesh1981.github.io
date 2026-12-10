import { useEffect, useMemo, useState } from "react";
import { certifications } from "../data/certifications";
import { getProgress, subscribe } from "./progress";

export interface SiteTotals {
  attempted: number;
  accuracy: number;
  mockExams: number;
  bestMock: number | null;
  objectivesRead: number;
}

/**
 * Aggregate study totals across every certification in the registry, read from
 * the local progress stores. Deliberately returns counts only — no credential
 * names — so the landing page can show real activity without naming an exam.
 */
export function useSiteTotals(): SiteTotals {
  const [version, setVersion] = useState(0);

  useEffect(() => subscribe(() => setVersion((v) => v + 1)), []);

  return useMemo<SiteTotals>(() => {
    let attempted = 0;
    let correct = 0;
    let mockExams = 0;
    let bestMock: number | null = null;
    let objectivesRead = 0;

    for (const cert of certifications) {
      const state = getProgress(cert.id);
      for (const cell of Object.values(state.questions)) {
        attempted += 1;
        if (cell.lastCorrect) correct += 1;
      }
      for (const attempt of state.attempts) {
        if (attempt.mode === "mock") mockExams += 1;
      }
      if (state.mockBest !== null && (bestMock === null || state.mockBest > bestMock)) {
        bestMock = state.mockBest;
      }
      objectivesRead += Object.keys(state.notesRead).length;
    }

    return {
      attempted,
      correct,
      accuracy: attempted ? Math.round((correct / attempted) * 100) : 0,
      mockExams,
      bestMock,
      objectivesRead,
    };
  }, [version]);
}
