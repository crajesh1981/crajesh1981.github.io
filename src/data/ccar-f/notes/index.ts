import type { StudyNote } from "../../types";
import { d1Notes } from "./d1";
import { d2Notes } from "./d2";
import { d3Notes } from "./d3";
import { d4Notes } from "./d4";
import { d5Notes } from "./d5";

export const ccarFNotes: StudyNote[] = [...d1Notes, ...d2Notes, ...d3Notes, ...d4Notes, ...d5Notes];

export const notesByObjective = (objectiveId: string): StudyNote | undefined =>
  ccarFNotes.find((n) => n.objectiveId === objectiveId);

export const notesForDomain = (domainId: string): StudyNote[] =>
  ccarFNotes.filter((n) => n.domainId === domainId);
