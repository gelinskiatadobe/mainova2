/**
 * anchor-nav — in-page topic navigation (source .module-anchorlink-nav): a white
 * pill centred on the edge between the stage and the first band; on phones a
 * collapsed "Thema wählen" head that opens the link list.
 *
 * Authoring (one cell, classified by content): an optional label paragraph (the
 * mobile head, e.g. "Thema wählen") and a list of links. A link points at a section
 * head: "#<heading id>"; when the id is not on the page, the target is the heading
 * whose text slug matches the fragment (diacritics and punctuation ignored).
 * Links written as paragraphs instead of a list are accepted too.
 */

const FOLD = {
  ä: 'ae', ö: 'oe', ü: 'ue', ß: 'ss',
};
const slug = (s) => (s || '').toLowerCase()
  .replace(/[äöüß]/g, (c) => FOLD[c])
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .replace(/[^a-z0-9]+/g, '');

function findTarget(hash) {
  let id = '';
  try {
    id = decodeURIComponent((hash || '').replace(/^#/, ''));
  } catch (e) {
    id = (hash || '').replace(/^#/, '');
  }
  if (!id) return null;
  const byId = document.getElementById(id);
  if (byId) return byId;
  const want = slug(id);
  return [...document.querySelectorAll('main :is(h1, h2, h3)')]
    .find((h) => slug(h.id) === want || slug(h.textContent) === want) || null;
}

export default function decorate(block) {
  const nodes = [...block.querySelectorAll(':scope > div > div > *')];
  if (!nodes.length) return;
  const list = nodes.find((n) => n.matches('ul, ol'));
  const linkPs = nodes.filter((n) => n.tagName === 'P' && n.querySelector('a[href]'));
  const label = nodes.find((n) => n.tagName === 'P' && !n.querySelector('a[href]'));
  const rest = nodes.filter((n) => n !== list && n !== label && !linkPs.includes(n));

  const nav = document.createElement('nav');
  nav.className = 'anchor-nav-box';
  nav.setAttribute('aria-label', label ? label.textContent : 'Thema wählen');

  const listBox = document.createElement('div');
  listBox.className = 'anchor-nav-list';
  if (list) listBox.append(list);
  if (linkPs.length) listBox.append(...linkPs);

  if (label) {
    const head = document.createElement('div');
    head.className = 'anchor-nav-head';
    head.setAttribute('role', 'button');
    head.tabIndex = 0;
    head.setAttribute('aria-expanded', 'false');
    const chevron = document.createElement('span');
    chevron.className = 'anchor-nav-chevron';
    chevron.setAttribute('aria-hidden', 'true');
    head.append(label, chevron);
    const toggle = () => {
      const open = !nav.classList.contains('is-open');
      nav.classList.toggle('is-open', open);
      head.setAttribute('aria-expanded', String(open));
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
    nav.append(head);
  }
  nav.append(listBox);
  rest.forEach((n) => nav.append(n));

  listBox.querySelectorAll('a[href]').forEach((a) => {
    const href = a.getAttribute('href') || '';
    const hashAt = href.indexOf('#');
    if (hashAt < 0) return;
    a.addEventListener('click', (e) => {
      const target = findTarget(href.slice(hashAt));
      if (!target) return;
      e.preventDefault();
      nav.classList.remove('is-open');
      const section = target.closest('.section') || target;
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  block.replaceChildren(nav);
}
