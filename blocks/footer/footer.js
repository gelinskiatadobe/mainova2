import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';
import {
  createIcon,
  createTip,
  inlineIcons,
  moveChildren,
} from '../../scripts/ui.js';

/**
 * Mainova footer — recreates the source footer from the /footer document.
 *
 * /footer sections (authored nodes are MOVED, never re-typed). Roles are read from content,
 * so a variant document (metadata `footer`) may omit any of them; full order:
 *   1 portal   — list of portal links
 *   2 box      — h3 headline + one paragraph link per button (Kundenservice)
 *   3 box      — h3 headline + phone paragraph (+ blockquote = its tooltip);
 *                later paragraph links form a second group without headline
 *   4 social   — h3 headline + list of links (:icon: + accessible name)
 *   5 apps     — h3 headline + linked store badges (image + link)
 *   6 gateway  — h3 headline + link list (accordion below 768 px)
 *   7 topics   — h3 headline + one or two link lists (accordion below 768 px)
 *   8 about    — copyright paragraph + list of legal links
 *
 * @ew-exempt tooltip trigger label (UI string supplied by scripts/ui.js).
 */

const DESKTOP = window.matchMedia('(width >= 768px)');
const CHEVRON = 'navigation-rechts-outline';

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function contentOf(section) {
  if (!section) return [];
  const wrapper = section.querySelector(':scope > .default-content-wrapper') || section;
  return [...wrapper.children];
}

function textSpan(from, className) {
  const span = el('span', className);
  [...from.childNodes]
    .filter((n) => !(n.nodeType === 1 && n.classList.contains('icon')))
    .forEach((n) => span.append(n));
  return span;
}

/** footer link: chevron icon + moved text */
function footerLink(a, ...mods) {
  a.classList.add('footer-link', ...mods);
  const icon = a.querySelector('span.icon') || createIcon(CHEVRON);
  icon.classList.add('fill-newblue');
  a.append(icon, textSpan(a));
  return a;
}

function headline(node) {
  if (node && /^H[1-6]$/.test(node.tagName)) {
    node.classList.add('site-footer-headline');
    return node;
  }
  return el('span', 'site-footer-headline');
}

function buttonPara(p) {
  p.classList.add('site-footer-btn');
  const a = p.querySelector('a');
  if (a) {
    a.className = 'btn btn-on-dark';
    a.append(moveChildren(a, el('span')));
  }
  return p;
}

function buildBox(section) {
  const box = el('div', 'site-footer-box');
  let group = null;
  let content = null;
  let lastTel = null;
  const newGroup = (head) => {
    group = el('div', 'site-footer-group');
    content = el('div', 'site-footer-content');
    group.append(headline(head), content);
    box.append(group);
  };
  contentOf(section).forEach((n) => {
    if (/^H[1-6]$/.test(n.tagName)) {
      newGroup(n);
      return;
    }
    const tel = n.querySelector && n.querySelector('a[href^="tel:"]');
    if (n.tagName === 'BLOCKQUOTE' && lastTel) {
      lastTel.append(createTip([...n.childNodes], { variant: 'on-dark' }));
      n.remove();
      return;
    }
    if (tel) {
      if (!group) newGroup(null);
      n.classList.add('site-footer-tel');
      tel.classList.add('site-footer-tel-link');
      const icon = tel.querySelector('span.icon') || n.querySelector('span.icon')
        || createIcon('telefon-kontakt-outline');
      icon.classList.add('fill-white');
      tel.prepend(icon);
      content.append(n);
      lastTel = n;
      return;
    }
    // a link paragraph after a phone row opens a second group without headline
    if (!group || lastTel) {
      newGroup(null);
      lastTel = null;
    }
    if (n.querySelector('a')) buttonPara(n);
    content.append(n);
  });
  return box;
}

function buildSocial(section) {
  const col = el('div', 'site-footer-social');
  contentOf(section).forEach((n) => {
    if (n.tagName === 'UL') {
      n.classList.add('site-footer-socialbox');
      n.querySelectorAll('a').forEach((a) => {
        const icon = a.querySelector('span.icon');
        if (icon) icon.classList.add('fill-white');
        a.append(textSpan(a, 'visually-hidden'));
      });
      col.append(n);
    } else col.append(headline(n));
  });
  return col;
}

function buildApps(section) {
  const col = el('div', 'site-footer-apps');
  const badges = el('div', 'site-footer-badges');
  let pendingPicture = null;
  contentOf(section).forEach((n) => {
    if (/^H[1-6]$/.test(n.tagName)) {
      col.append(headline(n));
      return;
    }
    const linked = [...n.querySelectorAll('a')].filter((a) => a.querySelector('picture, img'));
    if (linked.length) {
      linked.forEach((a) => {
        a.classList.add('site-footer-badge');
        badges.append(a);
      });
      n.remove();
      return;
    }
    const pic = n.querySelector('picture, img');
    const a = n.querySelector('a');
    if (pic && !a) {
      pendingPicture = pic;
      n.remove();
    } else if (a && pendingPicture) {
      // image + link pattern: the picture moves into the link, the link text stays as its name
      a.classList.add('site-footer-badge');
      a.append(textSpan(a, 'visually-hidden'), pendingPicture);
      badges.append(a);
      pendingPicture = null;
      n.remove();
    }
  });
  col.append(badges);
  return col;
}

function buildCollapse(section, variant, id) {
  const col = el('div', `site-footer-collapse site-footer-collapse-${variant}`);
  const nav = el('nav', 'site-footer-collapse-content', { id });
  let head = null;
  contentOf(section).forEach((n) => {
    if (/^H[1-6]$/.test(n.tagName) && !head) {
      head = n;
      head.classList.add('site-footer-toggle');
      head.append(
        el('span', 'site-footer-toggle-icon', { 'aria-hidden': 'true' }),
        document.createTextNode(' '),
        moveChildren(head, el('span', 'site-footer-toggle-text')),
      );
      col.append(head);
    } else if (n.tagName === 'UL') {
      n.querySelectorAll('a').forEach((a) => footerLink(a));
      nav.append(n);
    } else nav.append(n);
  });
  col.append(nav);
  if (head) {
    const setMode = () => {
      if (DESKTOP.matches) {
        ['role', 'tabindex', 'aria-expanded', 'aria-controls'].forEach((a) => head.removeAttribute(a));
      } else {
        head.setAttribute('role', 'button');
        head.setAttribute('tabindex', '0');
        head.setAttribute('aria-controls', id);
        head.setAttribute('aria-expanded', String(col.classList.contains('is-open')));
      }
    };
    const toggle = () => {
      if (DESKTOP.matches) return;
      col.classList.toggle('is-open');
      head.setAttribute('aria-expanded', String(col.classList.contains('is-open')));
    };
    head.addEventListener('click', toggle);
    head.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
    DESKTOP.addEventListener('change', setMode);
    setMode();
  }
  return col;
}

function buildAbout(section) {
  const wrap = el('div', 'site-footer-wrap site-footer-wrap-about');
  const legal = el('nav', 'site-footer-legal');
  contentOf(section).forEach((n) => {
    if (n.tagName === 'UL') {
      n.querySelectorAll('a').forEach((a) => footerLink(a, 'footer-link-blue'));
      legal.append(n);
    } else {
      n.classList.add('site-footer-copyright');
      wrap.append(n);
    }
  });
  wrap.append(legal);
  return wrap;
}

const isHead = (n) => /^H[1-6]$/.test(n.tagName);

/**
 * Assigns each /footer section its role by content, so a variant document may omit sections
 * (e.g. the career footer: social + apps + about only). Without a heading: a lone list = portal,
 * paragraph + list = about. With a heading: icon links = social, images outside icons = apps,
 * a list = the collapses (gateway, then topics), otherwise a box.
 */
function classify(sections) {
  const roles = {
    portal: null, boxes: [], social: null, apps: null, collapses: [], about: null,
  };
  sections.forEach((s) => {
    const nodes = contentOf(s);
    if (!nodes.length) return;
    const lists = nodes.filter((n) => n.tagName === 'UL');
    if (!nodes.some(isHead)) {
      if (lists.length && nodes.some((n) => n.tagName === 'P')) roles.about = s;
      else if (lists.length && !roles.portal) roles.portal = s;
      else roles.boxes.push(s);
    } else if (lists.length && s.querySelector('ul a span.icon')) roles.social = s;
    else if ([...s.querySelectorAll('img')].some((img) => !img.closest('span.icon'))) {
      roles.apps = s;
    } else if (lists.length) roles.collapses.push(s);
    else roles.boxes.push(s);
  });
  return roles;
}

/**
 * loads and decorates the footer
 * @param {Element} block The footer block element
 */
export default async function decorate(block) {
  const footerMeta = getMetadata('footer');
  const footerPath = footerMeta ? new URL(footerMeta, window.location).pathname : '/footer';
  const fragment = await loadFragment(footerPath);
  if (!fragment) return;
  const roles = classify([...fragment.querySelectorAll(':scope > .section')]);

  const footer = el('div', 'site-footer');

  if (roles.portal || roles.boxes.length) {
    const navBand = el('div', 'site-footer-nav');
    const navWrap = el('div', 'site-footer-wrap site-footer-wrap-nav');
    const portalNav = el('nav', 'site-footer-portal');
    contentOf(roles.portal).forEach((n) => {
      if (n.tagName === 'UL') {
        n.querySelectorAll('a').forEach((a) => footerLink(a, 'footer-link-lg'));
      }
      portalNav.append(n);
    });
    const boxes = el('div', 'site-footer-boxes');
    roles.boxes.forEach((b) => boxes.append(buildBox(b)));
    navWrap.append(portalNav, boxes);
    navBand.append(navWrap);
    footer.append(navBand);
  }

  const info = el('div', 'site-footer-info');
  if (roles.social || roles.apps) {
    const infoWrap = el('div', 'site-footer-wrap site-footer-wrap-info');
    if (roles.social) infoWrap.append(buildSocial(roles.social));
    if (roles.apps) infoWrap.append(buildApps(roles.apps));
    if (roles.collapses.length) info.append(el('hr', 'site-footer-rule'));
    info.append(infoWrap);
  }
  if (roles.collapses.length) {
    const small = el('div', 'site-footer-wrap site-footer-wrap-small');
    const variants = ['gateway', 'topics'];
    roles.collapses.forEach((c, i) => {
      const variant = variants[i] || `extra-${i}`;
      small.append(buildCollapse(c, variant, `footer-${variant}`));
    });
    info.append(el('hr', 'site-footer-rule'), small);
  }
  if (info.children.length) footer.append(info);

  if (roles.about) {
    const aboutBand = el('div', 'site-footer-about');
    aboutBand.append(buildAbout(roles.about));
    footer.append(aboutBand);
  }

  block.replaceChildren(footer);
  await inlineIcons(block);
}
