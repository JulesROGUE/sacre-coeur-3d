import * as THREE from 'three';
import { BODY, PORCH } from './dimensions.js';
import { box, boxMinMax, cyl, domeGeo, merge, archPlane, archHole, gablePrism, wallWithHoles } from './helpers.js';

/**
 * Façade sud : portique à trois arcades, portes de bronze, trois baies, petite arcature,
 * pignon et niche du Christ, tourelles d'angle et statues équestres (Saint Louis, Jeanne d'Arc).
 */
export function buildFacade(M) {
  const B = BODY;
  const P = PORCH;
  const a = B.armHalf;
  const front = B.frontArmEnd;
  const group = new THREE.Group();
  group.name = 'facade';
  const stone = [];
  const glass = [];
  const doors = [];
  const bronze = [];

  // ---- Portique : mur percé de trois arcades + côtés percés d'une arcade
  const holes = P.arches.map((x) => archHole(x, 0.3, P.archW, P.archH));
  const porchFront = wallWithHoles(-a, a, 0, B.porchH, holes, 1.4);
  porchFront.translate(0, 0, B.porchEnd - 1.4);
  stone.push(porchFront);
  for (const s of [-1, 1]) {
    const side = wallWithHoles(front, B.porchEnd - 1.4, 0, B.porchH, [archHole((front + B.porchEnd - 1.4) / 2, 0.3, 3.6, 6.2)], 1.2);
    side.rotateY(-Math.PI / 2); // forme (x→z), extrusion vers -x
    side.translate(s > 0 ? a : -a + 1.2, 0, 0);
    stone.push(side);
  }
  // sol, plafond, entablement (bandeau de l'inscription) et attique
  stone.push(boxMinMax(-a, a, 0, 0.3, front, B.porchEnd));
  stone.push(boxMinMax(-a - 0.3, a + 0.3, B.porchH, B.porchH + 0.9, front, B.porchEnd + 0.35));
  stone.push(boxMinMax(-a, a, B.porchH + 0.9, B.porchH + 1.8, B.porchEnd - 0.6, B.porchEnd));
  // colonnettes jumelées contre les piles
  for (const x of [-9.4, -4.3, 4.3, 9.4]) {
    stone.push(cyl(0.28, 0.3, 4.9, x, 0.3, B.porchEnd + 0.2, 10));
  }
  // portes de bronze sous le portique
  for (const x of P.arches) doors.push(archPlane(3.4, 5.6, x, 0.3, front + 0.06));

  // ---- Piles d'angle (supports des statues) et tourelles
  for (const s of [-1, 1]) {
    const x0 = s > 0 ? a : -a - 4.6;
    stone.push(boxMinMax(x0, x0 + 4.6, 0, P.statueTop, front - 4.2, B.porchEnd));
    stone.push(boxMinMax(x0 - 0.25, x0 + 4.85, P.statueTop, P.statueTop + 0.6, front - 4.4, B.porchEnd + 0.25));
    const cx = x0 + 2.3;
    // fût de la tourelle
    stone.push(boxMinMax(cx - 2.1, cx + 2.1, P.statueTop, 30.6, front - 4.0, front));
    stone.push(boxMinMax(cx - 2.35, cx + 2.35, 20.2, 20.7, front - 4.2, front + 0.2));
    stone.push(boxMinMax(cx - 2.35, cx + 2.35, 30.2, 30.8, front - 4.2, front + 0.2));
    stone.push(cyl(2.0, 2.1, 1.8, cx, 30.8, front - 2.0, 8));
    stone.push(domeGeo(2.0, 3.2, cx, 32.6, front - 2.0, 16, 0.25));
    stone.push(cyl(0.05, 0.28, 1.6, cx, 35.8, front - 2.0, 6));
    glass.push(archPlane(1.2, 3.4, cx, 13.4, front + 0.05));
    glass.push(archPlane(1.2, 3.6, cx, 22.6, front + 0.05));
    // statue équestre (Saint Louis à l'ouest, Jeanne d'Arc à l'est)
    bronze.push(...equestrian(cx, P.statueTop + 0.6, B.porchEnd - 2.6, s < 0 ? 'sword' : 'banner'));
  }

  // ---- Façade de la nef : bandeaux, baies, arcature, pignon
  stone.push(boxMinMax(-a - 0.2, a + 0.2, 10.4, 11.0, front - 0.2, front + 0.5));
  stone.push(boxMinMax(-a - 0.2, a + 0.2, 20.6, 21.1, front - 0.2, front + 0.4));
  stone.push(boxMinMax(-a - 0.4, a + 0.4, 24.2, 25.2, front - 0.3, front + 0.7));
  glass.push(archPlane(2.6, 7.6, 0, 11.8, front + 0.05));
  glass.push(archPlane(1.9, 5.6, -6.85, 12.4, front + 0.05));
  glass.push(archPlane(1.9, 5.6, 6.85, 12.4, front + 0.05));
  for (const x of [-1.85, 1.85, -5.0, -8.7, 5.0, 8.7]) stone.push(cyl(0.24, 0.24, 7.0, x, 11.6, front + 0.3, 8));
  for (const x of [-6.85, 0, 6.85]) {
    const arc = new THREE.TorusGeometry(x === 0 ? 1.75 : 1.4, 0.22, 6, 14, Math.PI);
    arc.translate(x, x === 0 ? 18.1 : 17.05, front + 0.25);
    stone.push(arc);
  }
  for (let i = 0; i < 9; i++) glass.push(archPlane(0.95, 1.9, -8 + i * 2, 21.6, front + 0.05));

  // pignon et rampants
  const gH = B.gableTop - 25.2;
  stone.push(gablePrism(23.6, gH, 3.0, 0, 25.2, front - 2.6));
  const L = Math.hypot(11.8, gH);
  const ang = Math.atan2(gH, 11.8);
  for (const s of [-1, 1]) {
    const coping = new THREE.BoxGeometry(L + 0.6, 0.7, 3.5);
    coping.rotateZ(s * -ang);
    coping.translate(s * 5.9, 25.2 + gH / 2 + 0.3, front - 1.0);
    stone.push(coping);
  }
  stone.push(box(1.1, 1.6, 1.1, 0, B.gableTop - 0.2, front - 1.0));
  // niche du Christ (5 m) et statue
  const niche = archPlane(3.8, 8.6, 0, 26.0, front + 0.45);
  const statue = christ(0, 26.4, front + 0.9);

  const stoneMesh = new THREE.Mesh(merge([...stone, ...statue]), M.stone);
  stoneMesh.castShadow = true;
  stoneMesh.receiveShadow = true;
  const nicheMesh = new THREE.Mesh(merge([niche]), M.stoneShade);
  const glassMesh = new THREE.Mesh(merge(glass), M.glass);
  const doorMesh = new THREE.Mesh(merge(doors), M.door);
  const bronzeMesh = new THREE.Mesh(merge(bronze), M.bronze);
  bronzeMesh.castShadow = true;
  group.add(stoneMesh, nicheMesh, glassMesh, doorMesh, bronzeMesh);
  return group;
}

/** Christ bénissant, très simplifié. */
function christ(x, y, z) {
  const g = [];
  g.push(cyl(0.62, 1.0, 3.6, x, y, z, 12));
  g.push(cyl(0.55, 0.62, 0.9, x, y + 3.6, z, 12));
  const head = new THREE.SphereGeometry(0.4, 12, 8);
  head.translate(x, y + 4.85, z);
  g.push(head);
  for (const s of [-1, 1]) {
    const arm = new THREE.BoxGeometry(0.34, 1.7, 0.34);
    arm.rotateZ(s * 0.75);
    arm.translate(x + s * 0.95, y + 3.7, z + 0.15);
    g.push(arm);
  }
  return g;
}

/** Statue équestre stylisée (cheval, cavalier, épée ou étendard). */
function equestrian(x, y, z, attribute) {
  const g = [];
  const k = 1.25;
  const add = (geo) => {
    geo.scale(k, k, k);
    geo.translate(x, y, z);
    g.push(geo);
  };
  const body = new THREE.CapsuleGeometry(0.62, 1.7, 4, 10);
  body.rotateX(Math.PI / 2);
  body.translate(0, 2.25, 0);
  add(body);
  for (const [lx, lz] of [[-0.35, 0.85], [0.35, 0.85], [-0.35, -0.85], [0.35, -0.85]]) {
    add(new THREE.BoxGeometry(0.24, 1.75, 0.26).translate(lx, 0.9, lz));
  }
  const neck = new THREE.BoxGeometry(0.45, 1.3, 0.55);
  neck.rotateX(0.55);
  neck.translate(0, 3.0, 1.35);
  add(neck);
  const head = new THREE.BoxGeometry(0.38, 0.42, 0.95);
  head.rotateX(0.35);
  head.translate(0, 3.55, 1.85);
  add(head);
  const tail = new THREE.CylinderGeometry(0.08, 0.16, 1.2, 6);
  tail.rotateX(-0.5);
  tail.translate(0, 1.95, -1.6);
  add(tail);
  // cavalier
  add(new THREE.CylinderGeometry(0.3, 0.38, 1.2, 8).translate(0, 3.35, -0.05));
  add(new THREE.SphereGeometry(0.24, 10, 8).translate(0, 4.2, -0.05));
  for (const s of [-1, 1]) add(new THREE.BoxGeometry(0.18, 0.9, 0.2).translate(s * 0.42, 2.6, 0.05));
  if (attribute === 'sword') {
    const arm = new THREE.BoxGeometry(0.16, 1.0, 0.16);
    arm.rotateZ(-0.5);
    arm.translate(0.55, 4.0, 0);
    add(arm);
    add(new THREE.BoxGeometry(0.08, 1.5, 0.08).translate(0.82, 5.0, 0));
  } else {
    add(new THREE.CylinderGeometry(0.05, 0.05, 3.4, 6).translate(-0.5, 4.2, 0.2));
    add(new THREE.BoxGeometry(0.05, 0.8, 1.1).translate(-0.5, 5.4, 0.75));
  }
  return g;
}
