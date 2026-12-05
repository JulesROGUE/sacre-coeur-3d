import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createRenderer } from './renderer.js';
import { createLights } from './lights.js';
import { createSky } from './sky.js';
import { createGround } from './ground.js';
import { heightAt } from './terrain.js';
import { buildBasilica } from '../model/index.js';
import { getViewpoint, DEFAULT_VIEW } from '../viewpoints.js';

const UP = new THREE.Vector3(0, 1, 0);
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Scène complète, rendue À LA DEMANDE : pas de boucle permanente.
 * On rend au chargement, sur 'change' des contrôles, au redimensionnement,
 * pendant les transitions (1,4 s) et pendant la visite (lancée par un bouton).
 */
export function createExperience(host, { night = false, view = DEFAULT_VIEW, onTourChange } = {}) {
  const renderer = createRenderer(host);
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.5, 8000);

  const sky = createSky();
  const lights = createLights();
  const ground = createGround();
  const basilica = buildBasilica();
  scene.add(sky.group, lights.group, ground.group, basilica.group);
  scene.fog = new THREE.Fog(0xd3e1ec, 320, 1700);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.screenSpacePanning = true;
  controls.minDistance = 18;
  controls.maxDistance = 760;
  controls.maxPolarAngle = Math.PI * 0.58;
  controls.zoomSpeed = 1.1;
  controls.rotateSpeed = 0.7;

  let queued = false;
  let silent = false;
  let transitionId = 0;
  let tourId = 0;
  let touring = false;
  let disposed = false;

  function render() {
    if (!disposed) renderer.render(scene, camera);
  }
  function requestRender() {
    if (queued || disposed) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      render();
    });
  }
  function clampCamera() {
    const minY = heightAt(camera.position.x, camera.position.z) + 2.0;
    if (camera.position.y < minY) camera.position.y = minY;
    const tMin = heightAt(controls.target.x, controls.target.z) + 0.5;
    if (controls.target.y < tMin) controls.target.y = tMin;
  }
  function update() {
    silent = true;
    controls.update();
    silent = false;
    clampCamera();
  }

  controls.addEventListener('change', () => {
    clampCamera();
    if (!silent) requestRender();
  });
  controls.addEventListener('start', () => {
    stopTour();
    cancelTransition();
  });

  function resize() {
    const w = Math.max(1, host.clientWidth);
    const h = Math.max(1, host.clientHeight);
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = camera.aspect < 1 ? 52 : 40;
    camera.updateProjectionMatrix();
    render();
  }
  const ro = new ResizeObserver(resize);
  ro.observe(host);

  function cancelTransition() {
    if (transitionId) cancelAnimationFrame(transitionId);
    transitionId = 0;
  }

  function goTo(id, animate = true) {
    const vp = getViewpoint(id);
    if (!vp) return;
    stopTour();
    cancelTransition();
    const toPos = new THREE.Vector3(...vp.position);
    const toTarget = new THREE.Vector3(...vp.target);
    if (!animate) {
      camera.position.copy(toPos);
      controls.target.copy(toTarget);
      update();
      render();
      return;
    }
    const fromPos = camera.position.clone();
    const fromTarget = controls.target.clone();
    const start = performance.now();
    const duration = 1400;
    const step = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const e = ease(t);
      camera.position.lerpVectors(fromPos, toPos, e);
      // petit arc pour ne pas traverser le monument
      camera.position.y += Math.sin(Math.PI * e) * 25;
      controls.target.lerpVectors(fromTarget, toTarget, e);
      update();
      render();
      transitionId = t < 1 ? requestAnimationFrame(step) : 0;
    };
    transitionId = requestAnimationFrame(step);
  }

  function startTour() {
    if (touring) return;
    cancelTransition();
    touring = true;
    onTourChange?.(true);
    let last = performance.now();
    const step = (now) => {
      const dt = Math.min(0.06, (now - last) / 1000);
      last = now;
      const offset = camera.position.clone().sub(controls.target);
      offset.applyAxisAngle(UP, dt * 0.16);
      camera.position.copy(controls.target).add(offset);
      update();
      render();
      tourId = requestAnimationFrame(step);
    };
    tourId = requestAnimationFrame(step);
  }
  function stopTour() {
    if (!touring) return;
    cancelAnimationFrame(tourId);
    tourId = 0;
    touring = false;
    onTourChange?.(false);
  }

  function setNight(n) {
    const fog = sky.setNight(n);
    scene.fog.color.copy(fog);
    scene.fog.near = n ? 260 : 320;
    scene.fog.far = n ? 1500 : 1700;
    lights.setNight(n);
    basilica.materials.setNight(n);
    ground.setNight(n);
    renderer.toneMappingExposure = n ? 1.15 : 1.0;
    render();
  }

  // première image complète dès le chargement
  setNight(night);
  goTo(view, false);
  resize();

  return {
    goTo,
    setNight,
    startTour,
    stopTour,
    toggleTour() {
      if (touring) stopTour();
      else startTour();
    },
    dispose() {
      disposed = true;
      stopTour();
      cancelTransition();
      ro.disconnect();
      controls.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
