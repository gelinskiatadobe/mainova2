/**
 * quicklink — round icon links (source .module-quicklink): a row of blue 104 px
 * circles with a white line icon, each with a red bold label link below; an
 * optional service box (pill) with a sentence and an arrow link.
 *
 * Section head: the heading above the block is default content, styled in place.
 * Authoring (rows classified by content):
 *   - icon row: an icon paragraph (":solar-outline:"), optionally followed by a
 *     paragraph naming the circle link (its accessible name; default: the link
 *     text) | a paragraph with the link;
 *   - service row: one cell — text paragraph + link paragraph (no icon).
 * Variant "grey": grey band (default white); the service box turns white.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

export default async function decorate(block) {
  const ui = await loadUi();
  const links = document.createElement('div');
  links.className = 'quicklink-links';
  const services = [];
  [...block.children].forEach((row) => {
    const icon = row.querySelector('span.icon');
    const a = row.querySelector('a[href]');
    if (icon && a) {
      const item = document.createElement('div');
      item.className = 'quicklink-item';
      const circle = document.createElement('a');
      circle.className = 'quicklink-circle';
      circle.href = a.getAttribute('href');
      const named = [...icon.closest('div').querySelectorAll('p')]
        .find((p) => !p.querySelector('span.icon') && p.textContent.trim());
      circle.setAttribute('aria-label', (named || a).textContent.trim());
      circle.append(icon);
      a.className = 'quicklink-label';
      item.append(circle, a);
      links.append(item);
      return;
    }
    if (!row.textContent.trim()) return;
    const box = document.createElement('div');
    box.className = 'quicklink-service';
    row.querySelectorAll('p').forEach((p) => {
      const link = p.querySelector('a[href]');
      if (link && p.textContent.trim() === link.textContent.trim()) {
        if (ui && ui.decorateArrowLink) ui.decorateArrowLink(link);
        p.className = 'quicklink-service-link';
      } else p.className = 'quicklink-service-text';
      box.append(p);
    });
    services.push(box);
  });
  block.replaceChildren(links, ...services);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
