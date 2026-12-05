/**
 * Dimensions de la basilique du Sacré-Cœur de Montmartre — 1 unité = 1 mètre.
 *
 * Sources écrites :
 *  - https://fr.wikipedia.org/wiki/Basilique_du_Sacr%C3%A9-C%C5%93ur_de_Montmartre
 *    dôme 83 m (54,94 m sous clé à l'intérieur), diamètre intérieur 16 m, campanile 91 m croix comprise,
 *    quatre coupoles, plan en croix grecque, portique à trois arcades, statues équestres de Saint Louis
 *    et de Jeanne d'Arc, butte à environ 130 m d'altitude, la Savoyarde (18 835 kg).
 *  - https://en.wikipedia.org/wiki/Sacr%C3%A9-C%C5%93ur,_Paris
 *    dôme 83,33 m, campanile 84 m, pierre de Château-Landon (Souppes-sur-Loing).
 *
 * Mesures relevées sur les images de référence (Wikimedia Commons, voir README) :
 *  - « Basilique du Sacré-Cœur de Montmartre, Paris 18e 140223 2.jpg » (téléobjectif, vue de face) :
 *    échelle obtenue en rapportant la hauteur image (parvis → croix) aux 83 m du dôme, soit ≈ 0,117 m/px.
 *    Chaque niveau ci-dessous en découle (tambour, corniche, galerie, coupole, lanternon, pignon, coupoles).
 *  - « Sacré-Cœur-de-Montmartre plan roofs.png » : plan des toitures, calé sur la largeur du pignon
 *    (22,8 m sur la photo) → 0,19 m/px. Il donne la croix grecque, les quatre coupoles, le chevet et le campanile.
 *  - Photos du square Louise-Michel (terrasse à trois arcades, pelouses, escaliers latéraux) pour le contexte.
 *
 * Repère : x vers l'est, z vers le sud (la façade regarde le sud), y vers le haut, y = 0 au niveau du parvis.
 * Origine au centre de la croisée, sous le grand dôme.
 */

// Grand dôme (relevé sur la photo de face)
export const DOME = {
  drumBase: 25.0, // base du tambour, au-dessus des toits de la croisée
  drumTop: 37.5, // tambour percé de 16 grandes baies
  drumR: 13.0,
  corniceTop: 41.7, // corniche à consoles
  corniceR: 14.0,
  galleryTop: 47.6, // galerie à arcades groupées par trois
  galleryR: 13.35,
  domeR: 12.25, // coupole « en œuf » : 24,5 m de large au plus large
  domeTop: 65.0,
  collarTop: 68.5,
  lanternTop: 74.9, // lanternon à 12 colonnettes
  lanternDomeTop: 79.7,
  crossTop: 83.0, // hauteur officielle : 83 m
  windows: 16,
  galleryBays: 16,
};

// Les quatre coupoles secondaires (centres mesurés sur le plan des toitures)
export const CUPOLA = {
  towerHalf: 6.7, // tour carrée de 13,4 m
  towerTop: 19.4,
  drumR: 5.5,
  drumBase: 21.4,
  drumTop: 29.0,
  domeR: 5.65,
  domeTop: 39.3, // coupole plus élancée que la grande (H/R ≈ 1,75 sur la photo)
  crossTop: 50.5,
  centers: [
    [-18.45, 18.45],
    [18.45, 18.45],
    [-18.45, -18.45],
    [18.45, -18.45],
  ],
};

// Corps de la basilique (plan en croix grecque inscrite)
export const BODY = {
  armHalf: 11.4, // demi-largeur des bras : pignon de 22,8 m
  armH: 24.7, // corniche sous le pignon
  gableTop: 37.9, // pointe du pignon (niche du Christ)
  sideArmH: 22.0, // bras du transept et du chœur
  frontArmEnd: 33.0, // façade (recalée sur les photos : les roses sont à peine en retrait)
  porchEnd: 43.0, // avant du portique (10 m de profondeur)
  porchH: 9.0,
  transeptEnd: 30.6,
  aisleA: { x: 30.6, z0: -25.5, z1: 25.3 },
  aisleB: { x: 25.5, z0: -30.4, z1: 30.6 },
  aisleH: 17.0,
  choirEnd: -30.4,
  apseZ: -35.5,
  apseR: 11.4,
  chevetZ: -36.3,
  chevetR: 30.6,
  chevetH: 14.0,
};

// Portique : trois arcades égales (4,6 m de large) entre quatre piles de 2,25 m
export const PORCH = {
  arches: [-6.85, 0, 6.85],
  archW: 4.6,
  archH: 7.0,
  statueX: 13.7, // statues équestres sur les piles d'angle, à 11 m de haut
  statueTop: 11.0,
};

// Campanile (au nord, derrière le chevet)
export const CAMPANILE = {
  z: -66.8,
  half: 7.1, // carré de 14,2 m sur le plan
  shaftTop: 46,
  belfryTop: 62,
  domeTop: 84, // 84 m (en.wikipedia)
  crossTop: 91, // 91 m croix comprise (fr.wikipedia)
};

// Abords : parvis, grand escalier, terrasse à arcades et square Louise-Michel
export const SITE = {
  parvisEnd: 55,
  stairsEnd: 65,
  terraceLevel: -7,
  wallZ: 73,
  lawnTop: -17.1,
  lawnEndZ: 168,
  lawnBottom: -36.1,
  paris: -62, // la butte domine Paris d'une soixantaine de mètres (vue réduite)
};

// Chiffres affichés dans l'application (sources ci-dessus)
export const FACTS = [
  { label: 'Dôme', value: '83 m' },
  { label: 'Campanile', value: '84 m' },
  { label: 'Coupole', value: 'Ø 16 m (int.)' },
  { label: 'La Savoyarde', value: '18 835 kg' },
];
