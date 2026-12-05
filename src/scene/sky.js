import * as THREE from 'three';
import { rng } from '../model/helpers.js';

const PALETTES = {
  day: { top: '#3d7cc9', horizon: '#d6e6f2', bottom: '#b9c4cc', fog: '#d3e1ec' },
  night: { top: '#040817', horizon: '#1d2b4d', bottom: '#0b1020', fog: '#131c33' },
};

/** Ciel en dégradé (sphère inversée), étoiles et lune pour la nuit. */
export function createSky() {
  const uniforms = {
    top: { value: new THREE.Color() },
    horizon: { value: new THREE.Color() },
    bottom: { value: new THREE.Color() },
  };
  const material = new THREE.ShaderMaterial({
    uniforms,
    vertexShader: /* glsl */ `
      varying vec3 vDir;
      void main() {
        vDir = normalize(position);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 top;
      uniform vec3 horizon;
      uniform vec3 bottom;
      varying vec3 vDir;
      void main() {
        float h = vDir.y;
        vec3 c = h > 0.0
          ? mix(horizon, top, pow(clamp(h * 1.15, 0.0, 1.0), 0.6))
          : mix(horizon, bottom, clamp(-h * 5.0, 0.0, 1.0));
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
    side: THREE.BackSide,
    depthWrite: false,
    fog: false,
  });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(3200, 32, 16), material);
  dome.frustumCulled = false;
  dome.renderOrder = -1;

  // étoiles
  const rand = rng(42);
  const pts = [];
  for (let i = 0; i < 700; i++) {
    const u = rand() * Math.PI * 2;
    const v = 0.06 + rand() * 0.94;
    const r = 3000;
    const y = v * r;
    const rr = Math.sqrt(r * r - y * y);
    pts.push(Math.cos(u) * rr, y, Math.sin(u) * rr);
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute('position', new THREE.Float32BufferAttribute(pts, 3));
  const stars = new THREE.Points(
    starGeo,
    new THREE.PointsMaterial({ color: 0xffffff, size: 1.8, sizeAttenuation: false, fog: false, transparent: true, opacity: 0.85 }),
  );
  stars.frustumCulled = false;

  const moon = new THREE.Mesh(
    new THREE.SphereGeometry(55, 24, 16),
    new THREE.MeshBasicMaterial({ color: 0xf6f1dc, fog: false }),
  );
  moon.position.set(1250, 1050, -2250);

  const group = new THREE.Group();
  group.add(dome, stars, moon);

  function setNight(night) {
    const p = night ? PALETTES.night : PALETTES.day;
    uniforms.top.value.set(p.top);
    uniforms.horizon.value.set(p.horizon);
    uniforms.bottom.value.set(p.bottom);
    stars.visible = night;
    moon.visible = night;
    return new THREE.Color(p.fog);
  }

  return { group, setNight };
}
