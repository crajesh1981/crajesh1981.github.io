import { useOutletContext } from "react-router-dom";
import type { Certification } from "../data/types";

export function useCert(): Certification {
  return useOutletContext<{ cert: Certification }>().cert;
}
