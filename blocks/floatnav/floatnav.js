/**
 * floatnav — floating navigation (source .floatnav): back-to-top button and the
 * round context button (the source renders its single chatbot entry this way).
 *
 * Authoring: one paragraph with the context link (e.g. the chatbot page). Its text
 * is the link's accessible name and is visually hidden (source parity).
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
  const linkP = [...block.querySelectorAll('p')].find((p) => p.querySelector('a[href]'));
  const others = [...block.querySelectorAll(':scope > div > div > *')].filter((n) => n !== linkP);

  const main = document.createElement('div');
  main.className = 'floatnav-main';

  const top = document.createElement('div');
  top.className = 'floatnav-top';
  top.hidden = true;
  const topBtn = document.createElement('button');
  topBtn.type = 'button';
  topBtn.className = 'floatnav-top-btn';
  topBtn.setAttribute('aria-label', 'Nach oben');
  topBtn.append(icon('pfeil-oben-outline', 'fill-blue', 'size-m'));
  topBtn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  top.append(topBtn);
  main.append(top);

  if (linkP) {
    const toggle = document.createElement('div');
    toggle.className = 'floatnav-toggle';
    const a = linkP.querySelector('a[href]');
    a.prepend(icon('chatbot-outline', 'fill-white', 'size-m'));
    toggle.append(linkP);
    main.append(toggle);
  }
  others.forEach((n) => main.append(n));

  block.replaceChildren(main);
  window.addEventListener('scroll', () => {
    top.hidden = window.scrollY < window.innerHeight;
  }, { passive: true });

  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
