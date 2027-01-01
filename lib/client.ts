"use client";
import type { PlayState } from "./server/play";
import { isLocale, tr, type Locale } from "./i18n";
export type { PlayState };

export class ApiError extends Error { constructor(public code: string, msg: string, public status: number) { super(msg); } }
const lang = (): Locale => { const l = typeof document !== "undefined" ? document.documentElement.lang : "en"; return isLocale(l) ? l : "en"; };

async function call<T>(url: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { ...init, headers: { "Content-Type": "application/json", ...(init?.headers || {}) }, cache: "no-store" });
  } catch {
    throw new ApiError("network", tr(lang(), "Can't connect. Check your network and try again.", "Connexion impossible. Vérifiez votre réseau et réessayez."), 0);
  }
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new ApiError(data?.error?.code ?? "http", data?.error?.message ?? `Error ${res.status}`, res.status);
  return data as T;
}
const post = <T,>(url: string, b: unknown) => call<T>(url, { method: "POST", body: JSON.stringify(b) });

export interface Evaluation { done: boolean; acc: number | null; feedback?: any }
export const api = {
  state: (date: string, mode?: string) => call<PlayState>(`/api/state?date=${date}${mode ? `&mode=${mode}` : ""}`),
  start: (b: { date: string; mode: string; game: string; round: number }) => post<{ ok: true }>("/api/start", b),
  play: (b: { date: string; mode: string; game: string; round: number; answer: unknown }) =>
    post<{ state: PlayState; evaluation: Evaluation; rewards: { freeze?: boolean } }>("/api/play", b),
  stats: (date: string) => call<any>(`/api/stats?date=${date}`),
  profile: () => call<{ stats: any; code: string | null; comparison: any }>("/api/profile"),
  saveProfile: (b: Record<string, unknown>) => post<{ ok: true }>("/api/profile", b),
  account: (b: { action: string; email?: string; password?: string; terms?: boolean } | Record<string, string | boolean>) => post<{ ok: true }>("/api/account", b),
  friends: (b: { action: "follow" | "unfollow"; name: string }) => post<{ ok: true; following: boolean; name?: string }>("/api/friends", b),
  checkout: (consent: boolean) => post<{ ok: true; url?: string; demo?: boolean }>("/api/billing/checkout", { consent }),
  portal: () => post<{ ok: true; url?: string; demo?: boolean }>("/api/billing/portal", {}),
  restore: (code: string) => post<{ ok: true }>("/api/profile/restore", { code }),
  resetPractice: (date: string) => post<{ ok: true }>("/api/practice/reset", { date }),
};

/** Brouillons locaux (réponse en cours) : survivent à une fermeture accidentelle. */
export const draft = {
  key: (date: string, mode: string, game: string, round: number) => `cq:draft:${date}:${mode}:${game}:${round}`,
  get<T>(k: string): T | null { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : null; } catch { return null; } },
  set(k: string, v: unknown) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* quota / navigation privée */ } },
  del(k: string) { try { localStorage.removeItem(k); } catch { /* */ } },
};
