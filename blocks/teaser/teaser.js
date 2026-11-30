/**
 * teaser — single image + text teaser (source .module-teaser > .module-teaser__item):
 * image half on a light-blue ground, text half on dark blue with headline, copy and
 * a white pill CTA pinned to the bottom.
 *
 * Authoring: one row — image | heading, text paragraph(s), CTA paragraph (the link,
 * italic = secondary button). Cells are classified by content: the cell holding a
 * picture is the image, the rest is the text; a single flattened cell works too.
 * The image links to the CTA target (source parity).
 */

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  w.append(node);
  return w;
}

const HEADING = 'h1, h2, h3, h4, h5, h6';
const isMedia = (n) => n.matches('picture, img')
  || (!!n.querySelector('picture, img') && !n.textContent.trim());

export default function decorate(block) {
  const nodes = [...block.querySelectorAll(':scope > div > div > *')];
  if (!nodes.length) return;
  const media = nodes.find(isMedia);
  const heading = nodes.find((n) => n.matches(HEADING));
  const ctaP = [...nodes].reverse().find((n) => n !== media && n.querySelector('a[href]')
    && n.textContent.trim() === n.querySelector('a[href]').textContent.trim());
  const texts = nodes.filter((n) => n !== media && n !== heading && n !== ctaP);
  const link = ctaP ? ctaP.querySelector('a[href]') : null;

  const item = document.createElement('div');
  item.className = 'teaser-item';
  if (media) {
    const box = document.createElement('div');
    box.className = 'teaser-image';
    if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.tabIndex = -1;
      a.setAttribute('aria-hidden', 'true');
      a.append(media);
      box.append(a);
    } else {
      box.append(media);
    }
    item.append(box);
  }
  const body = document.createElement('div');
  body.className = 'teaser-body';
  const content = document.createElement('div');
  content.className = 'teaser-content';
  if (heading) content.append(wrapNode(heading, 'teaser-title'));
  if (texts.length) {
    const t = document.createElement('div');
    t.className = 'teaser-text';
    t.append(...texts);
    content.append(t);
  }
  body.append(content);
  if (ctaP) body.append(wrapNode(ctaP, 'teaser-cta'));
  item.append(body);
  block.replaceChildren(item);
}
