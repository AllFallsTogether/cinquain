"use client";
import { LEGAL } from "@/lib/site";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { api, ApiError } from "@/lib/client";
import { AVATAR_COLORS, AVATAR_GLYPHS, BADGES, BANNERS, BANNER_UNLOCK, FACE_PARTS, FRAMES, FREE_COLORS, FREE_FACE, FREE_FRAMES, FREE_GLYPHS, HAIR_COLORS, SKINS, bannerAvailable, levelName, type Avatar as A, type Face } from "@/lib/progression";
import { GAME_ORDER, type GameId } from "@/lib/games/types";
import { gameMeta } from "@/lib/games/meta";
import { COUNTRIES, countryName, flag } from "@/lib/countries";
import { sfx, confetti } from "@/lib/fx";
import { Avatar, FaceSvg } from "./Avatar";
import { useApp } from "./AppProvider";
import { useToast } from "./Toast";

interface Badge { id: string; icon: string; tier: number; name: string; desc: string; goal: number; value: number; unlocked: boolean }
export interface ProfileData {
  nickname: string | null; name: string; avatar: A; bio: string | null; country: string | null; favGame: string | null; showcase: string[];
  premium: boolean; email: string | null; level: { level: number; xp: number; base: number; next: number; progress: number };
  streak: number; maxStreak: number; played: number; best: number | null; average: number | null; badges: Badge[]; memberSince: string;
}
interface Friend { handle: string | null; name: string; avatar: A; premium: boolean; today: number | null }

export function ProfileEditor({ p, code, friends }: { p: ProfileData; code: string | null; friends: Friend[] }) {
  const { t, L, refreshMe } = useApp();
  const toast = useToast();
  const router = useRouter();
  const [av, setAv] = useState<A>(p.avatar);
  const [nick, setNick] = useState(p.nickname ?? "");
  const [bio, setBio] = useState(p.bio ?? "");
  const [country, setCountry] = useState(p.country ?? "");
  const [fav, setFav] = useState(p.favGame ?? "");
  const [show, setShow] = useState<string[]>(p.showcase);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const lockedOpt = (kind: "color" | "glyph" | "frame", i: number) => !p.premium && i >= { color: FREE_COLORS, glyph: FREE_GLYPHS, frame: FREE_FRAMES }[kind];
  const lockedFace = (k: keyof typeof FREE_FACE, i: number) => !p.premium && i >= FREE_FACE[k];
  const badgeIds = p.badges.filter((b) => b.unlocked).map((b) => b.id);
  const setFace = (k: keyof Face, v: number, locked: boolean) => {
    if (locked) { sfx.flash(); toast(t("✦ This option is part of Premium.", "✦ Cette option fait partie de Premium.")); return; }
    sfx.tap(); setAv({ ...av, kind: "face", face: { ...av.face, [k]: v } });
  };
  const pickBanner = (b: (typeof BANNERS)[number]) => {
    const u = BANNER_UNLOCK[b];
    if (!bannerAvailable(b, p.premium, badgeIds)) {
      sfx.flash();
      if (u.by === "badge") { const d = BADGES.find((x) => x.id === u.badge)!; toast(t(`Earn the “${d.en[0]}” badge to unlock: ${d.en[1]}.`, `Gagnez le badge « ${d.fr[0]} » pour la débloquer : ${d.fr[1]}.`)); }
      else toast(t("✦ This banner is part of Premium.", "✦ Cette bannière fait partie de Premium."));
      return;
    }
    sfx.tap(); setAv({ ...av, banner: b });
  };
  const pick = <K extends keyof A>(k: K, v: A[K], locked: boolean) => {
    if (locked) { sfx.flash(); toast(t("✦ This option is part of Premium.", "✦ Cette option fait partie de Premium.")); return; }
    sfx.tap(); setAv({ ...av, [k]: v });
  };
  const dirty = JSON.stringify(av) !== JSON.stringify(p.avatar) || nick !== (p.nickname ?? "") || bio !== (p.bio ?? "") || country !== (p.country ?? "") || fav !== (p.favGame ?? "") || JSON.stringify(show) !== JSON.stringify(p.showcase);

  async function save() {
    setBusy(true); setErr(null);
    try {
      const b: Record<string, unknown> = { nickname: nick, avatar: av, country, favGame: fav, showcase: show };
      if (p.premium) b.bio = bio;
      await api.saveProfile(b);
      sfx.reward(); confetti(40);
      toast(t("Profile saved ✓", "Profil enregistré ✓"));
      refreshMe(); router.refresh();
    } catch (e) { setErr(e instanceof ApiError ? e.message : String(e)); sfx.flash(); }
    setBusy(false);
  }

  const unlocked = p.badges.filter((b) => b.unlocked);
  const toggleShow = (id: string) => { sfx.tap(); setShow(show.includes(id) ? show.filter((x) => x !== id) : [...show, id].slice(-3)); };

  return (
    <div className="stack" style={{ ["--gap" as any]: "22px" }}>
      {/* carte de profil (aperçu en direct) */}
      <section className="card profile-card">
        <div className="banner" data-b={av.banner} />
        <div className="profile-head">
          <Avatar a={av} size={96} premium={p.premium} />
          <div className="info grow">
            <h1>{nick || p.name}</h1>
            <div className="row" style={{ gap: 8, flexWrap: "wrap", marginTop: 4 }}>
              <span className="chip ink">{t("Lvl", "Niv.")} {p.level.level} · {levelName(p.level.level, L)}</span>
              {p.streak > 0 && <span className="chip">🔥 {p.streak}</span>}
              {country && <span className="chip">{flag(country)} {countryName(country, L)}</span>}
              {fav && <span className="chip" data-game={fav}>♥ {gameMeta(fav as GameId, L).name}</span>}
              {p.premium && <span className="chip" style={{ background: "var(--gold)", color: "#1b1712" }}>★ Premium</span>}
            </div>
            {bio && p.premium && <p className="small" style={{ marginTop: 8, maxWidth: "60ch" }}>{bio}</p>}
          </div>
          {p.nickname && <Link href={`/u/${encodeURIComponent(p.nickname)}`} className="btn ghost small">{t("Public profile", "Profil public")} →</Link>}
        </div>
        <div style={{ padding: "0 22px 20px" }}>
          <div className="row between tiny muted" style={{ fontWeight: 700 }}><span>{p.level.xp} XP</span><span>{t(`${p.level.next - p.level.xp} XP to level ${p.level.level + 1}`, `${p.level.next - p.level.xp} XP avant le niveau ${p.level.level + 1}`)}</span></div>
          <div className="xp-bar" style={{ marginTop: 6 }}><i style={{ width: `${Math.max(3, p.level.progress * 100)}%` }} /></div>
          {show.length > 0 && <div className="showcase" style={{ marginTop: 14 }}>{show.map((id) => { const b = p.badges.find((x) => x.id === id); return b ? <span key={id} className="chip" title={b.desc}>{b.icon} {b.name}</span> : null; })}</div>}
        </div>
      </section>

      {/* éditeur */}
      <section className="card pad">
        <h2>{t("Customise", "Personnaliser")}</h2>
        {!p.premium && <p className="small muted" style={{ marginTop: 4 }}>{t("Options with a 🔒 come with Premium.", "Les options marquées 🔒 sont incluses dans Premium.")} <Link href="/premium">{t("See Premium", "Voir Premium")}</Link></p>}
        <div style={{ display: "grid", gap: 18, marginTop: 16 }}>
          <div className="field">
            <label htmlFor="nick">{t("Nickname (shown on the leaderboard)", "Pseudo (affiché au classement)")}</label>
            <input id="nick" className="input" value={nick} maxLength={20} onChange={(e) => setNick(e.target.value)} placeholder={t("e.g. Lyra", "ex. Lyra")} autoComplete="nickname" />
          </div>
          <div className="field"><label>{t("Picture", "Photo de profil")}</label>
            <div className="seg" role="radiogroup">
              <button type="button" role="radio" aria-checked={av.kind === "face"} onClick={() => { sfx.tap(); setAv({ ...av, kind: "face" }); }}>{t("Character", "Personnage")}</button>
              <button type="button" role="radio" aria-checked={av.kind === "glyph"} onClick={() => { sfx.tap(); setAv({ ...av, kind: "glyph" }); }}>{t("Symbol", "Symbole")}</button>
            </div>
          </div>
          <div className="field"><label>{t("Background colour", "Couleur de fond")}</label>
            <div className="options">{AVATAR_COLORS.map((c, i) => <button key={c} type="button" className="opt" aria-label={c} aria-pressed={av.color === c} data-locked={lockedOpt("color", i)} style={{ background: c }} onClick={() => pick("color", c, lockedOpt("color", i))} />)}</div>
          </div>
          {av.kind === "face" ? (<>
            <div className="field"><label>{t("Skin tone", "Carnation")}</label>
              <div className="options">{SKINS.map((c, i) => <button key={c} type="button" className="opt" aria-label={`${t("Skin", "Carnation")} ${i + 1}`} aria-pressed={av.face.skin === i} style={{ background: c }} onClick={() => setFace("skin", i, false)} />)}</div>
            </div>
            {([["hair", t("Hair", "Coiffure"), FACE_PARTS.hair], ["eyes", t("Eyes", "Yeux"), FACE_PARTS.eyes], ["mouth", t("Mouth", "Bouche"), FACE_PARTS.mouth], ["acc", t("Extra", "Accessoire"), FACE_PARTS.acc]] as const).map(([k, label, n]) => (
              <div key={k} className="field"><label>{label}</label>
                <div className="options">{Array.from({ length: n }, (_, i) => (
                  <button key={i} type="button" className="opt face-opt" aria-label={`${label} ${i + 1}`} aria-pressed={av.face[k] === i} data-locked={lockedFace(k, i)} onClick={() => setFace(k, i, lockedFace(k, i))}>
                    <FaceSvg f={{ ...av.face, [k]: i }} bg={av.color} />
                  </button>))}</div>
              </div>
            ))}
            <div className="field"><label>{t("Hair colour", "Couleur des cheveux")}</label>
              <div className="options">{HAIR_COLORS.map((c, i) => <button key={c} type="button" className="opt" aria-label={c} aria-pressed={av.face.hairColor === i} data-locked={lockedFace("hairColor", i)} style={{ background: c }} onClick={() => setFace("hairColor", i, lockedFace("hairColor", i))} />)}</div>
            </div>
          </>) : (
            <div className="field"><label>{t("Symbol", "Symbole")}</label>
              <div className="options">{AVATAR_GLYPHS.map((g, i) => <button key={g} type="button" className="opt" aria-pressed={av.glyph === g} data-locked={lockedOpt("glyph", i)} onClick={() => pick("glyph", g, lockedOpt("glyph", i))}>{g}</button>)}</div>
            </div>
          )}
          <div className="field"><label>{t("Frame", "Cadre")}</label>
            <div className="options">{FRAMES.map((f, i) => <button key={f} type="button" className="opt" style={{ width: 56, height: 56 }} aria-label={f} aria-pressed={av.frame === f} data-locked={lockedOpt("frame", i)} onClick={() => pick("frame", f, lockedOpt("frame", i))}><Avatar a={{ ...av, frame: f }} size={38} /></button>)}</div>
          </div>
          <div className="field"><label>{t("Banner", "Bannière")}</label>
            <div className="options">{BANNERS.map((b) => { const u = BANNER_UNLOCK[b], ok = bannerAvailable(b, p.premium, badgeIds); const d = u.by === "badge" ? BADGES.find((x) => x.id === u.badge) : null; return (
              <button key={b} type="button" className="opt wide" aria-label={b} aria-pressed={av.banner === b} data-locked={!ok && u.by === "premium"} data-earn={!ok && d ? d.icon : undefined}
                title={d ? t(`Badge: ${t(d.en[0], d.fr[0])} — ${t(d.en[1], d.fr[1])}`, `Badge : ${d.fr[0]} — ${d.fr[1]}`) : u.by === "premium" ? "Premium" : undefined} onClick={() => pickBanner(b)}><div className="banner" data-b={b} /></button>); })}</div>
            <p className="tiny muted" style={{ marginTop: 6 }}>{t("Some banners are earned with badges — Premium or not.", "Certaines bannières se gagnent avec des badges, Premium ou non.")}</p>
          </div>
          <div className="field">
            <label htmlFor="bio">{t("Bio", "Bio")} {!p.premium && "🔒"}</label>
            <textarea id="bio" className="input" rows={2} maxLength={160} value={bio} disabled={!p.premium} onChange={(e) => setBio(e.target.value)} placeholder={p.premium ? t("A line about you (160 characters)", "Une ligne sur vous (160 caractères)") : t("Write a bio with Premium", "Écrivez une bio avec Premium")} />
          </div>
          <div className="row" style={{ gap: 14, flexWrap: "wrap" }}>
            <div className="field grow" style={{ minWidth: 200 }}>
              <label htmlFor="country">{t("Country", "Pays")}</label>
              <select id="country" className="input" value={country} onChange={(e) => setCountry(e.target.value)}>
                <option value="">—</option>
                {COUNTRIES.map((c) => ({ c, n: countryName(c, L) })).sort((a, b) => a.n.localeCompare(b.n, L)).map(({ c, n }) => <option key={c} value={c}>{flag(c)} {n}</option>)}
              </select>
            </div>
            <div className="field grow" style={{ minWidth: 200 }}>
              <label htmlFor="fav">{t("Favourite game", "Jeu préféré")}</label>
              <select id="fav" className="input" value={fav} onChange={(e) => setFav(e.target.value)}>
                <option value="">—</option>
                {GAME_ORDER.map((g) => <option key={g} value={g}>{gameMeta(g, L).name}</option>)}
              </select>
            </div>
          </div>
          <div className="field">
            <label>{t("Badge showcase (up to 3)", "Vitrine de badges (3 max)")}</label>
            {unlocked.length === 0 ? <p className="small muted">{t("Unlock badges to show them off here.", "Débloquez des badges pour les exposer ici.")}</p> : (
              <div className="showcase">{unlocked.map((b) => <button key={b.id} type="button" className="chip" aria-pressed={show.includes(b.id)} style={show.includes(b.id) ? { background: "var(--ink)", color: "var(--paper)" } : undefined} onClick={() => toggleShow(b.id)}>{b.icon} {b.name}</button>)}</div>
            )}
          </div>
          {err && <p className="error" role="alert">{err}</p>}
          <div className="row" style={{ gap: 10 }}>
            <button className="btn" disabled={busy || !dirty} onClick={save}>{busy ? t("Saving…", "Enregistrement…") : t("Save profile", "Enregistrer le profil")}</button>
            {dirty && <button className="btn ghost" onClick={() => { setAv(p.avatar); setNick(p.nickname ?? ""); setBio(p.bio ?? ""); setCountry(p.country ?? ""); setFav(p.favGame ?? ""); setShow(p.showcase); }}>{t("Cancel", "Annuler")}</button>}
          </div>
        </div>
      </section>

      {/* badges */}
      <section className="card pad" id="badges">
        <div className="row between"><h2>{t("Badges", "Badges")}</h2><span className="chip">{unlocked.length}/{p.badges.length}</span></div>
        <div className="badges" style={{ marginTop: 14 }}>
          {p.badges.map((b, i) => (
            <div key={b.id} className="badge" data-on={b.unlocked} data-tier={b.tier} style={{ ["--i" as any]: i }}>
              <span className="b-ico">{b.icon}</span>
              <span className="b-name">{b.name}</span>
              <span className="b-desc">{b.desc}</span>
              {!b.unlocked && <><div className="mini"><i style={{ width: `${(100 * b.value) / b.goal}%` }} /></div><span className="tiny muted">{b.value}/{b.goal}</span></>}
            </div>
          ))}
        </div>
      </section>

      <Friends friends={friends} />
      <Account email={p.email} code={code} />
    </div>
  );
}

function Friends({ friends }: { friends: Friend[] }) {
  const { t } = useApp();
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [err, setErr] = useState<string | null>(null);
  async function act(action: "follow" | "unfollow", n: string) {
    setErr(null);
    try { await api.friends({ action, name: n }); sfx.reward(); toast(action === "follow" ? t(`You now follow ${n} 🤝`, `Vous suivez ${n} 🤝`) : t("Unfollowed.", "Vous ne suivez plus ce joueur.")); setName(""); router.refresh(); }
    catch (e) { setErr(e instanceof ApiError ? e.message : String(e)); }
  }
  return (
    <section className="card pad" id="friends">
      <h2>{t("Friends", "Amis")}</h2>
      <p className="small muted" style={{ marginTop: 4 }}>{t("Follow players by nickname to get a friends-only leaderboard.", "Suivez des joueurs par leur pseudo pour avoir un classement entre amis.")}</p>
      <form className="row" style={{ gap: 10, marginTop: 12 }} onSubmit={(e) => { e.preventDefault(); if (name.trim()) act("follow", name.trim()); }}>
        <input className="input grow" value={name} onChange={(e) => setName(e.target.value)} placeholder={t("Nickname", "Pseudo")} aria-label={t("Nickname to follow", "Pseudo à suivre")} />
        <button className="btn" type="submit">{t("Follow", "Suivre")}</button>
      </form>
      {err && <p className="error" style={{ marginTop: 8 }}>{err}</p>}
      {friends.length > 0 && (
        <div style={{ display: "grid", gap: 8, marginTop: 14 }}>
          {friends.map((f) => (
            <div key={f.name} className="row" style={{ gap: 10 }}>
              <Avatar a={f.avatar} size={34} premium={f.premium} />
              <span className="grow" style={{ fontWeight: 700 }}>{f.handle ? <Link href={`/u/${encodeURIComponent(f.handle)}`}>{f.name}</Link> : f.name}</span>
              <span className="small muted">{f.today != null ? <>{t("today", "aujourd'hui")} <b className="num">{f.today}</b></> : t("not played yet", "pas encore joué")}</span>
              {f.handle && <button className="link-btn small" onClick={() => act("unfollow", f.handle!)}>{t("Unfollow", "Ne plus suivre")}</button>}
            </div>
          ))}
          <Link href="/classement?scope=friends" className="small" style={{ fontWeight: 700 }}>{t("Friends leaderboard →", "Classement des amis →")}</Link>
        </div>
      )}
    </section>
  );
}

function Account({ email, code }: { email: string | null; code: string | null }) {
  const { t, refreshMe } = useApp();
  const router = useRouter();
  const toast = useToast();
  const [mode, setMode] = useState<"register" | "login">(email ? "login" : "register");
  const [mail, setMail] = useState("");
  const [pw, setPw] = useState("");
  const [restore, setRestore] = useState("");
  const [terms, setTerms] = useState(false);
  const [showCode, setShowCode] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  async function run(action: string, extra: Record<string, string | boolean> = {}) {
    setBusy(true); setErr(null);
    try {
      if (action === "restore") await api.restore(String(extra.code));
      else await api.account({ action, ...extra });
      toast(action === "register" ? t("Account created ✓", "Compte créé ✓") : action === "login" || action === "restore" ? t("Welcome back!", "Bon retour !") : action === "logout" ? t("Logged out.", "Déconnecté.") : t("Profile deleted.", "Profil supprimé."));
      setPw(""); refreshMe(); router.refresh();
    } catch (e) { setErr(e instanceof ApiError ? e.message : String(e)); }
    setBusy(false);
  }
  return (
    <section className="card pad" id="account">
      <h2>{t("Account & devices", "Compte et appareils")}</h2>
      {email ? (
        <div style={{ marginTop: 10 }}>
          <p>{t("Signed in as", "Connecté en tant que")} <b>{email}</b>. {t("Your progress syncs on every device where you log in.", "Votre progression vous suit sur tous les appareils où vous vous connectez.")}</p>
          <div className="row" style={{ gap: 10, marginTop: 12 }}><button className="btn ghost" disabled={busy} onClick={() => run("logout")}>{t("Log out", "Se déconnecter")}</button></div>
        </div>
      ) : (
        <>
          <p className="small muted" style={{ marginTop: 4 }}>{t("Optional. Without an account your progress lives in this browser only.", "Facultatif. Sans compte, votre progression reste dans ce navigateur.")}</p>
          <div className="seg" style={{ marginTop: 12 }}>
            <button aria-pressed={mode === "register"} onClick={() => setMode("register")}>{t("Create an account", "Créer un compte")}</button>
            <button aria-pressed={mode === "login"} onClick={() => setMode("login")}>{t("Log in", "Se connecter")}</button>
          </div>
          <form style={{ display: "grid", gap: 12, marginTop: 14, maxWidth: 420 }} onSubmit={(e) => { e.preventDefault(); run(mode, mode === "register" ? { email: mail, password: pw, terms } : { email: mail, password: pw }); }}>
            <div className="field"><label htmlFor="mail">{t("Email", "E-mail")}</label><input id="mail" className="input" type="email" autoComplete="email" value={mail} onChange={(e) => setMail(e.target.value)} required /></div>
            <div className="field"><label htmlFor="pw">{t("Password (8+ characters)", "Mot de passe (8 caractères min.)")}</label><input id="pw" className="input" type="password" autoComplete={mode === "login" ? "current-password" : "new-password"} minLength={8} value={pw} onChange={(e) => setPw(e.target.value)} required /></div>
            {mode === "register" && <label className="consent"><input type="checkbox" checked={terms} onChange={(e) => setTerms(e.target.checked)} required /><span>{t("I accept the ", "J'accepte les ")}<Link href="/cgu" target="_blank">{t("terms of use", "conditions d'utilisation")}</Link>{t(` and confirm I am ${LEGAL.minAge} or older, or have a parent's consent. `, ` et confirme avoir ${LEGAL.minAge} ans ou plus, ou l'accord d'un parent. `)}<Link href="/confidentialite" target="_blank">{t("How we use your data", "Comment nous utilisons vos données")}</Link>.</span></label>}
            <button className="btn" disabled={busy || (mode === "register" && !terms)}>{mode === "register" ? t("Create my account", "Créer mon compte") : t("Log in", "Se connecter")}</button>
            {mode === "login" && <p className="tiny"><Link href="/reinitialiser">{t("Forgot your password?", "Mot de passe oublié ?")}</Link></p>}
            {mode === "login" && <p className="tiny muted">{t("Logging in replaces the progress of this browser with your account's.", "Se connecter remplace la progression de ce navigateur par celle du compte.")}</p>}
          </form>
        </>
      )}
      {err && <p className="error" role="alert" style={{ marginTop: 10 }}>{err}</p>}

      <details style={{ marginTop: 20 }}>
        <summary style={{ fontWeight: 700, cursor: "pointer" }}>{t("Transfer without an account (device code)", "Transférer sans compte (code d'appareil)")}</summary>
        <div style={{ display: "grid", gap: 12, marginTop: 12 }}>
          {code && <div><p className="small">{t("Your secret code — never share it publicly:", "Votre code secret — ne le partagez jamais publiquement :")}</p>
            <div className="row" style={{ gap: 8, marginTop: 6 }}><code className="panel" style={{ padding: "8px 12px", wordBreak: "break-all" }}>{showCode ? code : "•".repeat(16)}</code><button className="link-btn small" onClick={() => setShowCode(!showCode)}>{showCode ? t("Hide", "Masquer") : t("Show", "Afficher")}</button>{showCode && <button className="link-btn small" onClick={() => { navigator.clipboard?.writeText(code); toast(t("Copied", "Copié")); }}>{t("Copy", "Copier")}</button>}</div></div>}
          <form className="row" style={{ gap: 10 }} onSubmit={(e) => { e.preventDefault(); if (restore.trim()) run("restore", { code: restore.trim() }); }}>
            <input className="input grow" value={restore} onChange={(e) => setRestore(e.target.value)} placeholder={t("Paste a code from another device", "Collez le code d'un autre appareil")} aria-label={t("Restore code", "Code de restauration")} />
            <button className="btn ghost" disabled={busy}>{t("Restore", "Restaurer")}</button>
          </form>
        </div>
      </details>

      <p className="small" style={{ marginTop: 14 }}><a href="/api/account/export" download>{t("Download my data (JSON)", "Télécharger mes données (JSON)")}</a></p>
      <details style={{ marginTop: 14 }}>
        <summary className="small" style={{ fontWeight: 700, cursor: "pointer", color: "var(--bad)" }}>{t("Delete my profile", "Supprimer mon profil")}</summary>
        <p className="small" style={{ marginTop: 8 }}>{t("Erases your scores, badges, friends and account. This cannot be undone. An active Premium subscription is cancelled immediately.", "Efface vos scores, badges, amis et compte. Irréversible. Un abonnement Premium en cours est résilié immédiatement.")}</p>
        <button className="btn ghost small" style={{ marginTop: 8 }} disabled={busy} onClick={() => { if (confirm(t("Delete everything for good?", "Tout supprimer définitivement ?"))) run("delete"); }}>{t("Delete permanently", "Supprimer définitivement")}</button>
      </details>
    </section>
  );
}
