/**
 * awards — linked award / trust seals (source .module-trust.visually-hidden-text).
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring: one row per seal — image | <h3> with the link (+ optional meta
 * paragraphs such as "Stand 1.10.2026"). The title and meta are visually hidden
 * (source parity) and stay the seal link's accessible text.
 * Variant "visible" (career seals): eyebrow paragraph, title and meta shown under the
 * seal, in authored order.
 */

function wrapNode(node, className, tag = 'div') {
  const w = document.createElement(tag);
  w.className = className;
  w.append(node);
  return w;
}

const HEADING = 'h1, h2, h3, h4, h5, h6';

function rowNodes(row) {
  const out = [];
  row.querySelectorAll(':scope > div').forEach((cell) => out.push(...cell.children));
  return out;
}

function segment(block) {
  const rows = [...block.children];
  const nodes = rows.flatMap(rowNodes);
  const perRow = rows.length > 1
    && rows.every((r) => r.querySelectorAll(HEADING).length === 1);
  if (perRow) return rows.map(rowNodes);
  // flattened: an image opens a new seal
  const groups = [];
  nodes.forEach((n) => {
    const isMedia = n.matches('picture, img') || (n.querySelector('picture, img') && !n.textContent.trim());
    if (isMedia || !groups.length) groups.push([]);
    groups[groups.length - 1].push(n);
  });
  return groups;
}

function buildItem(nodes) {
  const media = nodes.find((n) => n.matches('picture, img') || n.querySelector('picture, img'));
  const heading = nodes.find((n) => n.matches(HEADING));
  const link = nodes.map((n) => (n.matches('a[href]') ? n : n.querySelector('a[href]'))).find(Boolean);

  const item = document.createElement(link ? 'a' : 'div');
  item.className = 'awards-item';
  if (link) {
    item.href = link.getAttribute('href');
    if (/^https?:/.test(item.href) && new URL(item.href).host !== window.location.host) {
      item.target = '_blank';
      item.rel = 'noopener';
    }
    // EW6: the seal is the link; keep the authored text, drop the inner anchor
    link.replaceWith(...link.childNodes);
  }
  if (media) item.append(wrapNode(media, 'awards-img', 'span'));
  const text = document.createElement('div');
  text.className = 'awards-text';
  // authored order (variant "visible" shows an eyebrow above the title)
  nodes.filter((n) => n !== media).forEach((n) => {
    text.append(wrapNode(n, n === heading ? 'awards-title' : 'awards-meta'));
  });
  item.append(text);
  return item;
}

export default function decorate(block) {
  const groups = segment(block).filter((g) => g.length);
  if (!groups.length) return;
  block.replaceChildren(...groups.map(buildItem));
}
