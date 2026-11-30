/**
 * contact — customer-service teaser (source .module-contact).
 *
 * Section head: the <h2> and intro paragraph above the block are default content,
 * styled in place. Authoring: image | CTA paragraph (<em><a> = secondary button).
 * Any other authored element is kept, in order, after the image.
 */

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  w.append(node);
  return w;
}

export default function decorate(block) {
  const nodes = [];
  block.querySelectorAll(':scope > div > div').forEach((cell) => nodes.push(...cell.children));
  const media = nodes.find((n) => n.matches('picture, img')
    || (!!n.querySelector('picture, img') && !n.textContent.trim()));
  const ctas = nodes.filter((n) => n !== media && n.querySelector('a[href]')
    && n.textContent.trim() === n.querySelector('a[href]').textContent.trim());
  const rest = nodes.filter((n) => n !== media && !ctas.includes(n));

  const out = [];
  if (media) out.push(wrapNode(media, 'contact-img'));
  rest.forEach((n) => out.push(wrapNode(n, 'contact-text')));
  if (ctas.length) {
    const c = document.createElement('div');
    c.className = 'contact-cta';
    c.append(...ctas);
    out.push(c);
  }
  if (out.length) block.replaceChildren(...out);
}
