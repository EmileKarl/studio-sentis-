/**
 * La mesure d'audience : ses identifiants, et l'état de son activation.
 *
 * ## Rien n'est chargé tant que ces variables n'existent pas
 *
 * Sans `NEXT_PUBLIC_GA4_ID` ni `NEXT_PUBLIC_CLARITY_ID`, `MESURE_ACTIVE` est
 * faux : aucun script tiers, **aucun bandeau de consentement**, et la
 * politique de confidentialité garde sa version « ce site ne mesure rien ».
 * Le site est alors exactement celui d'avant.
 *
 * C'est le même mécanisme que pour l'envoi du formulaire, et pour la même
 * raison : une fonctionnalité qui dépend d'une clé que le client n'a pas
 * encore créée ne doit pas dégrader le site entre-temps. Ici l'enjeu est
 * plus lourd qu'un message d'erreur — un bandeau de consentement qui
 * s'affiche alors que rien ne mesure serait une demande de permission pour
 * rien, et la politique mentirait dans un sens comme dans l'autre.
 *
 * ## Pourquoi `NEXT_PUBLIC_`
 *
 * Ces identifiants partent dans le navigateur par construction : ils sont
 * dans l'URL du script de Google et dans celle de Clarity. Les marquer
 * publics est exact, pas négligent. Le mot de passe SMTP, lui, n'a pas ce
 * préfixe et ne quitte jamais le serveur.
 */

export const GA4_ID = process.env.NEXT_PUBLIC_GA4_ID ?? "";
export const CLARITY_ID = process.env.NEXT_PUBLIC_CLARITY_ID ?? "";

export const MESURE_ACTIVE = Boolean(GA4_ID || CLARITY_ID);

/**
 * Clé du choix, dans le stockage local du visiteur.
 *
 * Le choix reste sur son appareil et ne m'est jamais transmis : savoir qui a
 * refusé serait déjà une mesure, et refuser d'être mesuré ne peut pas créer
 * une donnée sur soi.
 */
export const CLE_CONSENTEMENT = "sentis-mesure";
export type Consentement = "accepte" | "refuse";

/**
 * `"inconnu"` est l'état rendu côté serveur et pendant l'hydratation.
 *
 * Le choix vit dans le stockage local, que le serveur ne peut pas lire. Sans
 * cet état distinct de « pas encore choisi », le bandeau apparaîtrait dans le
 * HTML servi puis disparaîtrait chez ceux qui ont déjà répondu : un éclair à
 * chaque page, pour tout le monde sauf les nouveaux venus.
 */
export type EtatConsentement = Consentement | null | "inconnu";

const ECOUTEURS = new Set<() => void>();

/**
 * Abonnement pour `useSyncExternalStore`, qui est le bon outil ici : le
 * stockage local est une source extérieure à React, avec un instantané
 * serveur différent de l'instantané client. Un `useEffect` qui appellerait
 * `setState` ferait la même chose en moins sûr — et le linter le refuse.
 *
 * L'événement `storage` couvre les autres onglets ; l'ensemble d'écouteurs
 * couvre celui-ci, que `storage` ne notifie jamais de ses propres écritures.
 */
export function abonnerConsentement(prevenir: () => void) {
  ECOUTEURS.add(prevenir);
  window.addEventListener("storage", prevenir);
  return () => {
    ECOUTEURS.delete(prevenir);
    window.removeEventListener("storage", prevenir);
  };
}

export function lireConsentement(): Consentement | null {
  try {
    const v = window.localStorage.getItem(CLE_CONSENTEMENT);
    return v === "accepte" || v === "refuse" ? v : null;
  } catch {
    // Navigation privée, stockage bloqué : on ne sait pas, donc on demandera.
    return null;
  }
}

/** L'instantané servi côté serveur : on ne sait rien, donc on n'affiche rien. */
export const lireConsentementServeur = (): EtatConsentement => "inconnu";

export function ecrireConsentement(v: Consentement | null) {
  try {
    if (v === null) window.localStorage.removeItem(CLE_CONSENTEMENT);
    else window.localStorage.setItem(CLE_CONSENTEMENT, v);
  } catch {
    // Rien à faire : le choix vaudra pour cette visite seulement.
  }
  ECOUTEURS.forEach((f) => f());
}
