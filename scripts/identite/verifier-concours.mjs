/**
 * Contraste des planches du concours, relevé dans le fichier rendu.
 *
 *   node scripts/identite/verifier-concours.mjs
 *
 * Même méthode que les autres vérificateurs : le fond est un dégradé grainé
 * traversé par un arc, donc la couleur derrière une ligne ne s'écrit nulle
 * part, elle se mesure, textes masqués.
 *
 * Deux blocs sont à surveiller ici, et ce sont les deux mêmes que d'habitude :
 * ceux qu'on a volontairement mis en retrait. Le titre de l'énigme est à 62 %
 * d'opacité et le rang est en couleur sourde — c'est-à-dire exactement le
 * genre de décision esthétique qui passe sous le seuil sans qu'on le voie.
 */
import { chromium } from "playwright";
import { VARIANTES } from "./gabarit.mjs";
import { PIECES, page } from "./concours.mjs";

const BLOCS = ".rang, .titre, .enonce, .consigne, .lot, .titrage, .chapo, .liste div, .site";
const MASQUER = `${BLOCS}, .regle, .sceau, .jauge, .cadre`;

const lum = ([r, g, b]) => {
  const f = (c) => { c /= 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};
const contraste = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
/** WCAG AA : 3:1 au-delà de 24 px (ou 18,7 px en gras), 4,5:1 sinon. */
const plancherDe = (px, graisse) =>
  px >= 24 || (px >= 18.66 && graisse >= 700) ? 3 : 4.5;

const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH });
let pire = { marge: 99 };
const echecs = [];

for (const piece of PIECES) {
  for (const v of VARIANTES) {
    const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
    await p.setContent(page(piece, v, false), { waitUntil: "load" });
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
            couleur: s.color, opacite: o,
            px: parseFloat(s.fontSize), graisse: Number(s.fontWeight) || 400,
            x: Math.round(b.x), y: Math.round(b.y),
            w: Math.round(b.width), h: Math.round(b.height),
          };
        })
        .filter((m) => m.w > 2 && m.h > 2), BLOCS);

    await p.evaluate((sel) => {
      document.querySelectorAll(sel).forEach((e) => (e.style.visibility = "hidden"));
    }, MASQUER);
    await p.waitForTimeout(90);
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
      const seuil = plancherDe(m.px, m.graisse);
      const ou = `${piece.cle} · ${v.cle} · ${m.classe} (${m.px}px)`;
      const marge = +(r - seuil).toFixed(2);
      if (marge < pire.marge) pire = { marge, r, seuil, ou };
      if (r < seuil) echecs.push(`${ou}  ${r}:1 (seuil ${seuil})`);
    });
    await p.close();
  }
}
await nav.close();

if (echecs.length) {
  console.log(`${echecs.length} bloc(s) sous leur seuil :`);
  [...new Set(echecs)].forEach((e) => console.log("  " + e));
} else {
  console.log(`${PIECES.length} planches x ${VARIANTES.length} variantes : tout passe.`);
}
console.log(`\nle plus juste : ${pire.r}:1 pour un seuil de ${pire.seuil} (${pire.ou})\nmarge : ${pire.marge >= 0 ? "+" : ""}${pire.marge}`);
process.exit(echecs.length ? 1 : 0);
