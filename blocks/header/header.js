import { getMetadata } from '../../scripts/aem.js';
import { loadFragment } from '../fragment/fragment.js';
import {
  createIcon,
  createTip,
  decorateArrowLink,
  inlineIcons,
  moveChildren,
  stripInstrumentation,
} from '../../scripts/ui.js';

/**
 * Mainova header — recreates the source header (portal nav, main nav with mega menus,
 * OnlineService / Kontakt / Suche flyouts, mobile drawer) from the /nav document.
 *
 * /nav sections, in order (authored nodes are MOVED into the chrome, never re-typed):
 *   1 brand    — one link to the home page (its text is the logo's accessible name)
 *   2 portal   — list of portal links (first = "Für Zuhause")
 *   3..n menu  — h2 = menu label (a linked h2 alone in its section = plain nav link);
 *                content before the first h3 = default teaser
 *                (image, title paragraph, copy, lone link = arrow link);
 *                each h3 = a tab (linked = link tab; optional :icon:), followed by its panel:
 *                with an image = teaser panel, otherwise links panel (lead link + list)
 *   onlineservice — h2 label (+ icon); h3 groups; the last h3 group is the login box
 *   contact    — h2 label; h3 title + intro; h4 per box; "label" paragraph, phone
 *                paragraph, blockquote = tooltip of the phone above; lone link = chat link;
 *                list = service links
 *   search     — h2 = the search label
 *
 * Menu, meta and tab toggles are <button>s hosting the moved h2/h3 label nodes, as on the
 * source (EW7 exception for chrome: the /nav document is edited as its own page, never
 * through the rendered header).
 *
 * @ew-exempt UI strings of controls the document does not carry: skip link, "Schließen",
 *   tooltip labels, the search placeholder and the search form action (interim: source search).
 */

const DESKTOP = window.matchMedia('(width >= 768px)');
const SEARCH_ACTION = 'https://www.mainova.de/de/suche';
const CHEVRON = 'navigation-rechts-outline';

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function iconButton(className, icon, label) {
  const b = el('button', className, { type: 'button' });
  if (label) b.setAttribute('aria-label', label);
  b.append(createIcon(icon, 'size-m', 'fill-red'));
  return b;
}

function toggleButton(className, controls) {
  const attrs = { type: 'button', 'aria-expanded': 'false' };
  if (controls) attrs['aria-controls'] = controls;
  return el('button', className, attrs);
}

function slug(text) {
  return text.toLowerCase()
    .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function contentOf(section) {
  const wrapper = section.querySelector(':scope > .default-content-wrapper') || section;
  return [...wrapper.children];
}

/** a paragraph whose only content is one link */
function loneLink(node) {
  if (!node || node.tagName !== 'P') return null;
  const links = node.querySelectorAll('a');
  if (links.length !== 1) return null;
  return node.textContent.trim() === links[0].textContent.trim() ? links[0] : null;
}

function hasImage(node) {
  return !!node.querySelector('picture, img');
}

/** moves the text nodes (not icon spans) of `from` into a new span */
function textSpan(from, className) {
  const span = el('span', className);
  [...from.childNodes]
    .filter((n) => !(n.nodeType === 1 && n.classList.contains('icon')))
    .forEach((n) => span.append(n));
  return span;
}

function logoImg(blue) {
  const img = el('img', '', {
    src: `${window.hlx.codeBasePath}/icons/${blue ? 'mainova-logo-blue' : 'mainova-logo'}.svg`,
    alt: '',
    width: blue ? '104' : '87',
    height: blue ? '29' : '24',
  });
  return img;
}

function logoClone(brand, className, blue) {
  const a = el('a', className, { href: brand.getAttribute('href') });
  a.append(logoImg(blue));
  return a;
}

/* ---------------- builders ---------------- */

function buildBrand(section) {
  const a = section && section.querySelector('a');
  if (!a) {
    const fallback = el('a', 'main-nav-logo', { href: '/de' });
    fallback.append(logoImg(false));
    return fallback;
  }
  const label = el('span', 'visually-hidden');
  moveChildren(a, label);
  a.className = 'main-nav-logo';
  a.append(logoImg(false), label);
  return a;
}

function activePortal(links) {
  const path = window.location.pathname.replace(/\/$/, '');
  let best = null;
  let bestLen = -1;
  links.forEach((a) => {
    const p = new URL(a.href, window.location).pathname.replace(/\/$/, '');
    if (p && (path === p || path.startsWith(`${p}/`)) && p.length > bestLen) {
      best = a;
      bestLen = p.length;
    }
  });
  return best || links[0];
}

function buildPortal(section) {
  const nav = el('nav', 'portal-nav', { 'aria-label': 'Portal Navigation' });
  const ul = section && section.querySelector('ul');
  if (!ul) return nav;
  ul.className = 'portal-nav-list';
  const links = [...ul.querySelectorAll('a')];
  links.forEach((a) => {
    a.classList.add('portal-nav-link');
    a.append(moveChildren(a, el('span')));
  });
  const active = activePortal(links);
  if (active) {
    active.classList.add('is-active');
    active.setAttribute('aria-current', 'page');
  }
  nav.append(ul);
  return nav;
}

function buildTeaserPanel(items, panel) {
  let copy = null;
  let titled = false;
  items.forEach((node) => {
    const link = loneLink(node);
    if (node.tagName === 'P' && hasImage(node)) {
      node.classList.add('flyout-teaser-media');
      node.querySelectorAll('img').forEach((img) => { img.loading = 'lazy'; });
      panel.append(node);
    } else if (!titled && node.tagName === 'P' && !link) {
      node.classList.add('flyout-teaser-title');
      titled = true;
      panel.append(node);
    } else if (link && copy) {
      decorateArrowLink(link);
      node.classList.add('flyout-teaser-cta');
      panel.append(node);
    } else {
      if (!copy) {
        copy = el('div', 'flyout-teaser-copy');
        panel.append(copy);
      }
      copy.append(node);
    }
  });
  panel.classList.add('flyout-panel-teaser');
}

function buildLinksPanel(items, panel) {
  items.forEach((node) => {
    const link = loneLink(node);
    if (link) {
      link.classList.add('flyout-all');
    } else if (node.tagName === 'UL') {
      node.classList.add('flyout-links');
    }
    panel.append(node);
  });
  panel.classList.add('flyout-panel-links');
}

function buildPanel(items) {
  const panel = el('div', 'flyout-panel');
  if (items.some(hasImage)) buildTeaserPanel(items, panel);
  else buildLinksPanel(items, panel);
  return panel;
}

function buildTab(h3, items) {
  const li = el('li', 'flyout-tab');
  const link = h3.querySelector('a');
  const icon = h3.querySelector('span.icon') || createIcon(CHEVRON);
  icon.classList.add('size-m', 'fill-newblue');
  let btn;
  if (link) {
    btn = link;
    // the icon may sit inside or before the link
    btn.prepend(icon);
    const name = textSpan(btn, 'flyout-tab-name');
    btn.append(name);
  } else {
    btn = toggleButton('');
    const name = textSpan(h3, 'flyout-tab-name');
    btn.append(icon, name);
  }
  btn.classList.add('flyout-tab-btn');
  li.append(btn);
  if (items.length) {
    btn.append(createIcon(CHEVRON, 'flyout-tab-chev'));
    li.append(buildPanel(items));
  }
  h3.remove();
  return li;
}

/** a linked h2 with no flyout content = a plain main-nav link (source a.main-nav__element) */
function linkedHead(nodes) {
  const h2 = nodes.find((n) => n.tagName === 'H2');
  const a = h2 && h2.querySelector('a');
  return a && nodes.length === 1 ? a : null;
}

function buildLinkItem(a) {
  const li = el('li', 'main-nav-item');
  a.className = 'main-nav-link';
  a.append(moveChildren(a, el('span')), createIcon(CHEVRON, 'main-nav-chev'));
  const path = window.location.pathname.replace(/\/$/, '');
  const target = new URL(a.href, window.location).pathname.replace(/\/$/, '');
  if (target && (path === target || path.startsWith(`${target}/`))) {
    a.classList.add('is-active');
    a.setAttribute('aria-current', 'page');
  }
  li.append(a);
  return li;
}

function buildMenu(section, index) {
  const nodes = contentOf(section);
  const link = linkedHead(nodes);
  if (link) return buildLinkItem(link);
  const h2 = nodes.find((n) => n.tagName === 'H2');
  if (!h2) return null;
  const id = `flyout-${slug(h2.textContent) || index}`;
  const groups = [{ head: null, items: [] }];
  nodes.slice(nodes.indexOf(h2) + 1).forEach((n) => {
    if (n.tagName === 'H3') groups.push({ head: n, items: [] });
    else groups[groups.length - 1].items.push(n);
  });

  const li = el('li', 'main-nav-item');
  const toggle = toggleButton('main-nav-toggle', id);
  const label = moveChildren(h2, el('span'));
  toggle.append(label, createIcon(CHEVRON, 'main-nav-chev'));

  const flyout = el('div', 'flyout flyout-mega', { id });
  const head = el('div', 'flyout-head');
  const category = el('span', 'flyout-category');
  category.append(stripInstrumentation(label.cloneNode(true)));
  head.append(
    iconButton('flyout-back', 'pfeil-links-outline', 'Zurück'),
    category,
    iconButton('flyout-close', 'schliessen-gross-outline', 'Schließen'),
  );
  const body = el('div', 'flyout-body');
  const tabs = el('ul', 'flyout-tabs');
  groups.slice(1).forEach((g) => tabs.append(buildTab(g.head, g.items)));
  body.append(tabs);
  if (groups[0].items.length) {
    const panel = el('div', 'flyout-panel flyout-panel-default');
    buildTeaserPanel(groups[0].items, panel);
    body.append(panel);
  }
  flyout.append(head, body);
  li.append(toggle, flyout);
  return li;
}

function metaShell(id, extraClass, brand) {
  const flyout = el('div', `flyout flyout-meta ${extraClass}`.trim(), { id });
  const mobileHead = el('div', 'flyout-mobile-head');
  mobileHead.append(
    logoClone(brand, 'flyout-mobile-logo', true),
    iconButton('flyout-close', 'schliessen-gross-outline', 'Schließen'),
  );
  flyout.append(
    mobileHead,
    iconButton('flyout-close flyout-close-desk', 'schliessen-gross-outline', 'Schließen'),
  );
  return flyout;
}

function buildOnlineService(section, brand) {
  const nodes = contentOf(section);
  const h2 = nodes.find((n) => n.tagName === 'H2');
  if (!h2) return null;
  const id = 'flyout-onlineservice';
  const li = el('li', 'main-nav-meta-item');
  const toggle = toggleButton('main-nav-meta-btn main-nav-meta-btn-os', id);
  const icon = h2.querySelector('span.icon') || createIcon('benutzer-outline');
  icon.classList.add('size-m', 'fill-blue');
  toggle.append(icon, textSpan(h2, 'main-nav-meta-label'));

  const groups = [];
  nodes.slice(nodes.indexOf(h2) + 1).forEach((n) => {
    if (n.tagName === 'H3' || !groups.length) groups.push({ head: n.tagName === 'H3' ? n : null, items: [] });
    if (n.tagName !== 'H3') groups[groups.length - 1].items.push(n);
  });
  const login = groups.length > 1 ? groups.pop() : null;

  const flyout = metaShell(id, '', brand);
  const os = el('div', 'flyout-os');
  const navCol = el('div', 'flyout-os-nav');
  groups.forEach((g, i) => {
    if (i > 0) navCol.append(el('hr', 'flyout-rule'));
    if (g.head) {
      g.head.classList.add('flyout-os-headline');
      navCol.append(g.head);
    }
    g.items.forEach((n) => {
      if (n.tagName === 'UL') {
        n.classList.add('flyout-os-list');
        n.querySelectorAll('a').forEach((a) => {
          const aIcon = a.querySelector('span.icon');
          if (aIcon) {
            aIcon.classList.add('size-m', 'fill-newblue');
            a.append(aIcon, textSpan(a));
            a.classList.add('flyout-os-tile');
          } else {
            decorateArrowLink(a);
          }
        });
      } else {
        const link = loneLink(n);
        if (link && !link.classList.contains('button')) decorateArrowLink(link);
      }
      navCol.append(n);
    });
  });

  const loginCol = el('div', 'flyout-os-login');
  if (login) {
    if (login.head) {
      login.head.classList.add('flyout-os-title');
      const tIcon = login.head.querySelector('span.icon');
      if (tIcon) tIcon.classList.add('fill-newblue');
      loginCol.append(login.head);
    }
    login.items.forEach((n) => {
      const link = loneLink(n);
      if (link && !link.classList.contains('button')) decorateArrowLink(link);
      else if (!link && n.tagName === 'P' && !n.querySelector('a')) n.classList.add('flyout-os-sub');
      loginCol.append(n);
    });
  }
  os.append(navCol, loginCol);
  flyout.append(os);
  li.append(toggle, flyout);
  return li;
}

function buildContact(section, brand) {
  const nodes = contentOf(section);
  const h2 = nodes.find((n) => n.tagName === 'H2');
  if (!h2) return null;
  const id = 'flyout-kontakt';
  const li = el('li', 'main-nav-meta-item');
  const toggle = toggleButton('main-nav-meta-btn', id);
  toggle.append(createIcon('kontakt-outline', 'size-m', 'fill-blue'), moveChildren(h2, el('span', 'visually-hidden')));

  const flyout = metaShell(id, 'flyout-white', brand);
  const wrap = el('div', 'flyout-contact');
  const grid = el('div', 'flyout-contact-grid');
  let box = null;
  let row = null;
  let lastNumber = null;
  nodes.slice(nodes.indexOf(h2) + 1).forEach((n) => {
    const tag = n.tagName;
    if (tag === 'H3') {
      n.classList.add('flyout-contact-title');
      wrap.append(n);
      return;
    }
    if (tag === 'H4') {
      box = el('div', 'flyout-contact-box');
      n.classList.add('flyout-contact-box-title');
      box.append(n);
      grid.append(box);
      row = null;
      return;
    }
    if (!box) {
      if (tag === 'P') n.classList.add('flyout-contact-copy');
      wrap.append(n);
      return;
    }
    const tel = n.querySelector('a[href^="tel:"]');
    const link = loneLink(n);
    if (tag === 'BLOCKQUOTE' && lastNumber) {
      lastNumber.append(createTip([...n.childNodes]));
      n.remove();
    } else if (tag === 'P' && tel) {
      n.classList.add('flyout-contact-number');
      n.prepend(createIcon('telefon-kontakt-outline', 'fill-blue'));
      (row || box).append(n);
      lastNumber = n;
    } else if (tag === 'P' && link) {
      n.classList.add('flyout-contact-chat');
      link.append(createIcon(CHEVRON), textSpan(link));
      (row || box).append(n);
    } else if (tag === 'UL') {
      n.classList.add('flyout-contact-links');
      n.querySelectorAll('a').forEach((a) => {
        a.classList.add('flyout-contact-link');
        a.append(createIcon(CHEVRON, 'size-m', 'fill-newblue'), textSpan(a));
      });
      box.append(n);
      row = null;
    } else {
      row = el('div', 'flyout-contact-row');
      n.classList.add('flyout-contact-row-title');
      row.append(n);
      box.append(row);
    }
  });
  wrap.append(grid);
  flyout.append(wrap);
  li.append(toggle, flyout);
  return li;
}

function buildSearch(section, brand) {
  const nodes = section ? contentOf(section) : [];
  const h2 = nodes.find((n) => n.tagName === 'H2');
  const id = 'flyout-suche';
  const li = el('li', 'main-nav-meta-item');
  const label = el('label', 'flyout-search-label', { for: 'search-nav' });
  if (h2) moveChildren(h2, label);
  const name = label.textContent.trim() || 'Suche';
  const toggle = toggleButton('main-nav-meta-btn', id);
  toggle.setAttribute('aria-label', name);
  toggle.append(createIcon('suche-outline', 'size-m', 'fill-blue'));

  const flyout = metaShell(id, 'flyout-white', brand);
  const form = el('form', 'flyout-search', { action: SEARCH_ACTION, method: 'get', role: 'search' });
  const input = el('input', 'flyout-search-input', {
    id: 'search-nav', name: 'query', type: 'search', placeholder: name, autocomplete: 'off',
  });
  const clear = el('button', 'flyout-search-clear', { type: 'button', 'aria-label': 'Eingabe löschen' });
  clear.append(createIcon('schliessen-gross-outline', 'fill-white'));
  clear.addEventListener('click', () => {
    input.value = '';
    input.focus();
  });
  const submit = el('button', 'flyout-search-btn', { type: 'submit', 'aria-label': name });
  submit.append(createIcon('suche-outline', 'fill-white'));
  form.append(label, input, clear, submit);
  flyout.append(form);
  li.append(toggle, flyout);
  return li;
}

/* ---------------- behaviour ---------------- */

function wire(block) {
  const toggles = [...block.querySelectorAll('.main-nav-toggle, .main-nav-meta-btn')];
  const drawer = block.querySelector('.main-nav-drawer');
  const burger = block.querySelector('.main-nav-burger');

  const lockScroll = () => {
    const anyOpen = toggles.some((t) => t.getAttribute('aria-expanded') === 'true');
    const drawerOpen = drawer && drawer.classList.contains('is-open');
    document.documentElement.style.overflow = (!DESKTOP.matches && (anyOpen || drawerOpen)) ? 'hidden' : '';
  };
  const flyoutOf = (t) => block.querySelector(`#${t.getAttribute('aria-controls')}`);
  const closeAll = (except) => {
    toggles.forEach((t) => {
      if (t === except) return;
      t.setAttribute('aria-expanded', 'false');
      const f = flyoutOf(t);
      if (f) f.classList.remove('is-open');
    });
    lockScroll();
  };
  const toggle = (t) => {
    const open = t.getAttribute('aria-expanded') !== 'true';
    closeAll(t);
    t.setAttribute('aria-expanded', String(open));
    const f = flyoutOf(t);
    if (!f) return;
    f.classList.toggle('is-open', open);
    lockScroll();
    if (open) {
      const input = f.querySelector('input[type="search"]');
      if (input) input.focus({ preventScroll: true });
    }
  };
  toggles.forEach((t) => {
    t.addEventListener('click', () => toggle(t));
  });
  block.querySelectorAll('.flyout-close, .flyout-back').forEach((b) => {
    b.addEventListener('click', () => {
      const open = toggles.find((t) => t.getAttribute('aria-expanded') === 'true');
      closeAll();
      if (open && DESKTOP.matches) open.focus();
    });
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const open = toggles.find((t) => t.getAttribute('aria-expanded') === 'true');
    if (!open) return;
    closeAll();
    open.focus();
  });
  document.addEventListener('click', (e) => {
    if (e.target.closest('.flyout, .main-nav-toggle, .main-nav-meta-btn, .main-nav-drawer-close')) return;
    if (e.target.closest('.tip-bubble')) return;
    closeAll();
  });

  /* mega-menu second level: hover/click tabs on desktop, accordion on mobile */
  block.querySelectorAll('.flyout-tabs').forEach((list) => {
    const tabs = [...list.querySelectorAll(':scope > .flyout-tab')];
    const activate = (tab, open) => {
      tabs.forEach((x) => {
        const on = x === tab && open;
        x.classList.toggle('is-open', on);
        const b = x.querySelector(':scope > .flyout-tab-btn[aria-expanded]');
        if (b) b.setAttribute('aria-expanded', String(on));
      });
    };
    tabs.forEach((tab) => {
      const btn = tab.querySelector(':scope > .flyout-tab-btn');
      if (!btn) return;
      const hasPanel = !!tab.querySelector(':scope > .flyout-panel');
      if (btn.tagName === 'BUTTON') {
        btn.addEventListener('click', () => activate(tab, !tab.classList.contains('is-open')));
      }
      btn.addEventListener('mouseenter', () => {
        if (DESKTOP.matches) activate(tab, hasPanel);
      });
    });
  });

  /* mobile drawer */
  if (burger && drawer) {
    const set = (open) => {
      drawer.classList.toggle('is-open', open);
      burger.setAttribute('aria-expanded', String(open));
      lockScroll();
    };
    burger.addEventListener('click', (e) => {
      e.preventDefault();
      set(burger.getAttribute('aria-expanded') !== 'true');
    });
    block.querySelectorAll('.main-nav-drawer-close').forEach((b) => b.addEventListener('click', () => {
      set(false);
      closeAll();
    }));
  }

  DESKTOP.addEventListener('change', () => {
    closeAll();
    if (drawer) drawer.classList.remove('is-open');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    lockScroll();
  });
}

/* ---------------- section roles ---------------- */

function classify(sections) {
  const roles = {
    brand: null, portal: null, menus: [], onlineservice: null, contact: null, search: null,
  };
  const withH2 = [];
  sections.forEach((s) => {
    const nodes = contentOf(s);
    const hasH2 = nodes.some((n) => n.tagName === 'H2');
    if (!hasH2) {
      if (!roles.brand && !s.querySelector('ul')) roles.brand = s;
      else if (!roles.portal && s.querySelector('ul')) roles.portal = s;
      return;
    }
    withH2.push(s);
  });
  withH2.forEach((s) => {
    if (s.querySelector('a[href^="tel:"]')) roles.contact = s;
    else if (linkedHead(contentOf(s))) roles.menus.push(s);
    else if (contentOf(s).length === 1) roles.search = s;
    else if (s.querySelector('.button, strong a')) roles.onlineservice = s;
    else roles.menus.push(s);
  });
  return roles;
}

/**
 * loads and decorates the header
 * @param {Element} block The header block element
 */
export default async function decorate(block) {
  const navMeta = getMetadata('nav');
  const navPath = navMeta ? new URL(navMeta, window.location).pathname : '/nav';
  const fragment = await loadFragment(navPath);
  if (!fragment) return;
  const roles = classify([...fragment.querySelectorAll(':scope > .section')]);

  const brand = buildBrand(roles.brand);
  const portal = buildPortal(roles.portal);

  const main = document.querySelector('main');
  if (main && !main.id) main.id = 'main-content';
  const skip = el('a', 'skip-link', { href: '#main-content' });
  skip.textContent = 'Zum Seiteninhalt springen';

  const mainNav = el('nav', 'main-nav', { 'aria-label': 'Main Navigation' });
  const bar = el('div', 'main-nav-bar');
  const mobileLogo = logoClone(brand, 'main-nav-logo main-nav-logo-mobile', false);
  mobileLogo.querySelector('img').alt = brand.textContent.trim();

  const drawer = el('div', 'main-nav-drawer', { id: 'main-nav-drawer' });
  const drawerHead = el('div', 'main-nav-drawer-head');
  drawerHead.append(
    logoClone(brand, 'main-nav-drawer-logo', true),
    iconButton('main-nav-drawer-close', 'schliessen-gross-outline', 'Schließen'),
  );
  const drawerPortal = el('ul', 'main-nav-portal');
  const portalList = portal.querySelector('ul');
  if (portalList) {
    [...portalList.children].forEach((liNode) => {
      drawerPortal.append(stripInstrumentation(liNode.cloneNode(true)));
    });
  }
  const list = el('ul', 'main-nav-list');
  roles.menus.forEach((s, i) => {
    const item = buildMenu(s, i);
    if (item) list.append(item);
  });
  drawer.append(drawerHead, drawerPortal, list);

  const meta = el('ul', 'main-nav-meta');
  [
    roles.onlineservice && buildOnlineService(roles.onlineservice, brand),
    roles.contact && buildContact(roles.contact, brand),
    buildSearch(roles.search, brand),
  ].filter(Boolean).forEach((item) => meta.append(item));

  const burger = el('a', 'main-nav-burger', {
    href: '#', role: 'button', 'aria-controls': 'main-nav-drawer', 'aria-expanded': 'false',
  });
  burger.append(createIcon('burgermenue-outline', 'size-m', 'fill-blue'));

  bar.append(mobileLogo, drawer, meta, burger);
  mainNav.append(bar);

  const logoWrap = el('div', 'main-nav-logo-wrap');
  logoWrap.append(brand);

  if (!document.querySelector('body > .skip-link')) document.body.prepend(skip);
  block.replaceChildren(portal, mainNav, logoWrap);
  await inlineIcons(block);
  wire(block);
}
