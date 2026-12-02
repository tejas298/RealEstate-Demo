import './style.css';
import './site.css';
import { PAGES, builderMark } from './pages.js';
import { BUILDER } from './data/site.js';
import { BUILDING } from './data/building.js';
import { openEnquiry } from './ui/enquiry.js';
import { $, $$, esc } from './ui/dom.js';

// ---------------------------------------------------------------------------
// Site router
//   #home #plans #amenities #gallery #location #projects #about #contact
//   #explore                3D building
//   #floor-3                floor plan / 3D floor
//   #floor-3-room-A-bed2    3D room
// The 3D explorer is loaded on first use so the landing page opens fast.
// ---------------------------------------------------------------------------
const page = $('#page');
const explorer = $('#explorer');
const footer = $('#footer');
let explorerModule = null;
let lastPage = null;

const TITLE = BUILDING.name;

async function route() {
  const hash = location.hash || '#home';
  const key = hash.slice(1);
  const isExplorer = key === 'explore' || key === 'building' || /^floor-\d+/.test(key);
  closeMenu();
  $$('[data-nav]').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === (isExplorer ? 'explore' : key)));
  document.body.classList.toggle('is-explorer', isExplorer);

  if (isExplorer) {
    page.hidden = true;
    footer.hidden = true;
    explorer.hidden = false;
    explorerModule ||= await import('./explore.js');
    explorerModule.showExplorer(hash);
    document.title = `Explore in 3D · ${TITLE}`;
    lastPage = null;
    return;
  }

  explorer.hidden = true;
  page.hidden = false;
  footer.hidden = false;
  const make = PAGES[key] || PAGES.home;
  if (lastPage === make) return;
  lastPage = make;
  const p = make();
  page.innerHTML = p.html;
  p.mount?.(page);
  document.title = p.title === 'Home' ? TITLE : `${p.title} · ${TITLE}`;
  window.scrollTo(0, 0);
}

// ----- Footer -----------------------------------------------------------------
footer.innerHTML = `
  <div class="wrap footer__grid">
    <div class="footer__brand">
      <div class="builder-id builder-id--static">${builderMark('mark--lg')}<span><strong>${esc(BUILDER.name)}</strong><small>Building since ${BUILDER.founded}</small></span></div>
      <p>${esc(BUILDER.tagline)}</p>
    </div>
    <div><h3>Skyline Residences</h3><ul>
      <li><a href="#explore">Explore in 3D</a></li><li><a href="#plans">Floor plans &amp; prices</a></li>
      <li><a href="#amenities">Amenities</a></li><li><a href="#gallery">Gallery</a></li><li><a href="#location">Location</a></li></ul></div>
    <div><h3>Company</h3><ul>
      <li><a href="#about">About us</a></li><li><a href="#projects">Projects</a></li><li><a href="#contact">Contact &amp; FAQ</a></li></ul></div>
    <div><h3>Sales office</h3><ul class="footer__contact">
      <li>${esc(BUILDER.office.address)}</li><li>${esc(BUILDER.office.phone)}</li><li>${esc(BUILDER.office.email)}</li><li>${esc(BUILDER.office.hours)}</li></ul></div>
  </div>
  <div class="wrap footer__legal">
    <span>${esc(BUILDING.approvals)}</span>
    <span>Demo site: the builder, project, prices and contact details are samples. Images are renders of the 3D model.</span>
  </div>`;

// ----- Mobile menu ------------------------------------------------------------
const menuBtn = $('#menu-btn');
function closeMenu() {
  document.body.classList.remove('menu-open');
  menuBtn.setAttribute('aria-expanded', 'false');
}
menuBtn.addEventListener('click', () => {
  const open = document.body.classList.toggle('menu-open');
  menuBtn.setAttribute('aria-expanded', String(open));
});

$('#enquire-btn').addEventListener('click', () =>
  openEnquiry(explorerModule && !explorer.hidden ? explorerModule.explorerContext() : ''));
window.addEventListener('hashchange', route);
route();
