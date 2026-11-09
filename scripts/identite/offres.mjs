/**
 * Les fiches de services, pour les réseaux sociaux.
 *
 *   node scripts/identite/offres.mjs
 *
 * Quatre offres, trois formats chacune : la story verticale (Snapchat,
 * Instagram, Facebook, WhatsApp), le portrait du fil Instagram, et le carré
 * du fil Facebook. Douze images.
 *
 * ## Pourquoi un gabarit distinct de celui des fiches de jeu
 *
 * Celui de `gabarit.mjs` est taillé pour 1080 x 1920 et pour les zones que
 * WhatsApp recouvre. Ici il faut trois toiles de proportions différentes.
 * Les jetons de marque — couleurs, arc, symbole, espace fine — sont importés
 * de là ; seule la coque est refaite. C'est de la spécialisation, pas une
 * copie : rien n'est dupliqué qui puisse diverger.
 *
 * ## Les prix
 *
 * Ils ne sont pas inventés. Tant que le client n'a pas fixé ses montants,
 * chaque fiche porte sa promesse de marque — « le prix et la date dès le
 * premier échange » — qui est vraie et affichable aujourd'hui. Le champ
 * `prix` de chaque offre est un paramètre : le jour où les montants
 * existent, on les écrit ici et les douze images se refont en une commande.
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { arcSourire, lireSymbole, parCle, RACINE, SITE } from "./gabarit.mjs";

const SORTIE = join(RACINE, "identite", "6-offres");

/** La promesse, tant qu'aucun montant n'est arrêté. */
const PROMESSE = "Le prix et la date dès le premier échange.";

export const OFFRES = [
  {
    cle: "diagnostic",
    coloration: "bleu",
    etiquette: "Nouveau",
    titre: "Le diagnostic",
    promesse: "Votre présence en ligne, passée au peigne fin. Un rapport écrit, pas un appel de vente.",
    inclus: [
      "Ce qui cloche sur votre site, page par page",
      "Votre exposition à la Loi 25, en clair",
      "Votre fiche Google et ce qui vous manque",
    ],
    prix: PROMESSE,
    note: "Crédité sur tout projet entrepris dans les 60 jours.",
  },
  {
    cle: "conformite",
    coloration: "papier",
    etiquette: "Service",
    titre: "La mise en conformité",
    promesse: "Conforme à la Loi 25 et aux exigences du français. Sans jargon, et vérifiable.",
    inclus: [
      "Une politique de confidentialité qui dit vrai",
      "Un bandeau de consentement, si vous mesurez",
      "Pages légales et version française complète",
    ],
    prix: PROMESSE,
    note: "La loi ne prévoit pas de seuil de taille : une adresse courriel suffit.",
  },
  {
    cle: "site",
    coloration: "encre",
    etiquette: "Service",
    titre: "Le site web",
    promesse: "Un site qu'on trouve, qui se lit sur un téléphone, et qui vous amène des demandes.",
    inclus: [
      "Bilingue, rapide, trouvable sur Google",
      "Un formulaire qui arrive vraiment dans votre boîte",
      "Votre fiche d'établissement configurée",
    ],
    prix: PROMESSE,
    note: "Un seul interlocuteur, du premier croquis à la mise en ligne.",
  },
  {
    cle: "entretien",
    coloration: "bleu",
    etiquette: "Mensuel",
    titre: "L'entretien",
    promesse: "Votre site ne vous demandera plus rien. C'est mon travail, pas le vôtre.",
    inclus: [
      "Hébergement, sauvegardes, mises à jour",
      "Une heure de modifications par mois",
      "Un rapport mensuel, en français, lisible",
    ],
    prix: PROMESSE,
    note: "Sans engagement. On arrête quand vous voulez.",
  },
];

/**
 * Les trois toiles. Les marges du format vertical sont plus hautes : les
 * réseaux posent leur interface en haut et en bas d'une story, et un texte
 * qui passe dessous n'existe pas.
 */
const FORMATS = {
  story: { l: 1080, h: 1920, haut: 250, bas: 250, cote: 70, base: 47 },
  portrait: { l: 1080, h: 1350, haut: 76, bas: 76, cote: 76, base: 38 },
  carre: { l: 1080, h: 1080, haut: 72, bas: 72, cote: 72, base: 34 },
};

const ech = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/'/g, "’")
    .replace(/\s*([?!;])/g, " $1")
    .replace(/\s*:/g, " :");

const ANGLES = [
  ["top", "left", "border-top-width:2px;border-left-width:2px"],
  ["top", "right", "border-top-width:2px;border-right-width:2px"],
  ["bottom", "left", "border-bottom-width:2px;border-left-width:2px"],
  ["bottom", "right", "border-bottom-width:2px;border-right-width:2px"],
];

export const page = (offre, nomFormat) => {
  const f = FORMATS[nomFormat];
  const v = parCle(offre.coloration);
  const equerres = ANGLES.map(
    ([vv, hh, bords]) =>
      `<div class="coin" style="${vv}:${vv === "top" ? f.haut : f.bas}px;${hh}:${f.cote}px;${bords}"></div>`,
  ).join("");

  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;background:#000}
  .toile{position:relative;width:${f.l}px;height:${f.h}px;background:${v.fond};color:${v.encre};
         font-family:Inter,system-ui,sans-serif;overflow:hidden;
         font-feature-settings:"cv05" 1,"ss03" 1;-webkit-font-smoothing:antialiased}
  .grain{position:absolute;inset:0;opacity:.035;mix-blend-mode:overlay;pointer-events:none}
  .arc{position:absolute;inset:0;width:${f.l}px;height:${f.h}px;opacity:.16;pointer-events:none}
  .cadre{position:absolute;top:${f.haut}px;bottom:${f.bas}px;left:${f.cote}px;right:${f.cote}px;
         border:1.5px solid ${v.filet};pointer-events:none}
  .coin{position:absolute;width:32px;height:32px;border:0 solid currentColor;opacity:.42}

  .contenu{position:absolute;top:${f.haut}px;bottom:${f.bas}px;left:${f.cote}px;right:${f.cote}px;
           display:flex;flex-direction:column;padding:${nomFormat === "story" ? "70px 52px 60px" : "56px 48px 48px"}}
  .haut{flex:1;display:flex;flex-direction:column;justify-content:center;font-size:${f.base}px}

  .etiquette{font-size:.75em;font-weight:600;letter-spacing:.3em;text-transform:uppercase;opacity:.82}
  .titre{font-size:2.35em;line-height:1.04;font-weight:600;letter-spacing:-.035em;margin-top:.7em}
  .promesse{font-size:1.02em;line-height:1.38;font-weight:400;margin-top:.85em;opacity:.95;
            text-wrap:pretty}

  .inclus{list-style:none;margin:1.5em 0 0;padding:0;display:flex;flex-direction:column;gap:.62em}
  .inclus li{display:flex;gap:.7em;align-items:baseline;font-size:.92em;line-height:1.3;
             text-wrap:pretty}
  /* La puce est un filet, pas un point : le meme trait que le reste. */
  .inclus i{flex:none;width:.85em;height:2px;background:currentColor;opacity:.55;
            transform:translateY(-.3em)}

  .bas{display:flex;flex-direction:column;gap:.5em;margin-top:1.5em}
  .regle{width:56px;height:2px;background:${v.encre};opacity:.4;margin-bottom:.5em}
  .prix{font-size:1.12em;line-height:1.3;font-weight:600;text-wrap:pretty}
  .note{font-size:.8em;line-height:1.35;color:${v.sourde}}
  .signature{display:flex;align-items:center;gap:.7em;margin-top:1.35em}
  .signature svg{width:2.2em;height:2.2em;display:block;flex:none}
  .marque{font-size:.92em;font-weight:700;letter-spacing:.16em;text-transform:uppercase}
  .adresse{font-size:.72em;color:${v.sourde};letter-spacing:.1em;text-transform:uppercase;
           margin-left:auto}
</style></head><body>
<div class="toile">
  <svg class="grain" xmlns="http://www.w3.org/2000/svg">
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/></filter>
    <rect width="100%" height="100%" filter="url(#g)"/>
  </svg>
  <svg class="arc" viewBox="0 0 ${f.l} ${f.h}" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="${arcSourire(f.l * 2.4, f.l / 2, f.h * 0.78)}" stroke="currentColor" stroke-width="3"/>
  </svg>
  <div class="cadre"></div>
  ${equerres}
  <div class="contenu">
    <div class="haut">
      <div class="etiquette">${ech(offre.etiquette)}</div>
      <div class="titre">${ech(offre.titre)}</div>
      <div class="promesse">${ech(offre.promesse)}</div>
      <ul class="inclus">
        ${offre.inclus.map((i) => `<li><i></i><span>${ech(i)}</span></li>`).join("")}
      </ul>
    </div>
    <div class="bas">
      <div class="regle"></div>
      <div class="prix">${ech(offre.prix)}</div>
      <div class="note">${ech(offre.note)}</div>
      <div class="signature">
        ${lireSymbole(v.symbole)}
        <span class="marque">Studio Sentis</span>
        <span class="adresse">${SITE.replace(/^www\./, "")}</span>
      </div>
    </div>
  </div>
</div></body></html>`;
};

/** Réduit la base jusqu'à ce que le contenu tienne. Renvoie l'échelle. */
const ajuster = (p, base) =>
  p.evaluate((b) => {
    const haut = document.querySelector(".haut");
    let e = 1;
    while (haut.scrollHeight > haut.clientHeight + 1 && e > 0.5) {
      e -= 0.02;
      haut.style.fontSize = `${(b * e).toFixed(2)}px`;
    }
    return e;
  }, base);

/**
 * Le fichier ne rend les images que lancé directement ; importé, il n'expose
 * que ses offres et son gabarit.
 *
 * La première version comparait avec `endsWith("offres.mjs")` — ce que
 * « verifier-offres.mjs » satisfait aussi. Le vérificateur relançait donc
 * les douze rendus avant de mesurer. Comparer les URL complètes est la seule
 * façon exacte.
 */
const lanceDirectement =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (lanceDirectement) await rendre();

async function rendre() {
  mkdirSync(SORTIE, { recursive: true });
  const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  const serres = [];
  for (const offre of OFFRES) {
    for (const [nom, f] of Object.entries(FORMATS)) {
      const p = await nav.newPage({
        viewport: { width: f.l, height: f.h },
        deviceScaleFactor: 1,
      });
      await p.setContent(page(offre, nom), { waitUntil: "load" });
      const e = await ajuster(p, f.base);
      await p.waitForTimeout(90);
      const fichier = `${offre.cle}-${nom}-${f.l}x${f.h}.png`;
      await p.locator(".toile").screenshot({ path: join(SORTIE, fichier) });
      await p.close();
      if (e < 0.78) serres.push(`${fichier} (${e.toFixed(2)})`);
      console.log(`${fichier}`);
    }
  }
  await nav.close();
  if (serres.length) {
    console.log(`\n${serres.length} fiche(s) serrée(s) — texte à raccourcir :`);
    serres.forEach((s) => console.log("  " + s));
  }
}
