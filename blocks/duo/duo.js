/**
 * duo — two-column image teasers on the brand blue (source .module-teaser-two-col).
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring: one row per teaser — image | <h3> title, copy paragraph(s), CTA
 * paragraph (<em><a> = secondary button; its href also links the image).
 * A flattened cell is segmented on the <h3>. Text-only teasers (no image) are fine.
 * Variant "grey": grey band (default white). An intro paragraph may follow the head.
 * Inline tooltip (cards and intro): :tip-info: where the trigger sits, the tooltip
 * text as a blockquote right after the paragraph.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function decorateTips(root, ui, variant) {
  if (!root || !ui || !ui.createTip) return;
  root.querySelectorAll('span.icon-tip-info').forEach((span) => {
    const host = span.closest('p, li');
    if (!host) return;
    let quote = host.nextElementSibling;
    while (quote && quote.classList.contains('tip-bubble')) quote = quote.nextElementSibling;
    if (!quote || quote.tagName !== 'BLOCKQUOTE') return;
    const tip = ui.createTip([...quote.children], variant ? { variant } : {});
    span.replaceWith(tip);
    quote.replaceWith(tip.tipBubble);
  });
}

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  w.append(node);
  return w;
}

const HEADING = 'h1, h2, h3, h4, h5, h6';
const isMedia = (n) => n.matches('picture, img')
  || (!!n.querySelector('picture, img') && !n.textContent.trim());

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

function buildItem(nodes) {
  const media = nodes.find(isMedia);
  const heading = nodes.find((n) => n.matches(HEADING));
  const ctas = nodes.filter((n) => n !== media && n.querySelector('a[href]')
    && n.textContent.trim() === n.querySelector('a[href]').textContent.trim());
  const copy = nodes.filter((n) => n !== media && n !== heading && !ctas.includes(n));
  // the image links to the first text CTA (linked badges such as app store logos never)
  const textCta = ctas.find((c) => c.textContent.trim());
  const link = textCta ? textCta.querySelector('a[href]') : null;

  const item = document.createElement('div');
  item.className = 'duo-item';
  if (media) {
    const a = document.createElement(link ? 'a' : 'div');
    a.className = 'duo-img';
    if (link) {
      a.href = link.getAttribute('href');
      a.tabIndex = -1;
      a.setAttribute('aria-hidden', 'true');
    }
    a.append(media);
    item.append(a);
  }
  const content = document.createElement('div');
  content.className = 'duo-content';
  if (heading) content.append(wrapNode(heading, 'duo-title'));
  if (copy.length) {
    const c = document.createElement('div');
    c.className = 'duo-copy';
    c.append(...copy);
    content.append(c);
  }
  if (ctas.length) {
    const c = document.createElement('div');
    c.className = 'duo-cta';
    c.append(...ctas);
    content.append(c);
  }
  item.append(content);
  return item;
}

export default async function decorate(block) {
  const groups = segment(block).filter((g) => g.length);
  if (!groups.length) return;
  const row = document.createElement('div');
  row.className = 'duo-row';
  row.append(...groups.map(buildItem));
  block.replaceChildren(row);
  if (!block.querySelector('span.icon-tip-info')) {
    const head = block.parentElement && block.parentElement.previousElementSibling;
    if (!head || !head.querySelector('span.icon-tip-info')) return;
  }
  const ui = await loadUi();
  decorateTips(block, ui, 'on-dark');
  const wrapper = block.parentElement;
  const head = wrapper ? wrapper.previousElementSibling : null;
  if (head && head.classList.contains('default-content-wrapper')) decorateTips(head, ui);
}
