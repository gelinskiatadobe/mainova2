/**
 * campaign-stage — the campaign stage of a service page (source .module-stage-campaign,
 * /de/nutzerwechsel-melden): a large rounded picture with a white text card that
 * overlaps it on the right from 1024 px; picture (16:9) above the card on phones.
 *
 * Authoring: one row, cells classified by content (any order): the picture cell and
 * the text cell (the <h1> and its paragraphs). Authored nodes are moved, never copied.
 */
export default function decorate(block) {
  if (block.querySelector(':scope > .campaign-stage-content')) return;
  const cells = [...block.querySelectorAll(':scope > div > div')];
  if (!cells.length) return;
  const media = document.createElement('div');
  media.className = 'campaign-stage-image';
  const content = document.createElement('div');
  content.className = 'campaign-stage-content';
  cells.forEach((cell) => {
    [...cell.children].forEach((n) => {
      const pic = n.tagName === 'PICTURE' || (n.querySelector('picture') && !n.textContent.trim());
      if (pic) media.append(n);
      else content.append(n);
    });
  });
  const out = [];
  if (media.children.length) out.push(media);
  out.push(content);
  block.replaceChildren(...out);
}
