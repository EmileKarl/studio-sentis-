/**
 * Les réponses des sept énigmes, **calculées** et non recopiées.
 *
 * La règle du dépôt vaut ici plus qu'ailleurs : une fiche qui se trompe fait
 * sourire, une énigme de concours qui se trompe fait un litige. Un visiteur
 * qui a la bonne réponse et qu'on écarte à cause d'un nombre pris de mémoire
 * a raison contre nous, publiquement.
 *
 * Donc chaque réponse est le résultat d'un calcul exécuté au chargement du
 * module. Si un calcul ne tombe pas sur ce qui est annoncé, l'import jette et
 * rien ne se rend à l'impression — même mécanique que le compteur de mots des
 * histoires en six mots.
 */

const verifier = (nom, obtenu, attendu) => {
  if (obtenu !== attendu)
    throw new Error(`${nom} : calcul = ${obtenu}, annonce = ${attendu}`);
  return obtenu;
};

/** 1. Un logo et son esquisse coûtent 110 $ ; le logo en vaut 100 de plus. */
const esquisse = () => {
  // e + (e + 100) = 110  =>  e = 5
  const e = (110 - 100) / 2;
  if (e + (e + 100) !== 110) throw new Error("l'enonce ne boucle pas");
  return e;
};

/** 2. Tous les carrés d'une grille 8 x 8, de toutes les tailles. */
const carres = (n) => {
  let t = 0;
  // Un carré de côté k se pose de (n - k + 1)^2 façons.
  for (let k = 1; k <= n; k++) t += (n - k + 1) ** 2;
  return t;
};

/** 3. Les couleurs d'un code hexadécimal à six caractères. */
const couleurs = () => 256 ** 3;

/**
 * 4. L'anniversaire partagé : le plus petit groupe où deux personnes
 * partagent une date avec plus d'une chance sur deux.
 */
const anniversaires = () => {
  let p = 1;
  for (let n = 1; n < 400; n++) {
    p *= (365 - (n - 1)) / 365;   // probabilite que les n soient tous distincts
    if (1 - p > 0.5) return n;
  }
  throw new Error("pas de seuil trouve");
};

/** 5. La suite « regarde et dis » : 1, 11, 21, 1211, 111221, ... */
const regardeEtDis = (rangs) => {
  let s = "1";
  for (let i = 1; i < rangs; i++) {
    let suivant = "";
    for (let j = 0; j < s.length; ) {
      let k = j;
      while (k < s.length && s[k] === s[j]) k++;
      suivant += String(k - j) + s[j];
      j = k;
    }
    s = suivant;
  }
  return s;
};

/** 6. Les pliages d'une feuille de 0,1 mm pour dépasser la Lune. */
const pliages = () => {
  const EPAISSEUR_MM = 0.1;
  const LUNE_MM = 384_400 * 1000 * 1000;   // km -> m -> mm
  let n = 0;
  while (EPAISSEUR_MM * 2 ** n < LUNE_MM) n++;
  return n;
};

/**
 * 8. La question subsidiaire, qui départage sans tirage au sort.
 *
 * Elle existe pour une raison juridique, pas décorative : un tirage parmi les
 * bonnes réponses réintroduirait le hasard dans un concours qui se veut
 * d'adresse. Une subsidiaire tranche par l'adresse elle-même.
 */
const pixels = () => 1080 * 1920;

/** 7. Un mot de passe de 8 minuscules, un milliard d'essais par seconde. */
const motDePasse = () => {
  const total = 26 ** 8;
  return { total, secondes: Math.round((total / 1e9) * 10) / 10 };
};

const mdp = motDePasse();

export const REPONSES = {
  esquisse: verifier("esquisse", esquisse(), 5),
  carres: verifier("carres", carres(8), 204),
  couleurs: verifier("couleurs", couleurs(), 16_777_216),
  anniversaires: verifier("anniversaires", anniversaires(), 23),
  suite: verifier("suite", regardeEtDis(6), "312211"),
  pliages: verifier("pliages", pliages(), 42),
  motDePasse: verifier("mot de passe", mdp.secondes, 208.8),
  motDePasseTotal: verifier("combinaisons", mdp.total, 208_827_064_576),
  pixels: verifier("pixels", pixels(), 2_073_600),
};

/** Un nombre à la française : espaces fines insécables tous les trois chiffres. */
export const nombre = (n) =>
  String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
