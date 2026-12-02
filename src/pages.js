// Site pages. Each page returns { html, title, mount(root) }.
// Content comes from src/data/company.js (fictional sample developer).
import {
  COMPANY, HOME, ABOUT, TEAM, REDEVELOPMENT, CAREER, CONTACT, PROJECTS, getProject, asset,
  ENQUIRY_URL, PHONE, PHONE_HREF, EMAIL,
} from './data/company.js';
import { $, $$, esc, img } from './ui/dom.js';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// ----- Icons (line icons, 24px grid) --------------------------------------------
const ICONS = {
  handshake: 'M2 11l4-4 4 2 3-2 4 2 5 2M2 11l5 5 2-1 2 2 2-1 2 2 3-3 4-4M9 15l2-2M12 16l2-2',
  crane: 'M4 21h16M7 21V3l12 4H7M7 7l5 0M15 7v4M14 11h2v3h-2zM10 21v-4h4v4',
  heart: 'M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z',
  leaf: 'M5 19c0-8 6-14 15-14 0 9-6 15-14 15M5 19l7-7',
  bolt: 'M13 2L4 14h7l-1 8 9-12h-7z',
  trend: 'M3 17l6-6 4 4 8-8M15 7h6v6',
  trophy: 'M8 4h8v5a4 4 0 0 1-8 0zM8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4M12 13v4M8 21h8M9 17h6',
  clipboard: 'M9 4h6v3H9zM7 5H5v16h14V5h-2M8 12h8M8 16h5',
  rocket: 'M12 15l-3-3c1-5 4-8 10-9-1 6-4 9-9 10zM9 12l-4 1-2 3 4 1M12 15l-1 4 3 2 1-4M15 8.5a1 1 0 1 0 0-.1',
  gem: 'M6 4h12l3 5-9 11L3 9zM3 9h18M9 4l3 16 3-16',
  briefcase: 'M3 8h18v12H3zM8 8V5h8v3M3 13h18',
  people: 'M9 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3 3 0 0 1 0 6M18 14c2 .7 3 2.8 3 6',
  pin: 'M12 21s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12zM12 11.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z',
  phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2',
  mail: 'M3 6h18v12H3zM3 7l9 6 9-6',
  clock: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18zM12 7v5l3 2',
  cube: 'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
  arrow: 'M5 19L19 5M19 5H8M19 5v11',
  right: 'M5 12h14M13 6l6 6-6 6',
  check: 'M5 12l5 5 9-10',
  map: 'M9 4L3 6v14l6-2 6 2 6-2V4l-6 2zM9 4v14M15 6v14',
};
export const icon = (k, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true"><path d="${ICONS[k]}"/></svg>`;

// ----- Shared fragments -------------------------------------------------------------
const enquire = (label = 'Enquire Now', cls = 'btn btn--accent') =>
  `<a class="${cls}" href="${ENQUIRY_URL}">${esc(label)}</a>`;
const initials = (n) => n.split(' ').map((w) => w[0]).slice(0, 2).join('');
const avatar = (n) => `<span class="avatar" aria-hidden="true">${esc(initials(n))}</span>`;

const statsStrip = () => `
  <dl class="stats glass">
    ${COMPANY.stats.map(([n, l]) => `<div><dd>${esc(n)}</dd><dt>${esc(l)}</dt></div>`).join('')}
  </dl>`;

const pageHead = (kicker, lines, text, extra = '') => `
  <header class="phead wrap">
    <p class="pill-badge"><i></i>${esc(kicker)}</p>
    <h1 class="display">${lines.map((l, i) => (i === lines.length - 1 && lines.length > 1 ? `<span class="grad">${esc(l)}</span>` : esc(l))).join('<br>')}</h1>
    ${text ? `<p class="phead__text">${esc(text)}</p>` : ''}
    ${extra}
  </header>`;

const ctaBand = (title = 'Ready to find your home?', text = 'Browse our projects, walk through one in 3D, or talk to our team.') => `
  <section class="wrap section">
    <div class="cta glass">
      <div><h2 class="h2">${esc(title)}</h2><p class="muted">${esc(text)}</p></div>
      <div class="cta__actions">
        <a class="btn btn--primary" href="#projects">View Projects</a>
        <a class="btn btn--ghost" href="#explore">${icon('cube')} 3D Experience</a>
        ${enquire('Contact Us', 'btn btn--ghost')}
      </div>
    </div>
  </section>`;

function projectCard(p, { big = false } = {}) {
  return `
    <a class="pcard ${big ? 'pcard--wide' : ''}" href="#project-${p.slug}" aria-label="View details for ${esc(p.name)}">
      <img src="${asset(p.images.cover)}" alt="${esc(p.name)}" loading="lazy" style="object-position:${p.imagePosition || 'center'}">
      <span class="pcard__status">${esc(p.status)}</span>
      <span class="pcard__arrow">${icon('arrow')}</span>
      <span class="pcard__body">
        <small>${esc(p.location)}</small>
        <strong>${esc(p.name)}</strong>
        <em>${esc(p.card || p.typology)}</em>
      </span>
    </a>`;
}

/** Schematic map of Pune with the project pins at their real coordinates. */
function projectMap(projects = PROJECTS, highlight) {
  const W = 900, H = 520, pad = 70;
  const lats = projects.map((p) => p.lat), lngs = projects.map((p) => p.lng);
  const box = { minLat: Math.min(...lats, 18.5204) - 0.02, maxLat: Math.max(...lats, 18.5204) + 0.02, minLng: Math.min(...lngs, 73.8567) - 0.02, maxLng: Math.max(...lngs, 73.8567) + 0.02 };
  const x = (lng) => pad + ((lng - box.minLng) / (box.maxLng - box.minLng)) * (W - pad * 2);
  const y = (lat) => H - pad - ((lat - box.minLat) / (box.maxLat - box.minLat)) * (H - pad * 2);
  let grid = '';
  for (let gx = 0; gx <= W; gx += 60) grid += `<line x1="${gx}" y1="0" x2="${gx}" y2="${H}"/>`;
  for (let gy = 0; gy <= H; gy += 60) grid += `<line x1="0" y1="${gy}" x2="${W}" y2="${gy}"/>`;
  const cx = x(73.8567), cy = y(18.5204);
  return `<svg class="pmap" viewBox="0 0 ${W} ${H}" role="img" aria-label="Map of Tejas project locations in Pune">
    <rect width="${W}" height="${H}" class="pmap__bg"/>
    <g class="pmap__grid">${grid}</g>
    <circle cx="${cx}" cy="${cy}" r="120" class="pmap__city"/>
    <text x="${cx}" y="${cy + 6}" text-anchor="middle" class="pmap__cityname">PUNE</text>
    ${projects.map((p) => {
      const px = x(p.lng), py = y(p.lat), on = !highlight || highlight === p.slug;
      const left = p.labelLeft ?? px > W - 220;
      return `<a href="${highlight ? p.maps : `#project-${p.slug}`}" ${highlight ? 'target="_blank" rel="noopener"' : ''} class="pmap__pin ${on ? 'is-on' : ''}">
        <circle cx="${px}" cy="${py}" r="${on ? 26 : 16}" class="pmap__halo" style="fill:${p.colors[1] === '#050505' ? p.colors[0] : p.colors[1]}"/>
        <circle cx="${px}" cy="${py}" r="8" class="pmap__dot"/>
        <text x="${left ? px - 16 : px + 16}" y="${py - 4}" text-anchor="${left ? 'end' : 'start'}" class="pmap__name">${esc(p.name)}</text>
        <text x="${left ? px - 16 : px + 16}" y="${py + 16}" text-anchor="${left ? 'end' : 'start'}" class="pmap__loc">${esc(p.location)}</text>
      </a>`;
    }).join('')}
  </svg>`;
}

// ----- Lightbox (plans & gallery) ------------------------------------------------
function lightbox(root, items) {
  let dlg = $('#lightbox');
  if (!dlg) {
    dlg = document.createElement('dialog');
    dlg.id = 'lightbox';
    dlg.className = 'lightbox';
    document.body.append(dlg);
  }
  dlg.innerHTML = `
    <div class="lightbox__track">${items.map((it) => `<figure class="lightbox__slide"><img src="${asset(it.file)}" alt="${esc(it.alt)}" loading="lazy"><figcaption>${esc(it.alt)}</figcaption></figure>`).join('')}</div>
    <button class="lightbox__close" type="button" aria-label="Close">×</button>
    <button class="snav snav--prev" type="button" aria-label="Previous">‹</button>
    <button class="snav snav--next" type="button" aria-label="Next">›</button>`;
  const track = $('.lightbox__track', dlg);
  const slides = $$('.lightbox__slide', dlg);
  let i = 0;
  const goTo = (k, smooth = true) => { i = (k + slides.length) % slides.length; track.scrollTo({ left: slides[i].offsetLeft, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' }); };
  track.addEventListener('scroll', () => { i = Math.round(track.scrollLeft / track.clientWidth); }, { passive: true });
  $('.lightbox__close', dlg).onclick = () => dlg.close();
  $('.snav--prev', dlg).onclick = () => goTo(i - 1);
  $('.snav--next', dlg).onclick = () => goTo(i + 1);
  dlg.onkeydown = (e) => { if (e.key === 'ArrowRight') goTo(i + 1); if (e.key === 'ArrowLeft') goTo(i - 1); };
  dlg.onclick = (e) => { if (e.target === dlg) dlg.close(); };
  return (index) => { dlg.showModal(); goTo(index, false); };
}

function slider(root, sel, { auto = 5500 } = {}) {
  const wrap = $(sel, root);
  if (!wrap) return;
  const track = $('.slider__track', wrap);
  const slides = $$('.slider__slide', track);
  const dots = $$('.slider__dots button', wrap);
  let index = 0;
  const goTo = (k, smooth = true) => { index = (k + slides.length) % slides.length; track.scrollTo({ left: slides[index].offsetLeft, behavior: smooth && !reduceMotion ? 'smooth' : 'auto' }); };
  track.addEventListener('scroll', () => requestAnimationFrame(() => {
    index = Math.round(track.scrollLeft / track.clientWidth);
    dots.forEach((d, k) => d.setAttribute('aria-selected', String(k === index)));
  }), { passive: true });
  $('.snav--prev', wrap)?.addEventListener('click', () => goTo(index - 1));
  $('.snav--next', wrap)?.addEventListener('click', () => goTo(index + 1));
  dots.forEach((d, k) => d.addEventListener('click', () => goTo(k)));
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); goTo(index + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); goTo(index - 1); } });
  dots[0]?.setAttribute('aria-selected', 'true');
  if (!auto || reduceMotion) return;
  let paused = false;
  wrap.addEventListener('pointerenter', () => (paused = true));
  wrap.addEventListener('pointerleave', () => (paused = false));
  const t = setInterval(() => {
    if (!document.body.contains(track)) return clearInterval(t);
    if (!paused && !document.hidden) goTo(index + 1);
  }, auto);
}

// ----- EMI calculator (INR) ----------------------------------------------------------
const inr = (n) => '₹' + Math.round(n).toLocaleString('en-IN');
const inrShort = (n) => (n >= 1e7 ? `₹${(n / 1e7).toFixed(2)} Cr` : `₹${(n / 1e5).toFixed(1)} L`);
function emiBlock() {
  return `
  <section class="wrap section" id="emi">
    <div class="emi glass">
      <div>
        <p class="kicker">Home loan assistance</p>
        <h2 class="h2">EMI calculator</h2>
        <p class="muted">Our team can connect you with home-loan partners. Estimate your monthly instalment below.</p>
        <form class="emi__form" id="emi-form">
          <label for="emi-price">Property value <output id="o-price"></output></label>
          <input id="emi-price" type="range" min="3000000" max="50000000" step="100000" value="12500000">
          <label for="emi-down">Down payment <output id="o-down"></output></label>
          <input id="emi-down" type="range" min="10" max="60" step="5" value="20">
          <label for="emi-rate">Interest rate <output id="o-rate"></output></label>
          <input id="emi-rate" type="range" min="7" max="12" step="0.05" value="8.5">
          <label for="emi-years">Tenure <output id="o-years"></output></label>
          <input id="emi-years" type="range" min="5" max="30" step="1" value="20">
        </form>
      </div>
      <div class="emi__out" aria-live="polite">
        <p class="muted">Monthly EMI</p>
        <p class="emi__big" id="o-emi"></p>
        <div class="emi__bar"><span id="b-p"></span><span id="b-i"></span></div>
        <dl class="emi__dl">
          <div><dt><i class="sw sw--p"></i>Loan amount</dt><dd id="o-loan"></dd></div>
          <div><dt><i class="sw sw--i"></i>Total interest</dt><dd id="o-int"></dd></div>
          <div><dt>Total payable</dt><dd id="o-total"></dd></div>
        </dl>
        ${enquire('Talk to our loan desk', 'btn btn--primary btn--block')}
        <p class="tiny muted">Indicative only. Actual EMI depends on the lender.</p>
      </div>
    </div>
  </section>`;
}
function mountEmi(root) {
  const f = $('#emi-form', root);
  if (!f) return;
  const calc = () => {
    const price = +$('#emi-price', root).value, down = +$('#emi-down', root).value;
    const rate = +$('#emi-rate', root).value, years = +$('#emi-years', root).value;
    const P = price * (1 - down / 100), r = rate / 1200, n = years * 12;
    const emi = (P * r * (1 + r) ** n) / ((1 + r) ** n - 1), total = emi * n;
    $('#o-price', root).textContent = inrShort(price);
    $('#o-down', root).textContent = `${down}% · ${inrShort((price * down) / 100)}`;
    $('#o-rate', root).textContent = `${rate.toFixed(2)}%`;
    $('#o-years', root).textContent = `${years} years`;
    $('#o-emi', root).textContent = inr(emi);
    $('#o-loan', root).textContent = inrShort(P);
    $('#o-int', root).textContent = inrShort(total - P);
    $('#o-total', root).textContent = inrShort(total);
    $('#b-p', root).style.width = `${(P / total) * 100}%`;
    $('#b-i', root).style.width = `${((total - P) / total) * 100}%`;
  };
  f.addEventListener('input', calc);
  calc();
}

// =====================================================================================
// HOME
// =====================================================================================
function home() {
  const featured = PROJECTS;
  const html = `
  <section class="hero wrap">
    <div class="hero__text">
      <p class="pill-badge"><i></i>${esc(HOME.badge)}</p>
      <h1 class="display display--xl">${esc(HOME.title[0])}<br><span class="grad">${esc(HOME.title[1])}</span></h1>
      <p class="hero__lead">${esc(HOME.lead)}</p>
      <p class="hero__sub">${esc(HOME.text)}</p>
      <div class="hero__actions">
        <a class="btn btn--primary" href="#projects">View Portfolio</a>
        <a class="btn btn--ghost" href="#explore">${icon('cube')} Explore in 3D</a>
      </div>
      <ul class="pillars">${HOME.pillars.map(([a, b]) => `<li><strong>${esc(a)}</strong><span>${esc(b)}</span></li>`).join('')}</ul>
    </div>
    <div class="hero__slider slider" aria-roledescription="carousel" aria-label="Tejas projects">
      <div class="slider__track" tabindex="0">
        ${featured.map((p, i) => `
          <a class="slider__slide" href="#project-${p.slug}" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${featured.length}">
            <img src="${asset(p.images.cover)}" alt="${esc(p.name)}" ${i ? 'loading="lazy"' : ''} style="object-position:${p.imagePosition || 'center'}">
            <span class="slide__cap"><small>${esc(p.status + ' project')}</small><strong>${esc(p.name)}</strong><em>${esc(p.location)}</em></span>
          </a>`).join('')}
      </div>
      <button class="snav snav--prev" type="button" aria-label="Previous project">‹</button>
      <button class="snav snav--next" type="button" aria-label="Next project">›</button>
      <div class="slider__dots">${featured.map((p, i) => `<button type="button" aria-label="${esc(p.name)}"></button>`).join('')}</div>
    </div>
  </section>

  <section class="wrap">${statsStrip()}</section>

  <section class="wrap section split">
    <div class="split__img tilt"><img src="${asset('riverside-cover.jpg')}" alt="Tejas Riverside" loading="lazy"></div>
    <div>
      <p class="kicker">${esc(HOME.tech.kicker)}</p>
      <h2 class="display display--md">${esc(HOME.tech.title[0])}<br><span class="grad">${esc(HOME.tech.title[1])}</span></h2>
      <p class="lead">${esc(HOME.tech.text)}</p>
      <ol class="numbered">${HOME.tech.points.map((t, i) => `<li><b>${String(i + 1).padStart(2, '0')}</b>${esc(t)}</li>`).join('')}</ol>
      <a class="btn btn--primary" href="#projects">View Portfolio ${icon('right')}</a>
    </div>
  </section>

  <section class="band-dark">
    <div class="wrap feature3d">
      <div>
        <p class="kicker kicker--light">New · 3D Experience</p>
        <h2 class="display display--md">Walk every floor<br><span class="grad grad--light">before it's built.</span></h2>
        <p class="lead lead--light">Buyers turn the tower, pick a floor, read its measured plan and step inside any room in 3D, right from the browser. No app, no download.</p>
        <ul class="ticks">
          <li>${icon('check')} Click any floor to see availability</li>
          <li>${icon('check')} Measured 2D plans and a 3D cut-away floor</li>
          <li>${icon('check')} Furnished rooms with orbit, eye-level and top views</li>
        </ul>
        <a class="btn btn--accent" href="#explore">${icon('cube')} Launch 3D Experience</a>
      </div>
      <a class="feature3d__img" href="#explore"><img src="${asset('floor-typical.jpg')}" alt="Cut-away 3D view of a typical floor" loading="lazy"><span>${icon('cube')} Open 3D</span></a>
    </div>
  </section>

  <section class="wrap section">
    <div class="section-head"><div><p class="kicker">Our Work</p><h2 class="h2">Our projects</h2></div><a class="link" href="#projects">All projects ${icon('right')}</a></div>
    <div class="bento">
      ${PROJECTS.map((p) => projectCard(p, { big: p.feature })).join('')}
      <div class="bento__info"><p><b>${esc(COMPANY.stats[3][0])}</b><span>${esc(COMPANY.stats[3][1])}</span></p><p>Building homes across Pune since ${COMPANY.established}.</p></div>
    </div>
  </section>

  <section class="wrap section split split--rev">
    <div class="split__img tilt tilt--left"><img src="${asset('greens-cover.jpg')}" alt="Tejas Greens" loading="lazy"></div>
    <div>
      <p class="kicker">${esc(HOME.legacy.kicker)}</p>
      <h2 class="display display--md">${esc(HOME.legacy.title[0])}<br>${esc(HOME.legacy.title[1])}<br><span class="grad">${esc(HOME.legacy.title[2])}</span></h2>
      <p class="lead">${esc(HOME.legacy.text)}</p>
      <dl class="mini-stats">${HOME.legacy.stats.map(([n, l]) => `<div><dd>${esc(n)}</dd><dt>${esc(l)}</dt></div>`).join('')}</dl>
      <a class="btn btn--primary" href="#redevelopment">Learn About Re-Development ${icon('right')}</a>
    </div>
  </section>
  ${ctaBand()}`;
  return { html, title: 'Home', mount: (root) => slider(root, '.hero__slider') };
}

// =====================================================================================
// PROJECTS
// =====================================================================================
function projects() {
  const html = `
  ${pageHead('Projects', ['Our', 'Signature Work'], 'A curated collection of residential landmarks that redefine modern living in Pune.')}
  <section class="wrap">${statsStrip()}</section>
  <section class="wrap section">
    <div class="bento">
      ${PROJECTS.map((p) => projectCard(p, { big: p.feature })).join('')}
      <div class="bento__info"><p><b>${esc(COMPANY.stats[3][0])}</b><span>${esc(COMPANY.stats[3][1])}</span></p><p>Building homes across Pune since ${COMPANY.established}.</p></div>
    </div>
  </section>
  <section class="wrap section">
    <h2 class="h2 center">Project Locations</h2>
    <div class="map-card glass">${projectMap()}</div>
    <div class="map-links">${PROJECTS.map((p) => `<a href="${p.maps}" target="_blank" rel="noopener">${icon('map')} ${esc(p.name)} · Google Maps</a>`).join('')}</div>
  </section>
  ${ctaBand()}`;
  return { html, title: 'Projects' };
}

// =====================================================================================
// PROJECT DETAIL
// =====================================================================================
function projectPage(slug) {
  const p = getProject(slug);
  if (!p) return projects();
  const cats = ['All', ...new Set(p.images.plans.map((x) => x.cat))];
  const accent = p.colors[1] === '#050505' ? p.colors[0] : p.colors[1];
  const html = `
  <div class="project" style="--pp:${p.colors[0]};--ps:${accent}">
  <section class="phero" style="--cover:url('${asset(p.images.cover)}')">
    <div class="wrap phero__in">
      <div>
        <p class="pill-badge pill-badge--dark"><i></i>${esc(p.status)} Project</p>
        <h1 class="phero__title">${esc(p.title[0])}<br><span>${esc(p.title[1])}</span></h1>
        <p class="phero__tag">${esc(p.tagline)}</p>
      </div>
      <div class="phero__card">
        <dl>
          <div><dt>Location</dt><dd>${esc(p.location)}</dd></div>
          <div><dt>Typology</dt><dd>${esc(p.typology)}</dd></div>
          <div><dt>Status</dt><dd>${esc(p.status)}</dd></div>
          <div><dt>Plans</dt><dd>${p.images.plans.length} layouts</dd></div>
        </dl>
        <div class="phero__btns">
          ${enquire('Enquire', 'btn btn--white')}
          <a class="btn btn--outline-light" href="${PHONE_HREF}">${icon('phone')} Call Now</a>
        </div>
      </div>
    </div>
  </section>

  <nav class="subnav wrap" aria-label="Project sections">
    <a href="#project-${slug}" data-jump="overview">Overview</a>
    <a href="#project-${slug}" data-jump="glance">At a Glance</a>
    <a href="#project-${slug}" data-jump="amenities">Amenities</a>
    <a href="#project-${slug}" data-jump="plans">Floor Plans</a>
    ${p.images.gallery.length > 1 ? `<a href="#project-${slug}" data-jump="gallery">Gallery</a>` : ''}
    <a href="#project-${slug}" data-jump="location">Location</a>
    <a href="#explore" class="subnav__3d">${icon('cube')} 3D Experience</a>
  </nav>

  <section class="wrap section split" id="overview">
    <div>
      <p class="kicker kicker--p">${esc(p.name)}</p>
      <h2 class="h2">${esc(p.heading)}</h2>
      ${p.about.map((t) => `<p class="lead">${esc(t)}</p>`).join('')}
    </div>
    ${p.images.interior || p.images.gallery[0] ? `<div class="split__img tilt tilt--project"><img src="${asset(p.images.interior || p.images.gallery[0].file)}" alt="${esc(p.name)} interior" loading="lazy"></div>` : ''}
  </section>

  <section class="tint section" id="glance">
    <div class="wrap">
      <h2 class="h2 center">At a Glance</h2>
      <p class="muted center">Tap or hover a card to reveal the specification.</p>
      <div class="glance">
        ${p.specs.map(([l, t, d]) => `
          <button type="button" class="flip" aria-pressed="false">
            <span class="flip__front"><i>${esc(l)}</i><strong>${esc(t)}</strong><small>Tap or hover to reveal</small></span>
            <span class="flip__back"><strong>${esc(t)}</strong><span>${esc(d)}</span></span>
          </button>`).join('')}
      </div>
    </div>
  </section>

  <section class="wrap section" id="amenities">
    <h2 class="h2 center">World-Class Amenities</h2>
    <ul class="amenities">${p.amenities.map((a) => `<li>${icon('check')}${esc(a)}</li>`).join('')}</ul>
  </section>

  <section class="tint section" id="plans">
    <div class="wrap">
      <div class="section-head"><h2 class="h2">Floor Plans</h2>
        <div class="chips" role="group" aria-label="Filter floor plans">${cats.map((c, i) => `<button type="button" data-cat="${esc(c)}" class="${i ? '' : 'is-active'}">${esc(c)}</button>`).join('')}</div>
      </div>
      <div class="plans">
        ${p.images.plans.map((x, i) => `<button type="button" class="plan-thumb" data-cat="${esc(x.cat)}" data-i="${i}"><img src="${asset(x.file)}" alt="${esc(x.alt)}" loading="lazy"><span>${esc(x.alt)}</span></button>`).join('')}
      </div>
      <div class="plan3d glass">
        <div>${icon('cube', 'ico ico--lg')}</div>
        <div><h3>See layouts like these in 3D</h3><p class="muted">${p.explore3d ? `Walk through ${esc(p.name)} floor by floor and step inside any room.` : 'Our 3D Experience turns floor plans into a model you can walk through. Try it with Tejas Skyline.'}</p></div>
        <a class="btn btn--primary" href="#explore">Open 3D Experience</a>
      </div>
    </div>
  </section>

  ${p.images.gallery.length > 1 ? `
  <section class="wrap section" id="gallery">
    <h2 class="h2">Project Gallery</h2>
    <div class="slider gallery-slider">
      <div class="slider__track" tabindex="0">
        ${p.images.gallery.map((g, i) => `<button type="button" class="slider__slide gal-slide" data-g="${i}"><img src="${asset(g.file)}" alt="${esc(g.alt)}" loading="lazy"><span class="slide__cap slide__cap--sm"><strong>${esc(g.alt)}</strong></span></button>`).join('')}
      </div>
      <button class="snav snav--prev" type="button" aria-label="Previous image">‹</button>
      <button class="snav snav--next" type="button" aria-label="Next image">›</button>
      <div class="slider__dots">${p.images.gallery.map((g) => `<button type="button" aria-label="${esc(g.alt)}"></button>`).join('')}</div>
    </div>
  </section>` : ''}

  <section class="wrap section" id="location">
    <div class="loc">
      <div>
        <h2 class="h2">Location &amp; Landmarks</h2>
        <p class="lead">${esc(p.name)} · ${esc(p.location)}</p>
        <a class="btn btn--primary" href="${p.maps}" target="_blank" rel="noopener">${icon('map')} ${esc(p.location)} on Google Maps</a>
      </div>
      <div class="map-card glass">${projectMap(PROJECTS, p.slug)}</div>
    </div>
  </section>

  <section class="wrap section">
    <div class="pcta">
      <div><h2 class="h2">Interested in ${esc(p.name)}?</h2><p>Book a site visit or ask for the price sheet. We will call you back.</p></div>
      <div class="cta__actions">${enquire('Enquire Now', 'btn btn--white')}<a class="btn btn--outline-light" href="${PHONE_HREF}">${icon('phone')} ${esc(PHONE)}</a></div>
    </div>
  </section>
  ${emiBlock()}
  </div>`;

  const mount = (root) => {
    $$('[data-jump]', root).forEach((a) => a.addEventListener('click', (e) => { e.preventDefault(); $(`#${a.dataset.jump}`, root)?.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' }); }));
    $$('.flip', root).forEach((b) => b.addEventListener('click', () => { const on = b.classList.toggle('is-flipped'); b.setAttribute('aria-pressed', String(on)); }));
    $$('.chips button', root).forEach((b) => b.addEventListener('click', () => {
      $$('.chips button', root).forEach((x) => x.classList.toggle('is-active', x === b));
      $$('.plan-thumb', root).forEach((t) => (t.hidden = b.dataset.cat !== 'All' && t.dataset.cat !== b.dataset.cat));
    }));
    const openPlans = lightbox(root, p.images.plans);
    $$('.plan-thumb', root).forEach((t) => t.addEventListener('click', () => openPlans(Number(t.dataset.i))));
    $$('.gal-slide', root).forEach((t) => t.addEventListener('click', () => lightbox(root, p.images.gallery)(Number(t.dataset.g))));
    slider(root, '.gallery-slider', { auto: 0 });
    mountEmi(root);
  };
  return { html, title: p.name, mount };
}

// =====================================================================================
// ABOUT
// =====================================================================================
function about() {
  const html = `
  ${pageHead(ABOUT.kicker, ABOUT.title, ABOUT.text)}
  <section class="wrap section two">
    <article class="card glass"><p class="kicker">Our Mission</p><p class="lead">${esc(ABOUT.mission)}</p></article>
    <article class="card glass card--dark"><p class="kicker kicker--light">Our Vision</p><p class="lead lead--light">${esc(ABOUT.vision)}</p></article>
  </section>
  <section class="wrap">${statsStrip()}</section>
  <section class="wrap section">
    <h2 class="h2 center">Our Core Values</h2>
    <p class="muted center">The principles that guide everything we do.</p>
    <div class="values">${ABOUT.values.map(([k, t, d]) => `<article class="value glass">${icon(k, 'ico ico--lg')}<h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
  </section>
  <section class="wrap section">
    <h2 class="h2 center">Our Journey</h2>
    <p class="muted center">Building excellence, one project at a time.</p>
    <ol class="journey">${ABOUT.journey.map(([s, t, d], i) => `<li><span class="journey__n">${String(i + 1).padStart(2, '0')}</span><small>${esc(s)}</small><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
  </section>
  <section class="wrap section">
    <div class="section-head"><h2 class="h2">Leadership</h2><a class="link" href="#team">Meet the team ${icon('right')}</a></div>
    <div class="people people--4">${TEAM.management.map((m) => `<a class="person" href="#team">${avatar(m.name)}<strong>${esc(m.name)}</strong><span>${esc(m.role)}</span></a>`).join('')}</div>
  </section>
  ${ctaBand()}`;
  return { html, title: 'About Us' };
}

// =====================================================================================
// TEAM
// =====================================================================================
function team() {
  const html = `
  ${pageHead('Our Team', ['Meet the', 'people behind Tejas'], TEAM.intro)}
  <section class="wrap section">
    <h2 class="h2">Management Team</h2>
    <p class="muted">The leadership driving our vision forward.</p>
    <div class="people people--4">
      ${TEAM.management.map((m, i) => `<button type="button" class="person" data-bio="${i}">${avatar(m.name)}<strong>${esc(m.name)}</strong><span>${esc(m.role)}</span><small>Click to know more</small></button>`).join('')}
    </div>
  </section>
  <section class="wrap section">
    <div class="card glass prose">${TEAM.about.map((t) => `<p class="lead">${esc(t)}</p>`).join('')}</div>
  </section>
  <section class="wrap section">
    <h2 class="h2">Our Team</h2>
    <p class="muted">Skilled professionals dedicated to excellence.</p>
    <div class="people people--5">${TEAM.members.map(([n, r]) => `<div class="person person--sm">${avatar(n)}<strong>${esc(n)}</strong><span>${esc(r)}</span></div>`).join('')}</div>
  </section>
  ${ctaBand('Want to join us?', 'See our open roles and send us your CV.').replace('href="#projects">View Projects', 'href="#career">View Open Positions')}
  <dialog class="bio" id="bio"></dialog>`;
  const mount = (root) => {
    const dlg = $('#bio', root);
    $$('[data-bio]', root).forEach((b) => b.addEventListener('click', () => {
      const m = TEAM.management[Number(b.dataset.bio)];
      dlg.innerHTML = `<div class="bio__in">${avatar(m.name)}<div><h2 class="h2">${esc(m.name)}</h2><p class="kicker">${esc(m.role)}</p>${m.bio.map((t) => `<p>${esc(t)}</p>`).join('')}</div></div><button type="button" class="lightbox__close" aria-label="Close">×</button>`;
      $('.lightbox__close', dlg).onclick = () => dlg.close();
      dlg.showModal();
    }));
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  };
  return { html, title: 'Team', mount };
}

// =====================================================================================
// REDEVELOPMENT
// =====================================================================================
function redevelopment() {
  const html = `
  ${pageHead('Redevelopment', REDEVELOPMENT.title, '')}
  <section class="wrap section split">
    <div>${REDEVELOPMENT.text.map((t) => `<p class="lead">${esc(t)}</p>`).join('')}${enquire('Get In Touch', 'btn btn--primary')}</div>
    <div class="split__img tilt"><img src="${asset('heights-cover.jpg')}" alt="Tejas Heights" loading="lazy"></div>
  </section>
  <section class="band-dark">
    <div class="wrap section">
      <p class="kicker kicker--light">How it works</p>
      <h2 class="h2">From old society to new landmark</h2>
      <ol class="process">${REDEVELOPMENT.steps.map(([t, d], i) => `<li><b>${String(i + 1).padStart(2, '0')}</b><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}</ol>
    </div>
  </section>
  <section class="wrap section">
    <h2 class="h2 center">Why societies choose Tejas</h2>
    <p class="muted center">What we bring to every redevelopment.</p>
    <div class="values values--4">${REDEVELOPMENT.why.map(([k, t, d]) => `<article class="value glass">${icon(k, 'ico ico--lg')}<h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
  </section>
  <section class="wrap">${statsStrip()}</section>
  <section class="wrap section">
    <div class="cta glass">
      <div><h2 class="h2">Thinking about redevelopment?</h2><p class="muted">Tell us about your society and we will share what is possible.</p></div>
      <div class="cta__actions">${enquire('Talk to our team →', 'btn btn--primary')}</div>
    </div>
  </section>`;
  return { html, title: 'Redevelopment' };
}

// =====================================================================================
// CAREER
// =====================================================================================
function career() {
  const depts = ['All', ...new Set(CAREER.jobs.map((j) => j[1]))];
  const html = `
  ${pageHead('Careers', CAREER.title, CAREER.text)}
  <section class="wrap section">
    <div class="values values--3">${CAREER.values.map(([k, t, d]) => `<article class="value glass">${icon(k, 'ico ico--lg')}<h3>${esc(t)}</h3><p>${esc(d)}</p></article>`).join('')}</div>
  </section>
  <section class="wrap section">
    <div class="section-head"><div><h2 class="h2">Current Openings</h2><p class="muted">Find the role that fits your ambition.</p></div>
      <div class="chips" role="group" aria-label="Filter by team">${depts.map((d, i) => `<button type="button" data-d="${esc(d)}" class="${i ? '' : 'is-active'}">${esc(d)}</button>`).join('')}</div>
    </div>
    <div class="jobs">
      ${CAREER.jobs.map(([t, d, loc, exp, desc]) => `
        <details class="job glass" data-d="${esc(d)}">
          <summary><span><small>${esc(d)}</small><strong>${esc(t)}</strong></span><span class="job__meta"><em>Full-time</em><em>${icon('pin')} ${esc(loc)}</em><em>${esc(exp)}</em></span></summary>
          <p>${esc(desc)}</p>
          <a class="btn btn--primary" href="mailto:${EMAIL}?subject=${encodeURIComponent('Application: ' + t)}">Apply Now</a>
          <span class="tiny muted">Sample listing for this demo</span>
        </details>`).join('')}
      <div class="job glass job--general"><div><strong>General Application</strong><p class="muted">Don't see your role? Send us your CV and we'll be in touch.</p></div><a class="btn btn--ghost" href="mailto:${EMAIL}?subject=General%20Application">Send CV</a></div>
    </div>
  </section>`;
  const mount = (root) => $$('.chips button', root).forEach((b) => b.addEventListener('click', () => {
    $$('.chips button', root).forEach((x) => x.classList.toggle('is-active', x === b));
    $$('.job[data-d]', root).forEach((j) => (j.hidden = b.dataset.d !== 'All' && j.dataset.d !== b.dataset.d));
  }));
  return { html, title: 'Career', mount };
}

// =====================================================================================
// CONTACT
// =====================================================================================
function contact() {
  const html = `
  ${pageHead('Get in Touch', CONTACT.title, CONTACT.text)}
  <section class="wrap section">
    <div class="contact-cards">
      <article class="value glass">${icon('pin', 'ico ico--lg')}<h3>Visit Us</h3><p>Pune, Maharashtra<br>India</p></article>
      <a class="value glass" href="${PHONE_HREF}">${icon('phone', 'ico ico--lg')}<h3>Call Us</h3><p>${esc(PHONE)}<br><span class="muted">Mon-Sat, 10 AM - 6 PM</span></p></a>
      <a class="value glass" href="mailto:${EMAIL}">${icon('mail', 'ico ico--lg')}<h3>Email Us</h3><p>${esc(EMAIL)}<br><span class="muted">We'll respond within 24 hours</span></p></a>
    </div>
  </section>
  <section class="wrap section two">
    <div class="card glass">
      <h2 class="h2">Quick Enquiry</h2>
      <p class="muted">Fill out our enquiry form and our team will get back to you shortly.</p>
      <ul class="topics">${CONTACT.topics.map(([k, t, d]) => `<li>${icon(k)}<span><strong>${esc(t)}</strong><small>${esc(d)}</small></span></li>`).join('')}</ul>
      <form class="qform" id="qform" novalidate>
        <div class="qform__row"><label for="q-name">Name<input id="q-name" name="name" required autocomplete="name"></label>
        <label for="q-phone">Phone<input id="q-phone" name="phone" type="tel" required autocomplete="tel"></label></div>
        <label for="q-topic">Topic<select id="q-topic" name="topic">${CONTACT.topics.map(([, t]) => `<option>${esc(t)}</option>`).join('')}${PROJECTS.map((p) => `<option>${esc(p.name)}</option>`).join('')}</select></label>
        <label for="q-msg">Message<textarea id="q-msg" name="message" rows="3" placeholder="Preferred visit date, questions…"></textarea></label>
        <p class="qform__err" id="q-err" hidden>Please add your name and phone number.</p>
        <button class="btn btn--primary btn--block" type="submit">Submit Enquiry →</button>
        <p class="qform__ok" id="q-ok" role="status" hidden>Thanks, we have your request. (Demo: this form isn't connected to anything yet.)</p>
      </form>
    </div>
    <div class="card glass">
      <h2 class="h2">Office Hours</h2>
      <dl class="hours">${COMPANY.hours.map(([d, t]) => `<div><dt>${esc(d)}:</dt><dd>${esc(t)}</dd></div>`).join('')}</dl>
      <p class="muted">For urgent matters outside office hours, please email us at <a href="mailto:${EMAIL}">${EMAIL}</a></p>
      <h2 class="h2 mt">Our Location</h2>
      <div class="map-card">${projectMap()}</div>
    </div>
  </section>
  <section class="wrap section faq">
    <div><h2 class="h2">Frequently Asked Questions</h2><p class="muted">Quick answers to common queries.</p></div>
    <div>${CONTACT.faqs.map(([q, a], i) => `<details ${i ? '' : 'open'}><summary>${esc(q)}</summary><p>${esc(a)}</p></details>`).join('')}</div>
  </section>
  ${emiBlock()}`;
  const mount = (root) => {
    mountEmi(root);
    const f = $('#qform', root);
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const ok = f.name.value.trim() && f.phone.value.trim();
      $('#q-err', root).hidden = !!ok;
      if (!ok) return;
      f.reset();
      $('#q-ok', root).hidden = false;
    });
  };
  return { html, title: 'Contact', mount };
}

export const PAGES = { home, projects, about, team, redevelopment, career, contact };
export const pageFor = (key) => {
  const m = key.match(/^project-([\w-]+)$/);
  if (m) return () => projectPage(m[1]);
  return PAGES[key];
};
