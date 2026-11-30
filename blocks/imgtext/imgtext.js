/**
 * imgtext — rich text column (source .module-imgtext in .module-imgtext__wrapper,
 * text-only form): a 760 px reading column of paragraphs, sub-headings, lists and
 * arrow links on a grey band (variant "white" for a white band).
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring: one cell of rich text, in reading order. A paragraph holding only a
 * link renders as the source arrow link. Inline tooltip: put the icon token
 * :tip-info: where the trigger sits and the tooltip text as a blockquote right
 * after that paragraph (several tokens in one paragraph take the following
 * blockquotes in order). An image paragraph is the inline picture (source
 * .module-imgtext__img): full column width, or floated left of the text from 768 px
 * with variant "float-left" ("float-right" mirrors it). A bold link paragraph is a
 * primary button (source .module-buttons after the text), never an arrow link.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

/** authored :tip-info: icons become tooltip triggers fed by the next blockquote(s) */
function decorateTips(root, ui) {
  if (!ui || !ui.createTip) return;
  root.querySelectorAll('span.icon-tip-info').forEach((span) => {
    const host = span.closest('p, li');
    if (!host) return;
    let quote = host.nextElementSibling;
    while (quote && quote.classList.contains('tip-bubble')) quote = quote.nextElementSibling;
    if (!quote || quote.tagName !== 'BLOCKQUOTE') return;
    const tip = ui.createTip([...quote.children]);
    span.replaceWith(tip);
    // keep the authored tooltip text in the flow (hidden) until it opens
    quote.replaceWith(tip.tipBubble);
  });
}

function isArrowLinkP(p) {
  if (p.tagName !== 'P') return false;
  if (p.querySelector('a.button, strong > a, em > a')) return false;
  const links = p.querySelectorAll('a[href]');
  return links.length === 1 && p.textContent.trim() === links[0].textContent.trim()
    && !p.querySelector('img');
}

export default async function decorate(block) {
  const nodes = [...block.querySelectorAll(':scope > div > div > *')];
  if (!nodes.length) return;
  const text = document.createElement('div');
  text.className = 'imgtext-text';
  text.append(...nodes);
  block.replaceChildren(text);

  [...text.children].forEach((n) => {
    if (n.tagName === 'P' && n.querySelector('picture, img') && !n.textContent.trim()) {
      n.classList.add('imgtext-img');
    }
  });

  const ui = await loadUi();
  decorateTips(text, ui);
  if (ui && ui.decorateArrowLink) {
    [...text.children].filter(isArrowLinkP).forEach((p) => {
      const wrap = document.createElement('div');
      wrap.className = 'imgtext-link';
      p.replaceWith(wrap);
      wrap.append(p);
      ui.decorateArrowLink(p.querySelector('a[href]'));
    });
  }
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
