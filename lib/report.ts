import { pair } from "./i18n";
import type { Locale } from "./i18n";

export const REPORT_REASONS = ["offensive", "hate", "impersonation", "sexual", "spam", "cheating", "other"] as const;
export type ReportReason = (typeof REPORT_REASONS)[number];

const LABELS: Record<ReportReason, [string, string]> = {
  offensive: ["Insulting or harassing", "Insultant ou harcelant"],
  hate: ["Hateful or discriminatory", "Haineux ou discriminatoire"],
  impersonation: ["Impersonates someone", "Usurpe l'identité de quelqu'un"],
  sexual: ["Sexual or violent", "Sexuel ou violent"],
  spam: ["Advertising or spam", "Publicité ou spam"],
  cheating: ["Cheating on the leaderboard", "Triche au classement"],
  other: ["Other (illegal content…)", "Autre (contenu illicite…)"],
};
export const reasonLabel = (r: ReportReason, L: Locale) => pair(L, LABELS[r]);
