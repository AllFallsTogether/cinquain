"use client";
import { useEffect, useState } from "react";
import { msUntilNextEdition } from "@/lib/time";

export function Countdown({ onEnd }: { onEnd?: () => void }) {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => {
      const v = msUntilNextEdition();
      setMs(v);
      if (v <= 0 && onEnd) onEnd();
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [onEnd]);
  if (ms === null) return <span className="countdown">--:--:--</span>;
  const s = Math.max(0, Math.floor(ms / 1000));
  const p = (n: number) => String(n).padStart(2, "0");
  return <span className="countdown" suppressHydrationWarning>{p(Math.floor(s / 3600))}:{p(Math.floor((s % 3600) / 60))}:{p(s % 60)}</span>;
}
