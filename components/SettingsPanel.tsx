"use client";
import type { ReactNode } from "react";
import { sfx, haptic, confetti } from "@/lib/fx";
import type { Prefs } from "@/lib/prefs";
import { useApp } from "./AppProvider";
import { useToast } from "./Toast";

function Setting({ title, desc, children }: { title: string; desc?: string; children: ReactNode }) {
  return <div className="setting"><div><div style={{ fontWeight: 800 }}>{title}</div>{desc && <div className="desc">{desc}</div>}</div>{children}</div>;
}
function Switch({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return <label className="switch"><input type="checkbox" role="switch" aria-label={label} checked={on} onChange={(e) => onChange(e.target.checked)} /><span /></label>;
}

export function SettingsPanel() {
  const { t, L, prefs, setPrefs, setLang } = useApp();
  const toast = useToast();
  const set = async (p: Partial<Prefs>) => { await setPrefs(p); toast(t("Saved ✓", "Enregistré ✓")); };
  return (
    <div className="stack" style={{ ["--gap" as any]: "18px" }}>
      <section className="card pad">
        <h2>{t("Language", "Langue")}</h2>
        <Setting title={t("Interface and games", "Interface et jeux")} desc={t("Questions, hints and facts are translated too.", "Questions, indices et anecdotes sont aussi traduits.")}>
          <div className="seg" role="group" aria-label={t("Language", "Langue")}>
            <button aria-pressed={L === "en"} onClick={() => { sfx.tap(); setLang("en"); }}>🇬🇧 English</button>
            <button aria-pressed={L === "fr"} onClick={() => { sfx.tap(); setLang("fr"); }}>🇫🇷 Français</button>
          </div>
        </Setting>
      </section>

      <section className="card pad">
        <h2>{t("Appearance", "Apparence")}</h2>
        <Setting title={t("Theme", "Thème")} desc={t("“Auto” follows your device.", "« Auto » suit votre appareil.")}>
          <div className="seg" role="group" aria-label={t("Theme", "Thème")}>
            {([["system", t("Auto", "Auto"), "◐"], ["light", t("Light", "Clair"), "☀"], ["dark", t("Dark", "Sombre"), "☾"]] as const).map(([v, l, i]) => (
              <button key={v} aria-pressed={prefs.theme === v} onClick={() => { sfx.tap(); set({ theme: v }); }}>{i} {l}</button>
            ))}
          </div>
        </Setting>
        <Setting title={t("High contrast", "Contraste renforcé")} desc={t("Stronger text and borders.", "Textes et bordures plus marqués.")}>
          <Switch label={t("High contrast", "Contraste renforcé")} on={prefs.contrast} onChange={(v) => set({ contrast: v })} />
        </Setting>
        <Setting title={t("Animations", "Animations")} desc={t("Turn off to reduce motion (confetti, transitions).", "Désactivez pour réduire les mouvements (confettis, transitions).")}>
          <Switch label={t("Animations", "Animations")} on={prefs.motion === "full"} onChange={(v) => { set({ motion: v ? "full" : "reduced" }); if (v) setTimeout(() => confetti(40), 50); }} />
        </Setting>
      </section>

      <section className="card pad">
        <h2>{t("Feedback", "Retours")}</h2>
        <Setting title={t("Sound effects", "Effets sonores")} desc={t("Soft clicks and chimes, generated in your browser.", "Petits clics et carillons, générés dans votre navigateur.")}>
          <Switch label={t("Sound effects", "Effets sonores")} on={prefs.sound} onChange={(v) => { set({ sound: v }); if (v) setTimeout(() => sfx.reward(), 50); }} />
        </Setting>
        <Setting title={t("Vibrations", "Vibrations")} desc={t("On supported phones.", "Sur les téléphones compatibles.")}>
          <Switch label={t("Vibrations", "Vibrations")} on={prefs.haptics} onChange={(v) => { set({ haptics: v }); if (v) setTimeout(() => haptic(30), 50); }} />
        </Setting>
      </section>
    </div>
  );
}
