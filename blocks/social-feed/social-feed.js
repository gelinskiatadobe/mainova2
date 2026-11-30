/**
 * social-feed — social media post cards (source .module-carousel with
 * .carousel-teaser--social-media, e.g. "Aktuelles auf LinkedIn"): aqua-haze cards
 * with a round blue network icon, the account name, the post date and the post
 * excerpt; the whole card links to the post.
 *
 * Section head: the heading above the block is default content, styled in place.
 * Authoring: one row per post — an icon paragraph (":linkedin-misc:") | <h3> with
 * the account name linked to the post, a date paragraph, excerpt paragraph(s).
 * The cards sit in one row (scrolls sideways on narrow screens); from 1024 px the
 * row is full-bleed and centred, flanked by decorative copies of the last and
 * first card (source looping carousel).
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

export default async function decorate(block) {
  const ui = await loadUi();
  const track = el('ul', 'social-feed-track');
  [...block.children].forEach((row) => {
    const nodes = [...row.querySelectorAll(':scope > div > *')];
    const heading = nodes.find((n) => n.matches('h2, h3, h4'));
    if (!heading) return;
    const icon = row.querySelector('span.icon');
    const link = heading.querySelector('a[href]');
    const paras = nodes.filter((n) => n.matches('p') && !n.querySelector('span.icon') && n.textContent.trim());
    const [date, ...texts] = paras;
    const card = el(link ? 'a' : 'div', 'social-feed-card');
    if (link) {
      card.href = link.getAttribute('href');
      card.target = '_blank';
      card.rel = 'noopener';
      link.replaceWith(...link.childNodes);
    }
    const head = el('div', 'social-feed-head');
    if (icon) head.append(el('span', 'social-feed-icon', icon));
    head.append(el('div', 'social-feed-meta', heading, ...(date ? [date] : [])));
    if (date) date.className = 'social-feed-date';
    card.append(head, el('div', 'social-feed-text', ...texts));
    track.append(el('li', 'social-feed-item', card));
  });
  const items = [...track.children];
  if (items.length >= 3) {
    const copy = (li) => {
      const c = li.cloneNode(true);
      c.classList.add('social-feed-clone');
      c.setAttribute('aria-hidden', 'true');
      c.querySelectorAll('a').forEach((a) => a.setAttribute('tabindex', '-1'));
      return c;
    };
    track.prepend(copy(items[items.length - 1]));
    track.append(copy(items[0]));
  }
  block.replaceChildren(track);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
