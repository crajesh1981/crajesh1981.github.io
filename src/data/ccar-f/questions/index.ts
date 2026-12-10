import type { Question, QuestionType } from "../../types";
import { d1Questions } from "./d1";
import { d2Questions } from "./d2";
import { d3Questions } from "./d3";
import { d4Questions } from "./d4";
import { d5Questions } from "./d5";
import { d1Extra } from "./d1.extra";
import { d2Extra } from "./d2.extra";
import { d3Extra } from "./d3.extra";
import { d4Extra } from "./d4.extra";
import { d5Extra } from "./d5.extra";

export const ccarFQuestions: Question[] = [
  ...d1Questions,
  ...d2Questions,
  ...d3Questions,
  ...d4Questions,
  ...d5Questions,
  ...d1Extra,
  ...d2Extra,
  ...d3Extra,
  ...d4Extra,
  ...d5Extra,
];

export const questionTypeLabel = (type: QuestionType): string =>
  type === "MULTIPLE_RESPONSE" ? "Multiple answer" : "Single answer";
