import './style.css';
import { BUILDING, FLOORS, ROOM_TYPES, LAYOUTS, getFloor, getRoom, getRooms, roomArea, currency } from './data/building.js';
import { Viewer } from './three/viewer.js';
import { createBuildingStage, createFloorStage, createRoomStage } from './three/scenes.js';
import { renderPlan } from './ui/plan2d.js';

// ---------------------------------------------------------------------------
// DOM helpers
// ---------------------------------------------------------------------------
const $ = (s) => document.querySelector(s);
const h = (html) => {
  const t = document.createElement('template');
  t.innerHTML = html.trim();
  return t.content.firstElementChild;
};
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const panel = $('#panel');
const toolbar = $('#toolbar');
const tooltip = $('#tooltip');
const hint = $('#hint');
const planBox = $('#plan2d');
const canvasBox = $('#canvas3d');

const viewer = new Viewer(canvasBox);
const go = (hash) => { location.hash = hash; };

// Cache the exterior stage — it is the most expensive to build.
let buildingStage = null;
const getBuildingStage = () => (buildingStage ||= createBuildingStage());

const state = { route: null, floorMode: '2d', roomView: 'orbit' };

// ---------------------------------------------------------------------------
// Floor selector ("lift panel")
// ---------------------------------------------------------------------------
const lift = $('#lift');
lift.append(h(`<span class="lift__title">Floors</span>`));
[...FLOORS].reverse().forEach((f) => {
  const avail = f.units.filter((u) => u.status === 'available').length;
  const b = h(`<button type="button" class="lift__btn" data-level="${f.level}" title="${esc(f.name)}${f.units.length ? ` · ${avail} of ${f.units.length} available` : ''}">
      ${esc(f.short)}${avail ? '<i class="dot" aria-hidden="true"></i>' : ''}
    </button>`);
  b.addEventListener('click', () => go(`#floor-${f.level}`));
  b.addEventListener('pointerenter', () => state.route?.name === 'building' && getBuildingStage().setHover(f.level));
  b.addEventListener('pointerleave', () => state.route?.name === 'building' && getBuildingStage().setHover(null));
  lift.append(b);
});
const markLift = (level) => lift.querySelectorAll('.lift__btn').forEach((b) => b.classList.toggle('is-active', Number(b.dataset.level) === level));

// ---------------------------------------------------------------------------
// Shared fragments
// ---------------------------------------------------------------------------
const statusBadge = (s) => `<span class="badge badge--${s}">${s}</span>`;

function unitCard(floor, u) {
  const rooms = getRooms(floor).filter((r) => r.unit === u.key);
  return `
    <article class="unit">
      <header class="unit__head">
        <div>
          <h3>Unit ${esc(u.id)}</h3>
          <p class="muted">${esc(u.type)} · ${esc(u.facing)} facing</p>
        </div>
        ${statusBadge(u.status)}
      </header>
      <dl class="facts facts--3">
        <div><dt>Carpet</dt><dd>${u.carpet} m²</dd></div>
        <div><dt>Beds / Baths</dt><dd>${u.bedrooms} / ${u.baths}</dd></div>
        <div><dt>Price</dt><dd>${currency(u.price)}</dd></div>
      </dl>
      <ul class="roomlist">
        ${rooms.map((r) => roomRow(floor, r)).join('')}
      </ul>
    </article>`;
}

function roomRow(floor, r) {
  return `<li><a href="#floor-${floor.level}-room-${r.id}" data-room="${r.id}">
      <i class="swatch" style="background:${ROOM_TYPES[r.type].color}"></i>
      <span>${esc(r.name)}</span>
      <span class="muted">${r.w.toFixed(1)} × ${r.d.toFixed(1)} m</span>
      <span class="area">${roomArea(r)} m²</span>
    </a></li>`;
}

function setCrumbs(parts) {
  $('#crumbs').innerHTML = parts
    .map((p, i) => (i < parts.length - 1 ? `<a href="${p.href}">${esc(p.label)}</a>` : `<span aria-current="page">${esc(p.label)}</span>`))
    .join('<span class="sep" aria-hidden="true">/</span>');
}

function setToolbar(buttons) {
  toolbar.innerHTML = '';
  toolbar.hidden = !buttons.length;
  for (const group of buttons) {
    const seg = h(`<div class="seg" role="group"></div>`);
    for (const b of group) {
      const el = h(`<button type="button" class="${b.active ? 'is-active' : ''}" aria-pressed="${!!b.active}">${b.label}</button>`);
      el.addEventListener('click', b.onClick);
      seg.append(el);
    }
    toolbar.append(seg);
  }
}

function showTooltip(html, e) {
  if (!html || !e) { tooltip.hidden = true; return; }
  tooltip.innerHTML = html;
  tooltip.hidden = false;
  const r = canvasBox.getBoundingClientRect();
  tooltip.style.left = `${e.clientX - r.left + 14}px`;
  tooltip.style.top = `${e.clientY - r.top + 14}px`;
}

function show3D(on) {
  canvasBox.hidden = !on;
  planBox.hidden = on;
  if (on) viewer.resize();
}

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------
function viewBuilding() {
  const stage = getBuildingStage();
  stage.setSelected(null);
  show3D(true);
  viewer.setStage(stage);
  markLift(null);
  setCrumbs([{ label: 'Building' }]);
  setToolbar([]);
  hint.textContent = 'Drag to rotate · scroll to zoom · click any floor to open its plan';

  viewer.onHover = (t, e) => {
    const level = t?.userData.pick.level ?? null;
    stage.setHover(level);
    if (level === null) return showTooltip(null);
    const f = FLOORS[level];
    const avail = f.units.filter((u) => u.status === 'available').length;
    showTooltip(`<strong>${esc(f.name)}</strong><br>${f.units.length ? `${avail} of ${f.units.length} units available` : LAYOUTS[f.layout].label}<br><span class="muted">Click to view plan</span>`, e);
  };
  viewer.onPick = (t) => go(`#floor-${t.userData.pick.level}`);

  const units = FLOORS.flatMap((f) => f.units);
  const avail = units.filter((u) => u.status === 'available');
  const minPrice = Math.min(...avail.map((u) => u.price));

  panel.innerHTML = `
    <section class="hero">
      <p class="eyebrow">${esc(BUILDING.status)}</p>
      <h1>${esc(BUILDING.name)}</h1>
      <p class="lede">${esc(BUILDING.tagline)}</p>
      <p class="muted addr">${esc(BUILDING.address)}</p>
    </section>
    <dl class="facts facts--4">
      <div><dt>Floors</dt><dd>G + ${FLOORS.length - 1}</dd></div>
      <div><dt>Homes</dt><dd>${units.length}</dd></div>
      <div><dt>Available</dt><dd>${avail.length}</dd></div>
      <div><dt>From</dt><dd>${currency(minPrice)}</dd></div>
    </dl>
    <section>
      <h2>Choose a floor</h2>
      <ul class="floorlist">
        ${[...FLOORS].reverse().map((f) => {
          const a = f.units.filter((u) => u.status === 'available').length;
          return `<li><a href="#floor-${f.level}" data-level="${f.level}">
            <span class="floorlist__lv">${esc(f.short)}</span>
            <span class="floorlist__name">${esc(f.name)}<small>${esc(f.units.length ? f.units.map((u) => u.type).join(' + ') : LAYOUTS[f.layout].label)}</small></span>
            <span class="floorlist__avail ${a ? '' : 'is-none'}">${f.units.length ? `${a}/${f.units.length} free` : 'Amenities'}</span>
          </a></li>`;
        }).join('')}
      </ul>
    </section>
    <section>
      <h2>Amenities</h2>
      <ul class="chips">${BUILDING.amenities.map((a) => `<li>${esc(a)}</li>`).join('')}</ul>
    </section>
    <section>
      <h2>Specifications</h2>
      <dl class="specs">${BUILDING.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </section>
    <section class="muted small">
      <p>Developer: ${esc(BUILDING.developer)} · Possession: ${esc(BUILDING.possession)}<br>${esc(BUILDING.approvals)}</p>
    </section>`;

  panel.querySelectorAll('.floorlist a').forEach((a) => {
    a.addEventListener('pointerenter', () => stage.setHover(Number(a.dataset.level)));
    a.addEventListener('pointerleave', () => stage.setHover(null));
  });
}

function viewFloor(level) {
  const floor = getFloor(level);
  if (!floor) return go('#building');
  markLift(floor.level);
  setCrumbs([{ label: 'Building', href: '#building' }, { label: floor.name }]);
  showTooltip(null);

  const rooms = getRooms(floor);
  let stage3d = null;
  let plan = null;

  const render = () => {
    setToolbar([[
      { label: '2D Floor plan', active: state.floorMode === '2d', onClick: () => { state.floorMode = '2d'; render(); } },
      { label: '3D Floor', active: state.floorMode === '3d', onClick: () => { state.floorMode = '3d'; render(); } },
    ]]);
    if (state.floorMode === '2d') {
      show3D(false);
      plan = renderPlan(floor, {
        onSelect: (r) => go(`#floor-${floor.level}-room-${r.id}`),
        onHover: (r) => highlightRow(r?.id),
      });
      planBox.replaceChildren(plan);
      hint.textContent = 'Click a room to see it in 3D';
    } else {
      plan = null;
      show3D(true);
      stage3d = createFloorStage(floor);
      viewer.setStage(stage3d);
      viewer.onHover = (t, e) => {
        const id = t?.userData.pick.id ?? null;
        stage3d.setHover(id);
        highlightRow(id);
        const r = id && rooms.find((x) => x.id === id);
        showTooltip(r ? `<strong>${esc(r.name)}</strong><br>${r.w.toFixed(1)} × ${r.d.toFixed(1)} m · ${roomArea(r)} m²` : null, e);
      };
      viewer.onPick = (t) => go(`#floor-${floor.level}-room-${t.userData.pick.id}`);
      hint.textContent = 'Drag to rotate · click a room to step inside';
    }
  };

  const highlightRow = (id) => {
    panel.querySelectorAll('[data-room]').forEach((a) => a.classList.toggle('is-hover', a.dataset.room === id));
  };

  const prev = getFloor(floor.level - 1);
  const next = getFloor(floor.level + 1);
  const common = rooms.filter((r) => !r.unit || !floor.units.some((u) => u.key === r.unit));

  panel.innerHTML = `
    <section class="hero hero--floor">
      <div class="pager">
        <a class="btn btn--ghost ${prev ? '' : 'is-disabled'}" href="${prev ? `#floor-${prev.level}` : '#'}" aria-label="Floor below">↓</a>
        <div>
          <p class="eyebrow">${esc(LAYOUTS[floor.layout].label)}</p>
          <h1>${esc(floor.name)}</h1>
        </div>
        <a class="btn btn--ghost ${next ? '' : 'is-disabled'}" href="${next ? `#floor-${next.level}` : '#'}" aria-label="Floor above">↑</a>
      </div>
      <p class="muted">Floor-to-floor height ${floor.height.toFixed(1)} m · ${rooms.length} spaces</p>
    </section>
    ${floor.units.map((u) => unitCard(floor, u)).join('')}
    ${common.length ? `<section><h2>${floor.units.length ? 'Common areas' : 'Spaces on this floor'}</h2><ul class="roomlist">${common.map((r) => roomRow(floor, r)).join('')}</ul></section>` : ''}
    <section class="legend">
      <h2>Legend</h2>
      <ul>
        <li><i class="lg lg--wall"></i>Wall</li><li><i class="lg lg--win"></i>Window</li>
        <li><i class="lg lg--door"></i>Door swing</li><li><i class="lg lg--rail"></i>Glass railing</li>
      </ul>
    </section>`;

  panel.querySelectorAll('[data-room]').forEach((a) => {
    a.addEventListener('pointerenter', () => { plan?.setHover(a.dataset.room); stage3d?.setHover(a.dataset.room); });
    a.addEventListener('pointerleave', () => { plan?.setHover(null); stage3d?.setHover(null); });
  });

  render();
}

const ROOM_NOTES = {
  living: ['Engineered oak flooring', 'Full-height glazing to balcony', 'Provision for split AC'],
  dining: ['Engineered oak flooring', 'Pendant light point', 'Open to kitchen'],
  kitchen: ['Quartz counter with SS sink', 'Modular cabinets', 'Chimney & hob provision', 'Anti-skid ceramic tiles'],
  bedroom: ['Walnut laminate flooring', 'Built-in wardrobe', 'Double-glazed windows', 'AC provision'],
  bathroom: ['Italian marble floor & dado', 'Premium sanitary ware', 'Hot & cold mixer', 'Exhaust fan'],
  balcony: ['Weatherproof deck flooring', 'Frameless glass railing', 'Outdoor light point'],
  passage: ['Video door phone', 'Shoe-cabinet niche'],
  study: ['Built-in bookshelves', 'Data & power points'],
  lobby: ['Double-height entrance', 'Concierge desk', 'Marble flooring'],
  retail: ['Street frontage', 'Separate entrance'],
  gym: ['Rubber sports flooring', 'Cardio & strength zones'],
  office: ['Visitor desk', 'CCTV control'],
  lift: ['2 × 13-passenger lifts', 'Power backup'],
  stairs: ['Fire-rated staircase', 'Emergency lighting'],
  core: ['Common lobby', 'Fire detection & sprinklers'],
};

function viewRoom(level, id) {
  const floor = getFloor(level);
  const room = floor && getRoom(floor, id);
  if (!room) return go(floor ? `#floor-${level}` : '#building');
  markLift(floor.level);
  showTooltip(null);
  setCrumbs([{ label: 'Building', href: '#building' }, { label: floor.name, href: `#floor-${floor.level}` }, { label: room.name }]);

  show3D(true);
  const stage = createRoomStage(floor, room);
  viewer.setStage(stage);
  viewer.onHover = () => {};
  viewer.onPick = () => {};
  state.roomView = 'orbit';

  const setView = (v) => {
    state.roomView = v;
    const cam = stage.views[v];
    viewer.flyTo(cam.position, cam.target, 900);
    // At eye level the target sits just in front of the camera, so dragging
    // turns your head instead of orbiting the room.
    const eye = v === 'eye';
    viewer.controls.minDistance = eye ? 0.01 : 1;
    viewer.controls.enablePan = !eye;
    viewer.controls.enableZoom = !eye;
    viewer.controls.rotateSpeed = eye ? -0.35 : 1;
    viewer.controls.maxPolarAngle = eye ? Math.PI * 0.8 : Math.PI / 2 - 0.05;
    renderBar();
  };
  const renderBar = () => setToolbar([[
    { label: 'Orbit', active: state.roomView === 'orbit', onClick: () => setView('orbit') },
    { label: 'Eye level', active: state.roomView === 'eye', onClick: () => setView('eye') },
    { label: 'Top', active: state.roomView === 'top', onClick: () => setView('top') },
  ]]);
  renderBar();
  hint.textContent = 'Drag to look around · scroll to zoom · walls between you and the room turn see-through';

  const rooms = getRooms(floor);
  const peers = rooms.filter((r) => r.unit === room.unit);
  const i = peers.indexOf(room);
  const prev = peers[(i - 1 + peers.length) % peers.length];
  const next = peers[(i + 1) % peers.length];
  const unit = floor.units.find((u) => u.key === room.unit);
  const type = ROOM_TYPES[room.type];
  const windows = (room.windows || []).length;

  panel.innerHTML = `
    <section class="hero hero--floor">
      <div class="pager">
        <a class="btn btn--ghost" href="#floor-${floor.level}-room-${prev.id}" aria-label="Previous room">←</a>
        <div>
          <p class="eyebrow">${esc(floor.name)}${unit ? ` · Unit ${esc(unit.id)}` : ''}</p>
          <h1>${esc(room.name)}</h1>
        </div>
        <a class="btn btn--ghost" href="#floor-${floor.level}-room-${next.id}" aria-label="Next room">→</a>
      </div>
    </section>
    <dl class="facts facts--3">
      <div><dt>Size</dt><dd>${room.w.toFixed(1)} × ${room.d.toFixed(1)} m</dd></div>
      <div><dt>Area</dt><dd>${roomArea(room)} m²</dd></div>
      <div><dt>Ceiling</dt><dd>3.0 m</dd></div>
      <div><dt>Type</dt><dd>${esc(type.label)}</dd></div>
      <div><dt>Windows</dt><dd>${windows || '—'}</dd></div>
      <div><dt>Area (ft²)</dt><dd>${Math.round(roomArea(room) * 10.764)}</dd></div>
    </dl>
    <section>
      <h2>Where it is</h2>
      <div class="minimap" id="minimap"></div>
    </section>
    <section>
      <h2>Finishes &amp; features</h2>
      <ul class="ticks">${(ROOM_NOTES[room.type] || []).map((n) => `<li>${esc(n)}</li>`).join('')}</ul>
    </section>
    ${unit ? `<section class="cta">
      <div><p class="muted">Unit ${esc(unit.id)} · ${esc(unit.type)}</p><strong>${currency(unit.price)}</strong> ${statusBadge(unit.status)}</div>
      <button class="btn btn--accent" type="button" data-enquire>Enquire</button>
    </section>` : ''}
    <a class="btn btn--ghost btn--block" href="#floor-${floor.level}">← Back to ${esc(floor.name)} plan</a>`;

  const mini = renderPlan(floor, { compact: true, selected: room.id, onSelect: (r) => go(`#floor-${floor.level}-room-${r.id}`) });
  $('#minimap').append(mini);
  panel.querySelector('[data-enquire]')?.addEventListener('click', () => openEnquiry(`Unit ${unit.id} · ${floor.name}`));
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------
function route() {
  const m = location.hash.match(/^#floor-(\d+)(?:-room-([\w-]+))?$/);
  const prevFloor = state.route?.level;
  if (!m) state.route = { name: 'building' };
  else if (m[2]) state.route = { name: 'room', level: Number(m[1]), id: m[2] };
  else state.route = { name: 'floor', level: Number(m[1]) };

  if (state.route.name === 'building') viewBuilding();
  else if (state.route.name === 'floor') {
    if (prevFloor === undefined) state.floorMode = '2d';
    viewFloor(state.route.level);
  } else viewRoom(state.route.level, state.route.id);
  panel.scrollTop = 0;
}
window.addEventListener('hashchange', route);
route();

// ---------------------------------------------------------------------------
// Enquiry dialog (front-end only — wire this to your CRM / email service)
// ---------------------------------------------------------------------------
const dialog = $('#enquiry');
function openEnquiry(context) {
  $('#enquiry-context').textContent = context ? `About: ${context}` : "Tell us when you'd like to visit.";
  dialog.showModal();
}
$('#enquire-btn').addEventListener('click', () => {
  const r = state.route;
  const f = r?.level !== undefined ? getFloor(r.level) : null;
  openEnquiry(f ? f.name : '');
});
dialog.addEventListener('close', () => {
  if (dialog.returnValue === 'ok') {
    const toast = h(`<div class="toast" role="status">Request recorded. This demo doesn't send it anywhere yet.</div>`);
    document.body.append(toast);
    setTimeout(() => toast.remove(), 3500);
    $('#enquiry-form').reset();
  }
});
