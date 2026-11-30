/**
 * facts — linked key-facts cards (source .module-key-facts--is-linked).
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring: one row per card (a flat single cell is segmented on the card heading):
 *   - optional badge: a paragraph with a link BEFORE the heading ("Mit Mainova Plus Card")
 *   - icon paragraph ":ziel-erreicht-outline:"
 *   - <h3> card title
 *   - text paragraph
 *   - link paragraph AFTER the text: its href makes the whole card a link
 *     (the link text stays as the card's "more" label)
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  w.append(node);
  return w;
}

const isIconOnly = (p) => (p.querySelector('span.icon') && !p.textContent.trim())
  || /^\s*:[a-z0-9-]+:\s*$/.test(p.textContent);

const HEADING = 'h1, h2, h3, h4, h5, h6';
const hasLink = (n) => !!n.querySelector('a[href]');

function rowNodes(row) {
  const out = [];
  row.querySelectorAll(':scope > div').forEach((cell) => out.push(...cell.children));
  return out;
}

function groupOf(nodes) {
  const i = nodes.findIndex((n) => n.matches(HEADING));
  return { pre: nodes.slice(0, i), heading: nodes[i], post: nodes.slice(i + 1) };
}

function segment(block) {
  const rows = [...block.children];
  // one row per card (the authored contract)
  if (rows.length > 1 && rows.every((r) => r.querySelectorAll(HEADING).length === 1)) {
    return rows.map((r) => groupOf(rowNodes(r)));
  }
  // flattened: segment on the card heading; an icon paragraph or anything after
  // the more-link belongs to the next card
  const groups = [];
  let pending = [];
  let current = null;
  rows.flatMap(rowNodes).forEach((node) => {
    if (node.matches(HEADING)) {
      current = { pre: pending, heading: node, post: [] };
      groups.push(current);
      pending = [];
    } else if (!current || isIconOnly(node) || current.post.some(hasLink)) {
      pending.push(node);
    } else {
      current.post.push(node);
    }
  });
  if (pending.length && current) current.post.push(...pending);
  return groups;
}

function buildCard(group) {
  const item = document.createElement('div');
  item.className = 'facts-item';
  const card = document.createElement('a');
  card.className = 'facts-card';

  const badge = group.pre.find((n) => n.querySelector('a[href]'));
  if (badge) item.append(wrapNode(badge, 'facts-badge'));

  const icon = group.pre.find((n) => n !== badge && isIconOnly(n));
  if (icon) card.append(wrapNode(icon, 'facts-icon'));
  group.pre.filter((n) => n !== badge && n !== icon).forEach((n) => card.append(wrapNode(n, 'facts-text')));

  card.append(wrapNode(group.heading, 'facts-title'));

  const more = group.post.find((n) => n.querySelector('a[href]'));
  const texts = group.post.filter((n) => n !== more);
  if (texts.length) {
    const t = document.createElement('div');
    t.className = 'facts-text';
    t.append(...texts);
    card.append(t);
  }

  let link = more ? more.querySelector('a[href]') : group.heading.querySelector('a[href]');
  if (!link && badge) link = badge.querySelector('a[href]');
  if (link) {
    card.href = link.getAttribute('href');
    // EW6: the card is the link; keep the authored text, drop the inner anchor
    link.replaceWith(...link.childNodes);
  }
  if (more) {
    const wrap = document.createElement('div');
    wrap.className = 'facts-more';
    const label = document.createElement('div');
    label.className = 'facts-link';
    const arrow = document.createElement('span');
    arrow.className = 'icon fill-red';
    arrow.dataset.iconName = 'navigation-rechts-outline';
    arrow.setAttribute('aria-hidden', 'true');
    label.append(arrow, more);
    wrap.append(label);
    card.append(wrap);
  }
  item.append(card);
  return item;
}

function iconFallback(block) {
  // harness-only: a :name: token the delivery pipeline would have turned into span.icon
  block.querySelectorAll('.facts-icon p').forEach((p) => {
    if (p.querySelector('span.icon')) return;
    const m = p.textContent.match(/^\s*:([a-z0-9-]+):\s*$/);
    if (!m) return;
    const span = document.createElement('span');
    span.className = `icon icon-${m[1]}`;
    p.append(span);
    p.firstChild.remove();
  });
}

export default async function decorate(block) {
  const groups = segment(block);
  if (!groups.length) return;
  const items = groups.map(buildCard);
  block.replaceChildren(...items);
  iconFallback(block);
  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
