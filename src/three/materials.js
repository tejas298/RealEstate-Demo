import * as THREE from 'three';

// Procedural textures (drawn on a canvas) so the project needs no image assets.

const texCache = new Map();

function canvasTexture(key, size, draw) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  draw(g, size);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  texCache.set(key, t);
  return t;
}

// Small deterministic PRNG so textures look the same on every load.
function rng(seed) {
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function planks(g, size, base, seed) {
  const r = rng(seed);
  const rows = 8;
  const h = size / rows;
  for (let i = 0; i < rows; i++) {
    let x = -r() * size * 0.5;
    while (x < size) {
      const len = size * (0.35 + r() * 0.4);
      const l = (r() - 0.5) * 14;
      g.fillStyle = shade(base, l);
      g.fillRect(x, i * h, len, h);
      // grain
      g.strokeStyle = shade(base, l - 10);
      g.globalAlpha = 0.25;
      for (let k = 0; k < 5; k++) {
        g.beginPath();
        const yy = i * h + r() * h;
        g.moveTo(x, yy);
        g.bezierCurveTo(x + len * 0.3, yy + (r() - 0.5) * 6, x + len * 0.6, yy + (r() - 0.5) * 6, x + len, yy);
        g.stroke();
      }
      g.globalAlpha = 1;
      g.fillStyle = 'rgba(0,0,0,0.25)';
      g.fillRect(x, i * h, 2, h);
      x += len;
    }
    g.fillStyle = 'rgba(0,0,0,0.22)';
    g.fillRect(0, i * h, size, 2);
  }
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, v + amt));
  return `rgb(${c(n >> 16)},${c((n >> 8) & 255)},${c(n & 255)})`;
}

const FLOOR_TEXTURES = {
  oak:    { m: 2.4, draw: (g, s) => planks(g, s, '#c19a6b', 1) },
  walnut: { m: 2.4, draw: (g, s) => planks(g, s, '#8a5f3c', 2) },
  deck:   { m: 2.0, draw: (g, s) => planks(g, s, '#9c7b5b', 3) },
  tile: { m: 1.8, draw: (g, s) => {
    g.fillStyle = '#d8d6d0'; g.fillRect(0, 0, s, s);
    const n = 3, t = s / n, r = rng(4);
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      g.fillStyle = shade('#e6e3dc', (r() - 0.5) * 10);
      g.fillRect(i * t + 2, j * t + 2, t - 4, t - 4);
    }
  } },
  marble: { m: 2.4, draw: (g, s) => {
    g.fillStyle = '#f1efea'; g.fillRect(0, 0, s, s);
    const r = rng(5);
    g.strokeStyle = 'rgba(120,120,130,0.18)';
    for (let k = 0; k < 18; k++) {
      g.lineWidth = 0.5 + r() * 2;
      g.beginPath();
      let x = r() * s, y = r() * s;
      g.moveTo(x, y);
      for (let i = 0; i < 6; i++) { x += (r() - 0.3) * 80; y += (r() - 0.5) * 80; g.lineTo(x, y); }
      g.stroke();
    }
    g.fillStyle = 'rgba(0,0,0,0.12)';
    g.fillRect(0, 0, s, 2); g.fillRect(0, 0, 2, s);
    g.fillRect(0, s / 2, s, 1.5); g.fillRect(s / 2, 0, 1.5, s);
  } },
  stone: { m: 2.0, draw: (g, s) => {
    g.fillStyle = '#c9c7c2'; g.fillRect(0, 0, s, s);
    const r = rng(6);
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = `rgba(${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},${r() > 0.5 ? 255 : 0},0.05)`;
      g.fillRect(r() * s, r() * s, 2, 2);
    }
    g.fillStyle = 'rgba(0,0,0,0.15)';
    g.fillRect(0, 0, s, 2); g.fillRect(0, 0, 2, s);
  } },
  rubber: { m: 1.5, draw: (g, s) => {
    g.fillStyle = '#3d4148'; g.fillRect(0, 0, s, s);
    const r = rng(7);
    for (let i = 0; i < 1500; i++) {
      g.fillStyle = ['#5b8def', '#e8e8e8', '#6b6f78'][i % 3];
      g.globalAlpha = 0.35;
      g.fillRect(r() * s, r() * s, 2, 2);
    }
    g.globalAlpha = 1;
  } },
  grass: { m: 6, draw: (g, s) => {
    g.fillStyle = '#7fa35a'; g.fillRect(0, 0, s, s);
    const r = rng(8);
    for (let i = 0; i < 4000; i++) {
      g.fillStyle = shade('#7fa35a', (r() - 0.5) * 40);
      g.fillRect(r() * s, r() * s, 2, 3);
    }
  } },
  paving: { m: 3, draw: (g, s) => {
    g.fillStyle = '#b9b4aa'; g.fillRect(0, 0, s, s);
    const n = 4, t = s / n, r = rng(9);
    for (let i = 0; i < n; i++) for (let j = 0; j < n * 2; j++) {
      g.fillStyle = shade('#cfcabf', (r() - 0.5) * 16);
      g.fillRect(i * t + ((j % 2) * t) / 2 + 1, (j * t) / 2 + 1, t - 2, t / 2 - 2);
    }
  } },
};

export function floorTexture(kind, w, d) {
  const def = FLOOR_TEXTURES[kind] || FLOOR_TEXTURES.stone;
  const base = canvasTexture(kind, 512, def.draw);
  const t = base.clone();
  t.needsUpdate = true;
  t.repeat.set(w / def.m, d / def.m);
  return t;
}

// ----- Shared materials -----------------------------------------------------
const matCache = new Map();
export function mat(key, params) {
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial(params));
  return matCache.get(key);
}

export const M = {
  wall: () => mat('wall', { color: 0xe9e3d8, roughness: 0.95 }),
  wallEdge: () => mat('wallEdge', { color: 0x9b958a, roughness: 0.9 }),
  frame: () => mat('frame', { color: 0x2b2e33, roughness: 0.5, metalness: 0.6 }),
  glass: () => new THREE.MeshPhysicalMaterial({
    color: 0xbfd9e6, roughness: 0.05, metalness: 0, transmission: 0.0,
    transparent: true, opacity: 0.28, depthWrite: false, side: THREE.DoubleSide,
  }),
  fabric: (c) => mat(`fabric${c}`, { color: c, roughness: 1 }),
  wood: (c = 0x8b6a4a) => mat(`wood${c}`, { color: c, roughness: 0.7 }),
  metal: (c = 0xb8bcc2) => mat(`metal${c}`, { color: c, roughness: 0.35, metalness: 0.8 }),
  ceramic: () => mat('ceramic', { color: 0xffffff, roughness: 0.2 }),
  plant: () => mat('plant', { color: 0x4f8a4a, roughness: 0.9 }),
  pot: () => mat('pot', { color: 0xd7cbb8, roughness: 0.8 }),
  screen: () => mat('screen', { color: 0x111418, roughness: 0.2, metalness: 0.3 }),
  stone: (c = 0xe7e3dc) => mat(`stone${c}`, { color: c, roughness: 0.35 }),
  water: () => mat('water', { color: 0x3fa7d6, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.85 }),
};
