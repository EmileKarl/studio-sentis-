/**
 * Les bannières de couverture Facebook.
 *
 *   node scripts/identite/banniere-facebook.mjs
 *
 * ## Les contraintes, mesurées et non supposées
 *
 * Facebook demande **851 x 315**. On rend au double, 1702 x 630, parce que la
 * plateforme ré-échantillonne et qu'elle le fait mieux en partant d'une image
 * nette.
 *
 * Deux recadrages mangent l'image. La première version de ce fichier les
 * avait estimés d'après ce qui se raconte en ligne : bande mobile à 75 % de
 * la largeur, contenu dans les 62 % du haut. Une capture de l'aperçu réel,
 * sur le téléphone du propriétaire du compte, a montré que les deux chiffres
 * étaient faux, et c'est pour cela que la bannière débordait. La mesure, en
 * proportions de cette capture :
 *
 *     couverture affichée  921 x 560  -> rapport 1,64:1
 *     image fournie        851 x 315  -> rapport 2,70:1
 *
 * Facebook garde toute la hauteur et rogne les côtés, donc la part de largeur
 * qui survit vaut le quotient des deux aspects : 0,370 / 0,608 = **0,61**.
 * Soit **519 px sur 851**, et non 640. Dans la même capture, la photo de
 * profil commence à **58 %** de la hauteur et occupe 39 % de la largeur
 * visible, d'où un contenu qui doit tenir au-dessus de **52 %**.
 *
 * Rétrécir la bande *grossit* ce que le téléphone affiche, à taille de
 * caractère égale : la bande occupe toujours la largeur de l'écran. Pour que
 * le texte paraisse plus petit qu'avant, il ne suffit donc pas de le réduire,
 * il faut le réduire davantage que le rapport 519/640. C'est ce facteur qui
 * fixe les tailles ci-dessous.
 *
 * ## Cinq modèles
 *
 * `compact`  la signature, la promesse, l'adresse — le plus bavard
 * `sobre`    le signe et le mot, rien d'autre
 * `empile`   le signe au-dessus du mot, l'adresse en bas
 * `promesse` la phrase en vedette, le signe en surtitre
 * `signe`    le signe seul : le profil dit déjà le nom juste dessous
 *
 * ## Le signe est en plein, et c'est délibéré
 *
 * Le symbole de la marque est un tracé : une plume de 2,2 sur une grille de
 * 40. Réduit à la bannière — une cinquantaine de pixels sur un téléphone —
 * ce trait tombe sous le pixel et le logo s'efface. Le grossir ne règle rien,
 * il le rend seulement grand et pâle. C'est une silhouette qu'il faut, d'où
 * `pastille()` dans le gabarit : la même géométrie, le carré rempli.
 *
 * Les fichiers `-reperes` montrent la bande mobile et les deux positions de
 * la photo de profil. Ils servent à vérifier, pas à publier.
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { arcSourire, lireSymbole, pastille, VARIANTES, RACINE, SITE } from "./gabarit.mjs";

const SORTIE = join(RACINE, "identite", "4-reseaux");

/** La taille demandée par Facebook, et le facteur de netteté. */
export const L = 851;
export const H = 315;
const ECHELLE = 2;

/** Mesurés sur l'aperçu réel : la bande que le mobile garde, et le plafond. */
export const BANDE_MOBILE = 519;
export const PART_UTILE = 0.52;

/** La photo de profil sur mobile, mesurée elle aussi : 39 % de la bande. */
const PP_MOBILE = Math.round(0.39 * BANDE_MOBILE);
const PP_MOBILE_HAUT = Math.round(0.58 * H);

const PROMESSE = "Le prix et la date dès le premier échange.";

const MARGE = (L - BANDE_MOBILE) / 2;

/**
 * Chaque modèle donne son corps et ses tailles. Les tailles vivent ici et non
 * dans la feuille commune : c'est la seule chose qui distingue vraiment un
 * modèle d'un autre, autant qu'elle se lise d'un coup d'oeil.
 */
const MODELES = {
  compact: {
    style: `
      .lockup .sceau{width:30px}
      .mot{font-size:11.5px;letter-spacing:.19em}
      .promesse{font-size:9px;margin-top:9px}
      .adresse{font-size:7.5px;margin-top:7px;letter-spacing:.22em}`,
    corps: (v) => `
      <div class="lockup"><span class="sceau">${pastille(v.plein)}</span><span class="mot">Studio Sentis</span></div>
      <div class="promesse">${PROMESSE}</div>
      <div class="adresse">${SITE}</div>`,
  },

  sobre: {
    style: `
      .lockup{gap:12px}
      .lockup .sceau{width:34px}
      .mot{font-size:13px;letter-spacing:.21em}`,
    corps: (v) => `
      <div class="lockup"><span class="sceau">${pastille(v.plein)}</span><span class="mot">Studio Sentis</span></div>`,
  },

  empile: {
    style: `
      .pile .sceau{width:44px;margin:0 auto}
      .mot{font-size:10px;letter-spacing:.3em;margin-top:11px}
      .adresse{font-size:7px;margin-top:8px;letter-spacing:.22em}`,
    corps: (v) => `
      <div class="pile">
        <span class="sceau">${pastille(v.plein)}</span>
        <div class="mot">Studio Sentis</div>
      </div>
      <div class="adresse">${SITE}</div>`,
  },

  promesse: {
    style: `
      .sceau{width:24px;margin:0 auto}
      .promesse{font-size:11.5px;line-height:1.34;font-weight:500;margin-top:11px;
                max-width:212px;letter-spacing:-.006em}
      .adresse{font-size:7px;margin-top:10px;letter-spacing:.22em}`,
    corps: (v) => `
      <span class="sceau">${pastille(v.plein)}</span>
      <div class="promesse">${PROMESSE}</div>
      <div class="adresse">${SITE}</div>`,
  },

  // Le signe seul. Le profil affiche déjà « Karl Ngueyep · Création
  // digitale » juste dessous : la couverture n'a pas à répéter le nom.
  signe: {
    style: `.sceau{width:58px}`,
    corps: (v) => `<span class="sceau">${pastille(v.plein)}</span>`,
  },
};

export const CLES_MODELES = Object.keys(MODELES);

export const page = (v, cleModele, reperes) => {
  const m = MODELES[cleModele];
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;background:#000}
  .toile{position:relative;width:${L}px;height:${H}px;background:${v.fond};color:${v.encre};
         font-family:Inter,system-ui,sans-serif;overflow:hidden;
         font-feature-settings:"cv05" 1,"ss03" 1;-webkit-font-smoothing:antialiased}
  .grain{position:absolute;inset:0;opacity:.035;mix-blend-mode:overlay;pointer-events:none}
  .arc{position:absolute;inset:0;width:${L}px;height:${H}px;opacity:.16;pointer-events:none}

  /* Le filigrane tient entièrement hors de la bande mobile : il habille la
     largeur que le téléphone ne verra jamais, et sur mobile son absence ne
     laisse aucun trou puisqu'il n'y était pas. */
  .filigrane{position:absolute;top:-34px;right:-130px;width:286px;opacity:.07;pointer-events:none}
  .filigrane svg{width:100%;height:auto;display:block}

  /* La règle unique : tout dans la bande centrale, au-dessus de la part utile. */
  .contenu{position:absolute;top:0;left:${MARGE}px;width:${BANDE_MOBILE}px;
           height:${Math.round(H * PART_UTILE)}px;
           display:flex;flex-direction:column;align-items:center;justify-content:center;
           text-align:center}
  .lockup{display:flex;align-items:center;gap:10px}
  .sceau{display:block;flex:none}
  .sceau svg{width:100%;height:auto;display:block}
  .mot{font-weight:700;text-transform:uppercase;white-space:nowrap}
  .promesse{line-height:1.3;font-weight:500}
  .adresse{text-transform:uppercase;color:${v.sourde}}
  .surtitre{color:${v.sourde}}
${m.style}

  .repere{position:absolute;pointer-events:none}
  .bande{top:0;bottom:0;left:${MARGE}px;width:${BANDE_MOBILE}px;
         border-left:2px dashed rgba(255,0,0,.65);border-right:2px dashed rgba(255,0,0,.65);
         background:rgba(255,0,0,.05)}
  .plafond{left:0;right:0;top:${Math.round(H * PART_UTILE)}px;
           border-top:2px dashed rgba(255,0,0,.45)}
  .pp{border:2px dashed rgba(255,0,0,.7);background:rgba(255,0,0,.18);border-radius:50%}
  .note{position:absolute;font:600 9px/1.2 Inter,sans-serif;color:#d00;letter-spacing:.08em;
        text-transform:uppercase}
</style></head><body>
<div class="toile">
  <svg class="grain" xmlns="http://www.w3.org/2000/svg">
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/></filter>
    <rect width="100%" height="100%" filter="url(#g)"/>
  </svg>
  <svg class="arc" viewBox="0 0 ${L} ${H}" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="${arcSourire(L * 2.2, L / 2, H * 0.97)}" stroke="currentColor" stroke-width="1.6"/>
  </svg>
  <div class="filigrane">${lireSymbole(v.symbole)}</div>

  <div class="contenu">${m.corps(v)}</div>

  ${reperes ? `
    <div class="repere bande"></div>
    <div class="repere plafond"></div>
    <div class="note" style="left:${MARGE + 8}px;top:6px">Bande mobile — ${BANDE_MOBILE} px (61 %)</div>
    <div class="note" style="left:8px;top:${Math.round(H * PART_UTILE) + 6}px">Plafond — 52 % de la hauteur</div>
    <div class="repere pp" style="left:24px;bottom:-34px;width:134px;height:134px"></div>
    <div class="note" style="left:24px;bottom:106px">Photo de profil — ordinateur</div>
    <div class="repere pp" style="left:${(L - PP_MOBILE) / 2}px;top:${PP_MOBILE_HAUT}px;
         width:${PP_MOBILE}px;height:${PP_MOBILE}px"></div>
    <div class="note" style="left:${(L - PP_MOBILE) / 2}px;top:${PP_MOBILE_HAUT - 14}px">Photo de profil — mobile (mesurée)</div>
  ` : ""}
</div></body></html>`;
};

const lanceDirectement =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (lanceDirectement) await rendre();

async function rendre() {
  mkdirSync(SORTIE, { recursive: true });
  const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  for (const cle of CLES_MODELES) {
    for (const v of VARIANTES) {
      for (const [suffixe, reperes] of [["", false], ["-reperes", true]]) {
        // Les repères n'existent que pour un modèle par variante : ils
        // montrent le cadre, qui ne change pas d'un modèle à l'autre.
        if (reperes && cle !== "compact") continue;
        const p = await nav.newPage({
          viewport: { width: L, height: H },
          deviceScaleFactor: reperes ? 1 : ECHELLE,
        });
        await p.setContent(page(v, cle, reperes), { waitUntil: "load" });
        await p.waitForTimeout(160);
        const nom = `facebook-${cle}-${v.cle}${suffixe}.png`;
        await p.locator(".toile").screenshot({ path: join(SORTIE, nom) });
        await p.close();
        console.log(`${nom}  ${L * (reperes ? 1 : ECHELLE)} x ${H * (reperes ? 1 : ECHELLE)}`);
      }
    }
  }
  await nav.close();
}
