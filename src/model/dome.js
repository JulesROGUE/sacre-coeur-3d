import * as THREE from 'three';
import { DOME } from './dimensions.js';
import { box, cyl, domeGeo, merge, ring, crossGeo } from './helpers.js';

/**
 * Grand dôme : tambour à 16 baies et contreforts, corniche à consoles, galerie à arcades,
 * coupole en œuf (Lathe), lanternon à 12 colonnettes, boule et croix à 83 m.
 */
export function buildCentralDome(M) {
  const D = DOME;
  const group = new THREE.Group();
  group.name = 'grand-dome';
  const stone = [];
  const glass = [];

  // socle du tambour (au-dessus des toits de la croisée)
  stone.push(cyl(D.drumR + 0.8, D.drumR + 1.2, 2.4, 0, D.drumBase - 2.4, 0, 48));
  // contreforts entre les baies
  ring(D.windows, D.drumR + 0.45, (x, z, a) => {
    stone.push(box(1.3, D.drumTop - D.drumBase, 1.4, x, D.drumBase, z, a));
  });
  // corniche à consoles (en encorbellement)
  stone.push(cyl(D.drumR + 0.9, D.drumR + 0.2, 1.6, 0, D.drumTop, 0, 48));
  stone.push(cyl(D.corniceR, D.corniceR, 1.5, 0, D.drumTop + 1.6, 0, 48));
  ring(48, D.corniceR - 0.2, (x, z, a) => stone.push(box(0.5, 0.7, 0.9, x, D.drumTop + 3.1, z, a)));
  stone.push(cyl(D.corniceR + 0.3, D.corniceR + 0.3, 0.6, 0, D.corniceTop - 0.6, 0, 48));
  // couronnement de la galerie
  stone.push(cyl(D.galleryR + 0.55, D.galleryR + 0.4, 0.9, 0, D.galleryTop - 0.6, 0, 48));
  // colonnes engagées de la galerie (une entre chaque groupe de trois arcades)
  ring(D.galleryBays, D.galleryR + 0.15, (x, z, a) => {
    stone.push(cyl(0.32, 0.32, D.galleryTop - D.corniceTop - 0.6, x, D.corniceTop, z, 8));
  });

  // coupole
  const dome = new THREE.Mesh(domeGeo(D.domeR, D.domeTop - D.galleryTop - 0.3, 0, D.galleryTop + 0.3, 0, 64, 3.2), M.domeStone);
  dome.castShadow = true;
  dome.receiveShadow = true;
  group.add(dome);

  // collier du lanternon
  stone.push(cyl(2.9, 3.4, D.collarTop - D.domeTop, 0, D.domeTop, 0, 32));
  stone.push(cyl(2.85, 2.85, 0.45, 0, D.collarTop, 0, 32));
  // colonnettes
  const colH = D.lanternTop - D.collarTop - 1.0;
  ring(12, 2.3, (x, z) => stone.push(cyl(0.2, 0.22, colH, x, D.collarTop + 0.45, z, 8)));
  glass.push(cyl(1.55, 1.55, colH, 0, D.collarTop + 0.45, 0, 16));
  stone.push(cyl(2.75, 2.6, 0.55, 0, D.lanternTop - 0.55, 0, 32));
  // petite coupole, boule et croix
  stone.push(domeGeo(2.5, D.lanternDomeTop - D.lanternTop, 0, D.lanternTop, 0, 24, 0.35));
  const ball = new THREE.SphereGeometry(0.45, 12, 8);
  ball.translate(0, D.lanternDomeTop + 0.35, 0);
  stone.push(ball);
  stone.push(...crossGeo(0, D.lanternDomeTop + 0.7, 0, D.crossTop - D.lanternDomeTop - 0.7, 1));

  const stoneMesh = new THREE.Mesh(merge(stone), M.stone);
  stoneMesh.castShadow = true;
  stoneMesh.receiveShadow = true;
  group.add(stoneMesh);

  // tambour à baies et galerie (textures générées, éclairées la nuit)
  const drum = new THREE.Mesh(cyl(D.drumR, D.drumR, D.drumTop - D.drumBase, 0, D.drumBase, 0, 64, true), M.drum);
  drum.castShadow = true;
  drum.receiveShadow = true;
  const gallery = new THREE.Mesh(
    cyl(D.galleryR, D.galleryR, D.galleryTop - D.corniceTop - 0.6, 0, D.corniceTop, 0, 64, true),
    M.gallery,
  );
  gallery.castShadow = true;
  gallery.receiveShadow = true;
  group.add(drum, gallery);

  const glassMesh = new THREE.Mesh(merge(glass), M.glass);
  group.add(glassMesh);
  return group;
}
