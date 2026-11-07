"use client";

/**
 * Le bandeau de consentement, et le chargement de la mesure d'audience.
 *
 * ## Rien avant le oui
 *
 * Les scripts de Google Analytics et de Clarity ne sont pas chargés puis
 * bridés : ils ne sont **pas chargés du tout** tant que le visiteur n'a pas
 * accepté. C'est plus strict que le mode consentement de Google, qui charge
 * la bibliothèque et lui demande de se retenir, et c'est plus simple à
 * vérifier — l'onglet Réseau le montre en une seconde, et la politique de
 * confidentialité invite justement à le vérifier là.
 *
 * ## Les deux boutons ont le même poids
 *
 * Pas de « Accepter » coloré à côté d'un « Gérer mes préférences » en gris
 * souris. Un consentement obtenu en rendant le refus pénible n'est pas un
 * consentement, et sur le site d'un studio qui vend la clarté, le bandeau
 * est lui-même une démonstration.
 *
 * ## Le refus est définitif, et réversible
 *
 * Le choix est gardé sur l'appareil du visiteur, jamais transmis : savoir
 * qui a refusé serait déjà une mesure. On ne redemande donc pas à chaque
 * page. La politique de confidentialité porte un bouton pour revenir sur son
 * choix, dans les deux sens.
 */

import Script from "next/script";
import { useSyncExternalStore } from "react";

import { Button } from "@/components/ui/button";
import type { Dict } from "@/lib/i18n";
import {
  CLARITY_ID,
  GA4_ID,
  MESURE_ACTIVE,
  abonnerConsentement,
  ecrireConsentement,
  lireConsentement,
  lireConsentementServeur,
} from "@/lib/mesure";

/** Le choix du visiteur, lu dans le stockage local sans effet ni état local. */
const useChoix = () =>
  useSyncExternalStore(abonnerConsentement, lireConsentement, lireConsentementServeur);

export function BandeauConsentement({ dict, locale }: { dict: Dict; locale: string }) {
  const c = dict.consentement;
  const choix = useChoix();

  if (!MESURE_ACTIVE) return null;

  return (
    <>
      {choix === "accepte" && <Mesure />}

      {choix === null && (
        <section
          aria-label={c.titre}
          className="border-rule bg-paper fixed inset-x-0 bottom-0 z-50 border-t px-5 py-5 shadow-[0_-8px_24px_rgba(0,0,0,.07)]"
        >
          <div className="mx-auto flex max-w-5xl flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-ink max-w-2xl text-sm leading-relaxed">
              {c.texte}{" "}
              <a
                href={`/${locale}/confidentialite`}
                className="decoration-rule underline underline-offset-4"
              >
                {c.lien}
              </a>
            </p>
            {/* Même taille, même forme, même ordre de tabulation naturel. */}
            <div className="flex flex-none gap-3">
              <Button
                variant="outline"
                className="rounded-md"
                onClick={() => ecrireConsentement("refuse")}
              >
                {c.refuser}
              </Button>
              <Button className="rounded-md" onClick={() => ecrireConsentement("accepte")}>
                {c.accepter}
              </Button>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

/** Les scripts tiers. Montés uniquement après un oui explicite. */
function Mesure() {
  return (
    <>
      {GA4_ID && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${GA4_ID}`}
            strategy="afterInteractive"
          />
          <Script id="ga4" strategy="afterInteractive">
            {`window.dataLayer=window.dataLayer||[];
function gtag(){dataLayer.push(arguments)}
gtag('js',new Date());
gtag('consent','default',{ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied',analytics_storage:'granted'});
gtag('config','${GA4_ID}');`}
          </Script>
        </>
      )}
      {CLARITY_ID && (
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y)})(window,document,"clarity","script","${CLARITY_ID}");`}
        </Script>
      )}
    </>
  );
}

/**
 * Le bouton de la politique de confidentialité : revenir sur son choix.
 *
 * Il recharge la page après coup, et ce n'est pas de la paresse. Un script
 * de mesure déjà chargé ne se décharge pas : la seule façon honnête
 * d'arrêter la mesure dans l'instant est de repartir d'une page qui ne l'a
 * jamais chargé.
 */
export function ChoixMesure({ dict }: { dict: Dict }) {
  const c = dict.consentement;
  const choix = useChoix();

  if (!MESURE_ACTIVE || choix === "inconnu") return null;

  const etat =
    choix === "accepte" ? c.etatAccepte : choix === "refuse" ? c.etatRefuse : c.etatSansChoix;

  return (
    <div className="border-rule bg-surface mt-8 rounded-md border p-5">
      <p className="text-sm font-semibold">{etat}</p>
      <div className="mt-4 flex flex-wrap gap-3">
        {choix !== "refuse" && (
          <Button
            variant="outline"
            className="rounded-md"
            onClick={() => {
              ecrireConsentement("refuse");
              window.location.reload();
            }}
          >
            {c.retirer}
          </Button>
        )}
        {choix !== "accepte" && (
          <Button
            variant="outline"
            className="rounded-md"
            onClick={() => {
              ecrireConsentement("accepte");
              window.location.reload();
            }}
          >
            {c.accorder}
          </Button>
        )}
      </div>
    </div>
  );
}
