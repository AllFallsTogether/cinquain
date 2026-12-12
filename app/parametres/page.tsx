import Link from "next/link";
import type { Metadata } from "next";
import { getT } from "@/lib/i18n/server";
import { SettingsPanel } from "@/components/SettingsPanel";

export const dynamic = "force-dynamic";
export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getT();
  return { title: t("Settings", "Paramètres"), robots: { index: false } };
}
export default async function Page() {
  const { t } = await getT();
  return (
    <div className="col" style={{ maxWidth: 720 }}>
      <section className="hero" style={{ paddingBottom: 18 }}>
        <span className="eyebrow">{t("Settings", "Paramètres")}</span>
        <h1>{t("Make it yours.", "À votre goût.")}</h1>
      </section>
      <SettingsPanel />
      <p className="small muted center" style={{ marginTop: 22 }}><Link href="/profil">{t("Profile & account", "Profil et compte")}</Link> · <Link href="/premium">Premium</Link> · <Link href="/confidentialite">{t("Privacy", "Confidentialité")}</Link></p>
    </div>
  );
}
