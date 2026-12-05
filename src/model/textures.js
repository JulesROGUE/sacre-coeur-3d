import * as THREE from 'three';

// Textures générées en code (CanvasTexture) : aucune image téléchargée.

function canvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')];
}

function toTexture(c, repeatX = 1, repeatY = 1, srgb = true) {
  const t = new THREE.CanvasTexture(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(repeatX, repeatY);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

const STONE = '#efeadf';

/** Assises « en écailles » de la pierre des coupoles. */
export function domeScalesTexture(repeatX = 6) {
  const [c, g] = canvas(256, 512);
  g.fillStyle = STONE;
  g.fillRect(0, 0, 256, 512);
  const rows = 28;
  const cols = 8;
  const rh = 512 / rows;
  const cw = 256 / cols;
  for (let r = 0; r < rows; r++) {
    const y = r * rh;
    g.fillStyle = r % 2 ? 'rgba(80,70,55,0.05)' : 'rgba(255,255,255,0.05)';
    g.fillRect(0, y, 256, rh);
    g.strokeStyle = 'rgba(110,100,85,0.38)';
    g.lineWidth = 1.4;
    const off = (r % 2) * (cw / 2);
    for (let k = -1; k <= cols; k++) {
      const x = k * cw + off;
      g.beginPath();
      g.arc(x + cw / 2, y, cw / 2, 0, Math.PI);
      g.stroke();
    }
    g.strokeStyle = 'rgba(110,100,85,0.22)';
    g.beginPath();
    g.moveTo(0, y + 0.5);
    g.lineTo(256, y + 0.5);
    g.stroke();
  }
  return toTexture(c, repeatX, 1);
}

function archPath(g, x, yTop, w, yBottom) {
  const r = w / 2;
  g.beginPath();
  g.moveTo(x, yBottom);
  g.lineTo(x, yTop + r);
  g.arc(x + r, yTop + r, r, Math.PI, 0);
  g.lineTo(x + w, yBottom);
  g.closePath();
}

/**
 * Bande d'ouvertures en plein cintre (tambours, galerie) : renvoie la texture de jour (baies sombres)
 * et la texture émissive de nuit (baies éclairées).
 */
export function openingsTextures({ w, h, openings, repeatX, courses = 6, pilasters = false }) {
  const [c, g] = canvas(w, h);
  const [ce, ge] = canvas(w, h);
  g.fillStyle = STONE;
  g.fillRect(0, 0, w, h);
  ge.fillStyle = '#000';
  ge.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(120,110,95,0.18)';
  g.lineWidth = 1;
  for (let i = 1; i < courses; i++) {
    const y = (i * h) / courses + 0.5;
    g.beginPath();
    g.moveTo(0, y);
    g.lineTo(w, y);
    g.stroke();
  }
  if (pilasters) {
    g.fillStyle = 'rgba(90,80,65,0.10)';
    g.fillRect(0, 0, w * 0.06, h);
    g.fillRect(w * 0.94, 0, w * 0.06, h);
  }
  for (const o of openings) {
    const x = o.x * w;
    const ow = o.w * w;
    const top = o.top * h;
    const bottom = o.bottom * h;
    // encadrement
    g.fillStyle = 'rgba(120,108,90,0.25)';
    archPath(g, x - ow * 0.18, top - ow * 0.18, ow * 1.36, bottom + 2);
    g.fill();
    g.fillStyle = '#2e3038';
    archPath(g, x, top, ow, bottom);
    g.fill();
    ge.fillStyle = '#ffc677';
    archPath(ge, x, top, ow, bottom);
    ge.fill();
  }
  return { map: toTexture(c, repeatX, 1), emissiveMap: toTexture(ce, repeatX, 1) };
}

/** Façades des immeubles parisiens (fenêtres régulières) + fenêtres éclairées la nuit. */
export function cityTextures() {
  const [c, g] = canvas(128, 128);
  const [ce, ge] = canvas(128, 128);
  g.fillStyle = '#e6dcc6';
  g.fillRect(0, 0, 128, 128);
  ge.fillStyle = '#000';
  ge.fillRect(0, 0, 128, 128);
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 5; col++) {
      const x = 8 + col * 24;
      const y = 8 + row * 24;
      g.fillStyle = '#4a4f5a';
      g.fillRect(x, y, 11, 15);
      if (rand() < 0.45) {
        ge.fillStyle = rand() < 0.5 ? '#ffcf87' : '#ffb560';
        ge.fillRect(x, y, 11, 15);
      }
    }
    g.fillStyle = 'rgba(70,60,50,0.25)';
    g.fillRect(0, 24 + row * 24, 128, 2);
  }
  return { map: toTexture(c), emissiveMap: toTexture(ce) };
}

/** Balustrade (balustres découpés en transparence). Une tuile = 2,4 m. */
export function balustradeTexture() {
  const [c, g] = canvas(256, 64);
  g.clearRect(0, 0, 256, 64);
  g.fillStyle = '#ebe5d8';
  g.fillRect(0, 0, 256, 9);
  g.fillRect(0, 56, 256, 8);
  const n = 10;
  for (let i = 0; i < n; i++) {
    const cx = (i + 0.5) * (256 / n);
    g.beginPath();
    g.moveTo(cx - 4, 9);
    g.quadraticCurveTo(cx - 10, 24, cx - 6, 34);
    g.quadraticCurveTo(cx - 11, 46, cx - 7, 56);
    g.lineTo(cx + 7, 56);
    g.quadraticCurveTo(cx + 11, 46, cx + 6, 34);
    g.quadraticCurveTo(cx + 10, 24, cx + 4, 9);
    g.closePath();
    g.fill();
  }
  const t = toTexture(c, 1, 1);
  t.wrapT = THREE.ClampToEdgeWrapping;
  return t;
}

/** Dallage du parvis. */
export function pavingTexture() {
  const [c, g] = canvas(256, 256);
  g.fillStyle = '#d3ccbe';
  g.fillRect(0, 0, 256, 256);
  let seed = 3;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < 8; y++) {
    for (let x = 0; x < 8; x++) {
      const v = Math.floor(200 + rand() * 18);
      g.fillStyle = `rgb(${v + 6},${v},${v - 12})`;
      g.fillRect(x * 32 + 1, y * 32 + 1, 30, 30);
    }
  }
  return toTexture(c, 1, 1);
}
