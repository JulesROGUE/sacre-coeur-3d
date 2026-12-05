import { SITE } from '../model/dimensions.js';

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const smooth = (e0, e1, x) => {
  const t = clamp((x - e0) / (e1 - e0), 0, 1);
  return t * t * (3 - 2 * t);
};

/** Profil de l'axe sud : parvis, grand escalier, terrasse, mur à arcades, pelouses du square Louise-Michel. */
function axisHeight(z) {
  if (z <= SITE.parvisEnd) return 0;
  if (z <= SITE.stairsEnd) return -0.4 - 0.72 * (z - SITE.parvisEnd);
  if (z < SITE.wallZ) return -7.6;
  if (z <= SITE.lawnEndZ) return SITE.lawnTop + ((SITE.lawnBottom - SITE.lawnTop) * (z - SITE.wallZ)) / (SITE.lawnEndZ - SITE.wallZ);
  return SITE.lawnBottom - 0.06 * (z - SITE.lawnEndZ);
}

/** Distance au plateau du sommet de la butte. */
export function plateauDistance(x, z) {
  const dx = Math.max(0, Math.abs(x) - 72);
  const dz = Math.max(0, -100 - z, z - (SITE.parvisEnd + 2));
  return Math.hypot(dx, dz);
}

/** Altitude du sol (0 = parvis) : sommet de la butte, flancs, puis Paris en contrebas. */
export function heightAt(x, z) {
  const ax = Math.abs(x);
  const d = plateauDistance(x, z);
  const generic = SITE.paris * smooth(0, 175, d);
  if (z > SITE.parvisEnd - 4 && ax < 110) {
    const w = 1 - smooth(50, 100, ax);
    const s = axisHeight(z);
    return w * s + (1 - w) * Math.min(generic, Math.max(s, generic - 4));
  }
  return generic;
}

/** Zones du sol, pour la couleur. */
export function zoneAt(x, z) {
  const ax = Math.abs(x);
  if (ax < 37.5 && z > SITE.wallZ + 0.5 && z < SITE.lawnEndZ) return 'lawn';
  if (ax < 100 && z > SITE.parvisEnd - 4 && z < SITE.lawnEndZ + 40) return 'garden';
  if (ax < 44 && z > -78 && z <= SITE.parvisEnd + 1) return 'paved';
  if (plateauDistance(x, z) < 48) return 'garden';
  return 'city';
}
