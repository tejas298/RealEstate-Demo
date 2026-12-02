import * as THREE from 'three';
import { FLOOR_PLATE, FLOORS, getRooms } from '../data/building.js';
import { M, floorTexture } from './materials.js';
import { makeScene } from './viewer.js';
import { buildRoom, computeOpenings, isPerimeter, toWorld, roomCentre, WALL_H } from './rooms.js';
import { tree } from './furniture.js';

const SLAB = 0.3;
const { width: W, depth: D } = FLOOR_PLATE;

export const floorElevation = (level) =>
  FLOORS.slice(0, level).reduce((sum, f) => sum + f.height, 0);
const BUILDING_HEIGHT = FLOORS.reduce((s, f) => s + f.height, 0);

// ----- Site ------------------------------------------------------------------
function site(scene) {
  const grass = new THREE.Mesh(new THREE.PlaneGeometry(220, 220), new THREE.MeshStandardMaterial({ map: floorTexture('grass', 220, 220), roughness: 1 }));
  grass.rotation.x = -Math.PI / 2;
  grass.position.y = -0.05;
  grass.receiveShadow = true;
  scene.add(grass);

  const plaza = new THREE.Mesh(new THREE.BoxGeometry(W + 16, 0.1, D + 14), new THREE.MeshStandardMaterial({ map: floorTexture('paving', W + 16, D + 14), roughness: 0.9 }));
  plaza.position.set(0, -0.04, -1);
  plaza.receiveShadow = true;
  scene.add(plaza);

  const road = new THREE.Mesh(new THREE.BoxGeometry(220, 0.05, 10), new THREE.MeshStandardMaterial({ color: 0x4a4d52, roughness: 0.95 }));
  road.position.set(0, -0.03, -D / 2 - 16);
  road.receiveShadow = true;
  scene.add(road);
  for (let x = -100; x < 100; x += 6) {
    const dash = new THREE.Mesh(new THREE.BoxGeometry(3, 0.02, 0.15), new THREE.MeshStandardMaterial({ color: 0xf0f0f0 }));
    dash.position.set(x, 0.0, -D / 2 - 16);
    scene.add(dash);
  }
  const trees = [[-20, -12], [-20, 0], [-20, 10], [20, -12], [20, 0], [20, 10], [-8, 14], [8, 14], [-30, -20], [32, -20], [-12, -14], [12, -14]];
  trees.forEach(([x, z], i) => {
    const t = tree(5 + (i % 3) * 1.5);
    t.position.set(x, 0, z);
    scene.add(t);
  });
  // neighbouring low-rise blocks for context
  [[-48, 0, 14, 10, 18], [50, 4, 12, 14, 22], [-44, 34, 18, 7, 16], [40, 36, 16, 12, 18]].forEach(([x, z, w, h, d]) => {
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshStandardMaterial({ color: 0xd9d4cb, roughness: 0.9 }));
    b.position.set(x, h / 2, z);
    b.castShadow = b.receiveShadow = true;
    scene.add(b);
  });
}

// ----- Building exterior -----------------------------------------------------
function facadePanel(len, height, kind, glassMat) {
  const g = new THREE.Group();
  if (kind === 'solid') {
    const p = new THREE.Mesh(new THREE.BoxGeometry(len, height, 0.2), M.stone(0xd8d1c4));
    p.position.set(len / 2, height / 2, 0);
    p.castShadow = p.receiveShadow = true;
    g.add(p);
    return g;
  }
  if (kind === 'rail') {
    const p = new THREE.Mesh(new THREE.BoxGeometry(len, 1.05, 0.04), glassMat);
    p.position.set(len / 2, 0.52, 0);
    const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.06, 0.1), M.frame());
    top.position.set(len / 2, 1.08, 0);
    g.add(p, top);
    return g;
  }
  const glass = new THREE.Mesh(new THREE.BoxGeometry(len, height, 0.06), glassMat);
  glass.position.set(len / 2, height / 2, 0);
  g.add(glass);
  const n = Math.max(1, Math.round(len / 1.5));
  for (let i = 0; i <= n; i++) {
    const mull = new THREE.Mesh(new THREE.BoxGeometry(0.07, height, 0.14), M.frame());
    mull.position.set((len / n) * i, height / 2, 0);
    g.add(mull);
  }
  const tr = new THREE.Mesh(new THREE.BoxGeometry(len, 0.07, 0.14), M.frame());
  tr.position.set(len / 2, 0.9, 0);
  g.add(tr);
  return g;
}

const SOLID_TYPES = new Set(['bathroom', 'core', 'lift', 'stairs', 'closet']);

function buildFloorExterior(floor, elev) {
  const g = new THREE.Group();
  g.position.y = elev;
  g.userData.pick = { kind: 'floor', level: floor.level };

  const glassMat = new THREE.MeshPhysicalMaterial({
    color: 0x8fb3c9, roughness: 0.08, metalness: 0.2, transparent: true, opacity: 0.72,
    emissive: 0x000000, envMapIntensity: 1.4,
  });
  g.userData.glass = glassMat;

  const slab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, SLAB, D + 0.6), M.stone(0xefebe4));
  slab.position.y = SLAB / 2;
  slab.castShadow = slab.receiveShadow = true;
  g.add(slab);

  // Dark interior volumes so the building reads as occupied, not hollow.
  const interiorMat = new THREE.MeshStandardMaterial({ color: 0x46505a, roughness: 1 });
  for (const r of getRooms(floor)) {
    if (r.type === 'balcony') continue;
    const box = new THREE.Mesh(new THREE.BoxGeometry(r.w - 0.5, floor.height - SLAB - 0.1, r.d - 0.5), interiorMat);
    box.position.copy(toWorld(r.x + r.w / 2, r.y + r.d / 2)).setY(SLAB + (floor.height - SLAB) / 2);
    g.add(box);
  }

  const h = floor.height - SLAB;
  for (const r of getRooms(floor)) {
    const balcony = r.type === 'balcony';
    for (const side of ['n', 's', 'w', 'e']) {
      const perim = isPerimeter(r, side);
      let kind = null;
      if (balcony && perim) kind = 'rail';
      else if (perim) kind = SOLID_TYPES.has(r.type) ? 'solid' : 'glass';
      else if (balcony) kind = 'glass'; // inner face of a recessed balcony
      if (!kind) continue;
      if (balcony && !perim) {
        // only draw the inner face if it borders an indoor room
        const isInner = side === 's' || (side === 'e' && r.x + r.w < W) || (side === 'w' && r.x > 0);
        if (!isInner) continue;
      }
      const len = side === 'n' || side === 's' ? r.w : r.d;
      const panel = facadePanel(len, h, kind, glassMat);
      const o = toWorld(r.x, r.y);
      const pos = {
        n: [o.x, o.z, 0], s: [o.x + r.w, o.z + r.d, Math.PI],
        w: [o.x, o.z + r.d, Math.PI / 2], e: [o.x + r.w, o.z, -Math.PI / 2],
      }[side];
      panel.position.set(pos[0], SLAB, pos[1]);
      panel.rotation.y = pos[2];
      g.add(panel);
    }
    if (balcony) {
      const deck = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.05, r.d), new THREE.MeshStandardMaterial({ map: floorTexture('deck', r.w, r.d) }));
      deck.position.copy(toWorld(r.x + r.w / 2, r.y + r.d / 2)).setY(SLAB + 0.03);
      g.add(deck);
    }
  }
  // Ground floor canopy over the entrance
  if (floor.level === 0) {
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(10, 0.25, 3.5), M.stone(0x2f3237));
    canopy.position.set(-W / 2 + 6, floor.height - 0.4, -D / 2 - 1.6);
    canopy.castShadow = true;
    g.add(canopy);
  }
  return g;
}

function roof(scene) {
  const top = BUILDING_HEIGHT;
  const roofSlab = new THREE.Mesh(new THREE.BoxGeometry(W + 0.6, SLAB, D + 0.6), M.stone(0xefebe4));
  roofSlab.position.y = top + SLAB / 2;
  roofSlab.castShadow = true;
  scene.add(roofSlab);
  const parapetMat = M.stone(0xe2dccf);
  [[0, -D / 2, W + 0.6, 0.2], [0, D / 2, W + 0.6, 0.2], [-W / 2, 0, 0.2, D + 0.6], [W / 2, 0, 0.2, D + 0.6]].forEach(([x, z, w, d]) => {
    const p = new THREE.Mesh(new THREE.BoxGeometry(w, 1.1, d), parapetMat);
    p.position.set(x, top + SLAB + 0.55, z);
    p.castShadow = true;
    scene.add(p);
  });
  const pool = new THREE.Mesh(new THREE.BoxGeometry(9, 0.2, 4), M.water());
  pool.position.set(-6, top + SLAB + 0.1, -2);
  scene.add(pool);
  const deck = new THREE.Mesh(new THREE.BoxGeometry(12, 0.08, 7), new THREE.MeshStandardMaterial({ map: floorTexture('deck', 12, 7) }));
  deck.position.set(-6, top + SLAB + 0.02, -2);
  scene.add(deck);
  const machine = new THREE.Mesh(new THREE.BoxGeometry(4, 3, 5), M.stone(0xd8d1c4));
  machine.position.set(0, top + SLAB + 1.5, 5.5);
  machine.castShadow = true;
  scene.add(machine);
  const pergola = new THREE.Mesh(new THREE.BoxGeometry(7, 0.15, 4), M.wood(0x6b4a33));
  pergola.position.set(8, top + SLAB + 2.6, -2);
  pergola.castShadow = true;
  scene.add(pergola);
}

/** Exterior view of the whole tower. Each floor is pickable. */
export function createBuildingStage({ mood = 'day' } = {}) {
  const scene = makeScene({ sunSize: 45, mood });
  const dusk = mood === 'dusk';
  site(scene);
  const floors = [];
  for (const f of FLOORS) {
    const g = buildFloorExterior(f, floorElevation(f.level));
    floors.push(g);
    scene.add(g);
  }
  roof(scene);
  if (dusk) {
    // street lamps along the plaza
    for (const x of [-16, -6, 6, 16]) {
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 4), M.metal(0x333333));
      pole.position.set(x, 2, -D / 2 - 7);
      const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.22), new THREE.MeshStandardMaterial({ color: 0xffe2b0, emissive: 0xffc070, emissiveIntensity: 2 }));
      bulb.position.set(x, 4.1, -D / 2 - 7);
      const l = new THREE.PointLight(0xffc070, 8, 12, 1.5);
      l.position.set(x, 3.8, -D / 2 - 7);
      scene.add(pole, bulb, l);
    }
  }

  const highlightColor = new THREE.Color(0xf2b544);
  let selected = null;
  let hovered = null;
  const paint = () => {
    for (const g of floors) {
      const lv = g.userData.pick.level;
      const glass = g.userData.glass;
      if (lv === hovered || lv === selected) {
        glass.emissive.copy(highlightColor);
        glass.emissiveIntensity = lv === hovered ? 0.55 : 0.35;
        glass.opacity = 0.9;
      } else if (dusk && (lv * 7) % 5 !== 1) {
        // warm lit windows at dusk (a few floors left dark for realism)
        glass.emissive.setHex(0xffb35c);
        glass.emissiveIntensity = 0.28 + ((lv * 3) % 4) * 0.06;
        glass.opacity = 0.85;
      } else {
        glass.emissive.setHex(0x000000);
        glass.opacity = 0.72;
      }
    }
  };

  return {
    scene,
    pickables: floors,
    camera: { position: new THREE.Vector3(38, 26, -52), target: new THREE.Vector3(0, BUILDING_HEIGHT * 0.42, 0) },
    controls: { minDistance: 20, maxDistance: 140, maxPolarAngle: Math.PI / 2 - 0.05 },
    setHover(level) { hovered = level; paint(); },
    setSelected(level) { selected = level; paint(); },
    paint,
    floorAnchor(level) {
      const f = FLOORS[level];
      return new THREE.Vector3(0, floorElevation(level) + f.height / 2, 0);
    },
    height: BUILDING_HEIGHT,
  };
}

// ----- Floor "dollhouse" -----------------------------------------------------
export function createFloorStage(floor) {
  const scene = makeScene({ sunSize: 22 });
  const ground = new THREE.Mesh(new THREE.BoxGeometry(W + 2, 0.3, D + 2), M.stone(0xe9e5dd));
  ground.position.y = -0.2;
  ground.receiveShadow = true;
  scene.add(ground);

  const rooms = getRooms(floor);
  const openings = computeOpenings(rooms);
  const groups = rooms.map((r) => {
    const g = buildRoom(r, openings.get(r.id), { wallHeight: WALL_H });
    g.userData.pick = { kind: 'room', id: r.id };
    scene.add(g);
    return g;
  });

  const baseColor = new Map();
  const tint = (id, on) => {
    for (const g of groups) {
      const m = g.userData.floorMesh.material;
      if (!baseColor.has(m)) baseColor.set(m, m.color.clone());
      m.color.copy(baseColor.get(m));
      if (g.userData.room.id === id && on) m.color.multiply(new THREE.Color(1.15, 0.95, 0.6));
      m.emissive?.setHex(g.userData.room.id === id && on ? 0x332200 : 0x000000);
    }
  };

  const wallFade = makeWallFader(groups.flatMap((g) => g.userData.walls), new THREE.Vector3(0, 0, 0), true);

  return {
    scene,
    pickables: groups,
    camera: { position: new THREE.Vector3(14, 26, -22), target: new THREE.Vector3(0, 0, 1) },
    controls: { minDistance: 6, maxDistance: 60, maxPolarAngle: Math.PI / 2 - 0.1 },
    setHover(id) { tint(id, true); },
    onFrame: wallFade,
  };
}

// ----- Single room -------------------------------------------------------------
export function createRoomStage(floor, room, { ceiling = false } = {}) {
  const scene = makeScene({ sunSize: 14 });
  const rooms = getRooms(floor);
  const openings = computeOpenings(rooms);

  const g = buildRoom(room, openings.get(room.id), { ceiling });
  scene.add(g);

  // Neighbouring rooms as low "ghost" context so doorways lead somewhere.
  for (const r of rooms) {
    if (r === room) continue;
    const touches = r.x <= room.x + room.w + 0.01 && r.x + r.w >= room.x - 0.01 && r.y <= room.y + room.d + 0.01 && r.y + r.d >= room.y - 0.01;
    if (!touches) continue;
    const ng = buildRoom(r, openings.get(r.id), { wallHeight: 0.4, furniture: false });
    ng.traverse((o) => { if (o.isMesh) o.castShadow = false; });
    scene.add(ng);
  }

  const ground = new THREE.Mesh(new THREE.BoxGeometry(W + 30, 0.3, D + 30), M.stone(0xe3ddd2));
  ground.position.y = -0.25;
  ground.receiveShadow = true;
  scene.add(ground);

  // soft interior fill light
  const c = roomCentre(room);
  const fill = new THREE.PointLight(0xfff1dc, 2.5, 12, 1.6);
  fill.position.set(c.x, WALL_H - 0.3, c.z);
  scene.add(fill);
  scene.userData.sun.target.position.copy(c);
  scene.add(scene.userData.sun.target);

  const span = Math.max(room.w, room.d);
  const orbit = {
    position: new THREE.Vector3(c.x + span * 0.7, span * 1.15 + 3, c.z - span * 1.2),
    target: new THREE.Vector3(c.x, 0.6, c.z),
  };
  const fade = makeWallFader(g.userData.walls, c, false);

  return {
    scene,
    pickables: [],
    camera: orbit,
    controls: { minDistance: 1, maxDistance: 30, maxPolarAngle: Math.PI / 2 - 0.05 },
    views: {
      orbit,
      eye: (() => {
        // stand near one corner, look towards the opposite one
        const position = new THREE.Vector3(c.x - room.w * 0.3, 1.6, c.z + room.d * 0.32);
        const look = new THREE.Vector3(c.x + room.w * 0.3, 1.2, c.z - room.d * 0.3).sub(position).normalize();
        return { position, target: position.clone().addScaledVector(look, 0.05) };
      })(),
      top: { position: new THREE.Vector3(c.x, span * 1.6 + 4, c.z + 0.01), target: new THREE.Vector3(c.x, 0, c.z) },
    },
    onFrame: fade,
  };
}

/**
 * Make walls that stand between the camera and the room translucent so the
 * interior is always visible while orbiting.
 */
function makeWallFader(walls, centre, perimeterOnly) {
  const mats = new Map();
  for (const w of walls) {
    const list = [];
    w.traverse((o) => {
      if (o.isMesh && !o.material.transparent) {
        o.material = o.material.clone();
        o.material.transparent = true;
        list.push(o.material);
      }
    });
    mats.set(w, list);
  }
  const v = new THREE.Vector3();
  return (camera) => {
    for (const w of walls) {
      const { inward, centre: wc } = w.userData.wall;
      v.copy(camera.position).sub(wc);
      const outside = v.dot(inward) < -0.05;
      // when looking from high above, keep walls visible
      const steep = camera.position.y - wc.y > 14 && !perimeterOnly;
      let target = outside && !steep ? 0.12 : 1;
      if (perimeterOnly) {
        // dollhouse: only fade walls close to the camera
        const d = camera.position.distanceTo(wc);
        target = outside && d < 18 && camera.position.y < 12 ? 0.2 : 1;
      }
      for (const m of mats.get(w)) {
        m.opacity += (target - m.opacity) * 0.2;
        m.depthWrite = m.opacity > 0.9;
      }
    }
  };
}
