/**
 * link-teaser — icon cards (source .module-linkteaser): white cards in a three-column
 * grid (two from 768, one on phones), each with a centred line icon, a heading, text
 * and an optional link.
 *
 * Section head: the <h2> and intro paragraph above the block are default content.
 * Authoring: one row per card — an icon paragraph (":solar-outline:") | heading, text
 * paragraphs, optional link paragraph. Cells are classified by content, so a card
 * without an icon cell still works. A one-cell row holding only button paragraphs is
 * the centred button row under the grid (source .module-buttons). Paragraphs before
 * the heading are the card's description line above it (source
 * .module-linkteaser__item-description); a bold link is the card's primary button.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

export default async function decorate(block) {
  if (block.querySelector('.link-teaser-card')) return;
  const isCtaRow = (row) => {
    const kids = [...row.querySelectorAll(':scope > div > *')];
    return row.children.length === 1 && kids.length > 0 && kids.every((n) => n.tagName === 'P'
      && n.querySelector('a[href]') && n.textContent.trim() === n.querySelector('a[href]').textContent.trim());
  };
  const cards = [...block.children].map((row) => {
    if (isCtaRow(row)) {
      const cta = document.createElement('div');
      cta.className = 'link-teaser-cta';
      cta.append(...row.querySelectorAll(':scope > div > *'));
      return cta;
    }
    const card = document.createElement('div');
    card.className = 'link-teaser-card';
    const nodes = [...row.querySelectorAll(':scope > div > *')];
    const iconP = nodes.find((n) => n.tagName === 'P' && n.querySelector('.icon')
      && !n.textContent.trim());
    if (iconP) {
      const w = document.createElement('div');
      w.className = 'link-teaser-icon';
      w.append(iconP);
      card.append(w);
    }
    const body = document.createElement('div');
    body.className = 'link-teaser-body';
    const rest = nodes.filter((n) => n !== iconP);
    // paragraphs before the heading: the item description above it (source
    // .module-linkteaser__item-description)
    const hIdx = rest.findIndex((n) => /^H[1-6]$/.test(n.tagName));
    if (hIdx > 0) {
      const eyebrow = document.createElement('div');
      eyebrow.className = 'link-teaser-eyebrow';
      eyebrow.append(...rest.slice(0, hIdx));
      body.append(eyebrow);
      card.classList.add('link-teaser-card-described');
    }
    rest.slice(Math.max(hIdx, 0)).forEach((n) => body.append(n));
    card.append(body);
    return card;
  });
  block.replaceChildren(...cards);
  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
