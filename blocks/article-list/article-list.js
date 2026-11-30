/**
 * article-list — horizontal article teasers (source .module-article-oneitem): the
 * image beside the text (stacked on phones), blue headline, short rule, copy and a
 * red arrow link.
 *
 * Section head: the heading above the block is default content, styled in place.
 * Authoring: one row per article — image | paragraphs before the <h3> (categories),
 * <h3> title, an optional date paragraph (dd.mm.yyyy), copy paragraph(s), link
 * paragraph (the article link; the image links to the same target).
 * Variant "list" (source news / blog overview, .news-events-article): compact rows,
 * small categories and date, the whole row links to the article (no visible arrow
 * link). A row holding only a list is the filter-topic row (topic and count),
 * shown as pills. A row holding only a link to a search page (…/suche) is the
 * search field: the link text is the placeholder, the form submits the query
 * (parameter "query") to that page. Variant "grey": grey band (default white).
 */

const DATE = /^\d{1,2}\.\d{1,2}\.\d{4}$/;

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
  const form = el('form', 'article-list-search');
  form.action = a.getAttribute('href');
  form.method = 'get';
  form.setAttribute('role', 'search');
  const label = a.textContent.trim();
  const input = el('input', 'article-list-search-input');
  Object.assign(input, { type: 'search', name: 'query', placeholder: label });
  input.setAttribute('aria-label', label);
  const btn = el('button', 'article-list-search-btn');
  btn.type = 'submit';
  btn.setAttribute('aria-label', label);
  if (ui && ui.createIcon) btn.append(ui.createIcon('suche-outline'));
  form.append(input, btn);
  return form;
}

function buildItem(row, list, ui) {
  const nodes = [...row.querySelectorAll(':scope > div > *')];
  const media = nodes.find((n) => n.matches('picture, img') || (n.querySelector('picture, img') && !n.textContent.trim()));
  const heading = nodes.find((n) => n.matches('h2, h3, h4'));
  const hi = nodes.indexOf(heading);
  const linkP = [...nodes].reverse().find((n) => n !== media && n.matches('p')
    && n.querySelector('a[href]') && n.textContent.trim() === n.querySelector('a[href]').textContent.trim());
  const link = linkP ? linkP.querySelector('a[href]') : null;
  const cats = nodes.filter((n, i) => n !== media && i < hi && n.matches('p'));
  const date = nodes.find((n, i) => i > hi && n.matches('p') && DATE.test(n.textContent.trim()));
  const texts = nodes.filter((n, i) => n !== media && i > hi && n !== date && n !== linkP);

  const whole = list && link;
  const item = el(whole ? 'a' : 'div', 'article-list-item');
  if (whole) item.href = link.getAttribute('href');
  if (media) {
    const pic = media.querySelector('picture') || media;
    const img = el(link && !whole ? 'a' : 'div', 'article-list-img', pic);
    if (link && !whole) {
      img.href = link.getAttribute('href');
      img.tabIndex = -1;
      img.setAttribute('aria-hidden', 'true');
    }
    item.append(img);
  }
  const body = el('div', 'article-list-body');
  if (cats.length) body.append(el('div', 'article-list-cats', ...cats));
  if (heading) body.append(el('div', 'article-list-title', heading));
  body.append(el('div', 'article-list-rule'));
  if (date) body.append(el('div', 'article-list-date', date));
  if (texts.length) body.append(el('div', 'article-list-text', ...texts));
  if (linkP && !list) {
    if (ui && ui.decorateArrowLink) ui.decorateArrowLink(link);
    body.append(el('div', 'article-list-link', linkP));
  }
  item.append(body);
  return item;
}

export default async function decorate(block) {
  const ui = await loadUi();
  const list = block.classList.contains('list');
  const out = [];
  [...block.children].forEach((row) => {
    const ul = row.querySelector('ul');
    if (ul && !row.querySelector('h2, h3, h4, picture, img')) {
      ul.className = 'article-list-filters';
      out.push(ul);
      return;
    }
    if (!row.textContent.trim() && !row.querySelector('img')) return;
    const links = row.querySelectorAll('a[href]');
    if (links.length === 1 && !row.querySelector('h2, h3, h4, picture, img')
      && /\/suche\/?$/.test(new URL(links[0].href, window.location).pathname)) {
      out.push(buildSearch(links[0], ui));
      return;
    }
    out.push(buildItem(row, list, ui));
  });
  block.replaceChildren(...out);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
