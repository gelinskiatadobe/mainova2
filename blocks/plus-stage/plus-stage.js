/**
 * plus-stage — simple stage of the Mainova Plus pages (source .module-stage-simple
 * + .module-stage-content): headline and subline beside an intro with a check
 * list, then a wide rounded image.
 *
 * Authoring (cells classified by content, any order): a text cell with the <h1>
 * and the subline paragraph; a text cell with the intro paragraph and the list;
 * an image cell.
 */

function el(tag, className, ...kids) {
  const n = document.createElement(tag);
  if (className) n.className = className;
  n.append(...kids);
  return n;
}

export default function decorate(block) {
  const cells = [...block.querySelectorAll(':scope > div > div')];
  const media = cells.find((c) => c.querySelector('picture, img') && !c.textContent.trim());
  const title = cells.find((c) => c.querySelector('h1, h2'));
  const rest = cells.filter((c) => c !== media && c !== title && c.textContent.trim());
  const text = el('div', 'plus-stage-text');
  if (title) text.append(el('div', 'plus-stage-title', ...title.childNodes));
  rest.forEach((c) => text.append(el('div', 'plus-stage-intro', ...c.childNodes)));
  const out = [text];
  if (media) out.push(el('div', 'plus-stage-img', media.querySelector('picture') || media));
  block.replaceChildren(...out);
}
