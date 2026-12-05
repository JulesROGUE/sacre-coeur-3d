import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const KEEP = ['position', 'normal', 'uv'];

/** Rend une géométrie compatible avec les autres avant fusion. */
export function prep(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo;
  for (const name of Object.keys(g.attributes)) {
    if (!KEEP.includes(name)) g.deleteAttribute(name);
  }
  if (!g.attributes.normal) g.computeVertexNormals();
  if (!g.attributes.uv) {
    g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(g.attributes.position.count * 2), 2));
  }
  g.morphAttributes = {};
  g.clearGroups();
  return g;
}

/** Fusionne une liste de géométries en une seule (un seul draw call). */
export function merge(list) {
  const geo = mergeGeometries(list.map(prep), false);
  if (!geo) throw new Error('Fusion des géométries impossible');
  geo.computeBoundingSphere();
  return geo;
}

/** Boîte posée sur y (largeur x, hauteur y, profondeur z), tournée autour de Y. */
export function box(w, h, d, x = 0, y = 0, z = 0, ry = 0) {
  const g = new THREE.BoxGeometry(w, h, d);
  g.translate(0, h / 2, 0);
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}

/** Boîte définie par ses bornes. */
export function boxMinMax(x0, x1, y0, y1, z0, z1) {
  return box(x1 - x0, y1 - y0, z1 - z0, (x0 + x1) / 2, y0, (z0 + z1) / 2);
}

/** Cylindre posé sur y. */
export function cyl(rTop, rBottom, h, x = 0, y = 0, z = 0, seg = 32, open = false, thetaStart = 0, thetaLength = Math.PI * 2) {
  const g = new THREE.CylinderGeometry(rTop, rBottom, h, seg, 1, open, thetaStart, thetaLength);
  g.translate(x, y + h / 2, z);
  return g;
}

/** Appelle fn(x, z, angle) pour count positions régulières sur un cercle. */
export function ring(count, radius, fn, offset = 0) {
  for (let i = 0; i < count; i++) {
    const a = ((i + offset) / count) * Math.PI * 2;
    fn(Math.sin(a) * radius, Math.cos(a) * radius, a, i);
  }
}

// Profil « en œuf » des coupoles, relevé sur la photo de face (r/R, h/H)
const EGG = [
  [1.0, 0.0],
  [1.02, 0.06],
  [1.03, 0.12],
  [1.01, 0.22],
  [0.96, 0.34],
  [0.88, 0.46],
  [0.78, 0.58],
  [0.66, 0.7],
  [0.52, 0.81],
  [0.39, 0.9],
  [0.31, 0.96],
  [0.28, 1.0],
];

/** Coupole de révolution (LatheGeometry) : rayon R à la naissance, hauteur H. */
export function domeGeo(R, H, x, y, z, seg = 48, topR = null) {
  const pts = EGG.map(([r, t]) => new THREE.Vector2(r * R, t * H));
  if (topR !== null) pts[pts.length - 1].x = topR;
  pts.push(new THREE.Vector2(0.001, H));
  const g = new THREE.LatheGeometry(pts, seg);
  g.translate(x, y, z);
  return g;
}

/** Forme d'une baie en plein cintre (largeur w, hauteur totale h). */
export function archShape(w, h) {
  const r = w / 2;
  const s = new THREE.Shape();
  s.moveTo(-r, 0);
  s.lineTo(r, 0);
  s.lineTo(r, h - r);
  s.absarc(0, h - r, r, 0, Math.PI, false);
  s.lineTo(-r, 0);
  return s;
}

/** Baie plate tournée vers +z (puis rotation ry autour de Y). */
export function archPlane(w, h, x, y, z, ry = 0, curveSeg = 8) {
  const g = new THREE.ShapeGeometry(archShape(w, h), curveSeg);
  if (ry) g.rotateY(ry);
  g.translate(x, y, z);
  return g;
}

/** Trou en plein cintre pour une Shape. */
export function archHole(cx, y0, w, h) {
  const r = w / 2;
  const p = new THREE.Path();
  p.moveTo(cx - r, y0);
  p.lineTo(cx + r, y0);
  p.lineTo(cx + r, y0 + h - r);
  p.absarc(cx, y0 + h - r, r, 0, Math.PI, false);
  p.lineTo(cx - r, y0);
  return p;
}

/** Prisme triangulaire (toit ou pignon) : base w, hauteur h, extrudé selon +z sur depth. */
export function gablePrism(w, h, depth, x, y, z) {
  const s = new THREE.Shape();
  s.moveTo(-w / 2, 0);
  s.lineTo(w / 2, 0);
  s.lineTo(0, h);
  s.lineTo(-w / 2, 0);
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false });
  g.translate(x, y, z);
  return g;
}

/** Même prisme orienté selon l'axe x (de x0 vers x0 + depth). */
export function gablePrismX(w, h, depth, x0, y, zc) {
  const g = gablePrism(w, h, depth, 0, 0, 0);
  g.rotateY(Math.PI / 2); // z → x
  g.translate(x0, y, zc);
  return g;
}

/** Mur percé (Shape avec trous) extrudé selon +z. */
export function wallWithHoles(x0, x1, y0, y1, holes, depth) {
  const s = new THREE.Shape();
  s.moveTo(x0, y0);
  s.lineTo(x1, y0);
  s.lineTo(x1, y1);
  s.lineTo(x0, y1);
  s.lineTo(x0, y0);
  holes.forEach((h) => s.holes.push(h));
  return new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: false, curveSegments: 10 });
}

/** Petite croix sommitale. */
export function crossGeo(x, y, z, h, scale = 1) {
  const t = 0.3 * scale;
  return [box(t, h, t, x, y, z), box(h * 0.55, t, t, x, y + h * 0.62, z)];
}

/** Générateur pseudo-aléatoire déterministe (mêmes arbres et maisons à chaque lancement). */
export function rng(seed = 1) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
