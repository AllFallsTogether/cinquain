"use client";
import { useCallback, useEffect, useState } from "react";
export function Toast({ message, onDone, ms = 3200, reward }: { message: string; onDone: () => void; ms?: number; reward?: boolean }) {
  useEffect(() => { const t = setTimeout(onDone, ms); return () => clearTimeout(t); }, [message, onDone, ms]);
  return <div className={`toast${reward ? " reward" : ""}`} role="status" aria-live="polite">{message}</div>;
}

/** Notifications globales : `useToast()(message)` depuis n'importe quel composant client. */
const EVT = "cq:toast";
export function useToast() {
  return useCallback((message: string, reward = false) => { window.dispatchEvent(new CustomEvent(EVT, { detail: { message, reward } })); }, []);
}
export function Toaster() {
  const [m, setM] = useState<{ message: string; reward: boolean; k: number } | null>(null);
  useEffect(() => {
    const on = (e: Event) => { const d = (e as CustomEvent).detail; setM({ ...d, k: Date.now() }); };
    window.addEventListener(EVT, on);
    return () => window.removeEventListener(EVT, on);
  }, []);
  const done = useCallback(() => setM(null), []);
  return m ? <Toast key={m.k} message={m.message} reward={m.reward} onDone={done} /> : null;
}
