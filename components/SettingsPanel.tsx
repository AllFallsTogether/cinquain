"use client";
import { useEffect, useState, type ReactNode } from "react";
import { deviceTz } from "@/lib/time";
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

/** Fuseau détecté : l'édition change à minuit dans ce fuseau. */
function TimeZoneInfo() {
  const { t } = useApp();
  const [tz, setTz] = useState<string | null>(null);
  useEffect(() => setTz(deviceTz()), []);
  return (
    <section className="card pad">
      <h2>{t("Time zone", "Fuseau horaire")}</h2>
      <Setting title={tz ?? "…"} desc={t("A new edition arrives at midnight in your time zone, detected from this device.", "Une nouvelle édition arrive à minuit dans votre fuseau horaire, détecté sur cet appareil.")}>
        <span className="chip">{t("Automatic", "Automatique")}</span>
      </Setting>
    </section>
  );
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
            <button aria-pressed={L === "nl"} onClick={() => { sfx.tap(); setLang("nl"); }} lang="nl">🇧🇪 Nederlands</button>
          </div>
        </Setting>
      </section>

      <TimeZoneInfo />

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
        <Setting title={t("Text size", "Taille du texte")} desc={t("Enlarges all text and buttons. Your browser zoom also works.", "Agrandit tous les textes et boutons. Le zoom du navigateur fonctionne aussi.")}>
          <div className="seg" role="group" aria-label={t("Text size", "Taille du texte")}>
            {([["m", "A"], ["l", "A+"], ["xl", "A++"]] as const).map(([v, l]) => (
              <button key={v} aria-pressed={prefs.text === v} onClick={() => { sfx.tap(); set({ text: v }); }}>{l}</button>
            ))}
          </div>
        </Setting>
        <Setting title={t("Easy reading", "Lecture facilitée")} desc={t("More space between letters, words and lines; no italics. Helpful for dyslexia.", "Plus d'espace entre lettres, mots et lignes ; pas d'italique. Utile en cas de dyslexie.")}>
          <Switch label={t("Easy reading", "Lecture facilitée")} on={prefs.readable} onChange={(v) => set({ readable: v })} />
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
        <Setting title={t("Ambient music", "Musique d'ambiance")} desc={t("A calm, generated soundtrack on menus and results. It fades out during games.", "Une ambiance calme, générée en direct, sur les menus et les résultats. Elle s'efface pendant les jeux.")}>
          <Switch label={t("Ambient music", "Musique d'ambiance")} on={prefs.music && prefs.sound} onChange={(v) => set(v ? { music: true, sound: true } : { music: false })} />
        </Setting>
        <Setting title={t("Vibrations", "Vibrations")} desc={t("On supported phones.", "Sur les téléphones compatibles.")}>
          <Switch label={t("Vibrations", "Vibrations")} on={prefs.haptics} onChange={(v) => { set({ haptics: v }); if (v) setTimeout(() => haptic(30), 50); }} />
        </Setting>
      </section>

      <section className="card pad">
        <h2>{t("Accessibility", "Accessibilité")}</h2>
        <p className="small" style={{ marginTop: 6 }}>{t("Every game can be played with a keyboard and is labelled for screen readers, except where the game itself is about seeing or hearing (colours, pitch). Text size, easy reading, contrast and motion are set above.", "Tous les jeux se jouent au clavier et sont étiquetés pour les lecteurs d'écran, sauf quand le jeu porte sur la vue ou l'ouïe elle-même (couleurs, hauteur d'un son). Taille du texte, lecture facilitée, contraste et animations se règlent ci-dessus.")} <a href="/accessibilite">{t("Accessibility statement", "Déclaration d'accessibilité")}</a></p>
      </section>
    </div>
  );
}
