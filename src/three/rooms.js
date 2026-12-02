import * as THREE from 'three';
import { FLOOR_PLATE, ROOM_TYPES } from '../data/building.js';
import { M, floorTexture } from './materials.js';
import * as F from './furniture.js';

export const WALL_H = 3.0;
const T = 0.12; // wall thickness
const DOOR_H = 2.15;
const SILL = 0.75;
const HEAD = 2.45;

// Plan (x, y) -> world (X, Z). The plate is centred on the origin.
export const toWorld = (x, y) => new THREE.Vector3(x - FLOOR_PLATE.width / 2, 0, y - FLOOR_PLATE.depth / 2);

const SIDES = ['n', 's', 'w', 'e'];
const sideLen = (r, s) => (s === 'n' || s === 's' ? r.w : r.d);
const EPS = 1e-3;

/**
 * Collect every opening per room side. Doors declared on one room are copied to
 * the neighbour that shares that wall, so both sides get a doorway.
 */
export function computeOpenings(rooms) {
  const out = new Map(rooms.map((r) => [r.id, { n: [], s: [], w: [], e: [] }]));
  const add = (r, side, o) => out.get(r.id)[side].push(o);

  for (const r of rooms) {
    for (const w of r.windows || []) add(r, w.side, { ...w, kind: 'window' });
    for (const d of r.doors || []) {
      add(r, d.side, { ...d, kind: 'door' });
      // absolute span of the door along its wall
      const horiz = d.side === 'n' || d.side === 's';
      const a0 = (horiz ? r.x : r.y) + d.at;
      const a1 = a0 + d.width;
      const line = d.side === 'n' ? r.y : d.side === 's' ? r.y + r.d : d.side === 'w' ? r.x : r.x + r.w;
      const opposite = { n: 's', s: 'n', w: 'e', e: 'w' }[d.side];
      for (const n of rooms) {
        if (n === r) continue;
        const nLine = opposite === 'n' ? n.y : opposite === 's' ? n.y + n.d : opposite === 'w' ? n.x : n.x + n.w;
        if (Math.abs(nLine - line) > EPS) continue;
        const n0 = horiz ? n.x : n.y;
        const n1 = n0 + (horiz ? n.w : n.d);
        if (a0 >= n0 - EPS && a1 <= n1 + EPS) {
          const list = out.get(n.id)[opposite];
          if (!list.some((o) => Math.abs(o.at - (a0 - n0)) < EPS)) {
            list.push({ side: opposite, at: a0 - n0, width: d.width, kind: 'door', mirrored: true });
          }
        }
      }
    }
  }
  return out;
}

export function isPerimeter(r, side) {
  return (
    (side === 'n' && r.y < EPS) ||
    (side === 's' && Math.abs(r.y + r.d - FLOOR_PLATE.depth) < EPS) ||
    (side === 'w' && r.x < EPS) ||
    (side === 'e' && Math.abs(r.x + r.w - FLOOR_PLATE.width) < EPS)
  );
}

/** Frame for a wall: converts (u along wall, v into room) to world + rotation. */
function wallFrame(r, side) {
  const o = toWorld(r.x, r.y);
  switch (side) {
    case 'n': return { pos: (u, v) => new THREE.Vector3(o.x + u, 0, o.z + v), rot: 0 };
    case 's': return { pos: (u, v) => new THREE.Vector3(o.x + u, 0, o.z + r.d - v), rot: Math.PI };
    case 'w': return { pos: (u, v) => new THREE.Vector3(o.x + v, 0, o.z + u), rot: Math.PI / 2 };
    case 'e': return { pos: (u, v) => new THREE.Vector3(o.x + r.w - v, 0, o.z + u), rot: -Math.PI / 2 };
  }
}

// ----- Walls ----------------------------------------------------------------
function buildWall(r, side, openings, opts) {
  const g = new THREE.Group();
  const len = sideLen(r, side);
  const f = wallFrame(r, side);
  const wallMat = opts.wallMaterial ? opts.wallMaterial() : M.wall();
  const height = opts.wallHeight ?? WALL_H;

  const isOpen = (r.open || []).includes(side);
  if (isOpen) {
    // glass balustrade
    const glass = M.glass();
    const rail = new THREE.Mesh(new THREE.BoxGeometry(len, 1.0, 0.03), glass);
    const top = new THREE.Mesh(new THREE.BoxGeometry(len, 0.05, 0.08), M.frame());
    rail.position.set(len / 2, 0.5, T / 2);
    top.position.set(len / 2, 1.05, T / 2);
    g.add(rail, top);
  } else {
    // Walls along w/e are shortened so corners don't overlap.
    const trim = side === 'w' || side === 'e' ? T : 0;
    // On 's' and 'w' walls the local x axis runs opposite to the plan axis.
    const flip = side === 's' || side === 'w';
    const sorted = openings
      .map((o) => (flip ? { ...o, at: len - o.at - o.width } : o))
      .sort((a, b) => a.at - b.at);
    let cursor = trim;
    const seg = (u0, u1, y0, y1, material = wallMat) => {
      if (u1 - u0 < 0.01 || y1 - y0 < 0.01) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(u1 - u0, y1 - y0, T), material);
      m.position.set((u0 + u1) / 2, (y0 + y1) / 2, T / 2);
      m.castShadow = true;
      m.receiveShadow = true;
      g.add(m);
    };
    for (const o of sorted) {
      const a = Math.max(o.at, cursor);
      const b = Math.min(o.at + o.width, len - trim);
      seg(cursor, a, 0, height);
      if (o.kind === 'door') {
        seg(a, b, Math.min(DOOR_H, height), height);
        if (!o.mirrored && o.width <= 1.3) addDoorLeaf(g, a, b);
      } else {
        seg(a, b, 0, Math.min(SILL, height));
        seg(a, b, Math.min(HEAD, height), height);
        if (height > SILL) {
          const gh = Math.min(HEAD, height) - SILL;
          const glass = new THREE.Mesh(new THREE.BoxGeometry(b - a, gh, 0.02), M.glass());
          glass.position.set((a + b) / 2, SILL + gh / 2, T / 2);
          g.add(glass);
          const frameTop = new THREE.Mesh(new THREE.BoxGeometry(b - a, 0.05, T + 0.02), M.frame());
          frameTop.position.set((a + b) / 2, SILL, T / 2);
          g.add(frameTop);
          const mid = new THREE.Mesh(new THREE.BoxGeometry(0.04, gh, 0.06), M.frame());
          mid.position.set((a + b) / 2, SILL + gh / 2, T / 2);
          if (b - a > 1.4) g.add(mid);
        }
      }
      cursor = Math.max(cursor, b);
    }
    seg(cursor, len - trim, 0, height);
  }

  // place the wall group into world space
  const p = f.pos(0, 0);
  g.position.copy(p);
  g.rotation.y = f.rot;
  // For rotated frames the local +x axis must run along the wall's u axis.
  if (side === 's') { g.position.copy(f.pos(len, 0)); }
  if (side === 'w') { g.position.copy(f.pos(len, 0)); }
  if (side === 'e') { g.position.copy(f.pos(0, 0)); }

  // metadata for the "fade walls between camera and room" effect
  const inward = new THREE.Vector3(0, 0, 1).applyAxisAngle(new THREE.Vector3(0, 1, 0), f.rot);
  const centre = f.pos(len / 2, 0);
  centre.y = height / 2;
  g.userData.wall = { inward, centre, side };
  return g;
}

function addDoorLeaf(g, a, b) {
  // an open door leaf, swung 70deg into the room
  const w = b - a;
  const leaf = new THREE.Mesh(new THREE.BoxGeometry(w - 0.04, DOOR_H - 0.03, 0.04), M.wood(0xcbb89e));
  leaf.position.set(w / 2, DOOR_H / 2, 0);
  leaf.castShadow = true;
  const hinge = new THREE.Group();
  hinge.position.set(a + 0.02, 0, T);
  hinge.rotation.y = -1.2;
  hinge.add(leaf);
  g.add(hinge);
}

// ----- Furniture placement ---------------------------------------------------
/** Largest free stretch along a wall, avoiding openings (with clearance). */
function freeSpan(r, side, openings, clearance = 0.15) {
  if ((r.open || []).includes(side)) return { start: 0, len: 0 };
  const len = sideLen(r, side);
  const blocks = openings[side]
    .map((o) => [o.at - clearance, o.at + o.width + clearance])
    .sort((a, b) => a[0] - b[0]);
  let best = { start: 0, len: 0 };
  let cur = T + 0.05;
  for (const [a, b] of blocks) {
    if (a - cur > best.len) best = { start: cur, len: a - cur };
    cur = Math.max(cur, b);
  }
  if (len - T - 0.05 - cur > best.len) best = { start: cur, len: len - T - 0.05 - cur };
  return best;
}

/** Rank walls for big furniture: prefer long, solid walls with no doors. */
function rankWalls(r, openings) {
  return SIDES.map((s) => {
    const span = freeSpan(r, s, openings);
    const doors = openings[s].filter((o) => o.kind === 'door').length;
    const wins = openings[s].filter((o) => o.kind === 'window').length;
    return { side: s, span, score: span.len - doors * 3 - wins * 1.2 };
  }).sort((a, b) => b.score - a.score);
}

const opposite = { n: 's', s: 'n', w: 'e', e: 'w' };
// 's' and 'w' frames are mirrored, so relative turns flip sign there.
const turn = (side, a) => (side === 's' || side === 'w' ? -a : a);

function place(group, r, side, u, v, item) {
  const f = wallFrame(r, side);
  item.position.copy(f.pos(u, v));
  item.rotation.y += f.rot;
  group.add(item);
}

function furnish(r, openings) {
  const g = new THREE.Group();
  const ranked = rankWalls(r, openings);
  const main = ranked[0];
  const second = ranked.find((x) => x.side !== main.side && x.side !== opposite[main.side]) || ranked[1];
  const mid = (w) => w.span.start + w.span.len / 2;
  const depthFrom = (side) => (side === 'n' || side === 's' ? r.d : r.w);
  const fits = (w, need) => w && w.span.len >= need;

  switch (r.type) {
    case 'bedroom': {
      const bw = Math.min(1.8, main.span.len - 1.2);
      if (bw > 1.1) {
        place(g, r, main.side, mid(main), T, F.bed(bw));
        place(g, r, main.side, mid(main) - bw / 2 - 0.4, T, F.nightstand());
        place(g, r, main.side, mid(main) + bw / 2 + 0.4, T, F.nightstand());
        place(g, r, main.side, mid(main), T + 2.3, F.rug(bw + 0.8, 1.2, 0xc9bba6));
      }
      if (fits(second, 1.2)) {
        const len = Math.min(2.4, second.span.len - 0.2);
        place(g, r, second.side, second.span.start + second.span.len - len / 2 - 0.05, T, F.wardrobe(len));
      }
      const third = ranked.find((x) => x.side === opposite[main.side]);
      if (fits(third, 1.6) && depthFrom(main.side) > 4.4) place(g, r, third.side, mid(third), T, F.desk(1.2));
      break;
    }
    case 'living': {
      const deep = depthFrom(main.side);
      const sl = Math.min(3, main.span.len - 0.6);
      if (sl > 1.4) {
        const spanEnd = main.span.start + main.span.len;
        const opp = deep > 4.2 ? freeSpan(r, opposite[main.side], openings) : { len: 0 };
        // Line the sofa up with the TV wall when there is room for a TV.
        let u = mid(main);
        if (opp.len >= 1.6) u = Math.min(Math.max(opp.start + opp.len / 2, main.span.start + sl / 2), spanEnd - sl / 2);
        place(g, r, main.side, u, T + 0.05, F.sofa(sl));
        if (deep > 3.2) {
          place(g, r, main.side, u, T + 1.4, F.coffeeTable(Math.min(1.3, sl * 0.5), 0.6));
          place(g, r, main.side, u, T + 0.9, F.rug(sl + 0.4, Math.min(2.6, deep - 1.4)));
        }
        if (opp.len >= 1.6) {
          const tv = F.tvUnit(Math.min(2.2, sl, opp.len - 0.2));
          const f = wallFrame(r, main.side);
          tv.position.copy(f.pos(u, deep - T));
          tv.rotation.y = f.rot + Math.PI;
          g.add(tv);
        }
        if (deep > 3.6) {
          // armchair on whichever side of the sofa has more room, turned inwards
          const left = u - sl / 2 - main.span.start;
          const right = spanEnd - (u + sl / 2);
          const dir = right > left ? 1 : -1;
          if (Math.max(left, right) > 0.9) {
            const a1 = F.armchair();
            place(g, r, main.side, u + dir * (sl / 2 + 0.6), T + 1.7, a1);
            a1.rotation.y += turn(main.side, -dir * Math.PI / 2);
          }
        }
      }
      if (fits(second, 1)) place(g, r, second.side, second.span.start + 0.4, T, F.plant(1.2));
      if (fits(second, 2.6) && r.w * r.d > 30) place(g, r, second.side, mid(second) + 0.6, T, F.bookshelf(1.6));
      break;
    }
    case 'dining': {
      const deep = depthFrom(main.side);
      const len = Math.min(2.2, Math.max(1.2, main.span.len - 1.6));
      if (deep >= 2.6) place(g, r, main.side, mid(main), T + Math.max(0, (deep - 3.4) / 2), F.diningTable(len, len > 1.7 ? 6 : 4));
      if (fits(second, 0.8)) place(g, r, second.side, second.span.start + 0.35, T, F.plant(1));
      break;
    }
    case 'kitchen': {
      const len = Math.min(main.span.len, 4.2);
      place(g, r, main.side, main.span.start + len / 2, T, F.counterRun(len));
      if (fits(second, 1.0)) place(g, r, second.side, second.span.start + second.span.len - 0.45, T, F.fridge());
      if (fits(second, 2.4)) place(g, r, second.side, second.span.start + 1.0, T, F.counterRun(Math.min(1.6, second.span.len - 1.0), false, false));
      if (r.w >= 5 && r.d >= 5) place(g, r, main.side, mid(main), T, F.island(Math.min(2.4, main.span.len - 1.5)));
      break;
    }
    case 'bathroom': {
      place(g, r, main.side, main.span.start + 0.55, T, F.vanity(Math.min(1.1, main.span.len / 2)));
      if (main.span.len > 1.9) place(g, r, main.side, main.span.start + main.span.len - 0.4, T, F.toilet());
      else if (fits(second, 0.8)) place(g, r, second.side, second.span.start + 0.4, T, F.toilet());
      const back = ranked.find((x) => x.side === opposite[main.side]);
      if (fits(back, 1.8) && depthFrom(main.side) > 3.5) place(g, r, back.side, mid(back), T, F.bathtub(Math.min(1.7, back.span.len - 0.1)));
      else if (fits(back, 1.0)) place(g, r, back.side, back.span.start + back.span.len - 0.55, T, F.shower(0.95));
      break;
    }
    case 'balcony': {
      const side = (r.open || []).includes('n') ? 's' : main.side;
      const s = freeSpan(r, side, openings, 0.05);
      const along = side === 'n' || side === 's' ? r.w : r.d;
      const depth = side === 'n' || side === 's' ? r.d : r.w;
      if (depth >= 2) {
        place(g, r, side, along * 0.15, 0.3, F.lounger());
        place(g, r, side, along * 0.15 + 0.9, 0.3, F.lounger());
      }
      place(g, r, opposite[side], along * 0.75, depth * 0.15, F.bistroSet());
      place(g, r, side, Math.max(0.4, s.start + 0.3), T, F.plant(0.9));
      place(g, r, side, along - 0.45, T, F.plant(0.9));
      break;
    }
    case 'study': {
      place(g, r, main.side, mid(main), T, F.bookshelf(Math.min(2.2, main.span.len - 0.2)));
      const back = ranked.find((x) => x.side === opposite[main.side]);
      if (fits(back, 1.4)) place(g, r, back.side, mid(back), T, F.desk(1.4));
      else if (fits(second, 1.4)) place(g, r, second.side, mid(second), T, F.desk(1.4));
      place(g, r, main.side, mid(main), 2.0, F.armchair(0x5a6b5a));
      break;
    }
    case 'passage': {
      if (fits(main, 1.4)) place(g, r, main.side, mid(main), T, F.bench(Math.min(1.4, main.span.len - 0.2)));
      break;
    }
    case 'lobby': {
      place(g, r, main.side, mid(main), T + 0.6, F.reception(Math.min(3.2, main.span.len - 0.5)));
      const deep = depthFrom(main.side);
      const s1 = F.sofa(2.2, 0x52616e); place(g, r, main.side, mid(main) - 2, deep * 0.55, s1);
      const s2 = F.sofa(2.2, 0x52616e); place(g, r, main.side, mid(main) + 2, deep * 0.55, s2); s2.rotation.y += Math.PI;
      place(g, r, main.side, mid(main), deep * 0.55 + 0.3, F.coffeeTable(1.0, 0.6));
      [[0.8, 0.8], [r.w - 0.8, 0.8]].forEach(([x, y]) => { const p = F.plant(1.4); p.position.copy(toWorld(r.x + x, r.y + y)); g.add(p); });
      break;
    }
    case 'retail': {
      place(g, r, main.side, mid(main), T, F.counterRun(Math.min(4, main.span.len), false, false));
      for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) {
        const t = F.cafeTable();
        t.position.copy(toWorld(r.x + 2 + i * 3.2, r.y + 1.2 + j * 2.6));
        g.add(t);
      }
      break;
    }
    case 'gym': {
      for (let i = 0; i < 4; i++) {
        const t = F.treadmill();
        t.position.copy(toWorld(r.x + 2 + i * 1.3, r.y + r.d - 2.3));
        g.add(t);
      }
      for (let i = 0; i < 2; i++) {
        const b = F.weightBench();
        b.position.copy(toWorld(r.x + 8 + i * 2.2, r.y + 2));
        g.add(b);
      }
      place(g, r, 'n', r.w / 2, T + 2.6, F.rug(6, 3, 0x2f3d55));
      break;
    }
    case 'office': {
      place(g, r, main.side, mid(main) - 1, T, F.desk(1.4));
      place(g, r, main.side, mid(main) + 1, T, F.desk(1.4));
      if (fits(second, 1.8)) place(g, r, second.side, mid(second), T, F.bookshelf(1.6));
      break;
    }
    case 'lift': {
      const doorSide = SIDES.find((s) => openings[s].some((o) => o.kind === 'door')) || 'n';
      const shaft = new THREE.Mesh(new THREE.BoxGeometry(r.w - 0.3, WALL_H, r.d - 0.3), M.metal(0x9ea3a8));
      shaft.position.copy(toWorld(r.x + r.w / 2, r.y + r.d / 2)).setY(WALL_H / 2);
      g.add(shaft);
      place(g, r, doorSide, r.w / 2, T - 0.02, F.liftDoors(1, r.w));
      break;
    }
    case 'stairs': {
      const s = F.stairs(r.w - 2 * T, r.d - 2 * T);
      s.position.copy(toWorld(r.x + r.w / 2, r.y + T));
      g.add(s);
      break;
    }
    case 'core': {
      if (r.d > 5 && fits(main, 1.4)) place(g, r, main.side, mid(main), T, F.bench(1.4));
      if (fits(second, 0.8)) place(g, r, second.side, second.span.start + 0.4, T, F.plant(1.1));
      break;
    }
  }
  return g;
}

// ----- Public builders --------------------------------------------------------
/**
 * Build one room (floor, walls, furniture). Returns a Group with
 * userData.room and an array of wall groups for fading.
 */
export function buildRoom(r, openings, opts = {}) {
  const g = new THREE.Group();
  g.userData.room = r;
  const type = ROOM_TYPES[r.type] || ROOM_TYPES.core;

  const floorMat = new THREE.MeshStandardMaterial({
    map: floorTexture(type.floor, r.w, r.d), roughness: type.floor === 'marble' ? 0.25 : 0.7,
  });
  const floor = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.06, r.d), floorMat);
  floor.position.copy(toWorld(r.x + r.w / 2, r.y + r.d / 2)).setY(-0.03);
  floor.receiveShadow = true;
  floor.userData.isFloor = true;
  g.add(floor);

  const walls = [];
  for (const s of SIDES) {
    const w = buildWall(r, s, openings[s], opts);
    walls.push(w);
    g.add(w);
  }
  g.userData.walls = walls;
  g.userData.floorMesh = floor;

  if (opts.furniture !== false) g.add(furnish(r, openings));

  if (opts.ceiling) {
    const ceil = new THREE.Mesh(new THREE.BoxGeometry(r.w, 0.05, r.d), M.wall());
    ceil.position.copy(toWorld(r.x + r.w / 2, r.y + r.d / 2)).setY(WALL_H + 0.025);
    g.add(ceil);
  }
  return g;
}

export function roomCentre(r) {
  return toWorld(r.x + r.w / 2, r.y + r.d / 2);
}
