/**
 * floatnav-link — floating navigation with one labelled entry (source
 * .floating-navigation whose collapse content holds a single
 * .floating-navigation__elem with icon + label, e.g. "Jetzt Tarif berechnen"):
 * a white pill fixed bottom right, back-to-top button above it.
 * The chatbot-only round button form is the `floatnav` block.
 *
 * Authoring: a paragraph holding only the icon token (":taschenrechner-outline:"),
 * then one paragraph with the link ("Jetzt Tarif berechnen"). The icon moves into
 * the link (an icon token inside the link text works too). The label stays
 * visible (source parity).
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function icon(name, ...classes) {
  const span = document.createElement('span');
  span.className = ['icon', ...classes].join(' ');
  span.dataset.iconName = name;
  span.setAttribute('aria-hidden', 'true');
  return span;
}

export default async function decorate(block) {
  if (block.querySelector(':scope > .floatnav-link-main')) return;
  const linkP = [...block.querySelectorAll('p')].find((p) => p.querySelector('a[href]'));
  const iconP = [...block.querySelectorAll('p')].find((p) => p !== linkP
    && p.querySelector('span.icon') && !p.textContent.trim());
  const others = [...block.querySelectorAll(':scope > div > div > *')]
    .filter((n) => n !== linkP && n !== iconP);

  const main = document.createElement('div');
  main.className = 'floatnav-link-main';

  const top = document.createElement('div');
  top.className = 'floatnav-link-top';
  top.hidden = true;
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'floatnav-link-top-btn';
  topBtn.setAttribute('aria-label', 'Nach oben');
  topBtn.append(icon('pfeil-oben-outline', 'fill-blue', 'size-m'));
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  top.append(topBtn);
  main.append(top);

  if (linkP) {
    const pill = document.createElement('div');
    pill.className = 'floatnav-link-pill';
    const a = linkP.querySelector('a[href]');
    if (iconP && !a.querySelector('span.icon')) {
      a.prepend(iconP.querySelector('span.icon'));
      iconP.remove();
    }
    const authoredIcon = a.querySelector('span.icon');
    if (authoredIcon) authoredIcon.classList.add('fill-blue', 'size-m');
    pill.append(linkP);
    main.append(pill);
  }
  others.forEach((n) => main.append(n));

  block.replaceChildren(main);
  window.addEventListener('scroll', () => {
    top.hidden = window.scrollY < window.innerHeight;
  }, { passive: true });

  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
