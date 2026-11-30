/**
 * faq-topics — FAQ topic index (source .module-faq on /de/wissenswertes/faq): an
 * optional search field, a short note and a grid of light topic tiles (icon,
 * topic link, entry count), three per row from 1024 px, one on phones.
 *
 * Authoring (classified by content):
 *   - a row holding only a link is the search field: the link target is the search
 *     page, its text the placeholder; the form submits the query ("query");
 *   - a row holding only text (no link, no icon) is the note above the tiles;
 *   - every other row is a topic tile: icon paragraph (:icon-name:) | topic link
 *     paragraph, count paragraph. The whole tile links to the topic.
 * Variant "grey": grey band (default white).
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function el(tag, className, ...kids) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  n.append(...kids);
  return n;
}

function buildSearch(a, ui) {
  const form = el('form', 'faq-topics-search');
  form.action = a.getAttribute('href');
  form.method = 'get';
  form.setAttribute('role', 'search');
  const label = a.textContent.trim();
  const input = el('input', 'faq-topics-search-input');
  Object.assign(input, { type: 'search', name: 'query', placeholder: label });
  input.setAttribute('aria-label', label);
  const btn = el('button', 'faq-topics-search-btn');
  btn.type = 'submit';
  btn.setAttribute('aria-label', label);
  if (ui && ui.createIcon) btn.append(ui.createIcon('suche-outline'));
  form.append(input, btn);
  return form;
}

function buildTile(row) {
  const nodes = [...row.querySelectorAll(':scope > div > *')];
  const linkP = nodes.find((n) => n.matches('p') && n.querySelector('a[href]'));
  const a = linkP ? linkP.querySelector('a[href]') : null;
  const tile = el(a ? 'a' : 'div', 'faq-topics-tile');
  if (a) tile.href = a.getAttribute('href');
  const icon = nodes.find((n) => n !== linkP && n.querySelector('.icon') && !n.textContent.trim());
  if (icon) {
    icon.className = 'faq-topics-icon';
    tile.append(icon);
  }
  const body = el('div', 'faq-topics-text');
  if (a) {
    linkP.className = 'faq-topics-title';
    linkP.append(...a.childNodes);
    a.remove();
    body.append(linkP);
  }
  nodes.filter((n) => n !== linkP && n !== icon).forEach((n) => body.append(n));
  tile.append(body);
  return tile;
}

export default async function decorate(block) {
  const ui = await loadUi();
  const out = [];
  const grid = el('div', 'faq-topics-grid');
  [...block.children].forEach((row) => {
    const links = [...row.querySelectorAll('a[href]')];
    const hasIcon = !!row.querySelector('.icon');
    const text = row.textContent.trim();
    if (links.length === 1 && !hasIcon && text === links[0].textContent.trim()) {
      out.push(buildSearch(links[0], ui));
      return;
    }
    if (!links.length && !hasIcon && text) {
      const note = el('div', 'faq-topics-note', ...row.querySelectorAll(':scope > div > *'));
      out.push(note);
      return;
    }
    if (!text && !hasIcon) return;
    grid.append(buildTile(row));
  });
  out.push(grid);
  block.replaceChildren(...out);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
