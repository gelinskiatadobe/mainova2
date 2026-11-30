/**
 * plus-teaser — coloured highlight teasers of the Mainova Plus pages (source
 * .module-teaser-highlight, .module-teaser-grid, text .box): a rounded image with
 * a rounded colour box overlapping it (heading, copy, dark pill CTA or red arrow
 * link). The image sits on the side where it is authored.
 *
 * Authoring: one row per teaser — image | text (heading, paragraphs, CTA
 * paragraph: <strong><a> = dark pill button, plain link = arrow link) | colour
 * name (slate, sky, mint, lilac, rose; default slate). Cells are classified by
 * content: an image cell after the text cell puts the image on the right.
 * A row without an image is a full-width colour box.
 * Variant "grid": the teasers sit side by side (two columns from 768 px), image
 * on top.
 */

const COLOURS = ['slate', 'sky', 'mint', 'lilac', 'rose'];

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

function buildTeaser(row, ui) {
  const cells = [...row.children];
  const media = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
  const isColour = (c) => COLOURS.includes(c.textContent.trim().toLowerCase());
  const colourCell = cells.find((c) => c !== media && isColour(c));
  const text = cells.find((c) => c !== media && c !== colourCell && c.textContent.trim());
  const colour = colourCell ? colourCell.textContent.trim().toLowerCase() : 'slate';
  const teaser = el('div', `plus-teaser-item plus-teaser-${colour}`);
  const box = el('div', 'plus-teaser-box');
  if (text) {
    text.querySelectorAll('p').forEach((p) => {
      const a = p.querySelector('a[href]');
      if (!a || p.textContent.trim() !== a.textContent.trim() || a.classList.contains('button')) return;
      if (ui && ui.decorateArrowLink) ui.decorateArrowLink(a);
      p.classList.add('plus-teaser-link');
    });
    box.append(...text.childNodes);
  }
  if (media) {
    const img = el('div', 'plus-teaser-img', media.querySelector('picture') || media);
    if (cells.indexOf(media) > cells.indexOf(text)) teaser.classList.add('plus-teaser-img-right');
    teaser.append(img);
  } else teaser.classList.add('plus-teaser-plain');
  teaser.append(box);
  if (teaser.classList.contains('plus-teaser-img-right')) teaser.append(teaser.querySelector('.plus-teaser-img'));
  return teaser;
}

export default async function decorate(block) {
  const ui = await loadUi();
  const items = [...block.children].filter((r) => r.textContent.trim() || r.querySelector('img'))
    .map((r) => buildTeaser(r, ui));
  block.replaceChildren(...items);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
