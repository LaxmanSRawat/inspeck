import type { Question } from "@/lib/questions";
import type { comparables, Report } from "@/lib/report";

export type FullReport = Report & {
  comp: Awaited<ReturnType<typeof comparables>>;
  questions: Question[];
  headline: { title: string; sub: string };
};
