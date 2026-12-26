// Plain links, contact information, and all citations are available without JavaScript.
const header = document.querySelector('.masthead');
const toggle = header.querySelector('.menu');
const links = Array.from(header.querySelectorAll('nav a'));
const sections = links.map(link => document.querySelector(link.hash));
const mobile = window.matchMedia('(max-width: 51rem)');
function setOpen(open) {
  toggle.setAttribute('aria-expanded', String(open));
}
function adaptMenu() {
  setOpen(false);
  toggle.hidden = !mobile.matches;
}
toggle.addEventListener('click', () => setOpen(toggle.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!header.contains(event.target) || event.target.closest('a')) setOpen(false);
});
document.addEventListener('focusin', event => {
  if (!header.contains(event.target)) setOpen(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') {
    setOpen(false);
    toggle.focus();
  }
});
mobile.addEventListener('change', adaptMenu);
adaptMenu();
header.classList.add('enhanced');

// Mark the section crossing the top of the reading area, including short final sections.
let active = null;
function indicateSection() {
  const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 3;
  const line = header.offsetHeight + 55;
  let current = 0;
  sections.forEach((section, index) => {
    if (section.getBoundingClientRect().top <= line) current = index;
  });
  if (end) current = sections.length - 1;
  if (active !== current) {
    links.forEach((link, index) => {
      if (index === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    active = current;
  }
}
window.addEventListener('scroll', indicateSection, { passive: true });
window.addEventListener('resize', indicateSection);
window.addEventListener('pageshow', indicateSection);
document.addEventListener('toggle', indicateSection, true);
indicateSection();

// Temporarily include collapsed sections in a printed copy.
let expandedForPrint = [];
window.addEventListener('beforeprint', () => {
  if (expandedForPrint.length) return;
  expandedForPrint = Array.from(document.querySelectorAll('details:not([open])'));
  expandedForPrint.forEach(detail => { detail.open = true; });
});
window.addEventListener('afterprint', () => {
  expandedForPrint.forEach(detail => { detail.open = false; });
  expandedForPrint = [];
});
