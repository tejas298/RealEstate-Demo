import { FLOOR_PLATE, ROOM_TYPES, getRooms, roomArea } from '../data/building.js';
import { computeOpenings } from '../three/rooms.js';

const NS = 'http://www.w3.org/2000/svg';
const el = (tag, attrs = {}, parent) => {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  if (parent) parent.appendChild(e);
  return e;
};

/** Points along a room side, in plan coordinates. */
function sideLine(r, side) {
  switch (side) {
    case 'n': return [[r.x, r.y], [r.x + r.w, r.y]];
    case 's': return [[r.x, r.y + r.d], [r.x + r.w, r.y + r.d]];
    case 'w': return [[r.x, r.y], [r.x, r.y + r.d]];
    case 'e': return [[r.x + r.w, r.y], [r.x + r.w, r.y + r.d]];
  }
}

/**
 * Render an architectural-style 2D floor plan as SVG.
 * options: { selected, onSelect(room), onHover(room|null), compact, units }
 */
export function renderPlan(floor, opts = {}) {
  const rooms = getRooms(floor);
  const openings = computeOpenings(rooms);
  const pad = opts.compact ? 0.6 : 2.2;
  const { width: W, depth: D } = FLOOR_PLATE;

  const svg = el('svg', {
    viewBox: `${-pad} ${-pad} ${W + pad * 2} ${D + pad * 2}`,
    class: `plan${opts.compact ? ' plan--compact' : ''}`,
    role: 'img',
    'aria-label': `${floor.name} floor plan`,
  });

  // hatch pattern for service areas
  const defs = el('defs', {}, svg);
  const pat = el('pattern', { id: `hatch-${opts.compact ? 'c' : 'f'}`, width: 0.4, height: 0.4, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(45)' }, defs);
  el('line', { x1: 0, y1: 0, x2: 0, y2: 0.4, class: 'plan-hatch' }, pat);

  if (!opts.compact) {
    // overall dimensions
    const dim = el('g', { class: 'plan-dim' }, svg);
    el('line', { x1: 0, y1: -1.2, x2: W, y2: -1.2 }, dim);
    el('line', { x1: 0, y1: -1.5, x2: 0, y2: -0.9 }, dim);
    el('line', { x1: W, y1: -1.5, x2: W, y2: -0.9 }, dim);
    el('text', { x: W / 2, y: -1.45, 'text-anchor': 'middle' }, dim).textContent = `${W.toFixed(1)} m`;
    el('line', { x1: -1.2, y1: 0, x2: -1.2, y2: D }, dim);
    el('line', { x1: -1.5, y1: 0, x2: -0.9, y2: 0 }, dim);
    el('line', { x1: -1.5, y1: D, x2: -0.9, y2: D }, dim);
    const t = el('text', { x: -1.45, y: D / 2, 'text-anchor': 'middle', transform: `rotate(-90 -1.45 ${D / 2})` }, dim);
    t.textContent = `${D.toFixed(1)} m`;
    // street / front label
    el('text', { x: W / 2, y: D + 1.85, 'text-anchor': 'middle', class: 'plan-note' }, svg).textContent = 'REAR · GARDEN SIDE';
    el('text', { x: 0, y: -1.45, class: 'plan-note' }, svg).textContent = 'FRONT · HARBOUR VIEW';
    // north arrow
    const na = el('g', { class: 'plan-north', transform: `translate(${W + 1.1} ${-1.1})` }, svg);
    el('circle', { r: 0.6 }, na);
    el('path', { d: 'M0 -0.5 L0.25 0.35 L0 0.18 L-0.25 0.35 Z' }, na);
    el('text', { y: -0.75, 'text-anchor': 'middle' }, na).textContent = 'N';
  }

  const roomLayer = el('g', {}, svg);
  const wallLayer = el('g', { class: 'plan-walls' }, svg);
  const labelLayer = el('g', { class: 'plan-labels' }, svg);
  const nodes = new Map();

  for (const r of rooms) {
    const type = ROOM_TYPES[r.type] || ROOM_TYPES.core;
    const g = el('g', { class: 'plan-room', 'data-id': r.id, tabindex: opts.compact ? -1 : 0 }, roomLayer);
    el('rect', { x: r.x, y: r.y, width: r.w, height: r.d, fill: type.color, class: 'plan-fill' }, g);
    if (['core', 'lift', 'stairs'].includes(r.type)) {
      el('rect', { x: r.x, y: r.y, width: r.w, height: r.d, fill: `url(#hatch-${opts.compact ? 'c' : 'f'})`, class: 'plan-hatchfill' }, g);
    }
    if (r.type === 'stairs') {
      for (let i = 1; i < 10; i++) el('line', { x1: r.x + 0.1, x2: r.x + r.w - 0.1, y1: r.y + 0.3 + i * 0.45, y2: r.y + 0.3 + i * 0.45, class: 'plan-thin' }, g);
    }
    if (r.type === 'lift') {
      el('line', { x1: r.x + 0.3, y1: r.y + 0.3, x2: r.x + r.w - 0.3, y2: r.y + r.d - 0.3, class: 'plan-thin' }, g);
      el('line', { x1: r.x + r.w - 0.3, y1: r.y + 0.3, x2: r.x + 0.3, y2: r.y + r.d - 0.3, class: 'plan-thin' }, g);
    }
    nodes.set(r.id, g);

    // walls with gaps for doors, blue lines for windows
    const ops = openings.get(r.id);
    for (const side of ['n', 's', 'w', 'e']) {
      const [[x0, y0], [x1, y1]] = sideLine(r, side);
      const len = Math.hypot(x1 - x0, y1 - y0);
      const dir = [(x1 - x0) / len, (y1 - y0) / len];
      const at = (u) => [x0 + dir[0] * u, y0 + dir[1] * u];
      if ((r.open || []).includes(side)) {
        el('line', { x1: x0, y1: y0, x2: x1, y2: y1, class: 'plan-rail' }, wallLayer);
        continue;
      }
      const list = [...ops[side]].sort((a, b) => a.at - b.at);
      let cur = 0;
      for (const o of list) {
        if (o.at > cur) {
          const [a, b] = [at(cur), at(o.at)];
          el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'plan-wall' }, wallLayer);
        }
        const [a, b] = [at(o.at), at(o.at + o.width)];
        if (o.kind === 'window') {
          el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'plan-window' }, wallLayer);
        } else if (!o.mirrored && o.width <= 1.3) {
          // door swing arc into this room
          const inward = { n: [0, 1], s: [0, -1], w: [1, 0], e: [-1, 0] }[side];
          const tip = [a[0] + inward[0] * o.width, a[1] + inward[1] * o.width];
          const sweep = side === 'n' || side === 'e' ? 1 : 0;
          el('path', { d: `M${a[0]} ${a[1]} L${tip[0]} ${tip[1]} A${o.width} ${o.width} 0 0 ${sweep} ${b[0]} ${b[1]}`, class: 'plan-door' }, wallLayer);
        }
        cur = o.at + o.width;
      }
      if (cur < len) {
        const [a, b] = [at(cur), at(len)];
        el('line', { x1: a[0], y1: a[1], x2: b[0], y2: b[1], class: 'plan-wall' }, wallLayer);
      }
    }

    // labels
    const big = r.w >= 2.4 && r.d >= 2.4;
    const roomy = r.w >= 3.6 && r.d >= 2.4;
    const cx = r.x + r.w / 2;
    const cy = r.y + r.d / 2;
    const rotate = !big && r.d > r.w * 1.6;
    const lg = el('g', { transform: rotate ? `rotate(-90 ${cx} ${cy})` : '' }, labelLayer);
    const name = el('text', { x: cx, y: cy - (opts.compact ? 0 : 0.1), 'text-anchor': 'middle', class: 'plan-label' }, lg);
    name.textContent = r.name;
    if (opts.compact) name.setAttribute('class', 'plan-label plan-label--compact');
    if (!opts.compact && roomy) {
      el('text', { x: cx, y: cy + 0.55, 'text-anchor': 'middle', class: 'plan-sub' }, lg).textContent = `${r.w.toFixed(1)} × ${r.d.toFixed(1)} m · ${roomArea(r)} m²`;
    }
  }

  // unit outlines
  if (!opts.compact && floor.units.length > 1) {
    for (const u of floor.units) {
      const ur = rooms.filter((r) => r.unit === u.key);
      const x0 = Math.min(...ur.map((r) => r.x)), x1 = Math.max(...ur.map((r) => r.x + r.w));
      const y0 = Math.min(...ur.map((r) => r.y)), y1 = Math.max(...ur.map((r) => r.y + r.d));
      el('rect', { x: x0 + 0.08, y: y0 + 0.08, width: x1 - x0 - 0.16, height: y1 - y0 - 0.16, class: `plan-unit plan-unit--${u.status}` }, svg);
      const tag = el('g', { class: `plan-unittag plan-unittag--${u.status}`, transform: `translate(${(x0 + x1) / 2} ${D + 0.75})` }, svg);
      el('rect', { x: -3, y: -0.4, width: 6, height: 0.8, rx: 0.4 }, tag);
      el('text', { y: 0.16, 'text-anchor': 'middle' }, tag).textContent = `Unit ${u.id} · ${u.type} · ${u.status}`;
    }
  }

  const setSelected = (id) => nodes.forEach((n, k) => n.classList.toggle('is-selected', k === id));
  setSelected(opts.selected);

  for (const [id, n] of nodes) {
    const room = rooms.find((r) => r.id === id);
    n.addEventListener('click', () => opts.onSelect?.(room));
    n.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); opts.onSelect?.(room); } });
    n.addEventListener('pointerenter', () => opts.onHover?.(room));
    n.addEventListener('pointerleave', () => opts.onHover?.(null));
  }

  svg.setHover = (id) => nodes.forEach((n, k) => n.classList.toggle('is-hover', k === id));
  svg.setSelected = setSelected;
  return svg;
}
