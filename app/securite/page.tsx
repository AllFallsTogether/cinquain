import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import { CONTACT_EMAIL, LEGAL } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";
import { LegalPage } from "@/components/Legal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Security", "Sécurité"), alternates: await alts("/securite") };
}

export default async function Page() {
  const { L } = await getT();
  const fr = L === "fr";
  const mail = process.env.SECURITY_EMAIL || CONTACT_EMAIL;
  return (
    <LegalPage fr={fr} updated={formatDateLong(LEGAL.termsVersion, L)} title={fr ? "Sécurité et divulgation responsable" : "Security and responsible disclosure"}
      lede={fr ? "Vous avez trouvé une faille ? Merci de nous l'écrire avant d'en parler publiquement." : "Found a vulnerability? Please tell us before going public."}>
      <h2>{fr ? "Comment signaler" : "How to report"}</h2>
      <p>{fr ? "Écrivez à " : "Email "}<a href={`mailto:${mail}`}>{mail}</a>{fr ? " avec une description, les étapes pour reproduire et l'impact supposé. Nous accusons réception sous 3 jours ouvrés et tenons informée la personne qui signale jusqu'à la correction. Fichier machine : /.well-known/security.txt." : " with a description, steps to reproduce and the likely impact. We acknowledge within 3 working days and keep you posted until it's fixed. Machine-readable file: /.well-known/security.txt."}</p>
      <h2>{fr ? "Ce que nous vous demandons" : "What we ask"}</h2>
      <ul>
        <li>{fr ? "Ne pas accéder aux données d'autres joueurs au-delà du strict nécessaire pour démontrer la faille, ni les modifier ou les supprimer." : "Don't access other players' data beyond what's needed to prove the issue, and never change or delete it."}</li>
        <li>{fr ? "Pas de déni de service, de spam, d'ingénierie sociale ni de test des prestataires (Stripe, Google, Vercel)." : "No denial of service, spam, social engineering or testing of providers (Stripe, Google, Vercel)."}</li>
        <li>{fr ? "Laisser un délai raisonnable (90 jours) avant toute publication." : "Allow a reasonable delay (90 days) before publishing."}</li>
      </ul>
      <p>{fr ? "Si vous respectez ces règles de bonne foi, nous n'engagerons aucune poursuite et vous remercierons publiquement si vous le souhaitez." : "If you follow these rules in good faith we will take no legal action and will credit you publicly if you wish."}</p>
      <h2>{fr ? "Mesures en place" : "Measures in place"}</h2>
      <p>{fr ? "HTTPS et HSTS, politique de sécurité du contenu (CSP), protection contre l'intégration dans un cadre, contrôle d'origine des requêtes, cookies HttpOnly et SameSite, mots de passe hachés (scrypt), jetons de réinitialisation hachés et à usage unique, limitation des tentatives partagée entre serveurs, webhook de paiement signé et idempotent, validation stricte côté serveur de chaque réponse de jeu, aucune solution envoyée au navigateur avant la réponse." : "HTTPS and HSTS, content security policy, framing protection, request origin checks, HttpOnly and SameSite cookies, scrypt password hashing, hashed single-use reset tokens, attempt limits shared across servers, signed idempotent payment webhook, strict server-side validation of every answer, no solution sent to the browser before you answer."}</p>
    </LegalPage>
  );
}
