/**
 * tilewall — news tile wall (source .module-tilewall in the news overview): white
 * cards (square image, blue headline, copy, red arrow link) in three masonry
 * columns from 1024 px (two from 768 px, one on phones).
 *
 * Section head: the heading above the block is default content, styled in place.
 * Authoring: one row per tile — image | <h3> title, copy paragraph(s), link
 * paragraph. Tiles are authored in reading order (newest first) and dealt to the
 * columns left to right. On phones a tile shows image and headline; the headline
 * toggles the text (source accordion tiles). A first row holding only a list is the topic row
 * (topic and count),
 * shown as pills; on phones the pills fold under a "Filtern" toggle (source select).
 * Variant "white": white band (default grey).
 * @ew-exempt "Filtern" — UI label of the phone filter toggle (source control text).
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

function buildTile(row, ui) {
  const nodes = [...row.querySelectorAll(':scope > div > *')];
  const media = nodes.find((n) => n.matches('picture, img') || (n.querySelector('picture, img') && !n.textContent.trim()));
  const heading = nodes.find((n) => n.matches('h2, h3, h4'));
  const linkP = [...nodes].reverse().find((n) => n !== media && n.matches('p')
    && n.querySelector('a[href]') && n.textContent.trim() === n.querySelector('a[href]').textContent.trim());
  const texts = nodes.filter((n) => n !== media && n !== heading && n !== linkP);
  const tile = el('div', 'tilewall-tile');
  if (media) tile.append(el('div', 'tilewall-img', media.querySelector('picture') || media));
  const body = el('div', 'tilewall-body', ...texts);
  if (heading) {
    const btn = el('button', 'tilewall-toggle', ...heading.childNodes);
    btn.type = 'button';
    btn.setAttribute('aria-expanded', 'false');
    if (ui && ui.createIcon) btn.append(ui.createIcon('navigation-rechts-outline', 'tilewall-chevron'));
    btn.addEventListener('click', () => {
      const open = btn.getAttribute('aria-expanded') !== 'true';
      btn.setAttribute('aria-expanded', String(open));
      tile.classList.toggle('is-open', open);
    });
    heading.append(btn);
    tile.append(el('div', 'tilewall-title', heading));
  }
  if (linkP) {
    const a = linkP.querySelector('a[href]');
    if (ui && ui.decorateArrowLink) ui.decorateArrowLink(a);
    linkP.className = 'tilewall-link';
    body.append(linkP);
  }
  tile.append(body);
  return tile;
}

export default async function decorate(block) {
  const ui = await loadUi();
  const head = [];
  const tiles = [];
  [...block.children].forEach((row) => {
    const ul = row.querySelector('ul');
    if (ul && !row.querySelector('h2, h3, h4, picture, img')) {
      ul.className = 'tilewall-filters';
      const tgl = el('button', 'tilewall-filter-toggle', el('span', '', 'Filtern'));
      tgl.type = 'button';
      tgl.setAttribute('aria-expanded', 'false');
      if (ui && ui.createIcon) tgl.append(ui.createIcon('navigation-rechts-outline', 'tilewall-chevron'));
      tgl.addEventListener('click', () => {
        tgl.setAttribute('aria-expanded', String(tgl.getAttribute('aria-expanded') !== 'true'));
      });
      head.push(tgl, ul);
      return;
    }
    if (!row.textContent.trim() && !row.querySelector('img')) return;
    tiles.push(buildTile(row, ui));
  });
  const wall = el('div', 'tilewall-wall');
  const cols = [0, 1, 2].map(() => el('div', 'tilewall-column'));
  tiles.forEach((t, i) => cols[i % 3].append(t));
  wall.append(...cols.filter((c) => c.children.length));
  block.replaceChildren(...head, wall);
  const mq = window.matchMedia('(width >= 768px)');
  const place = () => {
    if (mq.matches) tiles.forEach((t, i) => cols[i % 3].append(t));
    else cols[0].append(...tiles);
  };
  place();
  mq.addEventListener('change', place);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
