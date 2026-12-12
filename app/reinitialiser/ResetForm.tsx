"use client";
import Link from "next/link";
import { useState } from "react";
import { useApp } from "@/components/AppProvider";

async function post(body: unknown) {
  const r = await fetch("/api/account", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d?.error?.message ?? d?.message ?? "Error");
  return d;
}

/** Sans jeton : demande du lien par e-mail. Avec jeton : choix du nouveau mot de passe. */
export function ResetForm({ token }: { token: string }) {
  const { t, refreshMe } = useApp();
  const [email, setEmail] = useState(""), [pw, setPw] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "done">("idle");
  const [err, setErr] = useState<string | null>(null);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr(null); setState("busy");
    try {
      if (token) { await post({ action: "reset", token, password: pw }); setState("done"); refreshMe(); }
      else { await post({ action: "forgot", email }); setState("sent"); }
    } catch (x) { setErr((x as Error).message); setState("idle"); }
  };
  return (
    <section className="card pad stack">
      <h1 style={{ fontSize: "2rem" }}>{token ? t("New password", "Nouveau mot de passe") : t("Forgot your password?", "Mot de passe oublié ?")}</h1>
      {state === "sent" ? <p>{t("If an account uses this address, a link has been sent. It's valid for one hour.", "Si un compte utilise cette adresse, un lien vient d'être envoyé. Il est valable une heure.")}</p>
        : state === "done" ? <><p>{t("Password updated. You're logged in on this browser.", "Mot de passe modifié. Vous êtes connecté sur ce navigateur.")}</p><Link className="btn" href="/profil">{t("Go to my profile", "Aller à mon profil")}</Link></>
        : (
          <form onSubmit={submit} className="stack" style={{ ["--gap" as any]: "12px" }}>
            {token
              ? <div className="field"><label htmlFor="npw">{t("New password (8+ characters)", "Nouveau mot de passe (8 caractères min.)")}</label><input id="npw" className="input" type="password" autoComplete="new-password" minLength={8} required value={pw} onChange={(e) => setPw(e.target.value)} /></div>
              : <div className="field"><label htmlFor="mail">{t("Your account's email", "E-mail de votre compte")}</label><input id="mail" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>}
            {err && <p className="error" role="alert">{err}</p>}
            <button className="btn" disabled={state === "busy"}>{state === "busy" ? "…" : token ? t("Save the password", "Enregistrer le mot de passe") : t("Send me a link", "M'envoyer un lien")}</button>
          </form>
        )}
    </section>
  );
}
