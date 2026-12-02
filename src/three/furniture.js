import * as THREE from 'three';
import { M } from './materials.js';

// Every furniture builder returns a Group whose origin is the centre of its
// back edge on the floor, with its front facing +Z. That lets the room builder
// push any item against any wall with one rotation.

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function cyl(rt, rb, h, material, x = 0, y = 0, z = 0, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), material);
  m.position.set(x, y + h / 2, z);
  m.castShadow = true;
  return m;
}

const group = (...children) => {
  const g = new THREE.Group();
  children.flat().forEach((c) => c && g.add(c));
  return g;
};

// ----- Living -----
export function sofa(len = 2.4, color = 0x7d8b99) {
  const f = M.fabric(color);
  const d = 0.95;
  const parts = [
    box(len, 0.42, d, f, 0, 0, d / 2),
    box(len, 0.5, 0.22, f, 0, 0.42, 0.11),
    box(0.2, 0.3, d, f, -len / 2 + 0.1, 0.42, d / 2),
    box(0.2, 0.3, d, f, len / 2 - 0.1, 0.42, d / 2),
  ];
  const n = Math.max(2, Math.round(len / 0.9));
  const cw = (len - 0.4) / n;
  for (let i = 0; i < n; i++) {
    parts.push(box(cw - 0.04, 0.12, d - 0.3, M.fabric(0x8f9dab), -len / 2 + 0.2 + cw * (i + 0.5), 0.42, d / 2 + 0.08));
  }
  return group(parts);
}

export function armchair(color = 0xc28b5b) {
  const f = M.fabric(color);
  return group(
    box(0.85, 0.4, 0.85, f, 0, 0, 0.43),
    box(0.85, 0.45, 0.18, f, 0, 0.4, 0.09),
    box(0.15, 0.25, 0.85, f, -0.35, 0.4, 0.43),
    box(0.15, 0.25, 0.85, f, 0.35, 0.4, 0.43),
  );
}

export function coffeeTable(w = 1.2, d = 0.6) {
  return group(
    box(w, 0.05, d, M.wood(0x6b4a33), 0, 0.38, d / 2),
    box(w - 0.1, 0.38, 0.05, M.metal(0x333333), 0, 0, 0.1),
    box(w - 0.1, 0.38, 0.05, M.metal(0x333333), 0, 0, d - 0.1),
  );
}

export function rug(w, d, color = 0xd9cbb5) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.015, d), M.fabric(color));
  m.position.set(0, 0.008, d / 2);
  m.receiveShadow = true;
  return group(m);
}

export function tvUnit(len = 2.0) {
  return group(
    box(len, 0.45, 0.42, M.wood(0xe9e4dc), 0, 0.05, 0.21),
    box(Math.min(1.6, len - 0.2), 0.9, 0.05, M.screen(), 0, 0.95, 0.08),
  );
}

export function plant(scale = 1) {
  const g = group(
    cyl(0.2 * scale, 0.15 * scale, 0.4 * scale, M.pot(), 0, 0, 0.25),
  );
  const leaves = new THREE.Mesh(new THREE.IcosahedronGeometry(0.38 * scale, 1), M.plant());
  leaves.position.set(0, 0.85 * scale, 0.25);
  leaves.scale.y = 1.4;
  leaves.castShadow = true;
  g.add(leaves);
  return g;
}

export function bookshelf(len = 1.6) {
  const w = M.wood(0x7a5638);
  const parts = [box(len, 2.0, 0.35, w, 0, 0, 0.18)];
  const colors = [0xb04a3c, 0x3c6eb0, 0xd8b04a, 0x4a8a5a, 0x6d4ab0];
  for (let s = 0; s < 4; s++) {
    let x = -len / 2 + 0.08;
    let i = s;
    while (x < len / 2 - 0.15) {
      const bw = 0.04 + ((i * 7) % 5) * 0.012;
      parts.push(box(bw, 0.3, 0.25, M.fabric(colors[i % colors.length]), x + bw / 2, 0.15 + s * 0.48, 0.22));
      x += bw + 0.01;
      i++;
    }
  }
  return group(parts);
}

// ----- Bedroom -----
export function bed(w = 1.8) {
  const len = 2.1;
  const parts = [
    box(w + 0.1, 0.3, len, M.wood(0x6e5139), 0, 0, len / 2),
    box(w, 0.25, len - 0.1, M.fabric(0xf5f3ee), 0, 0.3, len / 2 + 0.05),
    box(w + 0.02, 0.06, len * 0.62, M.fabric(0x6f8fa8), 0, 0.53, len * 0.66),
    box(w + 0.2, 1.1, 0.1, M.fabric(0x8a7a6a), 0, 0, 0.05),
  ];
  const pw = w / 2 - 0.15;
  parts.push(box(pw, 0.14, 0.4, M.fabric(0xffffff), -w / 4, 0.55, 0.35));
  parts.push(box(pw, 0.14, 0.4, M.fabric(0xffffff), w / 4, 0.55, 0.35));
  return group(parts);
}

export function nightstand() {
  const g = group(
    box(0.5, 0.5, 0.42, M.wood(0x6e5139), 0, 0, 0.21),
    cyl(0.06, 0.09, 0.25, M.ceramic(), 0, 0.5, 0.21),
    cyl(0.16, 0.12, 0.18, M.fabric(0xf3ead8), 0, 0.75, 0.21),
  );
  return g;
}

export function wardrobe(len = 2.0) {
  const parts = [box(len, 2.3, 0.6, M.wood(0xd9d2c5), 0, 0, 0.3)];
  const n = Math.max(2, Math.round(len / 0.6));
  for (let i = 1; i < n; i++) {
    parts.push(box(0.01, 2.2, 0.01, M.wood(0x8c857a), -len / 2 + (len / n) * i, 0.05, 0.605));
  }
  for (let i = 0; i < n; i++) {
    parts.push(box(0.02, 0.3, 0.03, M.metal(), -len / 2 + (len / n) * (i + 0.5) + 0.1, 1.0, 0.62));
  }
  return group(parts);
}

export function desk(len = 1.4) {
  return group(
    box(len, 0.04, 0.7, M.wood(0xb08a62), 0, 0.72, 0.35),
    box(0.04, 0.72, 0.65, M.metal(0x2b2b2b), -len / 2 + 0.05, 0, 0.35),
    box(0.04, 0.72, 0.65, M.metal(0x2b2b2b), len / 2 - 0.05, 0, 0.35),
    box(0.55, 0.35, 0.03, M.screen(), 0, 0.85, 0.15),
    chair(0x3a3f47, 0.95),
  );
}

export function chair(color = 0x8a6a4a, z = 0.6, rot = Math.PI) {
  const g = group(
    box(0.45, 0.04, 0.45, M.fabric(color), 0, 0.45, 0),
    box(0.45, 0.45, 0.04, M.fabric(color), 0, 0.49, -0.2),
    box(0.03, 0.45, 0.03, M.metal(0x2b2b2b), -0.2, 0, -0.2),
    box(0.03, 0.45, 0.03, M.metal(0x2b2b2b), 0.2, 0, -0.2),
    box(0.03, 0.45, 0.03, M.metal(0x2b2b2b), -0.2, 0, 0.2),
    box(0.03, 0.45, 0.03, M.metal(0x2b2b2b), 0.2, 0, 0.2),
  );
  g.position.z = z;
  g.rotation.y = rot;
  return g;
}

// ----- Dining -----
export function diningTable(len = 1.8, seats = 6) {
  const d = 0.95;
  const parts = [
    box(len, 0.05, d, M.wood(0x8b6a4a), 0, 0.72, 0),
    box(0.08, 0.72, 0.08, M.wood(0x5a4330), -len / 2 + 0.15, 0, -d / 2 + 0.15),
    box(0.08, 0.72, 0.08, M.wood(0x5a4330), len / 2 - 0.15, 0, -d / 2 + 0.15),
    box(0.08, 0.72, 0.08, M.wood(0x5a4330), -len / 2 + 0.15, 0, d / 2 - 0.15),
    box(0.08, 0.72, 0.08, M.wood(0x5a4330), len / 2 - 0.15, 0, d / 2 - 0.15),
  ];
  const perSide = Math.floor(seats / 2);
  for (let i = 0; i < perSide; i++) {
    const x = -len / 2 + (len / perSide) * (i + 0.5);
    const c1 = chair(0xd8cbb6, d / 2 + 0.25, Math.PI); c1.position.x = x;
    const c2 = chair(0xd8cbb6, -d / 2 - 0.25, 0); c2.position.x = x;
    parts.push(c1, c2);
  }
  // pendant lamp
  parts.push(cyl(0.005, 0.005, 1.0, M.metal(0x222222), 0, 1.95, 0, 6));
  parts.push(cyl(0.08, 0.3, 0.25, M.metal(0x2b2e33), 0, 1.7, 0));
  // the table is centred; shift so origin is at the back edge
  const g = group(parts);
  const wrap = group(g);
  g.position.z = d / 2 + 0.8;
  return wrap;
}

// ----- Kitchen -----
export function counterRun(len = 3, withSink = true, withHob = true) {
  const parts = [
    box(len, 0.86, 0.6, M.wood(0x4b5a66), 0, 0, 0.3),
    box(len, 0.04, 0.62, M.stone(0xefece6), 0, 0.86, 0.31),
    box(len, 0.7, 0.35, M.wood(0xf1eee8), 0, 1.5, 0.18),
  ];
  if (withSink) parts.push(box(0.6, 0.02, 0.4, M.metal(0x9aa0a6), -len / 4, 0.9, 0.32));
  if (withHob) parts.push(box(0.6, 0.02, 0.5, M.screen(), len / 4, 0.9, 0.32));
  return group(parts);
}

export function fridge() {
  return group(
    box(0.8, 1.9, 0.7, M.metal(0xd6d9dc), 0, 0, 0.35),
    box(0.02, 0.6, 0.03, M.metal(0x555555), 0.3, 0.9, 0.71),
  );
}

export function island(len = 2) {
  const g = group(
    box(len, 0.9, 0.9, M.wood(0x4b5a66), 0, 0, 0),
    box(len + 0.1, 0.04, 1.0, M.stone(0xefece6), 0, 0.9, 0),
  );
  const wrap = group(g);
  g.position.z = 1.9;
  return wrap;
}

// ----- Bathroom -----
export function vanity(len = 1.0) {
  return group(
    box(len, 0.8, 0.5, M.wood(0x8b6a4a), 0, 0, 0.25),
    box(len, 0.04, 0.52, M.stone(0xffffff), 0, 0.8, 0.26),
    cyl(0.18, 0.15, 0.12, M.ceramic(), 0, 0.84, 0.28),
    box(len * 0.8, 0.8, 0.02, mirrorMat(), 0, 1.15, 0.02),
  );
}

let _mirror;
function mirrorMat() {
  _mirror ||= new THREE.MeshStandardMaterial({ color: 0xdfe9ef, metalness: 1, roughness: 0.05 });
  return _mirror;
}

export function toilet() {
  return group(
    box(0.4, 0.4, 0.2, M.ceramic(), 0, 0.35, 0.1),
    cyl(0.18, 0.15, 0.4, M.ceramic(), 0, 0, 0.45),
    box(0.38, 0.03, 0.45, M.ceramic(), 0, 0.4, 0.42),
  );
}

export function shower(w = 1.0) {
  const glass = new THREE.MeshStandardMaterial({ color: 0xcfe6f0, transparent: true, opacity: 0.25, roughness: 0.05 });
  return group(
    box(w, 0.05, w, M.stone(0xdfe3e6), 0, 0, w / 2),
    box(0.02, 2.0, w, glass, w / 2, 0.05, w / 2),
    box(w, 2.0, 0.02, glass, 0, 0.05, w),
    cyl(0.12, 0.12, 0.02, M.metal(), 0, 2.0, 0.25),
  );
}

export function bathtub(len = 1.7) {
  return group(
    box(len, 0.55, 0.8, M.ceramic(), 0, 0, 0.4),
    box(len - 0.15, 0.02, 0.6, M.water(), 0, 0.5, 0.4),
  );
}

// ----- Outdoor -----
export function lounger() {
  return group(
    box(0.7, 0.3, 1.8, M.wood(0x9c7b5b), 0, 0, 0.9),
    box(0.65, 0.08, 1.2, M.fabric(0xf2efe8), 0, 0.3, 1.1),
    box(0.65, 0.5, 0.1, M.fabric(0xf2efe8), 0, 0.35, 0.35),
  );
}

export function bistroSet() {
  const g = group(
    cyl(0.35, 0.35, 0.04, M.metal(0x333333), 0, 0.7, 0.6),
    cyl(0.03, 0.03, 0.7, M.metal(0x333333), 0, 0, 0.6),
  );
  const c1 = chair(0x2b2e33, 0.6, Math.PI / 2); c1.position.x = -0.65;
  const c2 = chair(0x2b2e33, 0.6, -Math.PI / 2); c2.position.x = 0.65;
  g.add(c1, c2);
  return g;
}

// ----- Commercial / common -----
export function reception(len = 3) {
  return group(
    box(len, 1.1, 0.7, M.wood(0x6b4a33), 0, 0, 0.35),
    box(len + 0.1, 0.04, 0.8, M.stone(0xf1efea), 0, 1.1, 0.35),
  );
}

export function treadmill() {
  return group(
    box(0.8, 0.2, 1.8, M.screen(), 0, 0, 0.9),
    box(0.05, 1.2, 0.05, M.metal(), -0.35, 0.2, 0.2),
    box(0.05, 1.2, 0.05, M.metal(), 0.35, 0.2, 0.2),
    box(0.8, 0.3, 0.1, M.screen(), 0, 1.3, 0.2),
  );
}

export function weightBench() {
  return group(
    box(0.35, 0.45, 1.3, M.fabric(0x222222), 0, 0, 0.65),
    box(1.8, 0.03, 0.03, M.metal(), 0, 1.0, 0.3),
    cyl(0.2, 0.2, 0.05, M.screen(), -0.8, 0.8, 0.3),
    cyl(0.2, 0.2, 0.05, M.screen(), 0.8, 0.8, 0.3),
  );
}

export function cafeTable() {
  const g = group(cyl(0.4, 0.4, 0.04, M.wood(0xb08a62), 0, 0.74, 0.9), cyl(0.04, 0.2, 0.74, M.metal(0x2b2b2b), 0, 0, 0.9));
  [[0, 0.55, Math.PI], [0, 1.25, 0]].forEach(([x, z, r]) => { const c = chair(0x2b4a5a, 0.9 + (z - 0.9) * 1.2, r); c.position.x = x; g.add(c); });
  return g;
}

export function liftDoors(count = 1, span = 2) {
  const parts = [];
  for (let i = 0; i < count; i++) {
    const x = -span / 2 + (span / count) * (i + 0.5);
    parts.push(box(1.1, 2.2, 0.05, M.metal(0xc9ccd0), x, 0, 0.03));
    parts.push(box(0.01, 2.2, 0.06, M.metal(0x777777), x, 0, 0.03));
    parts.push(box(1.3, 0.1, 0.08, M.metal(0x8a8e93), x, 2.2, 0.04));
  }
  return group(parts);
}

export function stairs(w = 1.8, d = 4.6, height = 3) {
  const steps = 16;
  const parts = [];
  const half = steps / 2;
  const run = (d - 1.2) / half;
  const rise = height / steps;
  const sw = w / 2 - 0.05;
  for (let i = 0; i < half; i++) {
    parts.push(box(sw, rise * (i + 1), run, M.stone(0xd8d4cc), -w / 4, 0, 1.2 + run * (i + 0.5)));
  }
  parts.push(box(w, height / 2, 1.2, M.stone(0xd8d4cc), 0, 0, 0.6));
  for (let i = 0; i < half; i++) {
    const h = height / 2 + rise * (i + 1);
    parts.push(box(sw, Math.min(h, height - 0.02), run, M.stone(0xcfcac1), w / 4, 0, d - run * (i + 0.5)));
  }
  parts.push(box(0.05, 1.0, d - 1.2, M.metal(0x444444), 0, 0.9, 1.2 + (d - 1.2) / 2));
  return group(parts);
}

export function bench(len = 1.6) {
  return group(
    box(len, 0.06, 0.45, M.wood(0x9c7b5b), 0, 0.42, 0.25),
    box(0.06, 0.42, 0.4, M.metal(0x333333), -len / 2 + 0.15, 0, 0.25),
    box(0.06, 0.42, 0.4, M.metal(0x333333), len / 2 - 0.15, 0, 0.25),
  );
}

export function tree(h = 6) {
  const g = group(cyl(0.15, 0.22, h * 0.4, M.wood(0x6b4a33)));
  const crown = new THREE.Mesh(new THREE.IcosahedronGeometry(h * 0.28, 1), mat2());
  crown.position.y = h * 0.62;
  crown.castShadow = true;
  g.add(crown);
  return g;
}
let _leaf;
function mat2() {
  _leaf ||= new THREE.MeshStandardMaterial({ color: 0x5f8f4e, roughness: 0.9, flatShading: true });
  return _leaf;
}
