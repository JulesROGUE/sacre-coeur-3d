import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { buildBody } from './body.js';
import { buildFacade } from './facade.js';
import { buildCentralDome } from './dome.js';
import { buildCupolas } from './cupolas.js';
import { buildCampanile } from './campanile.js';
import { buildSite } from './site.js';

/** Assemble la basilique et ses abords. */
export function buildBasilica() {
  const materials = createMaterials();
  const group = new THREE.Group();
  group.name = 'sacre-coeur';
  group.add(
    buildBody(materials),
    buildFacade(materials),
    buildCentralDome(materials),
    buildCupolas(materials),
    buildCampanile(materials),
    buildSite(materials),
  );
  return { group, materials };
}
