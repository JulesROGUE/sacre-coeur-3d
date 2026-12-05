import * as THREE from 'three';
import { heightAt, zoneAt, plateauDistance } from './terrain.js';
import { SITE } from '../model/dimensions.js';
import { cityTextures } from '../model/textures.js';
import { rng } from '../model/helpers.js';

const ZONE_COLORS = {
  lawn: new THREE.Color('#6aa24a'),
  garden: new THREE.Color('#4e8a3f'),
  paved: new THREE.Color('#cfc7b8'),
  city: new THREE.Color('#9c968c'),
};

/** Coordonnées de grille plus serrées autour de la basilique et du square. */
function axis(dense0, dense1, step, mid, far, extent) {
  const v = new Set();
  for (let t = dense0; t <= dense1 + 1e-6; t += step) v.add(+t.toFixed(3));
  for (let t = dense1 + mid; t < 340; t += mid) v.add(t);
  for (let t = dense0 - mid; t > -340; t -= mid) v.add(t);
  for (let t = 340; t <= extent; t += far) v.add(t);
  for (let t = -340; t >= -extent; t -= far) v.add(t);
  return [...v].sort((a, b) => a - b);
}

function buildTerrain() {
  const xs = axis(-100, 100, 2.5, 8, 40, 1500);
  const zs = axis(-130, 185, 2.5, 8, 40, 1500);
  const nx = xs.length;
  const nz = zs.length;
  const pos = new Float32Array(nx * nz * 3);
  const col = new Float32Array(nx * nz * 3);
  const rand = rng(11);
  const c = new THREE.Color();
  let p = 0;
  for (let j = 0; j < nz; j++) {
    for (let i = 0; i < nx; i++) {
      const x = xs[i];
      const z = zs[j];
      pos[p] = x;
      pos[p + 1] = heightAt(x, z);
      pos[p + 2] = z;
      c.copy(ZONE_COLORS[zoneAt(x, z)]);
      const n = (rand() - 0.5) * 0.06;
      col[p] = Math.max(0, c.r + n);
      col[p + 1] = Math.max(0, c.g + n);
      col[p + 2] = Math.max(0, c.b + n);
      p += 3;
    }
  }
  const idx = [];
  for (let j = 0; j < nz - 1; j++) {
    for (let i = 0; i < nx - 1; i++) {
      const a = j * nx + i;
      const b = a + 1;
      const d = a + nx;
      const e = d + 1;
      idx.push(a, d, b, b, d, e);
    }
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1 });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.receiveShadow = true;
  mesh.name = 'terrain';
  return mesh;
}

function treeSpots() {
  const rand = rng(5);
  const spots = [];
  const tryAdd = (x, z, s) => {
    if (Math.abs(x) < 50 && z > SITE.parvisEnd - 6 && z < SITE.lawnEndZ + 10) return;
    if (Math.abs(x) < 46 && z > -82 && z < SITE.parvisEnd) return;
    if (Math.hypot(x + 84, z - 84) < 34 || (x < -40 && x > -80 && z > 40 && z < 84)) return; // dégagement du point de vue trois-quarts
    spots.push([x, z, s]);
  };
  for (let i = 0; i < 70; i++) {
    const side = rand() < 0.5 ? -1 : 1;
    tryAdd(side * (52 + rand() * 45), SITE.parvisEnd + rand() * 135, 3.6 + rand() * 2.6);
  }
  for (let i = 0; i < 50; i++) {
    const side = rand() < 0.5 ? -1 : 1;
    tryAdd(side * (48 + rand() * 30), -95 + rand() * 150, 3.2 + rand() * 2.4);
  }
  // ceinture de jardins autour du sommet
  for (let i = 0; i < 160; i++) {
    const x = (rand() - 0.5) * 300;
    const z = -160 + rand() * 330;
    const d = plateauDistance(x, z);
    if (d > 2 && d < 46) tryAdd(x, z, 3.4 + rand() * 2.6);
  }
  return spots;
}

function buildTrees() {
  const spots = treeSpots();
  const crownGeo = new THREE.IcosahedronGeometry(1, 1);
  const trunkGeo = new THREE.CylinderGeometry(0.22, 0.32, 1, 6);
  trunkGeo.translate(0, 0.5, 0);
  const crowns = new THREE.InstancedMesh(crownGeo, new THREE.MeshStandardMaterial({ color: 0x4f8a3c, roughness: 0.95, flatShading: true }), spots.length);
  const trunks = new THREE.InstancedMesh(trunkGeo, new THREE.MeshStandardMaterial({ color: 0x5b4636, roughness: 1 }), spots.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const color = new THREE.Color();
  const rand = rng(9);
  spots.forEach(([x, z, s], i) => {
    const y = heightAt(x, z);
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(s * 0.4, s * 1.3, s * 0.4));
    trunks.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, y + s * 1.9, z), q, new THREE.Vector3(s, s * 1.15, s));
    crowns.setMatrixAt(i, m);
    color.setHSL(0.27 + rand() * 0.06, 0.38 + rand() * 0.15, 0.3 + rand() * 0.1);
    crowns.setColorAt(i, color);
  });
  crowns.castShadow = true;
  crowns.receiveShadow = true;
  trunks.castShadow = true;
  const g = new THREE.Group();
  g.add(crowns, trunks);
  return g;
}

/** Paris en contrebas : immeubles à toits de zinc (instanciés). */
function buildCity() {
  const rand = rng(21);
  const items = [];
  for (let x = -820; x <= 820; x += 30) {
    for (let z = -820; z <= 820; z += 30) {
      const jx = x + (rand() - 0.5) * 10;
      const jz = z + (rand() - 0.5) * 10;
      const r = Math.hypot(jx, jz);
      if (r > 840) continue;
      const d = plateauDistance(jx, jz);
      if (d < 52) continue; // sommet de la butte et ses jardins
      if (Math.abs(jx) < 112 && jz > SITE.parvisEnd - 8 && jz < SITE.lawnEndZ + 45) continue; // square Louise-Michel
      if (rand() < (d < 160 ? 0.3 : 0.14)) continue;
      const small = d < 160; // maisons de la butte, plus basses que les immeubles haussmanniens
      items.push([
        jx,
        jz,
        (small ? 11 : 15) + rand() * 9,
        (small ? 11 : 15) + rand() * 9,
        (small ? 8 : 13) + rand() * (small ? 6 : 9),
        rand() * 0.4 - 0.2,
      ]);
    }
  }
  const tex = cityTextures();
  const wallMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex.map,
    emissive: 0xffffff,
    emissiveMap: tex.emissiveMap,
    emissiveIntensity: 0,
    roughness: 0.95,
  });
  const roofMat = new THREE.MeshStandardMaterial({ color: 0x7d8792, roughness: 0.7, metalness: 0.25 });
  const wallGeo = new THREE.BoxGeometry(1, 1, 1);
  wallGeo.translate(0, 0.5, 0);
  const roofGeo = new THREE.CylinderGeometry(0.42, 0.72, 1, 4, 1);
  roofGeo.rotateY(Math.PI / 4);
  roofGeo.translate(0, 0.5, 0);
  const walls = new THREE.InstancedMesh(wallGeo, wallMat, items.length);
  const roofs = new THREE.InstancedMesh(roofGeo, roofMat, items.length);
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const up = new THREE.Vector3(0, 1, 0);
  items.forEach(([x, z, w, d, h, rot], i) => {
    const y = heightAt(x, z) - 2;
    q.setFromAxisAngle(up, rot);
    m.compose(new THREE.Vector3(x, y, z), q, new THREE.Vector3(w, h + 2, d));
    walls.setMatrixAt(i, m);
    m.compose(new THREE.Vector3(x, y + h + 2, z), q, new THREE.Vector3(w * 1.02, 3.2, d * 1.02));
    roofs.setMatrixAt(i, m);
  });
  walls.receiveShadow = true;
  roofs.receiveShadow = true;
  const g = new THREE.Group();
  g.add(walls, roofs);
  g.userData.setNight = (n) => {
    wallMat.emissiveIntensity = n ? 1.1 : 0;
    wallMat.color.set(n ? 0x9aa0b0 : 0xffffff);
  };
  return g;
}

export function createGround() {
  const group = new THREE.Group();
  group.name = 'sol';
  const city = buildCity();
  group.add(buildTerrain(), buildTrees(), city);
  return {
    group,
    setNight(n) {
      city.userData.setNight(n);
    },
  };
}
