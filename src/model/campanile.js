import * as THREE from 'three';
import { CAMPANILE } from './dimensions.js';
import { boxMinMax, cyl, domeGeo, merge, archPlane, crossGeo } from './helpers.js';

/**
 * Campanile carré (Lucien Magne, achevé en 1912-1914) : fût à contreforts, beffroi
 * où loge la Savoyarde, étage à clochetons, petite coupole, lanternon et croix (91 m).
 */
export function buildCampanile(M) {
  const C = CAMPANILE;
  const group = new THREE.Group();
  group.name = 'campanile';
  const stone = [];
  const glass = [];
  const z = C.z;
  const h = C.half;
  const faces = [
    { nx: 0, nz: 1, ry: 0 },
    { nx: 0, nz: -1, ry: Math.PI },
    { nx: 1, nz: 0, ry: Math.PI / 2 },
    { nx: -1, nz: 0, ry: -Math.PI / 2 },
  ];

  // fût et contreforts d'angle
  stone.push(boxMinMax(-h, h, 0, C.shaftTop, z - h, z + h));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      stone.push(boxMinMax(sx * h - 1.0, sx * h + 1.0, 0, C.shaftTop + 2, z + sz * h - 1.0, z + sz * h + 1.0));
    }
  }
  stone.push(boxMinMax(-h - 0.6, h + 0.6, C.shaftTop, C.shaftTop + 1.0, z - h - 0.6, z + h + 0.6));
  // beffroi
  const bh = h - 0.6;
  stone.push(boxMinMax(-bh, bh, C.shaftTop + 1.0, C.belfryTop, z - bh, z + bh));
  stone.push(boxMinMax(-h - 0.4, h + 0.4, C.belfryTop, C.belfryTop + 1.4, z - h - 0.4, z + h + 0.4));
  // étage supérieur à clochetons
  const uh = 5.4;
  stone.push(boxMinMax(-uh, uh, C.belfryTop + 1.4, 70, z - uh, z + uh));
  stone.push(boxMinMax(-uh - 0.4, uh + 0.4, 70, 70.7, z - uh - 0.4, z + uh + 0.4));
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const px = sx * (h - 0.6);
      const pz = z + sz * (h - 0.6);
      stone.push(cyl(0.9, 1.0, 9.5, px, C.belfryTop + 1.4, pz, 8));
      stone.push(domeGeo(0.95, 2.4, px, C.belfryTop + 10.9, pz, 10, 0.12));
    }
  }
  // tambour, coupole, lanternon, croix
  stone.push(cyl(4.4, 4.6, 3.3, 0, 70.7, z, 24));
  stone.push(domeGeo(4.6, C.domeTop - 74.0 - 1.2, 0, 74.0, z, 32, 0.9));
  stone.push(cyl(0.8, 0.95, 1.2, 0, C.domeTop - 1.2, z, 12));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    stone.push(cyl(0.09, 0.1, 2.4, Math.sin(a) * 0.7, C.domeTop, z + Math.cos(a) * 0.7, 6));
  }
  stone.push(domeGeo(0.85, 2.0, 0, C.domeTop + 2.4, z, 12, 0.12));
  stone.push(...crossGeo(0, C.domeTop + 4.4, z, C.crossTop - C.domeTop - 4.4, 0.6));

  // baies : meurtrières du fût, grandes baies du beffroi, baies de l'étage
  for (const f of faces) {
    const px = (d) => f.nx * d;
    const pz = (d) => z + f.nz * d;
    const along = (t) => (f.nx === 0 ? { x: t, z: 0 } : { x: 0, z: t });
    for (const y of [8, 18, 28, 38]) {
      glass.push(archPlane(1.0, 3.2, px(h + 0.04) + along(0).x, y, pz(h + 0.04) + along(0).z, f.ry));
    }
    for (const t of [-2.6, 2.6]) {
      const o = along(t);
      glass.push(archPlane(2.5, 10.5, px(bh + 0.04) + o.x, C.shaftTop + 3.0, pz(bh + 0.04) + o.z, f.ry));
    }
    glass.push(archPlane(2.2, 4.2, px(uh + 0.04), C.belfryTop + 2.6, pz(uh + 0.04), f.ry));
  }

  const s = new THREE.Mesh(merge(stone), M.stone);
  s.castShadow = true;
  s.receiveShadow = true;
  group.add(s, new THREE.Mesh(merge(glass), M.glass));
  return group;
}
