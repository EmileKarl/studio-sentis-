/**
 * Contrôle des bannières Facebook : le contraste, et surtout le rendu mobile.
 *
 *   node scripts/identite/verifier-banniere.mjs
 *
 * Deux contrôles, parce que deux choses peuvent casser.
 *
 * **Le contraste**, relevé dans le fichier rendu comme pour les fiches : le
 * fond est un dégradé grainé traversé par un arc, donc la couleur derrière
 * une ligne ne s'écrit nulle part, elle se mesure.
 *
 * Une différence de règle, ici : le seuil de 3:1 réservé au gros texte ne
 * s'applique pas. Il suppose une taille à l'écran, et la bannière est
 * justement l'endroit où la taille à l'écran n'a rien à voir avec la taille
 * en CSS : 519 px de dessin sont étirés sur toute la largeur d'un téléphone,
 * donc un caractère de 21 px est vu plus petit qu'un caractère de 21 px sur
 * une page. Aucun texte de cette bannière n'est « gros ». Le seuil est donc
 * 4,5:1 partout, ce qui est plus sévère que la lettre de la norme.
 *
 * **Le recadrage mobile**, reconstitué : on garde les 61 % centraux, on
 * remet à la largeur de la capture d'origine, et on pose le disque de la
 * photo de profil là où il a été mesuré. C'est la seule façon de juger si
 * c'est « trop grand » — la question qui a motivé cette version.
 */
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { VARIANTES, RACINE } from "./gabarit.mjs";
import { page, CLES_MODELES, L, H, BANDE_MOBILE } from "./banniere-facebook.mjs";

const SORTIE = join(RACINE, "identite", "4-reseaux");

const BLOCS = ".mot, .promesse, .adresse, .surtitre";
const MASQUER = `${BLOCS}, .lockup svg, .pile svg, .sceau`;

/** Mesurés sur l'aperçu réel du compte. */
const ECRAN = 921;
const PP_HAUT = 0.58;
const PP_LARGE = 0.39;
const SEUIL = 4.5;

const lum = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contraste = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH });

/* ---------- 1. le contraste ---------- */

let pire = { marge: 99 };
const echecs = [];

for (const cle of CLES_MODELES) {
  for (const v of VARIANTES) {
    const p = await nav.newPage({ viewport: { width: L, height: H }, deviceScaleFactor: 1 });
    await p.setContent(page(v, cle, false), { waitUntil: "load" });
    await p.waitForTimeout(120);

    const mesures = await p.evaluate((sel) =>
      [...document.querySelectorAll(sel)]
        .map((el) => {
          const b = el.getBoundingClientRect();
          const s = getComputedStyle(el);
          let o = 1;
          for (let n = el; n && n !== document.documentElement; n = n.parentElement)
            o *= Number(getComputedStyle(n).opacity);
          return {
            classe: el.className || el.tagName.toLowerCase(),
            couleur: s.color, opacite: o, px: parseFloat(s.fontSize),
            x: Math.round(b.x), y: Math.round(b.y),
            w: Math.round(b.width), h: Math.round(b.height),
          };
        })
        .filter((m) => m.w > 2 && m.h > 2), BLOCS);

    await p.evaluate((sel) => {
      document.querySelectorAll(sel).forEach((e) => (e.style.visibility = "hidden"));
    }, MASQUER);
    await p.waitForTimeout(80);
    const nu = await p.locator(".toile").screenshot();

    const fonds = await p.evaluate(async ({ image, zones }) => {
      const img = new Image();
      img.src = "data:image/png;base64," + image;
      await img.decode();
      const c = document.createElement("canvas");
      c.width = img.width; c.height = img.height;
      const ctx = c.getContext("2d", { willReadFrequently: true });
      ctx.drawImage(img, 0, 0);
      return zones.map((z) => {
        const d = ctx.getImageData(z.x, z.y, Math.max(1, z.w), Math.max(1, z.h)).data;
        let r = 0, g = 0, b = 0, n = 0;
        for (let i = 0; i < d.length; i += 4) { r += d[i]; g += d[i + 1]; b += d[i + 2]; n++; }
        return [Math.round(r / n), Math.round(g / n), Math.round(b / n)];
      });
    }, { image: nu.toString("base64"), zones: mesures });

    mesures.forEach((m, i) => {
      const [tr, tg, tb, ta] = m.couleur.match(/[\d.]+/g).map(Number);
      const fond = fonds[i];
      const a = (ta === undefined ? 1 : ta) * m.opacite;
      const texte = [tr, tg, tb].map((c, k) => Math.round(a * c + (1 - a) * fond[k]));
      const r = +contraste(texte, fond).toFixed(2);
      const ou = `${cle} · ${v.cle} · ${m.classe} (${m.px}px)`;
      const marge = +(r - SEUIL).toFixed(2);
      if (marge < pire.marge) pire = { marge, r, ou };
      if (r < SEUIL) echecs.push(`${ou}  ${r}:1`);
    });
    await p.close();
  }
}

/* ---------- 2. le recadrage mobile ---------- */

const part = BANDE_MOBILE / L;
const largeFausse = Math.round(ECRAN / part);      // largeur de l'image debordante
const hautVu = Math.round((ECRAN * (H / L)) / part); // hauteur vue, ~560 px
const dia = Math.round(PP_LARGE * ECRAN);
const haussePp = Math.round(PP_HAUT * hautVu);

const vignette = (modele, cleVariante) => {
  const f = join(SORTIE, `facebook-${modele}-${cleVariante}.png`);
  const b64 = readFileSync(f).toString("base64");
  return `<figure>
    <figcaption>${modele}</figcaption>
    <div class="fenetre">
      <img src="data:image/png;base64,${b64}">
      <div class="pp"></div>
    </div>
  </figure>`;
};

const planche = (cleVariante) => `<!doctype html><meta charset="utf-8"><style>
  *{box-sizing:border-box;margin:0}
  body{background:#e9e9eb;padding:26px;width:${ECRAN + 52}px;
       font-family:Inter,system-ui,sans-serif}
  figure{margin:0 0 26px}
  figcaption{font:700 12px/1 Inter,sans-serif;letter-spacing:.14em;text-transform:uppercase;
             color:#55585c;padding:0 0 7px 2px}
  .fenetre{position:relative;width:${ECRAN}px;height:${hautVu}px;overflow:hidden;background:#000}
  .fenetre img{position:absolute;top:0;left:${Math.round((ECRAN - largeFausse) / 2)}px;
               width:${largeFausse}px;height:auto;display:block}
  /* Le disque opaque : ce que la photo de profil recouvre vraiment. */
  .pp{position:absolute;left:${Math.round((ECRAN - dia) / 2)}px;top:${haussePp}px;
      width:${dia}px;height:${dia}px;border-radius:50%;background:#fbfbfc;
      box-shadow:0 0 0 5px #fbfbfc}
</style>${CLES_MODELES.map((m) => vignette(m, cleVariante)).join("")}`;

mkdirSync(SORTIE, { recursive: true });
for (const v of VARIANTES) {
  const p = await nav.newPage({ viewport: { width: ECRAN + 52, height: 400 } });
  await p.setContent(planche(v.cle), { waitUntil: "load" });
  await p.waitForTimeout(140);
  const nom = `apercu-mobile-${v.cle}.png`;
  await p.screenshot({ path: join(SORTIE, nom), fullPage: true });
  await p.close();
  console.log(`${nom}`);
}
await nav.close();

console.log(`\nrecadrage reconstitue : ${BANDE_MOBILE}/${L} = ${(part * 100).toFixed(0)} %`);
console.log(`vu a l'echelle de la capture : ${ECRAN} x ${hautVu} (${(ECRAN / hautVu).toFixed(2)}:1)`);

console.log(`\ncontraste, seuil unique de ${SEUIL}:1 :`);
if (echecs.length) {
  console.log(`  ${echecs.length} bloc(s) dessous :`);
  [...new Set(echecs)].forEach((e) => console.log("    " + e));
} else {
  console.log(`  ${CLES_MODELES.length} modeles x ${VARIANTES.length} variantes : tout passe.`);
}
console.log(`  le plus juste : ${pire.r}:1 (${pire.ou}) — marge ${pire.marge >= 0 ? "+" : ""}${pire.marge}`);
process.exit(echecs.length ? 1 : 0);
