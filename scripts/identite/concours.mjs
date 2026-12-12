/**
 * Le concours : gagner un site vitrine en résolvant sept énigmes.
 *
 *   node scripts/identite/concours.mjs
 *
 * Format Snapchat, 1080 x 1920. Les marges ne sont pas celles des statuts
 * WhatsApp du `gabarit` : Snapchat pose sa barre de réponse plus bas et plus
 * haute. Elles sont choisies larges et vérifiées sur un rendu `-reperes`, pas
 * reprises d'une fiche technique que je n'ai pas lue.
 *
 * ## Pourquoi sept, et croissantes
 *
 * Une seule énigme donne un gagnant en dix minutes et la page retombe. Sept,
 * une par jour, donnent sept occasions de revenir et une raison de s'abonner
 * — c'est la série qui travaille, pas l'énigme.
 *
 * La difficulté monte pour une raison précise : la première doit être
 * gagnable par tout le monde, sinon personne n'essaie la deuxième. La
 * septième doit résister, sinon il y a trente gagnants et plus de concours.
 *
 * ## Pourquoi toutes les réponses sont des nombres
 *
 * Parce que c'est lui qui arbitre, seul, en public. Une réponse rédigée se
 * discute — « j'avais presque bon », « ça voulait dire la même chose ». Un
 * nombre, non. `concours-calculs.mjs` les calcule toutes, et refuse de se
 * charger si l'une d'elles ne tombe pas juste.
 */
import { chromium } from "playwright";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";
import { arcSourire, pastille, VARIANTES, RACINE, SITE, FINE } from "./gabarit.mjs";
import { REPONSES, nombre } from "./concours-calculs.mjs";

const SORTIE = join(RACINE, "identite", "7-concours");

/** Marges Snapchat : larges, et contrôlées au rendu. */
const HAUT = 210;
const BAS = 340;
const COTE = 60;

/**
 * Le lot, et sa valeur. Les deux sont imposés par l'article 74.06 de la Loi
 * sur la concurrence : le nombre et la **valeur approximative** des prix
 * doivent être divulgués « convenablement et loyalement », et le Bureau de la
 * concurrence précise que ce n'est pas une divulgation convenable que de
 * laisser au public le soin d'aller chercher les précisions. La valeur figure
 * donc sur les planches elles-mêmes, pas seulement dans le règlement.
 *
 * Le montant n'est pas inventé : c'est le prix affiché de l'offre
 * « Croissance » sur le site, qui est exactement ce qui est donné.
 */
const LOT = {
  nom: "Un site vitrine",
  detail: "cinq pages, bilingue",
  valeur: "4\u202f200\u202f$",
  delai: "18 jours ouvrables",
};

/**
 * Les sept énigmes. `reponse` est toujours tirée du module de calcul : aucune
 * réponse n'est écrite à la main dans ce fichier, pour qu'une question et sa
 * réponse ne puissent pas diverger.
 */
export const ENIGMES = [
  {
    n: 1,
    difficulte: 1,
    titre: "L'esquisse",
    texte: `Un logo et son esquisse coûtent **110${FINE}$** à eux deux.\n\nLe logo coûte **100${FINE}$ de plus** que l'esquisse.\n\nCombien coûte l'esquisse${FINE}?`,
    reponse: `${REPONSES.esquisse}${FINE}$`,
    piege: "Presque tout le monde répond 10 $. Le logo vaudrait alors 110 $, et les deux 120 $.",
  },
  {
    n: 2,
    difficulte: 2,
    titre: "La grille",
    texte: "Une grille de **8 cases sur 8**.\n\nCombien de **carrés** y vois-tu, de toutes les tailles confondues${FINE}?",
    reponse: nombre(REPONSES.carres),
    piege: "64 ne compte que les plus petits. Un carré de côté k se pose de (9 − k)² façons ; la somme des huit fait 204.",
  },
  {
    n: 3,
    difficulte: 3,
    titre: "Les couleurs",
    texte: "**#000000** est noir.\n**#FFFFFF** est blanc.\n\nCombien de couleurs ce code à six caractères peut-il écrire${FINE}?",
    reponse: nombre(REPONSES.couleurs),
    piege: "Trois paires, 256 valeurs chacune : 256³.",
  },
  {
    n: 4,
    difficulte: 4,
    titre: "La salle",
    texte: `Combien faut-il de personnes dans une salle pour que **deux d'entre elles** partagent un anniversaire, avec **plus d'une chance sur deux**${FINE}?`,
    reponse: nombre(REPONSES.anniversaires),
    piege: "On croit qu'il en faut des centaines. Il faut compter les paires, pas les personnes : à 23, il y en a déjà 253.",
  },
  {
    n: 5,
    difficulte: 5,
    titre: "La suite",
    texte: "1\n11\n21\n1211\n111221\n\nQuelle ligne vient ensuite${FINE}?",
    reponse: REPONSES.suite,
    piege: "Chaque ligne décrit la précédente à voix haute. 111221 se lit « trois 1, deux 2, un 1 ».",
  },
  {
    n: 6,
    difficulte: 6,
    titre: "La Lune",
    texte: `Une feuille de **0,1${FINE}mm**.\n\nCombien de fois faut-il la plier en deux pour que son épaisseur dépasse la **Lune**${FINE}?`,
    reponse: nombre(REPONSES.pliages),
    piege: "L'épaisseur double à chaque pli. Au 42ᵉ, elle passe 384 400 km.",
  },
  {
    n: 7,
    difficulte: 7,
    titre: "Le mot de passe",
    texte: `Un mot de passe de **8 lettres minuscules**.\n\nUne machine essaie **un milliard** de combinaisons par seconde.\n\nCombien de **secondes** lui faut-il, au pire${FINE}?`,
    reponse: `${String(REPONSES.motDePasse).replace(".", ",")}${FINE}s`,
    piege: `26⁸ = ${nombre(REPONSES.motDePasseTotal)} combinaisons, soit environ 3 minutes et demie. Toute réponse entre 208 et 209 est acceptée.`,
  },
];

/**
 * Le gras entre doubles astérisques, et rien d'autre : pas de HTML libre.
 *
 * Le `<` est échappé *avant* que les astérisques soient lues, donc une balise
 * écrite à la main dans un texte ressort telle quelle à l'écran. C'est arrivé
 * — « <b>Un site vitrine</b> » s'est imprimé en toutes lettres sur la fiche.
 * Échouer bruyamment vaut mieux que d'afficher une balise à des inconnus.
 */
const enrichir = (t) => {
  if (/<[a-z/]/i.test(t)) throw new Error(`balise HTML dans un texte : « ${t} »`);
  return rendu(t);
};
const rendu = (t) =>
  t
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\n/g, "<br>");

const jauge = (niveau) =>
  `<div class="jauge">${Array.from({ length: 7 }, (_, i) =>
    `<i class="${i < niveau ? "pleine" : ""}"></i>`).join("")}</div>`;

/* ------------------------------------------------------------------ */

const STYLE = (v) => `
  .bandeau{display:flex;align-items:center;justify-content:space-between;width:100%}
  .rang{font-size:26px;font-weight:700;letter-spacing:.26em;text-transform:uppercase;
        color:${v.sourde}}
  .jauge{display:flex;gap:7px}
  .jauge i{width:26px;height:6px;border-radius:3px;background:${v.encre};opacity:.22}
  .jauge i.pleine{opacity:.9}

  .titre{font-size:40px;font-weight:700;letter-spacing:-.015em;margin-top:92px;
         opacity:.76}
  .enonce{font-size:62px;line-height:1.3;font-weight:400;letter-spacing:-.018em;
          margin-top:40px}
  .enonce b{font-weight:700}

  .consigne{font-size:34px;line-height:1.35;font-weight:500;margin-top:0}
  .lot{font-size:29px;color:${v.sourde};line-height:1.4;margin-top:16px}

  .titrage{font-size:92px;line-height:1.08;font-weight:700;letter-spacing:-.032em}
  .titrage .mince{font-weight:300}
  .chapo{font-size:40px;line-height:1.4;font-weight:400;margin-top:40px;opacity:.9}
  .liste{margin-top:54px;text-align:left;width:100%;display:flex;flex-direction:column;gap:26px}
  .liste div{font-size:34px;line-height:1.4;display:flex;gap:20px;align-items:baseline}
  .liste span{font-weight:700;opacity:.5;flex:none;min-width:34px}
`;

export const page = (piece, v, reperes = false) => `<!doctype html>
<html lang="fr"><head><meta charset="utf-8"><style>
  *{box-sizing:border-box}
  html,body{margin:0;padding:0;background:#000}
  .toile{position:relative;width:1080px;height:1920px;background:${v.fond};color:${v.encre};
         font-family:Inter,system-ui,sans-serif;overflow:hidden;
         font-feature-settings:"cv05" 1,"ss03" 1;-webkit-font-smoothing:antialiased}
  .grain{position:absolute;inset:0;opacity:.035;mix-blend-mode:overlay;pointer-events:none}
  .arc{position:absolute;inset:0;width:1080px;height:1920px;opacity:.16;pointer-events:none}
  .cadre{position:absolute;top:${HAUT}px;bottom:${BAS}px;left:${COTE}px;right:${COTE}px;
         border:1.5px solid ${v.filet};pointer-events:none}
  .contenu{position:absolute;top:${HAUT}px;bottom:${BAS}px;left:${COTE}px;right:${COTE}px;
           display:flex;flex-direction:column;padding:62px 58px 58px;text-align:center}
  .haut{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;
        width:100%}
  /* La marge garantit l'air sous les enonces longs : la zone du haut est en
     flex:1 et se laisse pousser, donc sans elle l'enigme 7 colle au sceau.
     Pas d'apostrophe inversee ici : elle refermerait le gabarit JavaScript. */
  .pied{display:flex;flex-direction:column;align-items:center;gap:22px;width:100%;
        margin-top:56px}
  .sceau{width:74px}
  .sceau svg{width:100%;height:auto;display:block}
  .regle{width:72px;height:2px;background:${v.encre};opacity:.35}
  .site{font-size:25px;color:${v.sourde};letter-spacing:.24em;text-transform:uppercase}
  .repere{position:absolute;left:0;right:0;background:rgba(255,0,0,.18);
          border:2px dashed rgba(255,0,0,.6);pointer-events:none}
${STYLE(v)}
</style></head><body>
<div class="toile">
  <svg class="grain" xmlns="http://www.w3.org/2000/svg">
    <filter id="g"><feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch"/>
    <feColorMatrix type="saturate" values="0"/></filter>
    <rect width="100%" height="100%" filter="url(#g)"/>
  </svg>
  <svg class="arc" viewBox="0 0 1080 1920" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="${arcSourire(2600, 540, piece.creux ?? 1430)}" stroke="currentColor" stroke-width="3"/>
  </svg>
  <div class="cadre"></div>
  <div class="contenu">${piece.corps(v)}</div>
  ${reperes ? `<div class="repere" style="top:0;height:${HAUT}px"></div>
               <div class="repere" style="bottom:0;height:${BAS}px"></div>` : ""}
</div></body></html>`;

/* ------------------------------------------------------------------ */

const pied = (v, ligne) => `
  <div class="pied">
    <span class="sceau">${pastille(v.plein)}</span>
    ${ligne ? `<div class="consigne">${enrichir(ligne)}</div>` : ""}
    <div class="regle"></div>
    <div class="site">${SITE}</div>
  </div>`;

const pieceEnigme = (e) => ({
  cle: `enigme-${e.n}`,
  creux: 1500,
  corps: (v) => `
    <div class="bandeau">
      <div class="rang">Énigme ${e.n} / 7</div>
      ${jauge(e.difficulte)}
    </div>
    <div class="haut">
      <div class="titre">${enrichir(e.titre)}</div>
      <div class="enonce">${enrichir(e.texte)}</div>
    </div>
    ${pied(v, `Réponds en privé.\n**${LOT.nom}**, valeur ${LOT.valeur}.`)}`,
});

export const PIECES = [
  {
    cle: "annonce",
    creux: 1560,
    corps: (v) => `
      <div class="haut">
        <span class="sceau" style="width:112px;margin-bottom:56px">${pastille(v.plein)}</span>
        <div class="titrage">Sept énigmes.<br><span class="mince">Un site vitrine.</span></div>
        <div class="chapo">Une par jour, de plus en plus dure.<br>
          Réponds en privé${FINE}: la bonne réponse te garde en lice.</div>
        <div class="lot">Un prix${FINE}: un site vitrine de ${LOT.detail},<br>
          valeur approximative ${LOT.valeur}, livré en ${LOT.delai}.<br>
          Aucun achat requis.</div>
      </div>
      ${pied(v, `Ça commence **demain**.`)}`,
  },
  {
    cle: "regles",
    creux: 1620,
    corps: (v) => `
      <div class="bandeau"><div class="rang">Comment ça marche</div></div>
      <div class="haut">
        <div class="liste">
          <div><span>1</span>Une énigme par jour, pendant sept jours.</div>
          <div><span>2</span>Chaque réponse est un nombre. Tu l'envoies en privé.</div>
          <div><span>3</span>Une mauvaise réponse ne t'élimine pas${FINE}: tu peux rattraper une journée manquée jusqu'à la fin.</div>
          <div><span>4</span>Le gagnant est celui qui a le plus de bonnes réponses. Il n${"\u2019"}y a pas de tirage.</div>
          <div><span>5</span>À égalité, la question subsidiaire tranche${FINE}: la réponse la plus proche l${"\u2019"}emporte.</div>
          <div><span>6</span>Le prix${FINE}: un site vitrine de ${LOT.detail}, valeur approximative ${LOT.valeur}, livré en ${LOT.delai}. Aucun achat requis.</div>
        </div>
      </div>
      ${pied(v, `Le règlement complet est sur **${SITE}**.`)}`,
  },
  ...ENIGMES.map(pieceEnigme),
  {
    // Elle ne départage que les ex aequo, et elle existe pour éviter le
    // tirage au sort, pas pour corser le jeu.
    cle: "departage",
    creux: 1500,
    corps: (v) => `
      <div class="bandeau"><div class="rang">Question subsidiaire</div></div>
      <div class="haut">
        <div class="titre">${enrichir("Ne sert qu" + "\u2019" + "en cas d" + "\u2019" + "égalité")}</div>
        <div class="enonce">${enrichir(`Combien de **pixels** cette image affiche-t-elle${FINE}?`)}</div>
      </div>
      ${pied(v, `Envoie ton nombre avec ta septième réponse.`)}`,
  },
  {
    cle: "derniere-chance",
    creux: 1500,
    corps: (v) => `
      <div class="bandeau"><div class="rang">Dernier jour</div>${jauge(7)}</div>
      <div class="haut">
        <div class="titrage">Sept réponses.<br><span class="mince">Un seul gagnant.</span></div>
        <div class="chapo">Il te manque une journée${FINE}?<br>
          Tu peux encore l'envoyer${FINE}: tout compte jusqu'à ce soir.</div>
      </div>
      ${pied(v, `**${LOT.nom}** à gagner, valeur ${LOT.valeur}.`)}`,
  },
  {
    cle: "gagnant",
    creux: 1560,
    corps: (v) => `
      <div class="haut">
        <span class="sceau" style="width:112px;margin-bottom:56px">${pastille(v.plein)}</span>
        <div class="titrage">On a<br><span class="mince">un gagnant.</span></div>
        <div class="chapo">Merci à tous ceux qui ont cherché.<br>
          Le site se construit cette semaine${FINE}: vous le verrez ici.</div>
      </div>
      ${pied(v, `Les sept réponses arrivent juste après.`)}`,
  },
];

/* ------------------------------------------------------------------ */

const lanceDirectement =
  process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (lanceDirectement) await rendre();

async function rendre() {
  mkdirSync(SORTIE, { recursive: true });
  const nav = await chromium.launch({ executablePath: process.env.CHROME_PATH });
  for (const piece of PIECES) {
    for (const v of VARIANTES) {
      const avecReperes = piece.cle === "enigme-1" && v.cle === "bleu";
      for (const [suffixe, reperes] of avecReperes
        ? [["", false], ["-reperes", true]] : [["", false]]) {
        const p = await nav.newPage({ viewport: { width: 1080, height: 1920 } });
        await p.setContent(page(piece, v, reperes), { waitUntil: "load" });
        await p.waitForTimeout(150);
        const nom = `${piece.cle}-${v.cle}${suffixe}.png`;
        await p.locator(".toile").screenshot({ path: join(SORTIE, nom) });
        await p.close();
        console.log(nom);
      }
    }
  }
  await nav.close();

  const reponses = [
    "# Les réponses — à ne pas publier avant la fin",
    "",
    "Calculées par `scripts/identite/concours-calculs.mjs`, qui refuse de se",
    "charger si l'une d'elles ne tombe pas juste. Ne les recopie pas à la main.",
    "",
    "| # | Énigme | Réponse | Le piège |",
    "|---|---|---|---|",
    ...ENIGMES.map((e) => `| ${e.n} | ${e.titre} | **${e.reponse}** | ${e.piege} |`),
    `| — | Question subsidiaire | **${nombre(REPONSES.pixels)}** | 1080 x 1920. Elle ne sert qu'a departager les ex aequo : le plus proche l'emporte, au-dessus comme en dessous. |`,
    "",
    "La subsidiaire n'est pas un ornement. Sans elle, departager les ex aequo",
    "demanderait un tirage au sort, et un tirage reintroduit le hasard dans un",
    "concours qui se veut d'adresse — voir REGLEMENT.md.",
    "",
  ].join("\n");
  writeFileSync(join(SORTIE, "REPONSES.md"), reponses);
  console.log("\nREPONSES.md");
}
