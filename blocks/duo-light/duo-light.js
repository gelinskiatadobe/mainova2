/**
 * duo-light — two-column image teasers on a light ground (source
 * .module-teaser-two-col items without .module-teaser-two-col--bgblue): aqua-haze
 * text box (white on a grey band), blue headline, grey copy, outlined CTA.
 * The blue-ground form of the same module is the `duo` block.
 *
 * Section head: the heading above the block is default content, styled in place;
 * an intro paragraph may follow it.
 * Authoring: one row per teaser — image | heading (h3/h4), copy paragraph(s), CTA
 * paragraph (<em><a> = secondary button; its href also links the image).
 * Rows are classified by content; a flattened cell is segmented on the heading.
 * Text-only teasers (no image) are fine. Variant "grey": grey band (default white).
 */

const HEADING = 'h1, h2, h3, h4, h5, h6';
const isMedia = (n) => n.matches('picture, img')
  || (!!n.querySelector('picture, img') && !n.textContent.trim());
const isCta = (n) => {
  const a = n.querySelector('a[href]');
  return !!a && !isMedia(n) && n.textContent.trim() === a.textContent.trim();
};

function rowNodes(row) {
  const out = [];
  row.querySelectorAll(':scope > div').forEach((cell) => out.push(...cell.children));
  return out;
}

function segment(block) {
  const rows = [...block.children];
  if (rows.length > 1 && rows.every((r) => r.querySelectorAll(HEADING).length === 1)) {
    return rows.map(rowNodes);
  }
  const groups = [];
  let pending = [];
  rows.flatMap(rowNodes).forEach((n) => {
    if (n.matches(HEADING)) {
      groups.push([...pending, n]);
      pending = [];
    } else if (isMedia(n) || !groups.length) {
      pending.push(n);
    } else {
      groups[groups.length - 1].push(n);
    }
  });
  if (pending.length) {
    if (groups.length) groups[groups.length - 1].push(...pending);
    else groups.push(pending);
  }
  return groups;
}

function part(className, nodes) {
  const div = document.createElement('div');
  div.className = className;
  div.append(...nodes);
  return div;
}

function buildItem(nodes) {
  const media = nodes.find(isMedia);
  const heading = nodes.find((n) => n.matches(HEADING));
  const ctas = nodes.filter((n) => n !== heading && isCta(n));
  const copy = nodes.filter((n) => n !== media && n !== heading && !ctas.includes(n));
  const link = ctas.length ? ctas[0].querySelector('a[href]') : null;

  const item = document.createElement('div');
  item.className = 'duo-light-item';
  if (media) {
    const img = document.createElement(link ? 'a' : 'div');
    img.className = 'duo-light-img';
    if (link) {
      img.href = link.getAttribute('href');
      img.tabIndex = -1;
      img.setAttribute('aria-hidden', 'true');
    }
    img.append(media);
    item.append(img);
  }
  const content = document.createElement('div');
  content.className = 'duo-light-content';
  if (heading) content.append(part('duo-light-title', [heading]));
  if (copy.length) content.append(part('duo-light-copy', copy));
  if (ctas.length) content.append(part('duo-light-cta', ctas));
  item.append(content);
  return item;
}

export default function decorate(block) {
  if (block.querySelector(':scope > .duo-light-row')) return;
  const groups = segment(block).filter((g) => g.length);
  if (!groups.length) return;
  const row = document.createElement('div');
  row.className = 'duo-light-row';
  row.append(...groups.map(buildItem));
  block.replaceChildren(row);
}
