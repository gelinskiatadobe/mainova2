/**
 * downloads — centred row of file links with a document-download icon
 * (source .module-downloads: .module-introbox head + .module-downloads__wrapper list).
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring: one link per row, or one cell holding a list of links — every link in the
 * block becomes one download entry, in reading order; other text is ignored.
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
  if (block.querySelector(':scope > .downloads-list')) return;
  const links = [...block.querySelectorAll('a[href]')];
  if (!links.length) return;
  const ui = await loadUi();
  // move the authored list (EW: authored elements are moved, never rebuilt)
  const list = block.querySelector('ul') || document.createElement('ul');
  list.classList.add('downloads-list');
  links.forEach((a) => {
    let li = a.closest('li');
    if (!li || li.parentElement !== list) {
      li = document.createElement('li');
      li.append(a);
    }
    list.append(li);
    a.classList.add('downloads-link');
    a.target = '_blank';
    a.rel = 'noopener';
    const label = document.createElement('span');
    label.className = 'downloads-label';
    label.append(...a.childNodes);
    a.append(label);
    if (ui && ui.createIcon) a.prepend(ui.createIcon('dokument-download-outline', 'fill-blue'));
  });
  block.replaceChildren(list);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
