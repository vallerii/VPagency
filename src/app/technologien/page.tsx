import type { Metadata } from "next";
import { InnerShell, langOf } from "@/components/home/InnerShell";
import { TechHub } from "@/components/home/Inner";
import { techs } from "@/content/catalog";
import { JsonLd } from "@/components/JsonLd";
import { itemListSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Technologien: WordPress, Shopify, Laravel und KI",
  description:
    "Wir wählen die Plattform passend zur Aufgabe: WordPress für Websites, Shopify für Shops, Laravel für Systeme, Schnittstellen zu ERP und Buchhaltung, KI-Tools",
  path: "/technologien",
});

export default function Page() {
  const lang = langOf();
  return (
    <InnerShell lang={lang}>
      <TechHub lang={lang} />
      {lang === "de" && <JsonLd data={itemListSchema(techs.map((x) => ({ name: x.title.de, path: `/technologien/${x.id}` })), "Technologien")} />}
    </InnerShell>
  );
}
