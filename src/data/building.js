// ---------------------------------------------------------------------------
// Building data model
// ---------------------------------------------------------------------------
// Everything the site shows (3D exterior, floor plans, 3D rooms, prices) is
// generated from this file. To list a different property, edit this data.
//
// Plan coordinates are in metres. x grows to the right, y grows "down" the
// plan (towards the back of the building). y = 0 is the front facade.
//
// Room fields
//   id, name, type          type drives furniture + flooring (see ROOM_TYPES)
//   x, y, w, d              rectangle on the floor plate
//   doors   [{ side, at, width }]   side: 'n' (y min), 's' (y max), 'w' (x min), 'e' (x max)
//                                  at: distance from the start of that wall (left / top)
//   windows [{ side, at, width }]
//   open    ['n', ...]     sides drawn as a glass railing instead of a wall (balconies)
// Doors are automatically mirrored onto the neighbouring room's wall.
// ---------------------------------------------------------------------------

export const FLOOR_PLATE = { width: 28, depth: 16 };

export const ROOM_TYPES = {
  living:   { label: 'Living',     floor: 'oak',      color: '#e9d8bd' },
  dining:   { label: 'Dining',     floor: 'oak',      color: '#ecdcc0' },
  kitchen:  { label: 'Kitchen',    floor: 'tile',     color: '#dfe6e9' },
  bedroom:  { label: 'Bedroom',    floor: 'walnut',   color: '#e4d3c3' },
  bathroom: { label: 'Bathroom',   floor: 'marble',   color: '#d9e7ef' },
  balcony:  { label: 'Balcony',    floor: 'deck',     color: '#d6e4cf' },
  passage:  { label: 'Hallway',    floor: 'oak',      color: '#efe7da' },
  study:    { label: 'Study',      floor: 'walnut',   color: '#e3d6c6' },
  closet:   { label: 'Wardrobe',   floor: 'walnut',   color: '#e6dccf' },
  lobby:    { label: 'Lobby',      floor: 'marble',   color: '#ece6dc' },
  core:     { label: 'Common',     floor: 'stone',    color: '#e2e2e2' },
  lift:     { label: 'Lift',       floor: 'stone',    color: '#cfd3d8' },
  stairs:   { label: 'Stairs',     floor: 'stone',    color: '#d4d4d4' },
  retail:   { label: 'Retail',     floor: 'stone',    color: '#f1e3cf' },
  gym:      { label: 'Fitness',    floor: 'rubber',   color: '#d9d9e8' },
  office:   { label: 'Office',     floor: 'oak',      color: '#e6e0d4' },
};

// ----- Typical 2 BHK apartment (12 m x 16 m), drawn for the left side -----
const UNIT_2BHK = [
  { key: 'balcony', name: 'Balcony', type: 'balcony', x: 0, y: 0, w: 7.5, d: 1.8, open: ['n'] },
  { key: 'living', name: 'Living Room', type: 'living', x: 0, y: 1.8, w: 7.5, d: 5.4,
    doors: [{ side: 'n', at: 4.2, width: 3 }], windows: [{ side: 'w', at: 1.2, width: 3 }] },
  { key: 'kitchen', name: 'Kitchen', type: 'kitchen', x: 7.5, y: 0, w: 4.5, d: 3.8,
    windows: [{ side: 'n', at: 1.0, width: 2.4 }] },
  { key: 'dining', name: 'Dining', type: 'dining', x: 7.5, y: 3.8, w: 4.5, d: 3.4,
    doors: [{ side: 'n', at: 1.6, width: 1.2 }, { side: 'w', at: 0.6, width: 2.2 }] },
  { key: 'hall', name: 'Entrance Hall', type: 'passage', x: 0, y: 7.2, w: 12, d: 1.4,
    doors: [{ side: 'e', at: 0.25, width: 1.0 }, { side: 'n', at: 9.0, width: 1.6 }] },
  { key: 'master', name: 'Master Bedroom', type: 'bedroom', x: 0, y: 8.6, w: 4.5, d: 7.4,
    doors: [{ side: 'n', at: 3.2, width: 0.9 }, { side: 'e', at: 4.5, width: 0.8 }],
    windows: [{ side: 's', at: 0.8, width: 2.6 }, { side: 'w', at: 2.2, width: 2.4 }] },
  { key: 'mbath', name: 'Master Bath', type: 'bathroom', x: 4.5, y: 11.6, w: 2.5, d: 4.4,
    windows: [{ side: 's', at: 0.8, width: 0.9 }] },
  { key: 'cbath', name: 'Common Bath', type: 'bathroom', x: 4.5, y: 8.6, w: 2.5, d: 3.0,
    doors: [{ side: 'n', at: 0.8, width: 0.8 }] },
  { key: 'bed2', name: 'Bedroom 2', type: 'bedroom', x: 7, y: 8.6, w: 5, d: 7.4,
    doors: [{ side: 'n', at: 0.4, width: 0.9 }], windows: [{ side: 's', at: 1.2, width: 2.6 }] },
];

const CORE = [
  { key: 'duct', name: 'Services', type: 'core', x: 12, y: 0, w: 4, d: 4 },
  { key: 'corridor', name: 'Lift Lobby', type: 'core', x: 12, y: 4, w: 4, d: 7,
    doors: [{ side: 's', at: 0.5, width: 1.2 }, { side: 's', at: 2.4, width: 1.2 }] },
  { key: 'lift', name: 'Lifts', type: 'lift', x: 12, y: 11, w: 2, d: 5 },
  { key: 'stairs', name: 'Staircase', type: 'stairs', x: 14, y: 11, w: 2, d: 5 },
];

// Mirror a room left <-> right across the floor plate centre line.
function mirrorRoom(r) {
  const flipSide = (s) => (s === 'e' ? 'w' : s === 'w' ? 'e' : s);
  const flipOpening = (o) => {
    if (o.side === 'n' || o.side === 's') return { ...o, at: r.w - o.at - o.width };
    return { ...o, side: flipSide(o.side) };
  };
  return {
    ...r,
    x: FLOOR_PLATE.width - r.x - r.w,
    doors: (r.doors || []).map(flipOpening),
    windows: (r.windows || []).map(flipOpening),
    open: (r.open || []).map(flipSide),
  };
}

const withPrefix = (rooms, prefix, unit) =>
  rooms.map((r) => ({ ...r, id: `${prefix}-${r.key}`, unit }));

// ----- Layouts --------------------------------------------------------------
export const LAYOUTS = {
  typical: {
    label: 'Typical residential floor',
    rooms: [
      ...withPrefix(UNIT_2BHK, 'A', 'A'),
      ...withPrefix(UNIT_2BHK.map(mirrorRoom), 'B', 'B'),
      ...withPrefix(CORE, 'C', null),
    ],
  },

  penthouse: {
    label: 'Penthouse floor',
    rooms: withPrefix([
      { key: 'terrace', name: 'Sky Terrace', type: 'balcony', x: 0, y: 0, w: 12, d: 2.4, open: ['n', 'w'] },
      { key: 'living', name: 'Grand Living', type: 'living', x: 0, y: 2.4, w: 12, d: 6,
        doors: [{ side: 'n', at: 3, width: 5 }], windows: [{ side: 'w', at: 1, width: 4 }] },
      { key: 'hall', name: 'Gallery Hall', type: 'passage', x: 0, y: 8.4, w: 12, d: 1.4,
        doors: [{ side: 'n', at: 8, width: 2.4 }, { side: 'e', at: 0.2, width: 1.0 }] },
      { key: 'master', name: 'Master Suite', type: 'bedroom', x: 0, y: 9.8, w: 6, d: 6.2,
        doors: [{ side: 'n', at: 4.6, width: 1.0 }, { side: 'e', at: 3.6, width: 0.9 }],
        windows: [{ side: 's', at: 1, width: 3.5 }, { side: 'w', at: 1.5, width: 3 }] },
      { key: 'mbath', name: 'Master Bath', type: 'bathroom', x: 6, y: 9.8, w: 3, d: 6.2,
        windows: [{ side: 's', at: 1, width: 1.2 }] },
      { key: 'study', name: 'Study', type: 'study', x: 9, y: 9.8, w: 3, d: 6.2,
        doors: [{ side: 'n', at: 1, width: 0.9 }], windows: [{ side: 's', at: 0.6, width: 1.8 }] },
      { key: 'bar', name: 'Bar Lounge', type: 'living', x: 12, y: 0, w: 4, d: 4,
        doors: [{ side: 's', at: 1.4, width: 1.2 }], windows: [{ side: 'n', at: 0.6, width: 2.8 }] },
      { key: 'foyer', name: 'Private Foyer', type: 'core', x: 12, y: 4, w: 4, d: 7,
        doors: [{ side: 's', at: 0.5, width: 1.2 }, { side: 's', at: 2.4, width: 1.2 }, { side: 'e', at: 2, width: 1.4 }] },
      { key: 'lift', name: 'Private Lift', type: 'lift', x: 12, y: 11, w: 2, d: 5 },
      { key: 'stairs', name: 'Staircase', type: 'stairs', x: 14, y: 11, w: 2, d: 5 },
      { key: 'dining', name: 'Dining', type: 'dining', x: 16, y: 0, w: 6, d: 6,
        windows: [{ side: 'n', at: 1, width: 4 }], doors: [{ side: 's', at: 1.5, width: 3 }] },
      { key: 'kitchen', name: 'Chef Kitchen', type: 'kitchen', x: 22, y: 0, w: 6, d: 6,
        windows: [{ side: 'n', at: 1.5, width: 3 }, { side: 'e', at: 1.5, width: 3 }], doors: [{ side: 'w', at: 2, width: 1.6 }] },
      { key: 'family', name: 'Family Lounge', type: 'living', x: 16, y: 6, w: 12, d: 2.4,
        windows: [{ side: 'e', at: 0.5, width: 1.4 }], doors: [{ side: 's', at: 3, width: 3 }] },
      { key: 'hall2', name: 'Bedroom Hall', type: 'passage', x: 16, y: 8.4, w: 12, d: 1.4 },
      { key: 'bed2', name: 'Bedroom 2', type: 'bedroom', x: 16, y: 9.8, w: 5, d: 6.2,
        doors: [{ side: 'n', at: 0.6, width: 0.9 }], windows: [{ side: 's', at: 1.2, width: 2.6 }] },
      { key: 'bath2', name: 'Bath 2', type: 'bathroom', x: 21, y: 9.8, w: 2.5, d: 6.2,
        doors: [{ side: 'n', at: 0.8, width: 0.8 }], windows: [{ side: 's', at: 0.8, width: 0.9 }] },
      { key: 'bed3', name: 'Bedroom 3', type: 'bedroom', x: 23.5, y: 9.8, w: 4.5, d: 6.2,
        doors: [{ side: 'n', at: 3, width: 0.9 }], windows: [{ side: 's', at: 1, width: 2.4 }, { side: 'e', at: 1.6, width: 2.4 }] },
    ], 'PH', 'PH'),
  },

  ground: {
    label: 'Ground floor & amenities',
    rooms: withPrefix([
      { key: 'lobby', name: 'Grand Lobby', type: 'lobby', x: 0, y: 0, w: 12, d: 10,
        doors: [{ side: 'n', at: 4.5, width: 3 }, { side: 'e', at: 5, width: 2.4 }],
        windows: [{ side: 'n', at: 0.6, width: 3.4 }, { side: 'n', at: 8, width: 3.4 }, { side: 'w', at: 1.5, width: 6 }] },
      { key: 'lounge', name: 'Residents Lounge', type: 'living', x: 0, y: 10, w: 6, d: 6,
        doors: [{ side: 'n', at: 2.5, width: 1.4 }], windows: [{ side: 's', at: 1, width: 4 }, { side: 'w', at: 1, width: 4 }] },
      { key: 'office', name: 'Management Office', type: 'office', x: 6, y: 10, w: 6, d: 6,
        doors: [{ side: 'n', at: 2.5, width: 1.0 }], windows: [{ side: 's', at: 1, width: 4 }] },
      { key: 'vestibule', name: 'Side Entrance', type: 'core', x: 12, y: 0, w: 4, d: 4,
        doors: [{ side: 'n', at: 1.2, width: 1.6 }, { side: 's', at: 1.2, width: 1.6 }] },
      { key: 'liftlobby', name: 'Lift Lobby', type: 'core', x: 12, y: 4, w: 4, d: 7,
        doors: [{ side: 's', at: 0.5, width: 1.2 }, { side: 's', at: 2.4, width: 1.2 }, { side: 'e', at: 1, width: 1.6 }] },
      { key: 'lift', name: 'Lifts', type: 'lift', x: 12, y: 11, w: 2, d: 5 },
      { key: 'stairs', name: 'Staircase', type: 'stairs', x: 14, y: 11, w: 2, d: 5 },
      { key: 'cafe', name: 'Café & Retail', type: 'retail', x: 16, y: 0, w: 12, d: 8,
        doors: [{ side: 'n', at: 5, width: 2 }],
        windows: [{ side: 'n', at: 0.6, width: 4 }, { side: 'n', at: 7.4, width: 4 }, { side: 'e', at: 1, width: 6 }] },
      { key: 'gym', name: 'Fitness Centre', type: 'gym', x: 16, y: 8, w: 12, d: 8,
        doors: [{ side: 'w', at: 0.6, width: 1.4 }],
        windows: [{ side: 's', at: 1, width: 10 }, { side: 'e', at: 1, width: 6 }] },
    ], 'G', null),
  },
};

// ----- Units for sale -------------------------------------------------------
export const UNIT_TYPES = {
  A:  { type: '2 BHK', facing: 'West',  carpet: 88,  bedrooms: 2, baths: 2, basePrice: 11500000 },
  B:  { type: '2 BHK', facing: 'East',  carpet: 88,  bedrooms: 2, baths: 2, basePrice: 11800000 },
  PH: { type: '3 BHK Penthouse', facing: 'Panoramic', carpet: 352, bedrooms: 3, baths: 2, basePrice: 52000000 },
};

// Deterministic "sold / reserved / available" so the demo looks realistic.
const STATUS_PATTERN = ['available', 'sold', 'available', 'reserved', 'sold', 'available', 'available', 'sold', 'available'];

function unitsFor(level, layout) {
  if (layout === 'ground') return [];
  const keys = layout === 'penthouse' ? ['PH'] : ['A', 'B'];
  return keys.map((k, i) => {
    const t = UNIT_TYPES[k];
    // Higher floors cost a little more.
    const price = Math.round((t.basePrice * (1 + level * 0.018)) / 100000) * 100000;
    return {
      id: `${level}${k}`,
      key: k,
      ...t,
      price,
      status: layout === 'penthouse' ? 'available' : STATUS_PATTERN[(level * 2 + i) % STATUS_PATTERN.length],
    };
  });
}

const TOTAL_FLOORS = 11; // ground + 9 typical + penthouse

export const FLOORS = Array.from({ length: TOTAL_FLOORS }, (_, level) => {
  const layout = level === 0 ? 'ground' : level === TOTAL_FLOORS - 1 ? 'penthouse' : 'typical';
  return {
    level,
    name: level === 0 ? 'Ground Floor' : layout === 'penthouse' ? 'Penthouse' : `Floor ${level}`,
    short: level === 0 ? 'G' : layout === 'penthouse' ? 'PH' : String(level),
    layout,
    height: level === 0 ? 4.5 : 3.4,
    units: unitsFor(level, layout),
  };
});

export const BUILDING = {
  name: 'Saniket 3D Experience',
  tagline: 'Illustrative tower showing how buyers can explore a Saniket project floor by floor',
  address: 'Concept demo · Pune',
  developer: 'Saniket Builders',
  possession: 'Sample',
  status: 'Concept demo · sample data',
  approvals: 'Illustrative model with sample prices and availability',
  floors: FLOORS,
  amenities: [
    'Basketball Court', 'Swimming Pools', 'Jogging Track', 'Billiards Table', 'Tennis Court',
    'Gymnasium', 'Open Space', 'Pets Park', '24/7 CCTV', 'Highspeed Elevators',
  ],
  specs: [
    ['Flooring', 'Vitrified & ceramic tiles by Kajaria or equivalent'],
    ['Elevator', 'Highspeed elevators by Schindler or equivalent'],
    ['Electrical', 'Schneider switches, Havells wires or equivalent'],
    ['Walls', 'External 6\" masonry, internal 4\" masonry'],
    ['Painting', 'Textured / premium paint'],
    ['Parking', 'Stack parking by Klaus or equivalent'],
    ['Ceiling height', '3.0 m clear (model)'],
  ],
};

export const currency = (n) =>
  n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : `₹${(n / 1e5).toFixed(1)} L`;

export const getFloor = (level) => FLOORS.find((f) => f.level === Number(level));
export const getRooms = (floor) => LAYOUTS[floor.layout].rooms;
export const getRoom = (floor, id) => getRooms(floor).find((r) => r.id === id);
export const roomArea = (r) => +(r.w * r.d).toFixed(1);
