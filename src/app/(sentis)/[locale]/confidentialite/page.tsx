import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ChoixMesure } from "@/components/sentis/consentement";
import { DonneesStructurees } from "@/components/sentis/donnees-structurees";
import { PageLegale } from "@/components/sentis/page-legale";
import { LOCALES, isLocale } from "@/lib/i18n";
import { DICT } from "@/lib/i18n";
import { TEXTES_LEGAUX } from "@/lib/legal";
import { MESURE_ACTIVE } from "@/lib/mesure";
import { donneesPage, metadonneesPage } from "@/lib/seo";

const CHEMIN = "/confidentialite";

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return metadonneesPage({
    locale,
    chemin: CHEMIN,
  });
}

export default async function ConfidentialitePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = TEXTES_LEGAUX[locale].confidentialite;

  /**
   * La page suit l'état réel du site, pas l'intention.
   *
   * Sans identifiant de mesure, c'est la version « ce site ne mesure rien »
   * qui est servie, et elle est vraie. Dès qu'un identifiant existe, la
   * section « ce que ce site ne fait pas » est remplacée par ce qui est
   * réellement mesuré, et la section du retrait s'ajoute à la fin.
   *
   * Le repérage se fait par `cle` et non par index : une section insérée
   * plus haut, un jour, ne doit pas faire mentir la page.
   */
  const sections = MESURE_ACTIVE
    ? [
        t.mesure.quoi,
        ...t.sections.filter((s) => s.cle !== "sans-mesure"),
        t.mesure.retrait,
      ]
    : [...t.sections];

  return (
    <>
      <DonneesStructurees data={donneesPage(locale, CHEMIN, t.titre)} />

      <PageLegale
        locale={locale}
        titre={t.titre}
        chapo={MESURE_ACTIVE ? t.mesure.chapo : t.chapo}
        libelleMaj={TEXTES_LEGAUX[locale].maj}
        libelleSommaire={TEXTES_LEGAUX[locale].sommaire}
        sections={sections}
        apres={<ChoixMesure dict={DICT[locale]} />}
      />
    </>
  );
}
