/**
 * text-columns — two-column rich text (source .module-imgtext__twocolumns in
 * .module-imgtext__wrapper-two-columns): a 1060 px wrapper, two halves of text,
 * or text beside an image; an optional centred button row below
 * (source .module-imgtext__wrapper-two-columns-buttons).
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring (classified by content, never by position):
 *   - a row with two or more cells: each cell is one column (rich text, or a picture);
 *   - a row whose only content is CTA paragraph(s) (link alone in its paragraph,
 *     bold = primary button) is the button row;
 *   - any other one-cell row becomes a full column of its own.
 * Inline tooltip: :tip-info: where the trigger sits, the tooltip text as a
 * blockquote right after that paragraph. A list in a column renders with the
 * source check marks. Variant "grey" paints the grey band.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

const isCtaP = (n) => {
  if (n.tagName !== 'P') return false;
  const a = n.querySelector('a[href]');
  return !!a && !n.querySelector('img') && n.textContent.trim() === a.textContent.trim();
};

const isMediaOnly = (cell) => !!cell.querySelector('picture, img') && !cell.textContent.trim();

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
    quote.replaceWith(tip.tipBubble);
  });
}

export default async function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const cols = document.createElement('div');
  cols.className = 'text-columns-row';
  const buttons = document.createElement('div');
  buttons.className = 'text-columns-buttons';

  rows.forEach((row) => {
    const cells = [...row.children];
    const nodes = cells.flatMap((c) => [...c.children]);
    if (nodes.length && nodes.every(isCtaP)) {
      buttons.append(...nodes);
      return;
    }
    cells.forEach((cell) => {
      if (!cell.children.length && !cell.textContent.trim()) return;
      const col = document.createElement('div');
      col.className = isMediaOnly(cell) ? 'text-columns-col text-columns-media'
        : 'text-columns-col text-columns-text';
      while (cell.firstChild) col.append(cell.firstChild);
      cols.append(col);
    });
  });

  const out = [];
  if (cols.children.length) out.push(cols);
  if (buttons.children.length) out.push(buttons);
  block.replaceChildren(...out);

  const ui = await loadUi();
  decorateTips(block, ui);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
