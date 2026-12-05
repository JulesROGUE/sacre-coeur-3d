import * as THREE from 'three';

const DAY_DIR = new THREE.Vector3(-0.5, 0.62, 0.6).normalize(); // soleil de l'après-midi, au sud-ouest
const NIGHT_DIR = new THREE.Vector3(0.45, 0.8, -0.4).normalize(); // clair de lune

/**
 * Lumières : soleil (ombres 2048), lumière d'ambiance ciel/sol,
 * et la nuit des projecteurs chauds braqués sur la façade depuis le square.
 */
export function createLights() {
  const group = new THREE.Group();
  const hemi = new THREE.HemisphereLight(0xdfeeff, 0x7a705c, 1.15);
  const sun = new THREE.DirectionalLight(0xfff1dc, 2.7);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  const cam = sun.shadow.camera;
  cam.left = -115;
  cam.right = 115;
  cam.top = 115;
  cam.bottom = -115;
  cam.near = 20;
  cam.far = 760;
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.35;
  sun.target.position.set(0, 18, 0);

  // projecteurs de nuit : faisceau lointain et serré qui couvre toute la façade sans éclairer le parvis
  const flood = new THREE.SpotLight(0xffd7a0, 0, 0, 0.32, 0.35, 0);
  flood.position.set(0, 30, 160);
  flood.target.position.set(0, 40, 0);
  const floodWest = new THREE.SpotLight(0xffcf94, 0, 0, 0.5, 0.6, 0);
  floodWest.position.set(-120, -6, 40);
  floodWest.target.position.set(0, 35, -10);

  group.add(hemi, sun, sun.target, flood, flood.target, floodWest, floodWest.target);

  function setNight(night) {
    const dir = night ? NIGHT_DIR : DAY_DIR;
    sun.position.copy(sun.target.position).addScaledVector(dir, 380);
    sun.color.set(night ? 0x9fb4e0 : 0xfff1dc);
    sun.intensity = night ? 0.35 : 2.7;
    hemi.color.set(night ? 0x2c3a62 : 0xdfeeff);
    hemi.groundColor.set(night ? 0x0a0c12 : 0x7a705c);
    hemi.intensity = night ? 0.62 : 1.15;
    flood.intensity = night ? 3.2 : 0;
    floodWest.intensity = night ? 1.4 : 0;
    flood.visible = night;
    floodWest.visible = night;
  }

  return { group, setNight };
}
