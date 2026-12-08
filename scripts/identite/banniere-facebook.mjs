/**
 * La bannière de couverture Facebook.
 *
 *   node scripts/identite/banniere-facebook.mjs
 *
 * ## Les contraintes, qui décident de tout
 *
 * Facebook demande **851 x 315**. On rend au double, 1702 x 630, parce que
 * la plateforme ré-échantillonne et qu'elle le fait mieux en partant d'une
 * image nette.
 *
 * Deux recadrages mangent l'image, et ils ne mangent pas la même chose :
 *
 * - **le mobile ne montre que la bande centrale**, environ 640 des 851 px,
 *   soit 75 % de la largeur. Tout ce qui déborde de cette bande n'existe pas
 *   sur un téléphone, c'est-à-dire pour la majorité des gens ;
 * - **la photo de profil recouvre le bas** : en bas à gauche sur un
 *   ordinateur, centrée sur l'application mobile. Le tiers inférieur est donc
 *   perdu des deux côtés à la fois.
 *
 * D'où la règle unique de cette mise en page : **tout le contenu dans la
 * bande centrale, dans la moitié haute.** Le bas ne porte que le fond.
 *
 * Les fichiers `-reperes` montrent les deux recadrages et les deux positions
 * de la photo de profil. Ils servent à vérifier, pas à publier.
 */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { arcSourire, lireSymbole, VARIANTES, RACINE, SITE } from "./gabarit.mjs";

const SORTIE = join(RACINE, "identite", "4-reseaux");

/** La taille demandée par Facebook, et le facteur de netteté. */
const L = 851;
const H = 315;
const ECHELLE = 2;

/** La bande que le mobile conserve : 640 des 851 px, centrée. */
const BANDE_MOBILE = 640;

const PROMESSE = "Le prix et la date dès le premier échange.";

export const page = (v, reperes) => {
  const marge = (L - BANDE_MOBILE) / 2;
  return `<!doctype html><html lang="fr"><head><meta charset="utf-8"><style>
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;background:#000}
  .toile{position:relative;width:${L}px;height:${H}px;background:${v.fond};color:${v.encre};
         font-family:Inter,system-ui,sans-serif;overflow:hidden;
         font-feature-settings:"cv05" 1,"ss03" 1;-webkit-font-smoothing:antialiased}
  .grain{position:absolute;inset:0;opacity:.035;mix-blend-mode:overlay;pointer-events:none}
  .arc{position:absolute;inset:0;width:${L}px;height:${H}px;opacity:.16;pointer-events:none}

  /* Le filigrane sort par la droite, hors de la bande mobile : sur un
     telephone il disparait, ce qui est sans consequence, et sur un ordinateur
     il occupe la largeur que le mobile ne verra jamais. */
  .filigrane{position:absolute;top:-28px;right:-52px;width:286px;opacity:.07;pointer-events:none}
  .filigrane svg{width:100%;height:auto;display:block}

  /* Tout le contenu dans la bande centrale, dans la moitie haute. */
  .contenu{position:absolute;top:0;left:${marge}px;width:${BANDE_MOBILE}px;height:${Math.round(H * 0.62)}px;
           display:flex;flex-direction:column;align-items:center;justify-content:center;
           text-align:center}
  .lockup{display:flex;align-items:center;gap:16px}
  .lockup svg{width:54px;height:54px;display:block;flex:none}
  .mot{font-size:31px;font-weight:700;letter-spacing:.2em;text-transform:uppercase;
       white-space:nowrap}
  .promesse{font-size:17px;line-height:1.3;font-weight:500;margin-top:17px;letter-spacing:-.005em}
  .adresse{font-size:12px;letter-spacing:.26em;text-transform:uppercase;color:${v.sourde};
           margin-top:11px}

  .repere{position:absolute;pointer-events:none}
  .bande{top:0;bottom:0;left:${marge}px;width:${BANDE_MOBILE}px;
         border-left:2px dashed rgba(255,0,0,.65);border-right:2px dashed rgba(255,0,0,.65);
         background:rgba(255,0,0,.05)}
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

  <div class="contenu">
    <div class="lockup">
      ${lireSymbole(v.symbole)}
      <span class="mot">Studio Sentis</span>
    </div>
    <div class="promesse">${PROMESSE}</div>
    <div class="adresse">${SITE}</div>
  </div>

  ${reperes ? `
    <div class="repere bande"></div>
    <div class="note" style="left:${marge + 8}px;top:6px">Bande visible sur mobile — 640 px</div>
    <div class="repere pp" style="left:24px;bottom:-34px;width:134px;height:134px"></div>
    <div class="note" style="left:24px;bottom:106px">Photo de profil — ordinateur</div>
    <div class="repere pp" style="left:${L / 2 - 58}px;bottom:-40px;width:116px;height:116px"></div>
    <div class="note" style="left:${L / 2 - 58}px;bottom:84px">Photo de profil — mobile</div>
  ` : ""}
</div></body></html>`;
};

const lanceDirectement =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (lanceDirectement) await rendre();

async function rendre() {
  mkdirSync(SORTIE, { recursive: true });
  const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  for (const v of VARIANTES) {
    for (const [suffixe, reperes] of [["", false], ["-reperes", true]]) {
      const p = await nav.newPage({
        viewport: { width: L, height: H },
        deviceScaleFactor: reperes ? 1 : ECHELLE,
      });
      await p.setContent(page(v, reperes), { waitUntil: "load" });
      await p.waitForTimeout(160);
      const nom = `facebook-banniere-${v.cle}${suffixe}.png`;
      await p.locator(".toile").screenshot({ path: join(SORTIE, nom) });
      await p.close();
      console.log(`${nom}  ${L * (reperes ? 1 : ECHELLE)} x ${H * (reperes ? 1 : ECHELLE)}`);
    }
  }
  await nav.close();
}
