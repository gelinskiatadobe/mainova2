/**
 * services — "further offers" tiles (source .module-services): a 16:9 image (linked,
 * shown from 1024 px) with a blue label bar overlapping its bottom edge; the bar holds
 * the link text and a round white arrow.
 *
 * Section head: the <h2> above the block is default content.
 * Authoring: one row per tile — picture | a paragraph with the link. The image links
 * to the same page (presentational duplicate link, tabindex -1).
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function arrow() {
  const span = document.createElement('span');
  span.className = 'services-arrow';
  span.setAttribute('aria-hidden', 'true');
  const icon = document.createElement('span');
  icon.className = 'icon';
  icon.dataset.iconName = 'navigation-rechts-outline';
  span.append(icon);
  return span;
}

export default async function decorate(block) {
  if (block.querySelector('.services-item')) return;
  const items = [...block.children].map((row) => {
    const picture = row.querySelector('picture');
    const link = row.querySelector('a[href]');
    const linkP = link ? link.closest('p') || link : null;
    const rest = [...row.querySelectorAll(':scope > div > *')]
      .filter((n) => n !== linkP && !(picture && (n === picture || n.contains(picture))));

    const item = document.createElement('div');
    item.className = 'services-item';
    if (picture) {
      const media = document.createElement(link ? 'a' : 'div');
      media.className = 'services-image';
      if (link) {
        media.href = link.getAttribute('href');
        media.tabIndex = -1;
        media.setAttribute('aria-hidden', 'true');
      }
      media.append(picture);
      item.append(media);
    }
    const bar = document.createElement('div');
    bar.className = 'services-label';
    if (linkP) bar.append(linkP);
    if (link) link.append(arrow());
    item.append(bar);
    rest.forEach((n) => item.append(n));
    return item;
  });
  block.replaceChildren(...items);
  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
