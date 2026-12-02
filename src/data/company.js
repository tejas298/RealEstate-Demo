// Tejas Builders: a fictional sample developer for this demo site.
// Every name, number, person and project here is illustrative.
// Images are renders of the 3D model in public/images/ (see tools/render-images.cjs).

export const ENQUIRY_URL = '#contact';
export const PHONE = '+91 555 010 2290';
export const PHONE_HREF = 'tel:+915550102290';
export const EMAIL = 'hello@tejasbuilders.example';

export const COMPANY = {
  name: 'Tejas Builders',
  short: 'Tejas',
  established: 2008,
  footerLine: 'Tejas Builders: homes planned around light, air and honest engineering. Building in Pune since 2008.',
  address: 'Baner Road, Pune, Maharashtra',
  hours: [['Monday - Saturday', '10:00 AM - 7:00 PM'], ['Sunday', 'Site visits by appointment']],
  stats: [['18', 'Years building'], ['1.6M', 'Sq. ft. delivered'], ['1,200+', 'Families moved in'], ['12', 'Projects completed']],
  certification: 'ISO 9001:2015 (sample)',
};

export const HOME = {
  badge: 'Since 2008',
  title: ['Building', 'Brighter Homes.'],
  lead: 'Tejas Builders designs and builds light-filled homes across Pune, from first drawing to handover.',
  text: 'One team handles design, approvals and construction, and every buyer can walk through their home in 3D before it is built.',
  pillars: [['Clarity', 'Clear titles, clear pricing'], ['Craft', 'Engineering you can inspect']],
  tech: {
    kicker: 'How we build',
    title: ['Engineered', 'to last.'],
    text: 'Our structures are designed by in-house engineers and checked by independent auditors. We choose materials for how they age, not just how they look on handover day.',
    points: ['Site planning around sun and wind', 'Independent structural audits', 'Monthly progress reports to buyers'],
  },
  legacy: {
    kicker: 'Redevelopment',
    title: ['New homes', 'for old', 'societies.'],
    text: 'We help housing societies replace ageing buildings with safe, modern homes, while keeping the neighbours and the neighbourhood together.',
    stats: [['6', 'Societies rebuilt'], ['0', 'Delayed handovers']],
  },
};

export const ABOUT = {
  kicker: 'About Tejas',
  title: ['Homes first,', 'buildings second'],
  text: 'Tejas Builders is a Pune developer of apartments, villas and society redevelopment, run by engineers who still walk every site each week.',
  mission: 'To build homes that feel bright, calm and well made on the first day and the twentieth year, and to keep buyers informed at every step in between.',
  vision: 'To be the developer families recommend to their friends, because the home matched the promise and the process was easy to follow.',
  values: [
    ['handshake', 'Straight talk', 'Clear prices, written timelines and no surprises at registration.'],
    ['crane', 'Sound construction', 'Engineering-led design, quality materials and supervised workmanship.'],
    ['heart', 'Buyers first', 'A single relationship manager from booking to the keys.'],
    ['leaf', 'Light & air', 'Layouts planned for daylight, cross-ventilation and lower energy bills.'],
    ['bolt', 'Better tools', '3D walkthroughs, online progress tracking and digital paperwork.'],
    ['trend', 'Lasting value', 'Locations and specifications chosen to hold value for years.'],
  ],
  journey: [
    ['2008', 'First building', 'Started with a 24-home building in Aundh, delivered ahead of schedule.'],
    ['2016', 'Growing across Pune', 'Expanded to Baner, Wakad and Kharadi with larger gated communities.'],
    ['Today', 'Building in 3D', 'Every new project launches with a 3D walkthrough buyers can explore online.'],
  ],
};

export const TEAM = {
  intro: 'Engineers, architects and site leads who plan, build and hand over every Tejas home.',
  management: [
    { name: 'Arjun Kulkarni', role: 'Founder & Managing Director', bio: ['A civil engineer who started Tejas in 2008 after a decade on construction sites. Arjun still reviews every structural design before it goes to tender.'] },
    { name: 'Meera Joshi', role: 'Director, Design', bio: ['An architect who leads planning and interiors. Meera set up the 3D walkthrough process so buyers can see their homes before construction starts.'] },
    { name: 'Rohan Deshpande', role: 'Director, Projects', bio: ['Runs construction across all sites, with a focus on safety, quality checks and keeping handovers on schedule.'] },
    { name: 'Kavya Patil', role: 'Head, Customer Experience', bio: ['Leads the relationship managers who look after buyers from booking to possession and beyond.'] },
  ],
  about: [
    'Our team of architects, structural engineers, site managers and customer relationship managers works on every project together, from feasibility to handover.',
    'Each project has a named lead you can reach directly, and every buyer gets monthly photo updates from site.',
  ],
  members: [
    ['Neha Shah', 'Finance Lead'], ['Vikram Rao', 'Legal & Approvals'], ['Sana Khan', 'Sales Lead'], ['Amit Pawar', 'Procurement'], ['Priya Nair', 'Site Quality'],
  ],
};

export const REDEVELOPMENT = {
  title: ['Old society,', 'new homes'],
  text: [
    'Many Pune housing societies are in buildings that are thirty or forty years old. We help them redevelop into safe, modern homes, with larger flats for existing members and amenities they did not have before.',
    'We take care of the paperwork, the approvals and the construction, and keep members updated at every stage, so the move out and the move back in are as smooth as possible.',
  ],
  steps: [
    ['Feasibility', 'We study the plot, the current building and the regulations, and share what is possible.'],
    ['Agreement', 'Terms, areas and timelines agreed in writing with the society and its members.'],
    ['Approvals', 'We handle municipal and legal approvals and keep members informed.'],
    ['Construction', 'Engineering-led building with monthly updates and site visits for members.'],
    ['Handover', 'Members move back into new homes with modern amenities and safety systems.'],
  ],
  why: [
    ['trophy', 'Proven experience', 'Six societies rebuilt across Pune, all handed over on time.'],
    ['clipboard', 'Clear agreements', 'Areas, rent and timelines written down before work begins.'],
    ['crane', 'Better buildings', 'Lifts, parking, power backup and fire safety brought up to today’s standard.'],
    ['heart', 'Member support', 'A dedicated coordinator for members throughout the move.'],
  ],
};

export const CAREER = {
  title: ['Build your', 'career', 'with Tejas.'],
  text: 'We are growing across Pune and looking for people who care about building things properly.',
  values: [
    ['rocket', 'Learn on real sites', 'Work across design, construction and sales with experienced mentors.'],
    ['gem', 'Honest workplace', 'Clear goals, open feedback and credit where it is due.'],
    ['trend', 'Grow with us', 'New projects mean new roles and room to take on more.'],
  ],
  jobs: [
    ['Site Engineer', 'Projects', 'Wakad', '2-4 years', 'Supervise daily site work, check quality against drawings, coordinate contractors and keep the progress log up to date.'],
    ['Sales Manager', 'Sales & Marketing', 'Baner', '5-8 years', 'Lead a team of relationship managers, run site visits and help buyers choose the right home.'],
    ['Architect', 'Design', 'Baner', '3-5 years', 'Develop layouts and working drawings, and work with our 3D team on buyer walkthroughs.'],
    ['3D Visualiser', 'Design', 'Baner', '1-3 years', 'Build and update 3D models of our projects for the website and sales office.'],
    ['CRM Executive', 'Customer Experience', 'Kharadi', '1-3 years', 'Be the first point of contact for buyers, track payments and documents, and share progress updates.'],
  ],
};

export const CONTACT = {
  title: ['Let’s find', 'your home'],
  text: 'Questions about a project, a site visit or redevelopment? Send us a message and we will call you back.',
  topics: [['briefcase', 'Buying a home', 'Projects, prices and availability'], ['crane', 'Redevelopment', 'For housing societies'], ['people', 'Careers', 'Join our team']],
  faqs: [
    ['Can I see the home before it is built?', 'Yes. Every project has a 3D walkthrough on this website, and a sample flat at the sales office.'],
    ['How do I book a site visit?', 'Send an enquiry below or call us. We will confirm a time that suits you.'],
    ['Do you help with home loans?', 'Yes. Our team works with several banks and can help with the paperwork.'],
    ['How will I know how construction is going?', 'Buyers get monthly photo updates and can visit the site with their relationship manager.'],
  ],
};

const SPECS = [
  ['S', 'Structure', 'Earthquake-resistant RCC frame designed by in-house engineers'],
  ['F', 'Flooring', 'Large-format vitrified tiles; anti-skid tiles in bathrooms and balconies'],
  ['K', 'Kitchen', 'Quartz platform with stainless-steel sink and modular cabinets'],
  ['W', 'Windows', 'Aluminium sliding windows with mosquito mesh'],
  ['E', 'Electrical', 'Concealed copper wiring, modular switches, AC points in bedrooms'],
  ['P', 'Plumbing', 'Concealed plumbing with branded CP fittings'],
  ['L', 'Lifts', 'High-speed passenger lifts with power backup'],
  ['S', 'Security', 'CCTV in common areas and video door phones'],
];
const AMENITIES = ['Swimming pool', 'Gymnasium', 'Clubhouse', 'Kids play area', 'Jogging track', 'Landscaped garden', 'EV charging', 'Power backup'];

const VIEWS = (floorPlan) => [
  { file: 'plan-typical.webp', alt: 'Typical floor plan', cat: '2 BHK' },
  ...(floorPlan ? [{ file: 'plan-penthouse.webp', alt: 'Penthouse floor plan', cat: 'Penthouse' }, { file: 'plan-ground.webp', alt: 'Ground floor & amenities', cat: 'Common' }] : []),
  { file: 'floor-typical.jpg', alt: 'Typical floor, 3D cut-away', cat: '3D views' },
  ...(floorPlan ? [{ file: 'floor-penthouse.jpg', alt: 'Penthouse floor, 3D cut-away', cat: '3D views' }] : []),
];

export const PROJECTS = [
  {
    slug: 'tejas-skyline', title: ['Tejas', 'Skyline'], location: 'Baner, Pune', typology: '2 BHK & Penthouse', status: 'Ongoing',
    colors: ['#0f172a', '#f59e0b'], lat: 18.559, lng: 73.7868, feature: true, explore3d: true, labelLeft: true,
    tagline: 'Glass-fronted homes with a rooftop pool, and every room open to explore in 3D.',
    heading: 'Light on every side',
    about: [
      'Tejas Skyline is an eleven-storey tower with just two homes per floor, so every apartment has corner windows, a private balcony and daylight from two sides.',
      'The ground floor has a double-height lobby, a café and a fitness centre, and the roof has an infinity pool and sky deck. Explore the whole building, floor by floor, in our 3D Experience.',
    ],
    images: {
      cover: 'exterior-dusk.jpg', interior: 'living.jpg', plans: VIEWS(true),
      gallery: [
        { file: 'exterior-day.jpg', alt: 'Façade by day' }, { file: 'aerial.jpg', alt: 'Rooftop pool and sky deck' },
        { file: 'living.jpg', alt: 'Penthouse living room' }, { file: 'kitchen.jpg', alt: 'Penthouse kitchen' },
        { file: 'bedroom.jpg', alt: 'Master suite' }, { file: 'lobby.jpg', alt: 'Entrance lobby' }, { file: 'gym.jpg', alt: 'Fitness centre' },
      ],
    },
    specs: SPECS, amenities: ['Rooftop infinity pool', 'Sky deck', 'Fitness centre', 'Café & retail', 'Residents lounge', 'EV charging', '2 high-speed lifts', 'Power backup'],
  },
  {
    slug: 'tejas-greens', title: ['Tejas', 'Greens'], location: 'Wakad, Pune', typology: '2 & 3 BHK', status: 'Ongoing',
    colors: ['#15803d', '#4ade80'], lat: 18.5975, lng: 73.77,
    tagline: 'Homes around a two-acre garden, ten minutes from Hinjewadi.',
    heading: 'Life around a garden',
    about: ['Tejas Greens places its towers around a central landscaped garden with a jogging loop, play areas and quiet seating, so most homes look out over trees rather than traffic.'],
    images: { cover: 'greens-cover.jpg', interior: 'apartment-living.jpg', plans: VIEWS(false), gallery: [{ file: 'apartment-living.jpg', alt: '2 BHK living room' }, { file: 'dining.jpg', alt: 'Dining area' }, { file: 'bathroom.jpg', alt: 'Master bath' }] },
    specs: SPECS, amenities: AMENITIES,
  },
  {
    slug: 'tejas-heights', title: ['Tejas', 'Heights'], location: 'Kharadi, Pune', typology: '3 & 4 BHK', status: 'Upcoming',
    colors: ['#92400e', '#f0b37e'], lat: 18.5515, lng: 73.9447,
    tagline: 'Large-format homes with river views, close to the EON IT corridor.',
    heading: 'Room to spread out',
    about: ['Tejas Heights offers three and four-bedroom homes with deep balconies and a private lift lobby on every floor. Registration of interest is open.'],
    images: { cover: 'heights-cover.jpg', interior: 'study.jpg', plans: VIEWS(false), gallery: [{ file: 'study.jpg', alt: 'Study' }, { file: 'bedroom.jpg', alt: 'Bedroom' }] },
    specs: SPECS, amenities: AMENITIES,
  },
  {
    slug: 'tejas-riverside', title: ['Tejas', 'Riverside'], location: 'Aundh, Pune', typology: '2 BHK', status: 'Completed',
    colors: ['#1d4ed8', '#93c5fd'], lat: 18.559, lng: 73.8078, feature: true,
    tagline: 'Our first riverside address, handed over to 96 families.',
    heading: 'Delivered and lived in',
    about: ['Tejas Riverside was completed and handed over to its residents. It has a riverside walk, a clubhouse and covered parking for every home.'],
    images: { cover: 'riverside-cover.jpg', interior: 'apartment-living.jpg', plans: VIEWS(false), gallery: [{ file: 'street.jpg', alt: 'Entrance' }, { file: 'apartment-living.jpg', alt: 'Living room' }, { file: 'kitchen.jpg', alt: 'Kitchen' }] },
    specs: SPECS, amenities: AMENITIES,
  },
].map((p) => ({ ...p, name: p.title.join(' '), maps: `https://www.google.com/maps/search/${encodeURIComponent(p.location)}` }));

export const getProject = (slug) => PROJECTS.find((p) => p.slug === slug);
export const asset = (file) => `${import.meta.env.BASE_URL}images/${file}`;

/** Wordmark logo as inline SVG (inline so it uses the page font). */
export const logo = (cls = '') => `<svg class="logo ${cls}" viewBox="0 0 170 40" role="img" aria-label="Tejas Builders">
  <g fill="currentColor"><rect x="2" y="16" width="7" height="22" rx="1"/><rect x="11" y="8" width="7" height="30" rx="1"/><rect x="20" y="20" width="7" height="18" rx="1"/></g>
  <circle cx="26" cy="9" r="5" fill="#f59e0b"/>
  <text x="36" y="31" font-family="Outfit, system-ui, sans-serif" font-size="26" font-weight="700" letter-spacing="-0.5" fill="currentColor">tejas</text>
  <text x="104" y="31" font-family="Outfit, system-ui, sans-serif" font-size="11" font-weight="600" letter-spacing="1.6" fill="currentColor" opacity=".6">BUILDERS</text>
</svg>`;
