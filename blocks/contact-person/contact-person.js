/**
 * contact-person — contact card (source .module-contact > .module-contact-person__wrapper):
 * round-masked portrait, a heading (person or team), then contact rows (icon, blue
 * label, value), optionally a button.
 *
 * Section head: the <h2> and intro paragraph above the block are default content,
 * styled in place.
 * Authoring (classified by content):
 *   - the row holding the picture and/or the heading is the card head (any other
 *     text in it, e.g. a position, stays under the heading);
 *   - every other row is one contact entry: a label paragraph ("E-Mail", "Telefon"),
 *     the value as a link (mailto:, tel:) and optional note paragraphs; the icon
 *     follows the link (mailto: = mail, otherwise phone). A :tip-info: + blockquote
 *     tooltip works as in the other blocks;
 *   - a row holding only a CTA paragraph (italic link = secondary button) is the button.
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

const isMedia = (n) => n.matches('picture, img')
  || (!!n.querySelector('picture, img') && !n.textContent.trim());

function wrap(className, ...nodes) {
  const d = document.createElement('div');
  d.className = className;
  d.append(...nodes);
  return d;
}

function decorateTips(root, ui) {
  if (!ui || !ui.createTip) return;
  root.querySelectorAll('span.icon-tip-info').forEach((span) => {
    const host = span.closest('p, li');
    if (!host) return;
    const quote = host.nextElementSibling;
    if (!quote || quote.tagName !== 'BLOCKQUOTE') return;
    const tip = ui.createTip([...quote.children]);
    span.replaceWith(tip);
    quote.replaceWith(tip.tipBubble);
  });
}

function buildEntry(nodes) {
  const linkP = nodes.find((n) => n.querySelector('a[href]'));
  const label = nodes.find((n) => n !== linkP && n.tagName === 'P'
    && !n.querySelector('a[href]') && !n.querySelector('.icon'));
  // a :tip-info: on the value line keeps its blockquote right after it (decorateTips)
  const tipQuote = linkP && linkP.querySelector('span.icon-tip-info')
    && linkP.nextElementSibling && linkP.nextElementSibling.tagName === 'BLOCKQUOTE'
    ? linkP.nextElementSibling : null;
  const notes = nodes.filter((n) => n !== linkP && n !== label && n !== tipQuote);
  const href = linkP ? linkP.querySelector('a[href]').getAttribute('href') || '' : '';
  const icon = document.createElement('span');
  icon.className = 'icon size-m fill-blue contact-person-icon';
  icon.dataset.iconName = href.startsWith('mailto:') ? 'mail-outline' : 'telefon-kontakt-outline';
  icon.setAttribute('aria-hidden', 'true');
  const content = wrap('contact-person-row-content');
  if (label) content.append(wrap('contact-person-label', label));
  if (linkP) content.append(wrap('contact-person-value', ...(tipQuote ? [linkP, tipQuote] : [linkP])));
  if (notes.length) content.append(wrap('contact-person-note', ...notes));
  return wrap('contact-person-row', icon, content);
}

export default async function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  let media = null;
  const header = wrap('contact-person-header');
  const entries = [];
  const ctas = [];

  rows.forEach((row) => {
    const nodes = [...row.children].flatMap((c) => [...c.children]);
    if (!nodes.length) return;
    const rowMedia = nodes.find(isMedia);
    const heading = nodes.find((n) => n.matches('h1, h2, h3, h4, h5, h6'));
    if ((rowMedia || heading) && !media && !header.children.length) {
      if (rowMedia) media = rowMedia;
      nodes.filter((n) => n !== rowMedia).forEach((n) => header.append(n));
      return;
    }
    if (nodes.every(isCtaP)) {
      ctas.push(...nodes);
      return;
    }
    entries.push(buildEntry(nodes));
  });

  const card = wrap('contact-person-card');
  if (media) card.append(wrap('contact-person-image', media));
  const content = wrap('contact-person-content');
  if (header.children.length) content.append(header);
  content.append(...entries);
  if (ctas.length) content.append(wrap('contact-person-cta', ...ctas));
  card.append(content);
  block.replaceChildren(card);

  const ui = await loadUi();
  decorateTips(block, ui);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
