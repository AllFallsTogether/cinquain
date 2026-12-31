import "server-only";

/**
 * Envoi d'e-mails transactionnels (réinitialisation du mot de passe) via l'API HTTP de Resend.
 * Sans RESEND_API_KEY : en développement, le message est écrit dans la console du serveur ;
 * en production, rien n'est envoyé et la fonction renvoie false (l'erreur est journalisée).
 */
export async function sendMail(to: string, subject: string, text: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY, from = process.env.MAIL_FROM || "Cinquain <no-reply@cinquain.app>";
  if (!key) {
    if (process.env.NODE_ENV === "production") { console.error("[mail] RESEND_API_KEY manquant : e-mail non envoyé"); return false; }
    console.log(`[mail:dev] À : ${to}\nObjet : ${subject}\n${text}`);
    return true;
  }
  try {
    // RESEND_API_BASE : uniquement pour les tests (faux serveur local). Ne pas définir en production.
    const r = await fetch(`${process.env.RESEND_API_BASE || "https://api.resend.com"}/emails`, {
      method: "POST", headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to: [to], subject, text }),
    });
    if (!r.ok) console.error("[mail] échec", r.status, await r.text().catch(() => ""));
    return r.ok;
  } catch (e) { console.error("[mail]", e); return false; }
}
