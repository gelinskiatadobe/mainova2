/**
 * steps — numbered process steps (source .module-steps.module-steps-horizontal,
 * image-standard): per step an image with a blue numbered bubble, a heading and
 * text; three across from 1024 px joined by a grey line, stacked below. An optional
 * centred button row closes the block (source .module-buttons inside .module-steps).
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring (classified by content): one row per step — image | heading + text
 * (a single cell holding both works too); a row holding only CTA paragraph(s)
 * (bold link = primary button) is the button row, wherever it sits.
 * @ew-exempt step numbers — derived from the step order, not authored text.
 */

const isCtaP = (n) => {
  if (n.tagName !== 'P') return false;
  const a = n.querySelector('a[href]');
  return !!a && !n.querySelector('img') && n.textContent.trim() === a.textContent.trim();
};

const isMedia = (n) => n.matches('picture, img')
  || (!!n.querySelector('picture, img') && !n.textContent.trim());

export default function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  const list = document.createElement('div');
  list.className = 'steps-list';
  const buttons = document.createElement('div');
  buttons.className = 'steps-buttons';

  rows.forEach((row) => {
    const nodes = [...row.children].flatMap((c) => [...c.children]);
    if (!nodes.length) return;
    if (nodes.every(isCtaP)) {
      buttons.append(...nodes);
      return;
    }
    const item = document.createElement('div');
    item.className = 'steps-item';
    const media = nodes.find(isMedia);
    const imageBox = document.createElement('div');
    imageBox.className = 'steps-image';
    if (media) imageBox.append(media);
    const bubbleWrap = document.createElement('div');
    bubbleWrap.className = 'steps-bubble-wrapper';
    const bubble = document.createElement('div');
    bubble.className = 'steps-bubble';
    const count = document.createElement('span');
    count.className = 'steps-count';
    count.textContent = String(list.children.length + 1);
    bubble.append(count);
    bubbleWrap.append(bubble);
    imageBox.append(bubbleWrap);

    const text = document.createElement('div');
    text.className = 'steps-text';
    nodes.filter((n) => n !== media).forEach((n) => text.append(n));
    item.append(imageBox, text);
    list.append(item);
  });

  const out = [];
  if (list.children.length) out.push(list);
  if (buttons.children.length) out.push(buttons);
  block.replaceChildren(...out);
}
