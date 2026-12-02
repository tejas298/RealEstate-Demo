import './style.css';
import './site.css';
import { pageFor, icon } from './pages.js';
import { COMPANY, ENQUIRY_URL, PHONE, PHONE_HREF, EMAIL, PROJECTS, asset } from './data/saniket.js';
import { $, $$, esc } from './ui/dom.js';

// ---------------------------------------------------------------------------
// Router
//   #home #projects #project-<slug> #about #team #redevelopment #career #contact
//   #explore / #floor-3 / #floor-3-room-A-bed2   3D experience
// The 3D explorer is loaded on first use so the landing page opens fast.
// ---------------------------------------------------------------------------
const page = $('#page');
const explorer = $('#explorer');
const footer = $('#footer');
let explorerModule = null;
let lastKey = null;

async function route() {
  const hash = location.hash || '#home';
  const key = hash.slice(1);
  const isExplorer = key === 'explore' || /^floor-\d+/.test(key);
  closeMenu();
  const navKey = isExplorer ? 'explore' : key.startsWith('project-') ? 'projects' : key;
  $$('[data-nav]').forEach((a) => a.classList.toggle('is-active', a.dataset.nav === navKey));
  document.body.classList.toggle('is-explorer', isExplorer);

  if (isExplorer) {
    page.hidden = true;
    footer.hidden = true;
    explorer.hidden = false;
    explorerModule ||= await import('./explore.js');
    explorerModule.showExplorer(hash);
    document.title = `3D Experience · ${COMPANY.name}`;
    lastKey = null;
    return;
  }

  explorer.hidden = true;
  page.hidden = false;
  footer.hidden = false;
  const make = pageFor(key) || pageFor('home');
  if (lastKey === key) return;
  lastKey = key;
  const p = make();
  page.innerHTML = p.html;
  p.mount?.(page);
  document.title = p.title === 'Home' ? `${COMPANY.name} | Constructing Happiness` : `${p.title} | ${COMPANY.name}`;
  window.scrollTo(0, 0);
}

// ----- Footer (as on saniket.com, plus project links) -------------------------
footer.innerHTML = `
  <div class="wrap footer__grid">
    <div class="footer__brand">
      <img src="${asset('site-logosvg.svg')}" alt="Saniket" class="footer__logo" width="140" height="96">
      <p>${esc(COMPANY.footerLine)}</p>
    </div>
    <div><h3>Quick Links</h3><ul>
      <li><a href="#home">Home</a></li><li><a href="#projects">Projects</a></li><li><a href="#team">Team</a></li>
      <li><a href="#redevelopment">Redevelopment</a></li><li><a href="#career">Career</a></li><li><a href="#explore">3D Experience</a></li></ul></div>
    <div><h3>Projects</h3><ul>${PROJECTS.map((p) => `<li><a href="#project-${p.slug}">${esc(p.name)}</a></li>`).join('')}</ul></div>
    <div><h3>Contact Information</h3><ul class="footer__contact">
      <li>${icon('pin')}${esc(COMPANY.address)}</li>
      <li>${icon('phone')}<a href="${PHONE_HREF}">${esc(PHONE)}</a></li>
      <li>${icon('mail')}<a href="mailto:${EMAIL}">${esc(EMAIL)}</a></li></ul></div>
    <div><h3>Enquiry</h3><a class="btn btn--accent" href="${ENQUIRY_URL}" target="_blank" rel="noopener">Enquire Now</a></div>
  </div>
  <div class="wrap footer__legal">
    <span>© ${new Date().getFullYear()} ${esc(COMPANY.name)}. All rights reserved.</span>
    <span class="iso">${esc(COMPANY.certification)} · Engineering Precision</span>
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

window.addEventListener('hashchange', route);
route();
