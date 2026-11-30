/**
 * article-intro — head of a blog article (source .news-events-intro): centred h1,
 * category link(s), the info pills (date, reading time) and the intro text.
 *
 * Authoring: one cell, classified by content (order is free):
 *   - the h1 is the head;
 *   - a paragraph holding only a link is a category (source
 *     .news-events-article__categories);
 *   - a paragraph starting with an icon token (":kalender-termin-outline: 06.11.2026",
 *     ":uhrzeit-outline: 7 Minuten") is an info pill;
 *   - every other paragraph is intro text (source .news-events-intro__text).
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function isLinkOnly(p) {
  const links = p.querySelectorAll('a[href]');
  return links.length === 1 && p.textContent.trim() === links[0].textContent.trim();
}

function slot(name) {
  const div = document.createElement('div');
  div.className = `article-intro-${name}`;
  return div;
}

export default async function decorate(block) {
  if (block.querySelector(':scope > [class^="article-intro-"]')) return;
  const nodes = [...block.querySelectorAll(':scope > div > div > *')];
  if (!nodes.length) return;
  const head = slot('head');
  const categories = slot('categories');
  const infos = slot('infos');
  const infosList = slot('infos-list');
  const text = slot('text');
  infos.append(infosList);

  nodes.forEach((n) => {
    if (/^H[1-6]$/.test(n.tagName)) head.append(n);
    else if (n.tagName === 'P' && n.querySelector(':scope > .icon')) infosList.append(n);
    else if (n.tagName === 'P' && isLinkOnly(n) && !text.children.length) categories.append(n);
    else text.append(n);
  });

  block.replaceChildren(...[head, categories, infos, text]
    .filter((s) => s.children.length && (s !== infos || infosList.children.length)));

  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
