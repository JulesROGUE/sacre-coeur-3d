import * as THREE from 'three';
import { domeScalesTexture, openingsTextures, balustradeTexture, pavingTexture } from './textures.js';

/**
 * Matériaux de la basilique. Couleurs relevées sur les photos :
 * travertin de Château-Landon très blanc (légèrement chaud), bronzes à patine verte, portes de bronze sombre.
 */
export function createMaterials() {
  const stone = new THREE.MeshStandardMaterial({ color: 0xefeadf, roughness: 0.9, metalness: 0 });
  const stoneShade = new THREE.MeshStandardMaterial({ color: 0xb9b1a3, roughness: 0.95 });
  const recess = new THREE.MeshStandardMaterial({ color: 0x5f5a52, roughness: 1 });
  const domeStone = new THREE.MeshStandardMaterial({ color: 0xffffff, map: domeScalesTexture(8), roughness: 0.92 });
  const smallDomeStone = new THREE.MeshStandardMaterial({ color: 0xffffff, map: domeScalesTexture(5), roughness: 0.92 });

  const glass = new THREE.MeshStandardMaterial({
    color: 0x2b2f38,
    roughness: 0.5,
    emissive: 0xffc46b,
    emissiveIntensity: 0,
    side: THREE.DoubleSide,
  });
  const bronze = new THREE.MeshStandardMaterial({ color: 0x4f8a74, roughness: 0.55, metalness: 0.35 });
  const door = new THREE.MeshStandardMaterial({ color: 0x4e3526, roughness: 0.5, metalness: 0.45, side: THREE.DoubleSide });

  const banded = (opts) => {
    const t = openingsTextures(opts);
    return new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: t.map,
      emissive: 0xffffff,
      emissiveMap: t.emissiveMap,
      emissiveIntensity: 0,
      roughness: 0.9,
    });
  };

  // Tambour du grand dôme : 16 grandes baies
  const drum = banded({
    w: 128,
    h: 256,
    repeatX: 16,
    courses: 8,
    pilasters: true,
    openings: [{ x: 0.33, w: 0.34, top: 0.18, bottom: 0.86 }],
  });
  // Galerie : arcades groupées par trois
  const gallery = banded({
    w: 256,
    h: 128,
    repeatX: 16,
    courses: 3,
    openings: [
      { x: 0.19, w: 0.17, top: 0.16, bottom: 0.9 },
      { x: 0.415, w: 0.17, top: 0.16, bottom: 0.9 },
      { x: 0.64, w: 0.17, top: 0.16, bottom: 0.9 },
    ],
  });
  // Tambours des coupoles : baies géminées
  const smallDrum = banded({
    w: 128,
    h: 256,
    repeatX: 8,
    courses: 6,
    pilasters: true,
    openings: [
      { x: 0.22, w: 0.22, top: 0.22, bottom: 0.82 },
      { x: 0.56, w: 0.22, top: 0.22, bottom: 0.82 },
    ],
  });

  const balTex = balustradeTexture();
  const balustrade = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: balTex,
    alphaTest: 0.5,
    transparent: false,
    side: THREE.DoubleSide,
    roughness: 0.9,
  });

  const paving = new THREE.MeshStandardMaterial({ color: 0xffffff, map: pavingTexture(), roughness: 0.95 });
  const hedge = new THREE.MeshStandardMaterial({ color: 0x3f7a3a, roughness: 0.95 });
  const lampGlass = new THREE.MeshStandardMaterial({ color: 0xf4ead2, emissive: 0xffc36e, emissiveIntensity: 0 });
  const iron = new THREE.MeshStandardMaterial({ color: 0x24282c, roughness: 0.6, metalness: 0.5 });

  const glowing = [glass, drum, gallery, smallDrum, lampGlass];

  return {
    stone,
    stoneShade,
    recess,
    domeStone,
    smallDomeStone,
    glass,
    bronze,
    door,
    drum,
    gallery,
    smallDrum,
    balustrade,
    paving,
    hedge,
    lampGlass,
    iron,
    setNight(night) {
      for (const m of glowing) m.emissiveIntensity = night ? 1 : 0;
      lampGlass.emissiveIntensity = night ? 2.2 : 0;
    },
  };
}
