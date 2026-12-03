import type { Metadata } from "next";
import { InnerShell, langOf } from "@/components/home/InnerShell";
import { ServicesHub } from "@/components/home/Inner";
import { services } from "@/content/catalog";
import { JsonLd } from "@/components/JsonLd";
import { itemListSchema } from "@/lib/schema";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Leistungen: Websites, Shops, Systeme und KI",
  description:
    "Websites, Online-Shops, Systeme und Portale, Automatisierung, KI und Betreuung nach dem Start. Sie beschreiben die Aufgabe, wir finden die Lösung",
  path: "/leistungen",
});

export default function Page() {
  const lang = langOf();
  return (
    <InnerShell lang={lang}>
      <ServicesHub lang={lang} />
      {lang === "de" && <JsonLd data={itemListSchema(services.map((x) => ({ name: x.nav.de, path: `/leistungen/${x.id}` })), "Leistungen")} />}
    </InnerShell>
  );
}
