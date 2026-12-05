import * as THREE from 'three';
import { SITE, BODY } from './dimensions.js';
import { boxMinMax, cyl, merge, archPlane } from './helpers.js';
import { heightAt } from '../scene/terrain.js';

/**
 * Abords de la basilique (d'après les photos prises depuis le square Louise-Michel) :
 * parvis dallé, grand escalier, terrasse à balustrade portée par un mur à trois grandes arcades,
 * pelouses en pente bordées d'escaliers latéraux et d'ifs taillés.
 */
export function buildSite(M) {
  const group = new THREE.Group();
  group.name = 'abords';
  const stone = [];
  const paving = [];
  const shade = [];
  const hedges = [];
  const iron = [];
  const lamps = [];
  const balustrades = [];

  // parvis
  paving.push(boxMinMax(-40, 40, -0.6, 0.05, BODY.aisleA.z1 - 2, SITE.parvisEnd));
  paving.push(boxMinMax(-36, 36, -0.6, 0.05, -78, BODY.aisleA.z1 - 2));

  // grand escalier : 20 marches de 35 cm
  const steps = 20;
  const depth = (SITE.stairsEnd - SITE.parvisEnd) / steps;
  for (let i = 0; i < steps; i++) {
    const top = -0.35 * (i + 1);
    stone.push(boxMinMax(-20, 20, -7.7, top, SITE.parvisEnd + i * depth, SITE.parvisEnd + (i + 1) * depth));
  }
  // murs d'échiffre
  for (const s of [-1, 1]) {
    const shape = new THREE.Shape();
    shape.moveTo(SITE.parvisEnd, 0.9);
    shape.lineTo(SITE.stairsEnd, -6.3);
    shape.lineTo(SITE.stairsEnd, -7.7);
    shape.lineTo(SITE.parvisEnd, -7.7);
    shape.lineTo(SITE.parvisEnd, 0.9);
    const g = new THREE.ExtrudeGeometry(shape, { depth: 1.0, bevelEnabled: false });
    g.rotateY(-Math.PI / 2);
    g.translate(s > 0 ? 21.0 : -20.0, 0, 0);
    stone.push(g);
  }

  // terrasse intermédiaire
  paving.push(boxMinMax(-48, 48, -8.2, SITE.terraceLevel, SITE.stairsEnd, SITE.wallZ));

  // mur de soutènement à trois arcades
  const wallTop = SITE.terraceLevel;
  const wallBottom = SITE.lawnTop - 1.2;
  stone.push(boxMinMax(-48, 48, wallBottom, wallTop, SITE.wallZ - 1.2, SITE.wallZ + 0.4));
  stone.push(boxMinMax(-48.4, 48.4, wallTop - 0.9, wallTop - 0.2, SITE.wallZ - 1.2, SITE.wallZ + 0.8));
  for (const x of [-22, 0, 22]) {
    const r = 4.6;
    shade.push(archPlane(2 * r, 7.8, x, SITE.lawnTop, SITE.wallZ + 0.45, 0, 14));
    const ringG = new THREE.TorusGeometry(r + 0.45, 0.5, 6, 20, Math.PI);
    ringG.translate(x, SITE.lawnTop + 7.8 - r, SITE.wallZ + 0.5);
    stone.push(ringG);
  }
  for (const x of [-33, -11, 11, 33]) stone.push(boxMinMax(x - 1.1, x + 1.1, wallBottom, wallTop - 0.9, SITE.wallZ, SITE.wallZ + 0.9));

  // escaliers latéraux du square (le long des pelouses)
  const n = 50;
  const lawnLen = SITE.lawnEndZ - SITE.wallZ;
  const rise = (SITE.lawnTop - SITE.lawnBottom) / n;
  const run = lawnLen / n;
  for (const s of [-1, 1]) {
    for (let i = 0; i < n; i++) {
      const top = SITE.lawnTop - rise * (i + 1) + 0.15;
      stone.push(boxMinMax(s * 38.5 - 3, s * 38.5 + 3, top - 1.4, top, SITE.wallZ + i * run, SITE.wallZ + (i + 1) * run));
    }
    // murets en pente de part et d'autre
    const slope = Math.atan2(SITE.lawnTop - SITE.lawnBottom, lawnLen);
    for (const off of [-3.6, 3.6]) {
      const wall = new THREE.BoxGeometry(0.9, 1.3, Math.hypot(lawnLen, SITE.lawnTop - SITE.lawnBottom));
      wall.rotateX(slope);
      wall.translate(s * 38.5 + off, (SITE.lawnTop + SITE.lawnBottom) / 2 + 0.5, SITE.wallZ + lawnLen / 2);
      stone.push(wall);
    }
  }

  // ifs taillés en cône le long des pelouses
  for (let z = SITE.wallZ + 8; z < SITE.lawnEndZ - 4; z += 12) {
    for (const x of [-33.5, 33.5]) {
      const y = heightAt(x, z);
      hedges.push(cyl(0.05, 1.5, 3.6, x, y, z, 10));
    }
  }
  for (const x of [-44, -30, 30, 44]) hedges.push(cyl(0.05, 1.4, 3.2, x, SITE.terraceLevel, SITE.stairsEnd + 4, 10));

  // lampadaires du parvis et de la terrasse
  const lampSpots = [];
  for (const x of [-30, -22, 22, 30]) lampSpots.push([x, 0, SITE.parvisEnd - 1.6]);
  for (const x of [-40, -26, 26, 40]) lampSpots.push([x, SITE.terraceLevel, SITE.wallZ - 2]);
  for (const [x, y, z] of lampSpots) {
    iron.push(cyl(0.09, 0.14, 4.2, x, y, z, 6));
    iron.push(cyl(0.32, 0.22, 0.25, x, y + 4.2, z, 6));
    lamps.push(cyl(0.26, 0.2, 0.6, x, y + 4.45, z, 8));
    iron.push(cyl(0.02, 0.34, 0.35, x, y + 5.05, z, 6));
  }

  // balustrades (plans découpés en transparence)
  const addBal = (x0, z0, x1, z1, y) => {
    const len = Math.hypot(x1 - x0, z1 - z0);
    const g = new THREE.PlaneGeometry(len, 1.1);
    const uv = g.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, uv.getX(i) * (len / 2.4));
    g.rotateY(-Math.atan2(z1 - z0, x1 - x0));
    g.translate((x0 + x1) / 2, y + 0.55, (z0 + z1) / 2);
    balustrades.push(g);
  };
  addBal(-40, SITE.parvisEnd - 0.3, -21, SITE.parvisEnd - 0.3, 0.05);
  addBal(21, SITE.parvisEnd - 0.3, 40, SITE.parvisEnd - 0.3, 0.05);
  addBal(-40, 24, -40, SITE.parvisEnd - 0.3, 0.05);
  addBal(40, 24, 40, SITE.parvisEnd - 0.3, 0.05);
  addBal(-48, SITE.wallZ - 0.2, -42, SITE.wallZ - 0.2, SITE.terraceLevel);
  addBal(-35, SITE.wallZ - 0.2, 35, SITE.wallZ - 0.2, SITE.terraceLevel);
  addBal(42, SITE.wallZ - 0.2, 48, SITE.wallZ - 0.2, SITE.terraceLevel);

  const add = (geos, mat, cast = true) => {
    const m = new THREE.Mesh(merge(geos), mat);
    m.castShadow = cast;
    m.receiveShadow = true;
    group.add(m);
  };
  add(stone, M.stone);
  add(paving, M.paving, false);
  add(shade, M.recess, false);
  add(hedges, M.hedge);
  add(iron, M.iron);
  add(lamps, M.lampGlass, false);
  add(balustrades, M.balustrade, false);
  return group;
}
