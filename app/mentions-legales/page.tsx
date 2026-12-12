import type { Metadata } from "next";
import { CONTACT_EMAIL } from "@/lib/site";
import { getT } from "@/lib/i18n/server";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Legal notice", "Mentions légales"), alternates: { canonical: "/mentions-legales" } };
}
export default async function Page() {
  const { t } = await getT();
  const todo = t("[to be completed]", "[à compléter]");
  return (
    <div className="col">
      <section className="hero" style={{ paddingBottom: 12 }}><h1>{t("Legal notice", "Mentions légales")}</h1></section>
      <div className="prose">
        <h2>{t("Publisher", "Éditeur")}</h2>
        <p>{process.env.NEXT_PUBLIC_PUBLISHER || `${t("[Publisher name or company", "[Nom ou raison sociale de l'éditeur")} — ${todo}]`}<br />{process.env.NEXT_PUBLIC_PUBLISHER_ADDRESS || `${t("[Address", "[Adresse")} — ${todo}]`}<br />Contact : <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
        <p>{t("Publication director", "Directeur de la publication")} : {process.env.NEXT_PUBLIC_PUBLISHER_DIRECTOR || todo}</p>
        <h2>{t("Hosting", "Hébergement")}</h2>
        <p>{process.env.NEXT_PUBLIC_HOST_INFO || `${t("[Host name, address and phone", "[Nom, adresse et téléphone de l'hébergeur")} — ${todo}]`}</p>
        <h2>{t("Intellectual property", "Propriété intellectuelle")}</h2>
        <p>{t("Cinquain's games, texts, illustrations and logo are original works. Map data: Natural Earth, public domain. Fonts: Fraunces and Instrument Sans, SIL Open Font License.", "Les jeux, textes, illustrations et le logo de Cinquain sont des créations originales. Fond de carte : Natural Earth, domaine public. Polices : Fraunces et Instrument Sans, licence SIL Open Font License.")}</p>
      </div>
    </div>
  );
}
