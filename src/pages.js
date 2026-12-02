// Content pages of the site. Each page returns an HTML string and an optional
// `mount(root)` that wires up interactivity after it is inserted.
import { BUILDING, FLOORS, UNIT_TYPES, getFloor, currency } from './data/building.js';
import { BUILDER, PROJECTS, IMAGES, SLIDES, AMENITIES, LOCATION, FAQS } from './data/site.js';
import { renderPlan } from './ui/plan2d.js';
import { openEnquiry } from './ui/enquiry.js';
import { $, $$, h, esc, img, toast } from './ui/dom.js';

const units = FLOORS.flatMap((f) => f.units.map((u) => ({ ...u, floor: f })));
const available = units.filter((u) => u.status === 'available');
const fromPrice = Math.min(...available.map((u) => u.price));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Small shared pieces ----------------------------------------------------
const ICONS = {
  pool: 'M3 17c2 0 2-1.5 4.5-1.5S10 17 12 17s2-1.5 4.5-1.5S19 17 21 17M3 21c2 0 2-1.5 4.5-1.5S10 21 12 21s2-1.5 4.5-1.5S19 21 21 21M8 14V5a2 2 0 0 1 4 0M16 14V5a2 2 0 0 0-4 0M8 9h8',
  deck: 'M3 10h18M5 10V7l7-4 7 4v3M6 10v10M18 10v10M3 20h18M9 15h6',
  lounge: 'M4 12V9a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v3M3 12h18v5H3zM5 17v3M19 17v3',
  cafe: 'M4 8h13v6a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM17 10h1.5a2.5 2.5 0 0 1 0 5H17M8 3v2M12 3v2',
  gym: 'M3 9v6M6 6v12M18 6v12M21 9v6M6 12h12',
  kids: 'M12 3a3 3 0 1 1 0 6 3 3 0 0 1 0-6zM6 21l3-9h6l3 9M9 15h6',
  garden: 'M12 21V11M12 11c-4 0-6-3-6-7 4 0 6 3 6 7zM12 14c4 0 6-3 6-7-4 0-6 3-6 7z',
  shield: 'M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6zM9 12l2 2 4-4',
  lift: 'M5 3h14v18H5zM12 3v18M8.5 9l1.5-2 1.5 2M14 7l1.5 2L17 7',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  ev: 'M5 21V5a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v16M3 21h14M15 9h2a2 2 0 0 1 2 2v5a1 1 0 0 0 2 0V8l-3-3M10 7l-2 4h4l-2 4',
  drop: 'M12 3s6 7 6 11a6 6 0 0 1-12 0c0-4 6-11 6-11z',
  pin: 'M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
};
export const icon = (k, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;

export const builderMark = (cls = '') => `<svg class="mark ${cls}" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 34V14l14-8 14 8v20" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 34V20h12v14" fill="none" stroke="currentColor" stroke-width="3"/><circle cx="20" cy="13" r="2.4" fill="var(--accent)"/></svg>`;

const pageHead = (kicker, title, text, image) => `
  <header class="phead ${image ? 'phead--img' : ''}" ${image ? `style="--bg-img:url('${img(image)}')"` : ''}>
    <div class="wrap">
      <p class="kicker">${esc(kicker)}</p>
      <h1>${esc(title)}</h1>
      ${text ? `<p class="phead__text">${esc(text)}</p>` : ''}
    </div>
  </header>`;

const ctaBand = () => `
  <section class="band band--cta">
    <div class="wrap cta-band">
      <div>
        <h2>See the sample flat this weekend</h2>
        <p>Our team will walk you through the homes, the site and the payment plan.</p>
      </div>
      <div class="cta-band__actions">
        <button class="btn btn--accent btn--lg" type="button" data-enquire>Book a site visit</button>
        <a class="btn btn--light btn--lg" href="#explore">Explore in 3D</a>
      </div>
    </div>
  </section>`;

/** Stylised elevation of a tower for project cards (no photos needed). */
function towerArt(p, i) {
  const W = 320, H = 200;
  const floors = Math.min(p.floors, 18);
  const fh = Math.min(10, 150 / floors);
  const bw = p.floors <= 3 ? 200 : 96 + (i % 3) * 14;
  const x0 = (W - bw) / 2, base = H - 22;
  const top = base - floors * fh;
  let rows = '';
  for (let f = 0; f < floors; f++) {
    const y = base - (f + 1) * fh;
    const n = Math.round(bw / 16);
    for (let k = 0; k < n; k++) {
      const lit = (f * 7 + k * 3 + i) % 5 === 0;
      rows += `<rect x="${x0 + 4 + k * ((bw - 8) / n)}" y="${y + 2}" width="${(bw - 8) / n - 3}" height="${fh - 4}" fill="${lit ? '#f6d28c' : 'rgba(255,255,255,.55)'}"/>`;
    }
  }
  return `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Illustration of ${esc(p.name)}">
    <rect width="${W}" height="${H}" fill="color-mix(in srgb, ${p.hue} 18%, #f4f1ea)"/>
    <circle cx="${W - 60}" cy="48" r="22" fill="#f2d49a" opacity=".8"/>
    <rect x="18" y="${base - 46}" width="44" height="46" fill="color-mix(in srgb, ${p.hue} 30%, #d8d2c6)"/>
    <rect x="${W - 70}" y="${base - 62}" width="52" height="62" fill="color-mix(in srgb, ${p.hue} 30%, #d8d2c6)"/>
    <rect x="${x0}" y="${top}" width="${bw}" height="${base - top}" fill="${p.hue}"/>
    ${p.floors <= 3 ? `<path d="M${x0 - 8} ${top} L${W / 2} ${top - 34} L${x0 + bw + 8} ${top} Z" fill="${p.hue}"/>` : `<rect x="${x0 - 4}" y="${top - 6}" width="${bw + 8}" height="6" fill="#e9e4da"/>`}
    ${rows}
    <rect x="0" y="${base}" width="${W}" height="22" fill="#9db58a"/>
    <rect x="0" y="${base + 10}" width="${W}" height="12" fill="#6d7076"/>
  </svg>`;
}

const projectCard = (p, i) => `
  <article class="pcard">
    <div class="pcard__art">${towerArt(p, i)}<span class="tag tag--${p.status.toLowerCase()}">${esc(p.status)}</span></div>
    <div class="pcard__body">
      <h3>${esc(p.name)}</h3>
      <p class="muted">${esc(p.place)} · ${esc(p.type)}</p>
      <p class="pcard__meta"><span>${p.floors} floors</span><span>${esc(p.year)}</span></p>
      ${p.link ? `<a class="link-arrow" href="${p.link}">Explore in 3D →</a>` : ''}
    </div>
  </article>`;

const figure = (name, cls = '') => `
  <figure class="photo ${cls}">
    <img src="${img(name)}" alt="${esc(IMAGES[name])}" loading="lazy" width="1600" height="900">
    <figcaption>${esc(IMAGES[name])}</figcaption>
  </figure>`;

function wireEnquire(root, context) {
  $$('[data-enquire]', root).forEach((b) => b.addEventListener('click', () => openEnquiry(b.dataset.enquire || context)));
}

// ----- HOME -------------------------------------------------------------------
function home() {
  const slides = SLIDES.map((s, i) => `
    <div class="slide" id="slide-${i}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${SLIDES.length}">
      <img src="${img(s.img)}" alt="${esc(IMAGES[s.img])}" ${i ? 'loading="lazy"' : ''} width="1600" height="900">
      <div class="slide__copy wrap">
        <p class="kicker">${esc(s.kicker)}</p>
        <h2 class="slide__title">${esc(s.title)}</h2>
        <p class="slide__text">${esc(s.text)}</p>
        <div class="slide__actions">
          <a class="btn btn--accent btn--lg" href="#explore">${icon('cube')} Explore in 3D</a>
          <a class="btn btn--light btn--lg" href="#plans">Floor plans &amp; prices</a>
        </div>
      </div>
    </div>`).join('');

  const html = `
  <section class="hero-slider" aria-roledescription="carousel" aria-label="Skyline Residences highlights">
    <div class="slider__track" id="slider-track" tabindex="0">${slides}</div>
    <button class="slider__nav slider__nav--prev" type="button" aria-label="Previous slide">‹</button>
    <button class="slider__nav slider__nav--next" type="button" aria-label="Next slide">›</button>
    <div class="slider__dots" role="tablist">${SLIDES.map((_, i) => `<button type="button" role="tab" aria-label="Slide ${i + 1}" data-i="${i}"></button>`).join('')}</div>
  </section>

  <section class="builder-strip">
    <div class="wrap builder-strip__in">
      <a class="builder-id" href="#about">
        ${builderMark('mark--lg')}
        <span><small>A project by</small><strong>${esc(BUILDER.name)}</strong><small>Building since ${BUILDER.founded}</small></span>
      </a>
      <dl class="builder-stats">
        ${BUILDER.stats.map(([n, l]) => `<div><dt>${esc(l)}</dt><dd>${esc(n)}</dd></div>`).join('')}
      </dl>
      <a class="btn btn--ghost" href="#about">About the builder →</a>
    </div>
  </section>

  <section class="band">
    <div class="wrap split">
      <div class="split__text">
        <p class="kicker">${esc(BUILDING.status)}</p>
        <h2 class="h-lg">Harbour views from every home</h2>
        <p class="lead">${esc(BUILDING.name)} is a ${FLOORS.length}-storey tower on ${esc(BUILDING.address)}. Each floor has just two homes, so every apartment gets corner windows, a private balcony and light from two sides.</p>
        <dl class="keyfacts">
          <div><dt>Homes</dt><dd>${units.length}</dd></div>
          <div><dt>Configurations</dt><dd>2 BHK · 3 BHK PH</dd></div>
          <div><dt>Starting at</dt><dd>${currency(fromPrice)}</dd></div>
          <div><dt>Possession</dt><dd>${esc(BUILDING.possession)}</dd></div>
        </dl>
      </div>
      ${figure('exterior-day', 'photo--tall')}
    </div>
  </section>

  <section class="band band--tint">
    <div class="wrap feature3d">
      <a class="feature3d__img" href="#explore">${figure('floor-typical')}<span class="play">${icon('cube')} Open 3D explorer</span></a>
      <div>
        <p class="kicker">Virtual tour</p>
        <h2 class="h-lg">Choose your floor, then walk inside</h2>
        <ul class="steps">
          <li><strong>Turn the tower.</strong> Hover any floor to see how many homes are still available.</li>
          <li><strong>Read the plan.</strong> Every floor has a measured plan with doors, windows and room sizes.</li>
          <li><strong>Step into a room.</strong> Furnished 3D rooms you can orbit, view from above or see at eye level.</li>
        </ul>
        <a class="btn btn--accent btn--lg" href="#explore">${icon('cube')} Start the 3D tour</a>
      </div>
    </div>
  </section>

  <section class="band">
    <div class="wrap">
      <div class="section-head"><h2 class="h-lg">Inside the homes</h2><a class="link-arrow" href="#gallery">Full gallery →</a></div>
      <div class="photo-grid">
        ${figure('living', 'photo--wide')}
        ${figure('kitchen')}
        ${figure('bedroom')}
        ${figure('bathroom')}
        ${figure('dining')}
        ${figure('study')}
      </div>
    </div>
  </section>

  <section class="band band--dark">
    <div class="wrap amen-preview">
      <div>
        <p class="kicker">Amenities</p>
        <h2 class="h-lg">Everything on site</h2>
        <p class="lead">From a rooftop pool to EV charging at every bay.</p>
        <a class="btn btn--accent" href="#amenities">See all amenities</a>
      </div>
      <ul class="amen-icons">
        ${AMENITIES.flatMap((g) => g.items).slice(0, 8).map(([k, t]) => `<li>${icon(k)}<span>${esc(t)}</span></li>`).join('')}
      </ul>
    </div>
  </section>

  <section class="band">
    <div class="wrap split split--rev">
      ${figure('aerial')}
      <div class="split__text">
        <p class="kicker">Location</p>
        <h2 class="h-lg">Eight minutes' walk to the metro</h2>
        <p class="lead">${esc(LOCATION.intro)}</p>
        <ul class="dist-list">
          ${LOCATION.places.slice(0, 5).map(([, n, d, t]) => `<li><span>${esc(n)}</span><b>${esc(d)}</b><small>${esc(t)}</small></li>`).join('')}
        </ul>
        <a class="link-arrow" href="#location">Location &amp; connectivity →</a>
      </div>
    </div>
  </section>

  <section class="band band--tint">
    <div class="wrap">
      <div class="section-head"><h2 class="h-lg">More by ${esc(BUILDER.short)}</h2><a class="link-arrow" href="#projects">All projects →</a></div>
      <div class="pgrid">${PROJECTS.slice(1, 4).map((p, i) => projectCard(p, i + 1)).join('')}</div>
    </div>
  </section>
  ${ctaBand()}`;

  return { html, title: 'Home', mount: (root) => { mountSlider(root); wireEnquire(root); } };
}

function mountSlider(root) {
  const track = $('#slider-track', root);
  const slides = $$('.slide', track);
  const dots = $$('.slider__dots button', root);
  let index = 0;
  const goTo = (i, smooth = true) => {
    index = (i + slides.length) % slides.length;
    track.scrollTo({ left: slides[index].offsetLeft, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' });
  };
  const sync = () => {
    index = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((d, i) => d.setAttribute('aria-selected', String(i === index)));
  };
  track.addEventListener('scroll', () => requestAnimationFrame(sync), { passive: true });
  $('.slider__nav--prev', root).addEventListener('click', () => goTo(index - 1));
  $('.slider__nav--next', root).addEventListener('click', () => goTo(index + 1));
  dots.forEach((d) => d.addEventListener('click', () => goTo(Number(d.dataset.i))));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); }
  });
  sync();
  if (reduceMotion) return;
  let paused = false;
  root.querySelector('.hero-slider').addEventListener('pointerenter', () => (paused = true));
  root.querySelector('.hero-slider').addEventListener('pointerleave', () => (paused = false));
  const timer = setInterval(() => {
    if (!document.body.contains(track)) return clearInterval(timer);
    if (!paused && !document.hidden) goTo(index + 1);
  }, 6000);
}

// ----- FLOOR PLANS & PRICES -----------------------------------------------------
function plans() {
  const types = [
    { key: 'A', floor: getFloor(3), img: 'apartment-living' },
    { key: 'PH', floor: getFloor(10), img: 'living' },
  ];
  const rows = units.map((u) => `
    <tr data-status="${u.status}">
      <td>${esc(u.floor.name)}</td>
      <td>${esc(u.id)}</td>
      <td>${esc(u.type)}</td>
      <td>${esc(u.facing)}</td>
      <td class="num">${u.carpet} m²</td>
      <td class="num">${currency(u.price)}</td>
      <td><span class="badge badge--${u.status}">${u.status}</span></td>
      <td><a class="link-arrow" href="#floor-${u.floor.level}">View plan</a></td>
    </tr>`).join('');

  const html = `
  ${pageHead('Floor plans & prices', 'Find your home', `${available.length} of ${units.length} homes available · prices from ${currency(fromPrice)}`)}
  <section class="band">
    <div class="wrap">
      <div class="types">
        ${types.map(({ key, floor, img: im }) => {
          const t = UNIT_TYPES[key];
          return `<article class="type">
            <div class="type__plan" data-plan="${floor.level}"></div>
            <div class="type__body">
              <h2 class="h-md">${esc(t.type)}</h2>
              <p class="muted">${key === 'PH' ? 'Full top floor' : 'Floors 1–9, units A (west) and B (east)'}</p>
              <dl class="keyfacts keyfacts--sm">
                <div><dt>Carpet area</dt><dd>${t.carpet} m² · ${Math.round(t.carpet * 10.764)} ft²</dd></div>
                <div><dt>Bed / Bath</dt><dd>${t.bedrooms} / ${t.baths}</dd></div>
                <div><dt>From</dt><dd>${currency(Math.min(...units.filter((u) => u.key === key || (key === 'A' && u.key === 'B')).map((u) => u.price)))}</dd></div>
              </dl>
              <div class="row-actions">
                <a class="btn btn--accent" href="#floor-${floor.level}">${icon('cube')} View in 3D</a>
                <button class="btn" type="button" data-enquire="${esc(t.type)}">Enquire</button>
              </div>
            </div>
          </article>`;
        }).join('')}
      </div>
    </div>
  </section>

  <section class="band band--tint">
    <div class="wrap">
      <div class="section-head">
        <h2 class="h-lg">Price list</h2>
        <div class="seg seg--plain" role="group" aria-label="Filter by status">
          ${['all', 'available', 'reserved', 'sold'].map((s, i) => `<button type="button" data-filter="${s}" class="${i ? '' : 'is-active'}">${s[0].toUpperCase() + s.slice(1)}</button>`).join('')}
        </div>
      </div>
      <div class="scroll"><table class="table stack">
        <thead><tr><th>Floor</th><th>Unit</th><th>Type</th><th>Facing</th><th class="num">Carpet</th><th class="num">Price</th><th>Status</th><th></th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <p class="muted small">Prices include one covered parking bay. Stamp duty and registration are extra. Sample prices for this demo.</p>
    </div>
  </section>

  <section class="band">
    <div class="wrap emi">
      <div>
        <p class="kicker">Home loan</p>
        <h2 class="h-lg">EMI calculator</h2>
        <p class="lead">Estimate your monthly payment. Payment plan: 10% on booking, 80% linked to construction, 10% on possession.</p>
        <form class="emi__form" id="emi">
          <label for="emi-price">Home price <output id="emi-price-out"></output></label>
          <input id="emi-price" type="range" min="200000" max="1500000" step="1000" value="${fromPrice}">
          <label for="emi-down">Down payment <output id="emi-down-out"></output></label>
          <input id="emi-down" type="range" min="10" max="60" step="5" value="20">
          <label for="emi-rate">Interest rate <output id="emi-rate-out"></output></label>
          <input id="emi-rate" type="range" min="5" max="12" step="0.1" value="8.5">
          <label for="emi-years">Tenure <output id="emi-years-out"></output></label>
          <input id="emi-years" type="range" min="5" max="30" step="1" value="20">
        </form>
      </div>
      <div class="emi__result" aria-live="polite">
        <p class="muted">Monthly EMI</p>
        <p class="emi__big" id="emi-out">—</p>
        <div class="emi__bar"><span id="emi-bar-p"></span><span id="emi-bar-i"></span></div>
        <dl class="emi__dl">
          <div><dt><i class="sw sw--p"></i>Loan amount</dt><dd id="emi-loan"></dd></div>
          <div><dt><i class="sw sw--i"></i>Total interest</dt><dd id="emi-int"></dd></div>
          <div><dt>Total payable</dt><dd id="emi-total"></dd></div>
        </dl>
        <button class="btn btn--accent btn--block" type="button" data-enquire="Home loan assistance">Talk to a loan advisor</button>
      </div>
    </div>
  </section>
  ${ctaBand()}`;

  const mount = (root) => {
    $$('[data-plan]', root).forEach((el) => el.append(renderPlan(getFloor(Number(el.dataset.plan)), { compact: true, onSelect: (r) => (location.hash = `#floor-${el.dataset.plan}-room-${r.id}`) })));
    $$('[data-filter]', root).forEach((b) => b.addEventListener('click', () => {
      $$('[data-filter]', root).forEach((x) => x.classList.toggle('is-active', x === b));
      $$('tbody tr', root).forEach((tr) => (tr.hidden = b.dataset.filter !== 'all' && tr.dataset.status !== b.dataset.filter));
    }));
    // label cells for the stacked mobile table
    const heads = $$('thead th', root).map((th) => th.textContent);
    $$('tbody tr', root).forEach((tr) => [...tr.children].forEach((td, i) => td.setAttribute('data-l', heads[i])));
    const f = $('#emi', root);
    const calc = () => {
      const price = +$('#emi-price', root).value, down = +$('#emi-down', root).value;
      const rate = +$('#emi-rate', root).value, years = +$('#emi-years', root).value;
      const P = price * (1 - down / 100), r = rate / 1200, n = years * 12;
      const emi = (P * r * (1 + r) ** n) / ((1 + r) ** n - 1);
      const total = emi * n;
      $('#emi-price-out', root).textContent = currency(price);
      $('#emi-down-out', root).textContent = `${down}% · ${currency(price * down / 100)}`;
      $('#emi-rate-out', root).textContent = `${rate.toFixed(1)}%`;
      $('#emi-years-out', root).textContent = `${years} years`;
      $('#emi-out', root).textContent = currency(emi);
      $('#emi-loan', root).textContent = currency(P);
      $('#emi-int', root).textContent = currency(total - P);
      $('#emi-total', root).textContent = currency(total);
      $('#emi-bar-p', root).style.width = `${(P / total) * 100}%`;
      $('#emi-bar-i', root).style.width = `${((total - P) / total) * 100}%`;
    };
    f.addEventListener('input', calc);
    calc();
    wireEnquire(root);
  };
  return { html, title: 'Floor plans & prices', mount };
}

// ----- AMENITIES ----------------------------------------------------------------
function amenities() {
  const html = `
  ${pageHead('Amenities', 'Life at Skyline', 'A rooftop pool, a fitness centre, a café downstairs and security you never have to think about.', 'aerial')}
  <section class="band">
    <div class="wrap">
      ${AMENITIES.map((g) => `
        <div class="amen-group">
          <h2 class="h-md">${esc(g.group)}</h2>
          <div class="amen-grid">
            ${g.items.map(([k, t, d]) => `<article class="amen">${icon(k)}<h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}
          </div>
        </div>`).join('')}
    </div>
  </section>
  <section class="band band--tint">
    <div class="wrap photo-pair">
      ${figure('gym')}
      ${figure('lobby')}
    </div>
  </section>
  <section class="band">
    <div class="wrap">
      <h2 class="h-lg">Specifications</h2>
      <dl class="spec-grid">${BUILDING.specs.map(([k, v]) => `<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}</dl>
    </div>
  </section>
  ${ctaBand()}`;
  return { html, title: 'Amenities', mount: (r) => wireEnquire(r) };
}

// ----- GALLERY ------------------------------------------------------------------
const GALLERY_GROUPS = {
  Exterior: ['exterior-dusk', 'exterior-day', 'street', 'aerial'],
  Interiors: ['living', 'apartment-living', 'kitchen', 'dining', 'bedroom', 'study', 'bathroom'],
  'Floors & amenities': ['floor-penthouse', 'floor-typical', 'lobby', 'gym'],
};
function gallery() {
  const all = Object.entries(GALLERY_GROUPS).flatMap(([g, list]) => list.map((n) => ({ n, g })));
  const html = `
  ${pageHead('Gallery', 'Look around', 'Renders of the building, the homes and the amenities. Tap any image to view it full size.')}
  <section class="band">
    <div class="wrap">
      <div class="seg seg--plain gal-filter" role="group" aria-label="Filter images">
        ${['All', ...Object.keys(GALLERY_GROUPS)].map((g, i) => `<button type="button" data-g="${esc(g)}" class="${i ? '' : 'is-active'}">${esc(g)}</button>`).join('')}
      </div>
      <div class="gal">
        ${all.map(({ n, g }, i) => `<button type="button" class="gal__item ${i % 5 === 0 ? 'gal__item--big' : ''}" data-i="${i}" data-g="${esc(g)}">
          <img src="${img(n)}" alt="${esc(IMAGES[n])}" loading="lazy" width="1600" height="900"><span>${esc(IMAGES[n])}</span></button>`).join('')}
      </div>
      <p class="muted small">Images are renders of the 3D model and are for illustration.</p>
    </div>
  </section>
  <dialog class="lightbox" id="lightbox">
    <div class="lightbox__track" id="lb-track">
      ${all.map(({ n }) => `<figure class="lightbox__slide"><img src="${img(n)}" alt="${esc(IMAGES[n])}" loading="lazy"><figcaption>${esc(IMAGES[n])}</figcaption></figure>`).join('')}
    </div>
    <button class="lightbox__close" type="button" aria-label="Close">×</button>
    <button class="slider__nav slider__nav--prev" type="button" aria-label="Previous image">‹</button>
    <button class="slider__nav slider__nav--next" type="button" aria-label="Next image">›</button>
  </dialog>
  ${ctaBand()}`;

  const mount = (root) => {
    const dlg = $('#lightbox', root);
    const track = $('#lb-track', root);
    const slides = $$('.lightbox__slide', track);
    let i = 0;
    const goTo = (k, smooth = true) => { i = (k + slides.length) % slides.length; track.scrollTo({ left: slides[i].offsetLeft, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' }); };
    track.addEventListener('scroll', () => { i = Math.round(track.scrollLeft / track.clientWidth); }, { passive: true });
    $$('.gal__item', root).forEach((b) => b.addEventListener('click', () => { dlg.showModal(); goTo(Number(b.dataset.i), false); }));
    $('.lightbox__close', dlg).addEventListener('click', () => dlg.close());
    $('.slider__nav--prev', dlg).addEventListener('click', () => goTo(i - 1));
    $('.slider__nav--next', dlg).addEventListener('click', () => goTo(i + 1));
    dlg.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') goTo(i + 1); if (e.key === 'ArrowLeft') goTo(i - 1); });
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
    $$('.gal-filter button', root).forEach((b) => b.addEventListener('click', () => {
      $$('.gal-filter button', root).forEach((x) => x.classList.toggle('is-active', x === b));
      $$('.gal__item', root).forEach((it) => (it.hidden = b.dataset.g !== 'All' && it.dataset.g !== b.dataset.g));
    }));
    wireEnquire(root);
  };
  return { html, title: 'Gallery', mount };
}

// ----- LOCATION -----------------------------------------------------------------
function mapSVG() {
  // Stylised neighbourhood map (not to scale)
  const pins = [
    [520, 300, 'Skyline Residences', true], [640, 250, 'Riverside Metro'], [470, 400, 'Harbour Promenade'],
    [760, 150, 'Business District'], [330, 200, 'Riverside Intl. School'], [690, 380, "St. Mary's Hospital"], [250, 330, 'Riverside Mall'],
  ];
  return `<svg class="map" viewBox="0 0 1000 560" role="img" aria-label="Neighbourhood map, not to scale">
    <rect width="1000" height="560" fill="var(--map-land)"/>
    <path d="M0 470 C200 430 330 520 520 470 S820 420 1000 470 V560 H0Z" fill="var(--map-water)"/>
    <text x="820" y="520" class="map__water">Harbour</text>
    <g fill="var(--map-park)"><rect x="80" y="60" width="160" height="90" rx="12"/><rect x="820" y="270" width="120" height="110" rx="12"/></g>
    <g stroke="var(--map-road)" stroke-linecap="round" fill="none">
      <path d="M0 290 H1000" stroke-width="16"/><path d="M560 0 V470" stroke-width="12"/>
      <path d="M150 0 L300 560" stroke-width="9"/><path d="M0 120 C300 140 600 100 1000 160" stroke-width="9"/>
      <path d="M720 0 L860 560" stroke-width="7"/>
    </g>
    <path d="M0 250 C250 230 500 260 640 250 S900 200 1000 210" stroke="var(--accent)" stroke-width="4" stroke-dasharray="14 8" fill="none"/>
    <text x="900" y="198" class="map__label">Metro line</text>
    <text x="20" y="282" class="map__label">Harbour View Road</text>
    ${pins.map(([x, y, t, main]) => `<g transform="translate(${x} ${y})" class="${main ? 'map__pin map__pin--main' : 'map__pin'}">
      <circle r="${main ? 16 : 9}"/>${main ? '<circle r="34" class="map__halo"/>' : ''}
      <text y="${main ? -26 : -16}" text-anchor="middle">${esc(t)}</text></g>`).join('')}
  </svg>`;
}

function locationPage() {
  const groups = [...new Set(LOCATION.places.map((p) => p[0]))];
  const html = `
  ${pageHead('Location', 'Close to everything, beside the water', LOCATION.intro)}
  <section class="band">
    <div class="wrap loc">
      <div class="loc__map">${mapSVG()}<p class="muted small">Map is illustrative and not to scale.</p></div>
      <div class="loc__list">
        ${groups.map((g) => `<h2 class="h-sm">${esc(g)}</h2><ul class="dist-list">${LOCATION.places.filter((p) => p[0] === g).map(([, n, d, t]) => `<li><span>${esc(n)}</span><b>${esc(d)}</b><small>${esc(t)}</small></li>`).join('')}</ul>`).join('')}
      </div>
    </div>
  </section>
  <section class="band band--tint">
    <div class="wrap address-card">
      ${icon('pin', 'ico ico--lg')}
      <div><h2 class="h-md">Site address</h2><p>${esc(BUILDING.address)}</p><p class="muted">Sample flat open daily, ${esc(BUILDER.office.hours)}</p></div>
      <button class="btn btn--accent" type="button" data-enquire="Site visit">Book a site visit</button>
    </div>
  </section>`;
  return { html, title: 'Location', mount: (r) => wireEnquire(r) };
}

// ----- PROJECTS -----------------------------------------------------------------
function projects() {
  const html = `
  ${pageHead(`${BUILDER.name}`, 'Our projects', `${PROJECTS.filter((p) => p.status === 'Completed').length} completed, ${PROJECTS.filter((p) => p.status === 'Ongoing').length} under construction and more on the way across the Riverside region.`)}
  <section class="band">
    <div class="wrap">
      <div class="seg seg--plain proj-filter" role="group" aria-label="Filter projects">
        ${['All', 'Ongoing', 'Completed', 'Upcoming'].map((s, i) => `<button type="button" data-s="${s}" class="${i ? '' : 'is-active'}">${s}</button>`).join('')}
      </div>
      <div class="pgrid">${PROJECTS.map((p, i) => `<div data-s="${p.status}">${projectCard(p, i)}</div>`).join('')}</div>
      <p class="muted small">Sample portfolio for this demo.</p>
    </div>
  </section>
  ${ctaBand()}`;
  const mount = (root) => {
    $$('.proj-filter button', root).forEach((b) => b.addEventListener('click', () => {
      $$('.proj-filter button', root).forEach((x) => x.classList.toggle('is-active', x === b));
      $$('.pgrid > [data-s]', root).forEach((c) => (c.hidden = b.dataset.s !== 'All' && c.dataset.s !== b.dataset.s));
    }));
    wireEnquire(root);
  };
  return { html, title: 'Projects', mount };
}

// ----- ABOUT --------------------------------------------------------------------
function about() {
  const html = `
  ${pageHead('About the builder', BUILDER.name, BUILDER.tagline, 'exterior-day')}
  <section class="band">
    <div class="wrap split">
      <div class="split__text">
        <h2 class="h-lg">Twenty-two years of building homes</h2>
        ${BUILDER.about.map((p) => `<p class="lead">${esc(p)}</p>`).join('')}
        <ul class="certs">${BUILDER.certifications.map((c) => `<li>${icon('shield')}${esc(c)}</li>`).join('')}</ul>
      </div>
      <dl class="stat-wall">${BUILDER.stats.map(([n, l]) => `<div><dd>${esc(n)}</dd><dt>${esc(l)}</dt></div>`).join('')}</dl>
    </div>
  </section>
  <section class="band band--tint">
    <div class="wrap">
      <h2 class="h-lg">What we promise</h2>
      <div class="values">${BUILDER.values.map(([t, d]) => `<article><h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
    </div>
  </section>
  <section class="band">
    <div class="wrap">
      <h2 class="h-lg">Milestones</h2>
      <ol class="timeline">${BUILDER.milestones.map(([y, t]) => `<li><b>${y}</b><span>${esc(t)}</span></li>`).join('')}</ol>
    </div>
  </section>
  <section class="band band--tint">
    <div class="wrap">
      <div class="section-head"><h2 class="h-lg">Recent projects</h2><a class="link-arrow" href="#projects">All projects →</a></div>
      <div class="pgrid">${PROJECTS.slice(0, 3).map(projectCard).join('')}</div>
    </div>
  </section>
  ${ctaBand()}`;
  return { html, title: 'About the builder', mount: (r) => wireEnquire(r) };
}

// ----- CONTACT ------------------------------------------------------------------
function contact() {
  const o = BUILDER.office;
  const html = `
  ${pageHead('Contact', 'Talk to our sales team', 'Ask about availability, prices, loans or a site visit. We reply within one working day.')}
  <section class="band">
    <div class="wrap contact">
      <form class="card form" id="contact-form" novalidate>
        <h2 class="h-md">Send an enquiry</h2>
        <div class="form__row">
          <label for="c-name">Full name<input id="c-name" name="name" required autocomplete="name"></label>
          <label for="c-phone">Phone<input id="c-phone" name="phone" type="tel" required autocomplete="tel"></label>
        </div>
        <label for="c-email">Email<input id="c-email" name="email" type="email" autocomplete="email"></label>
        <div class="form__row">
          <label for="c-interest">Interested in
            <select id="c-interest" name="interest"><option>2 BHK</option><option>3 BHK Penthouse</option><option>Site visit</option><option>Home loan</option><option>Other</option></select>
          </label>
          <label for="c-budget">Budget
            <select id="c-budget" name="budget"><option>Under $300k</option><option>$300k – $500k</option><option>Above $1M</option></select>
          </label>
        </div>
        <label for="c-msg">Message<textarea id="c-msg" name="message" rows="4" placeholder="Preferred floor, visit date, questions…"></textarea></label>
        <label class="check" for="c-consent"><input id="c-consent" type="checkbox" required> I agree to be contacted about this project.</label>
        <p class="form__error" id="c-error" hidden>Please fill in your name and phone, and tick the consent box.</p>
        <button class="btn btn--accent btn--lg" type="submit">Send enquiry</button>
      </form>
      <aside class="contact__info">
        <div class="card">
          <div class="builder-id builder-id--static">${builderMark('mark--lg')}<span><strong>${esc(BUILDER.name)}</strong><small>Sales office</small></span></div>
          <ul class="info-list">
            <li>${icon('pin')}<span>${esc(o.address)}</span></li>
            <li>${icon('phone')}<span>${esc(o.phone)}</span></li>
            <li>${icon('mail')}<span>${esc(o.email)}</span></li>
            <li>${icon('clock')}<span>${esc(o.hours)}</span></li>
          </ul>
        </div>
        <div class="card"><h2 class="h-sm">Site & sample flat</h2><p>${esc(BUILDING.address)}</p><a class="link-arrow" href="#location">Directions & nearby places →</a></div>
      </aside>
    </div>
  </section>
  <section class="band band--tint">
    <div class="wrap faq">
      <h2 class="h-lg">Frequently asked questions</h2>
      <div>${FAQS.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
    </div>
  </section>`;
  const mount = (root) => {
    const f = $('#contact-form', root);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = f.name.value.trim() && f.phone.value.trim() && $('#c-consent', root).checked;
      $('#c-error', root).hidden = !!ok;
      if (!ok) return;
      f.reset();
      toast("Enquiry recorded. This demo doesn't send it anywhere yet.");
    });
  };
  return { html, title: 'Contact', mount };
}

export const PAGES = { home, plans, amenities, gallery, location: locationPage, projects, about, contact };
