import * as THREE from 'three';
import { BODY } from './dimensions.js';
import { boxMinMax, cyl, merge, archPlane, gablePrism, gablePrismX, domeGeo } from './helpers.js';

/**
 * Corps de la basilique d'après le plan des toitures : croix grecque inscrite dans un carré,
 * bas-côtés, bras du transept et du chœur, abside et chevet semi-circulaire.
 */
export function buildBody(M) {
  const B = BODY;
  const group = new THREE.Group();
  group.name = 'corps';
  const stone = [];
  const glass = [];
  const a = B.armHalf;

  // soubassement
  stone.push(boxMinMax(-B.aisleA.x - 0.6, B.aisleA.x + 0.6, 0, 1.4, B.aisleA.z0 - 0.6, B.aisleA.z1 + 0.6));
  stone.push(boxMinMax(-B.aisleB.x - 0.6, B.aisleB.x + 0.6, 0, 1.4, B.aisleB.z0 - 0.6, B.aisleB.z1 + 0.6));

  // bas-côtés (deux rectangles emboîtés du plan) et leurs corniches
  for (const r of [B.aisleA, B.aisleB]) {
    stone.push(boxMinMax(-r.x, r.x, 0, B.aisleH, r.z0, r.z1));
    stone.push(boxMinMax(-r.x - 0.5, r.x + 0.5, B.aisleH - 0.9, B.aisleH, r.z0 - 0.5, r.z1 + 0.5));
    stone.push(boxMinMax(-r.x + 0.2, r.x - 0.2, B.aisleH, B.aisleH + 1.1, r.z0 + 0.2, r.z1 - 0.2));
  }
  // cordon intermédiaire
  stone.push(boxMinMax(-B.aisleA.x - 0.25, B.aisleA.x + 0.25, 8.6, 9.1, B.aisleA.z0 - 0.25, B.aisleA.z1 + 0.25));

  // croisée et bras de la croix
  stone.push(boxMinMax(-a, a, 0, 25, -a, 11.6)); // croisée
  stone.push(boxMinMax(-a, a, 0, B.armH, 11.6, B.frontArmEnd)); // bras avant (nef)
  stone.push(gablePrism(2 * a, 7.5, B.frontArmEnd - 3 - 11.6, 0, B.armH, 11.6)); // toit de la nef
  stone.push(boxMinMax(-a, a, 0, B.sideArmH, B.apseZ, -a)); // chœur
  stone.push(gablePrism(2 * a, 5.5, -B.apseZ - a, 0, B.sideArmH, B.apseZ));
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? a : -B.transeptEnd;
    stone.push(boxMinMax(x0, x0 + (B.transeptEnd - a), 0, B.sideArmH, -a, 11.6)); // bras du transept
    stone.push(gablePrismX(22, 3.2, B.transeptEnd - a - 0.6, x0 + 0.3, B.sideArmH, 0.1));
    // corniche, parapet et clochetons d'angle du bras
    stone.push(boxMinMax(x0 - 0.4, x0 + (B.transeptEnd - a) + 0.4, B.sideArmH - 0.8, B.sideArmH, -a - 0.4, 12));
    const xe = s * (B.transeptEnd - 0.2);
    stone.push(boxMinMax(Math.min(xe, s * (B.transeptEnd - 0.9)), Math.max(xe, s * (B.transeptEnd - 0.9)), B.sideArmH, B.sideArmH + 1.6, -a, 11.6));
    for (const zc of [-a + 0.9, 11.6 - 0.9]) {
      stone.push(cyl(1.1, 1.2, 5.2, xe - s * 0.9, B.sideArmH, zc, 8));
      stone.push(domeGeo(1.15, 2.6, xe - s * 0.9, B.sideArmH + 5.2, zc, 12, 0.14));
    }
    // baies du transept (face est / ouest)
    for (const z of [-17.5, -6, 6, 18]) {
      glass.push(archPlane(2.3, 6.4, s * (B.aisleA.x + 0.04), 3.4, z, s > 0 ? Math.PI / 2 : -Math.PI / 2));
    }
    for (const z of [-5.2, 0.1, 5.4]) {
      glass.push(archPlane(1.8, 3.6, s * (B.transeptEnd + 0.04), 17.6, z, s > 0 ? Math.PI / 2 : -Math.PI / 2));
    }
    // clochetons d'angle sur la façade
    stone.push(cyl(1.0, 1.15, 7, s * 24.4, B.aisleH, 29.4, 8));
    stone.push(cyl(0.2, 1.05, 2.4, s * 24.4, B.aisleH + 7, 29.4, 8));
    // baies basses des bas-côtés, face sud
    glass.push(archPlane(1.6, 4.4, s * 28.0, 2.6, B.aisleA.z1 + 0.04));
  }

  // chevet : partie droite, demi-cercle des chapelles, toit conique
  stone.push(boxMinMax(-B.chevetR, B.chevetR, 0, B.chevetH, B.chevetZ, B.aisleA.z0));
  stone.push(cyl(B.chevetR, B.chevetR, B.chevetH, 0, 0, B.chevetZ, 48, false, Math.PI / 2, Math.PI));
  stone.push(cyl(B.chevetR + 0.5, B.chevetR + 0.5, 0.8, 0, B.chevetH - 0.8, B.chevetZ, 48, false, Math.PI / 2, Math.PI));
  stone.push(cyl(13, B.chevetR, 4.5, 0, B.chevetH, B.chevetZ, 48, false, Math.PI / 2, Math.PI));
  stone.push(boxMinMax(-B.chevetR, B.chevetR, B.chevetH, B.chevetH + 1.2, B.chevetZ, B.aisleA.z0));
  // abside haute et cul-de-four
  stone.push(cyl(B.apseR, B.apseR, B.sideArmH, 0, 0, B.apseZ, 40, false, Math.PI / 2, Math.PI));
  const half = new THREE.SphereGeometry(B.apseR, 32, 10, Math.PI, Math.PI, 0, Math.PI / 2);
  half.scale(1, 0.55, 1);
  half.translate(0, B.sideArmH, B.apseZ);
  stone.push(half);
  // baies du chevet et de l'abside
  for (let i = 0; i < 11; i++) {
    const ang = Math.PI / 2 + ((i + 0.5) / 11) * Math.PI;
    glass.push(
      archPlane(2.0, 6.0, Math.sin(ang) * (B.chevetR + 0.05), 3.6, B.chevetZ + Math.cos(ang) * (B.chevetR + 0.05), ang),
    );
  }
  for (let i = 0; i < 5; i++) {
    const ang = Math.PI / 2 + ((i + 0.5) / 5) * Math.PI;
    glass.push(archPlane(1.8, 4.6, Math.sin(ang) * (B.apseR + 0.05), 15.4, B.apseZ + Math.cos(ang) * (B.apseR + 0.05), ang));
  }

  const stoneMesh = new THREE.Mesh(merge(stone), M.stone);
  stoneMesh.castShadow = true;
  stoneMesh.receiveShadow = true;
  group.add(stoneMesh);
  group.add(new THREE.Mesh(merge(glass), M.glass));

  // roses sous les coupoles avant (face sud) : vitrail + remplage
  const roseGlass = [];
  const roseStone = [];
  for (const s of [-1, 1]) {
    const x = s * 18.45;
    const z = B.aisleB.z1 + 0.05;
    const disc = new THREE.CircleGeometry(2.35, 28);
    disc.translate(x, 12.3, z);
    roseGlass.push(disc);
    const frame = new THREE.TorusGeometry(2.5, 0.28, 6, 28);
    frame.translate(x, 12.3, z);
    roseStone.push(frame);
    for (let k = 0; k < 6; k++) {
      const spoke = new THREE.BoxGeometry(0.16, 4.7, 0.16);
      spoke.rotateZ((k / 6) * Math.PI);
      spoke.translate(x, 12.3, z + 0.08);
      roseStone.push(spoke);
    }
    const hub = new THREE.TorusGeometry(0.9, 0.12, 6, 18);
    hub.translate(x, 12.3, z + 0.08);
    roseStone.push(hub);
    // baies basses sous la rose
    roseGlass.push(archPlane(1.4, 3.6, x - 2.4, 3.0, z));
    roseGlass.push(archPlane(1.4, 3.6, x + 2.4, 3.0, z));
  }
  const rs = new THREE.Mesh(merge(roseStone), M.stone);
  rs.castShadow = true;
  group.add(rs, new THREE.Mesh(merge(roseGlass), M.glass));
  return group;
}
