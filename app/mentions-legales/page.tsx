import type { Metadata } from "next";
import { alts } from "@/lib/i18n/seo";
import Link from "next/link";
import { CONTACT_EMAIL, LEGAL } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
import { formatDateLong } from "@/lib/time";
import { Fill, LegalPage } from "@/components/Legal";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Legal notice", "Mentions légales"), alternates: await alts("/mentions-legales") };
}

/** Informations obligatoires d'un site d'entreprise belge (Code de droit économique, art. III.17, VI.45 et XII.6). */
export default async function Page() {
  const { L } = await getT();
  const fr = L === "fr";
  const f = (v: string, en: string, frl: string) => <Fill fr={fr} v={v} label={fr ? frl : en} />;
  return (
    <LegalPage fr={fr} updated={formatDateLong(LEGAL.termsVersion, L)} title={fr ? "Mentions légales" : "Legal notice"}>
      <h2>{fr ? "Éditeur du site" : "Publisher"}</h2>
      <p>
        {f(LEGAL.publisher, "Name or company name", "Nom ou dénomination sociale")}<br />
        {LEGAL.status && <>{LEGAL.status}<br /></>}
        {f(LEGAL.address, "Address", "Adresse")}<br />
        {fr ? "Numéro d'entreprise (BCE) : " : "Enterprise number (Belgian CBE): "}{f(LEGAL.enterprise, "Enterprise number", "Numéro d'entreprise")}<br />
        {LEGAL.rpm && <>{LEGAL.rpm}<br /></>}
        {fr ? "TVA : " : "VAT: "}{LEGAL.vat || (fr ? "régime particulier de franchise des petites entreprises (TVA non applicable)" : "special small-business exemption scheme (no VAT charged)")}<br />
        {fr ? "Contact : " : "Contact: "}<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{LEGAL.phone && <> · {LEGAL.phone}</>}
      </p>
      <h2>{fr ? "Hébergement" : "Hosting"}</h2>
      <p>{LEGAL.host}</p>
      <h2>{fr ? "Propriété intellectuelle" : "Intellectual property"}</h2>
      <p>{fr ? "Les jeux, leurs mécaniques, textes, illustrations, personnages, sons, le logo et la marque Cinquain sont des créations originales protégées par le droit d'auteur et le droit des marques. Fond de carte : Natural Earth (domaine public). Polices : Fraunces et Instrument Sans (SIL Open Font License). Les données factuelles des jeux proviennent de sources publiques et sont vérifiées par l'éditeur." : "The games and their mechanics, texts, illustrations, characters, sounds, logo and the Cinquain brand are original works protected by copyright and trademark law. Map data: Natural Earth (public domain). Fonts: Fraunces and Instrument Sans (SIL Open Font License). Factual game data comes from public sources checked by the publisher."}</p>
      <h2>{fr ? "Documents" : "Documents"}</h2>
      <ul>
        <li><Link href="/cgu">{fr ? "Conditions générales d'utilisation" : "Terms of use"}</Link></li>
        <li><Link href="/cgv">{fr ? "Conditions générales de vente (Premium)" : "Terms of sale (Premium)"}</Link></li>
        <li><Link href="/confidentialite">{fr ? "Politique de confidentialité et cookies" : "Privacy and cookie policy"}</Link></li>
        <li><Link href="/accessibilite">{fr ? "Accessibilité" : "Accessibility"}</Link></li>
        <li><Link href="/securite">{fr ? "Sécurité et divulgation responsable" : "Security and responsible disclosure"}</Link></li>
      </ul>
      <h2>{fr ? "Signaler un contenu illicite" : "Report illegal content"}</h2>
      <p>{fr ? "Bouton « Signaler » sur chaque profil public, ou par e-mail à " : "“Report” button on every public profile, or by email to "}<a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>{fr ? ". Point de contact unique pour les autorités et les utilisateurs (règlement (UE) 2022/2065, art. 11 et 12) : même adresse, en français ou en anglais." : ". Single point of contact for authorities and users (Regulation (EU) 2022/2065, art. 11-12): same address, in French or English."}</p>
    </LegalPage>
  );
}
