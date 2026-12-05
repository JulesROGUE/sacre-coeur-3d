import * as THREE from 'three';
import { CUPOLA } from './dimensions.js';
import { box, boxMinMax, cyl, domeGeo, merge, ring, crossGeo, archPlane } from './helpers.js';

/**
 * Les quatre coupoles secondaires : tour carrée, tambour à baies géminées,
 * coupole élancée, lanternon à 8 colonnettes et croix (≈ 50 m).
 */
export function buildCupolas(M) {
  const C = CUPOLA;
  const group = new THREE.Group();
  group.name = 'coupoles';
  const stone = [];
  const domes = [];
  const drums = [];
  const glass = [];

  for (const [cx, cz] of C.centers) {
    const h = C.towerHalf;
    // tour carrée et sa corniche
    stone.push(boxMinMax(cx - h, cx + h, 0, C.towerTop, cz - h, cz + h));
    stone.push(boxMinMax(cx - h - 0.4, cx + h + 0.4, C.towerTop, C.towerTop + 0.8, cz - h - 0.4, cz + h + 0.4));
    // clochetons aux angles de la tour
    for (const sx of [-1, 1]) {
      for (const sz of [-1, 1]) {
        const px = cx + sx * (h - 0.9);
        const pz = cz + sz * (h - 0.9);
        stone.push(cyl(0.75, 0.85, 1.6, px, C.towerTop + 0.8, pz, 8));
        stone.push(domeGeo(0.8, 1.5, px, C.towerTop + 2.4, pz, 10, 0.12));
      }
    }
    // base octogonale puis tambour
    stone.push(cyl(6.2, 6.4, C.drumBase - C.towerTop - 0.8, cx, C.towerTop + 0.8, cz, 8));
    ring(8, C.drumR + 0.25, (x, z, a) => stone.push(box(0.7, C.drumTop - C.drumBase, 0.6, cx + x, C.drumBase, cz + z, a)));
    drums.push(cyl(C.drumR, C.drumR, C.drumTop - C.drumBase, cx, C.drumBase, cz, 32, true));
    stone.push(cyl(C.drumR + 0.55, C.drumR + 0.2, 0.8, cx, C.drumTop, cz, 32));
    // coupole
    const domeBase = C.drumTop + 0.8;
    const lanternBase = C.domeTop;
    domes.push(domeGeo(C.domeR, lanternBase - domeBase, cx, domeBase, cz, 40, 1.3));
    // lanternon
    stone.push(cyl(1.25, 1.45, 1.4, cx, lanternBase, cz, 16));
    ring(8, 0.95, (x, z) => stone.push(cyl(0.11, 0.12, 3.2, cx + x, lanternBase + 1.4, cz + z, 6)));
    glass.push(cyl(0.6, 0.6, 3.2, cx, lanternBase + 1.4, cz, 10));
    stone.push(cyl(1.25, 1.15, 0.4, cx, lanternBase + 4.6, cz, 16));
    stone.push(domeGeo(1.15, 2.6, cx, lanternBase + 5.0, cz, 16, 0.18));
    const ball = new THREE.SphereGeometry(0.25, 8, 6);
    ball.translate(cx, lanternBase + 7.75, cz);
    stone.push(ball);
    stone.push(...crossGeo(cx, lanternBase + 7.9, cz, C.crossTop - lanternBase - 7.9, 0.6));

    // baies des tours carrées, sur les faces extérieures
    const sx = Math.sign(cx);
    const sz = Math.sign(cz);
    for (const off of [-2.2, 2.2]) {
      glass.push(archPlane(1.5, 4.2, cx + off, 13.6, cz + sz * (h + 0.04), sz > 0 ? 0 : Math.PI));
      glass.push(archPlane(1.5, 4.2, cx + sx * (h + 0.04), 13.6, cz + off, sx > 0 ? Math.PI / 2 : -Math.PI / 2));
    }
  }

  const add = (geos, mat) => {
    const m = new THREE.Mesh(merge(geos), mat);
    m.castShadow = true;
    m.receiveShadow = true;
    group.add(m);
    return m;
  };
  add(stone, M.stone);
  add(domes, M.smallDomeStone);
  add(drums, M.smallDrum);
  const g = new THREE.Mesh(merge(glass), M.glass);
  group.add(g);
  return group;
}
