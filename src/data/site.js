// Marketing content for the site pages. All sample data — replace with your own.

export const BUILDER = {
  name: 'Northlight Developers',
  short: 'Northlight',
  founded: 2004,
  tagline: 'Homes built around light, air and honest construction.',
  about: [
    'Northlight Developers has designed and built homes in the Riverside region since 2004. We keep design, engineering and construction in-house, so the team that draws your home is the team that builds it.',
    'Every project goes through third-party structural audits, and we publish construction progress every month so buyers always know where their home stands.',
  ],
  stats: [
    ['22', 'years building'],
    ['18', 'projects delivered'],
    ['3,400+', 'homes handed over'],
    ['4.1M', 'sq ft constructed'],
  ],
  values: [
    ['On-time delivery', 'Our last 9 projects were handed over on or before the promised date.'],
    ['Transparent pricing', 'One published price list per floor, with no hidden charges at registration.'],
    ['Built to last', 'Earthquake-resistant RCC frames, audited by independent structural engineers.'],
    ['After-sales care', 'A 5-year structural warranty and a resident care team on site for the first year.'],
  ],
  milestones: [
    [2004, 'Founded with a 24-home project in Old Town'],
    [2010, 'First high-rise: Harbourline Towers (14 floors)'],
    [2016, '1,000th home handed over'],
    [2021, 'Green-building certification on all new projects'],
    [2026, 'Skyline Residences launched'],
  ],
  certifications: ['ISO 9001:2015 quality management', 'IGBC Gold pre-certified (Skyline Residences)', 'RERA registered on every project'],
  office: {
    address: 'Northlight House, 8 Quay Street, Riverside District',
    phone: '+1 (555) 014-2290',
    email: 'sales@northlight.example',
    hours: 'Mon–Sat 10:00–19:00 · Sun 11:00–17:00',
  },
};

export const PROJECTS = [
  { name: 'Skyline Residences', status: 'Ongoing', place: 'Riverside District', type: '2 BHK & Penthouse', year: 'Possession Dec 2027', floors: 11, hue: '#1f3a4d', link: '#explore', current: true },
  { name: 'Harbourline Towers', status: 'Completed', place: 'Harbour Front', type: '2 & 3 BHK', year: 'Delivered 2012', floors: 14, hue: '#3d6b7d' },
  { name: 'Maple Court', status: 'Completed', place: 'Old Town', type: 'Row houses', year: 'Delivered 2008', floors: 3, hue: '#8a5a3c' },
  { name: 'Greenfield Park', status: 'Completed', place: 'North Hills', type: '1, 2 & 3 BHK', year: 'Delivered 2019', floors: 9, hue: '#4f7a4a' },
  { name: 'The Quay', status: 'Completed', place: 'Riverside District', type: 'Studios & 2 BHK', year: 'Delivered 2023', floors: 12, hue: '#5a5f8a' },
  { name: 'Cedar Heights', status: 'Upcoming', place: 'East Ridge', type: '3 & 4 BHK', year: 'Launching 2027', floors: 18, hue: '#a8743a' },
];

// Images rendered from the 3D model (see tools/render-images.cjs)
export const IMAGES = {
  'exterior-dusk': 'Skyline Residences at dusk',
  'exterior-day': 'Glass façade with recessed balconies',
  'aerial': 'Rooftop pool and sky deck',
  'street': 'Main entrance from Harbour View Road',
  'floor-penthouse': 'Penthouse floor, cut-away view',
  'floor-typical': 'Typical floor with two 2 BHK homes',
  'living': 'Penthouse grand living room',
  'apartment-living': '2 BHK living room opening to the balcony',
  'kitchen': 'Penthouse chef kitchen with island',
  'dining': 'Penthouse dining for eight',
  'bedroom': 'Penthouse master suite',
  'study': 'Penthouse study',
  'bathroom': 'Master bath with tub and shower',
  'lobby': 'Double-height entrance lobby',
  'gym': 'Residents fitness centre',
};

export const SLIDES = [
  { img: 'exterior-dusk', kicker: 'Now booking · Riverside District', title: 'Skyline Residences', text: 'Light-filled 2 BHK homes and a full-floor penthouse beside the harbour.' },
  { img: 'floor-penthouse', kicker: 'See it before it is built', title: 'Walk every room in 3D', text: 'Pick a floor, read its plan and step inside any room from your browser.' },
  { img: 'aerial', kicker: 'Rooftop living', title: 'A pool above the city', text: 'Infinity pool, sky deck and pergola lounge on the roof, for residents only.' },
  { img: 'apartment-living', kicker: '2 BHK from $250k', title: 'Homes that open to the view', text: 'Full-height glazing and a 13.5 m² balcony in every apartment.' },
];

export const AMENITIES = [
  { group: 'Leisure', items: [
    ['pool', 'Rooftop infinity pool', '9 m lap pool with a sky deck and loungers.'],
    ['deck', 'Sky deck & pergola', 'Shaded seating and a barbecue counter on the roof.'],
    ['lounge', 'Residents lounge', 'Ground-floor lounge for meetings and parties.'],
    ['cafe', 'Café & retail', 'Street-front café and convenience store.'],
  ] },
  { group: 'Health', items: [
    ['gym', 'Fitness centre', '96 m² with cardio and strength zones.'],
    ['kids', 'Kids play area', 'Soft-floor play zone next to the garden.'],
    ['garden', 'Landscaped garden', 'Tree-lined plaza and walking loop.'],
  ] },
  { group: 'Safety & services', items: [
    ['shield', '24×7 security', 'CCTV, video door phones and a manned entrance.'],
    ['lift', '2 high-speed lifts', '13-passenger lifts with power backup.'],
    ['bolt', 'Power backup', 'Full backup for common areas and 3 kW per home.'],
    ['ev', 'EV charging', 'A charging point at every parking bay.'],
    ['drop', 'Rainwater harvesting', 'Recharge pits and treated-water reuse.'],
  ] },
];

export const LOCATION = {
  intro: 'Harbour View Road sits between the old harbour and the new business district: quiet streets, a waterfront promenade and a metro station a short walk away.',
  places: [
    ['Transit', 'Riverside Metro Station', '0.6 km', '8 min walk'],
    ['Transit', 'Central Railway Station', '5.2 km', '15 min drive'],
    ['Transit', 'International Airport', '18 km', '30 min drive'],
    ['Work', 'Harbour Business District', '2.1 km', '6 min drive'],
    ['Work', 'Tech Park East', '6.5 km', '18 min drive'],
    ['Schools', 'Riverside International School', '1.2 km', '4 min drive'],
    ['Schools', 'City University', '4.0 km', '12 min drive'],
    ['Health', 'St. Mary\'s Hospital', '1.8 km', '5 min drive'],
    ['Leisure', 'Harbour Promenade', '0.3 km', '4 min walk'],
    ['Leisure', 'Riverside Mall', '1.5 km', '5 min drive'],
  ],
};

export const FAQS = [
  ['Is the project RERA registered?', 'Yes. The registration number is shown in the footer and on every brochure. You can verify it on the state RERA website.'],
  ['When is possession?', 'Possession is planned for December 2027. Construction is 68% complete, and progress photos are shared with buyers every month.'],
  ['What is included in the price?', 'The listed price covers the apartment, one covered parking bay and the clubhouse membership. Stamp duty and registration are paid separately, as set by the government.'],
  ['Can I get a home loan?', 'The project is approved by major banks. Our sales team can connect you with loan partners and help with the paperwork.'],
  ['Can I visit the site?', 'Yes. The sample flat is open every day. Book a visit and we will confirm a time.'],
  ['What is the payment plan?', '10% on booking, 80% linked to construction stages and 10% on possession.'],
];
