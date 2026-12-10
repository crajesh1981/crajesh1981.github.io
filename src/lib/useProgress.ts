import { useEffect, useState } from "react";
import { getProgress, subscribe, type CertProgress } from "./progress";

export function useCertProgress(certId: string): CertProgress {
  const [state, setState] = useState<CertProgress>(() => getProgress(certId));

  useEffect(() => {
    setState(getProgress(certId));
    const unsubscribe = subscribe(() => setState(getProgress(certId)));
    return unsubscribe;
  }, [certId]);

  return state;
}
