/**
 * article-body — the reading column of a blog article (source .module-imgtext text-box
 * on .news-events pages): 760 px rich text with 48/28/24 px heads, lists, inline
 * pictures and arrow links. Several article-body blocks in one section continue the
 * same column around an article-table or a teaser placed between them.
 *
 * Authoring: one cell of rich text, in reading order; decoded by content:
 *   - a paragraph holding only a picture is a full-width picture;
 *   - a picture inside a heading floats left of the text from 768 px (source
 *     .module-imgtext__img.float--left);
 *   - a paragraph opening with a picture followed by text floats that picture the
 *     same way; when the text after the picture is one bold run, it is the picture's
 *     caption (source .module-imgtext__img-details) and the pair floats together;
 *   - a list whose items each hold only an in-page link (#heading-id) is the topic
 *     box (source .anchor-box, arrow-down links);
 *   - list items starting with the icon token :haken-outline: form a check list
 *     (source .check), the icon is the marker;
 *   - a paragraph holding only a plain link is an arrow link (source .link-arrow-red);
 *   - :tip-info: where a tooltip trigger sits, the tooltip text as a blockquote right
 *     after that paragraph (several tokens take the following blockquotes in order).
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

/* first meaningful child node of a paragraph is a picture, and text follows it */
function isLedByPicture(p) {
  const first = [...p.childNodes].find((c) => c.nodeType === 1 || c.textContent.trim());
  return !!first && first.nodeName === 'PICTURE' && !!p.textContent.trim();
}

/* the text after the picture is exactly one bold run */
function isCaptioned(p) {
  const strong = p.querySelector(':scope > strong');
  return !!strong && strong.textContent.trim() === p.textContent.trim();
}

function wrap(node, className) {
  const div = document.createElement('div');
  div.className = className;
  node.replaceWith(div);
  div.append(node);
  return div;
}

function isLinkOnly(el) {
  const links = el.querySelectorAll('a[href]');
  return links.length === 1 && el.textContent.trim() === links[0].textContent.trim();
}

function isArrowLinkP(p) {
  if (p.tagName !== 'P' || p.querySelector('picture, img, .icon')) return false;
  if (p.querySelector('a.button, strong > a, em > a')) return false;
  return isLinkOnly(p);
}

function isAnchorList(list) {
  const items = [...list.children];
  return items.length > 0 && items.every((li) => isLinkOnly(li)
    && (li.querySelector('a[href]').getAttribute('href') || '').startsWith('#'));
}

/**
 * in-page links of the topic box: a heading whose generated id carries extra words
 * (e.g. the alt text of a picture placed in it) still answers to its short id
 */
function resolveAnchors(list) {
  list.querySelectorAll('a[href^="#"]').forEach((a) => {
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (!id || document.getElementById(id)) return;
    const target = [...document.querySelectorAll('main :is(h2, h3, h4)[id]')]
      .find((h) => h.id.endsWith(`-${id}`));
    if (target) a.setAttribute('href', `#${target.id}`);
  });
}

function isCheckList(list) {
  const items = [...list.children];
  return items.length > 0 && items.every((li) => li.querySelector('.icon-haken-outline'));
}

/** authored :tip-info: icons become tooltip triggers fed by the next blockquote(s) */
function decorateTips(root, ui) {
  if (!ui || !ui.createTip) return;
  root.querySelectorAll('span.icon-tip-info').forEach((span) => {
    const host = span.closest('p, li, ul, ol');
    const anchor = host && host.tagName === 'LI' ? host.closest('ul, ol') : host;
    if (!anchor) return;
    let quote = anchor.nextElementSibling;
    while (quote && quote.classList.contains('tip-bubble')) quote = quote.nextElementSibling;
    if (!quote || quote.tagName !== 'BLOCKQUOTE') return;
    const tip = ui.createTip([...quote.children]);
    span.replaceWith(tip);
    quote.replaceWith(tip.tipBubble);
  });
}

export default async function decorate(block) {
  if (block.querySelector(':scope > .article-body-text')) return;
  const nodes = [...block.querySelectorAll(':scope > div > div > *')];
  if (!nodes.length) return;
  const text = document.createElement('div');
  text.className = 'article-body-text';
  text.append(...nodes);
  block.replaceChildren(text);

  [...text.children].forEach((n, i) => {
    if (n.tagName === 'P' && n.querySelector('picture, img') && !n.textContent.trim()) {
      // the article's lead picture opens the column (source div.module-imgtext__img)
      wrap(n, i ? 'article-body-img' : 'article-body-img article-body-lead');
    } else if (/^H[1-6]$/.test(n.tagName) && n.querySelector('picture, img')) {
      wrap(n, 'article-body-float');
    } else if (n.tagName === 'P' && isLedByPicture(n)) {
      wrap(n, isCaptioned(n) ? 'article-body-float article-body-figure' : 'article-body-float');
    } else if (/^(UL|OL)$/.test(n.tagName) && isAnchorList(n)) {
      wrap(n, 'article-body-anchors');
      resolveAnchors(n);
    } else if (/^(UL|OL)$/.test(n.tagName) && isCheckList(n)) {
      wrap(n, 'article-body-check');
    } else if (isArrowLinkP(n)) {
      wrap(n, 'article-body-link');
    }
  });

  const ui = await loadUi();
  decorateTips(text, ui);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
