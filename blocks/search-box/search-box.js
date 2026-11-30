/**
 * search-box — the on-site search page head and box (source .container-uc .introbox +
 * .onsite-search on /de/suche): centred line icon and title, then a rounded search
 * field with a grey clear button and the red search button.
 *
 * Interim (stardust/dynamic-features.md row 4, search): there is no search backend on
 * the new host; the box submits the query (GET, parameter "query") to the address of
 * the authored link — the source search — exactly like the header search flyout.
 *
 * Authoring (classified by content):
 *   - head cell: an icon paragraph (":suche-outline:") and the heading;
 *   - a paragraph holding only a link: the search action; its text is the field label
 *     (and the placeholder — @ew-exempt placeholder is a runtime copy of the label).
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
  span.className = ['icon', `icon-${name}`, ...classes].join(' ');
  span.dataset.iconName = name;
  span.setAttribute('aria-hidden', 'true');
  return span;
}

export default async function decorate(block) {
  if (block.querySelector(':scope > .search-box-form')) return;
  const nodes = [...block.querySelectorAll(':scope > div > div > *')];
  if (!nodes.length) return;
  const head = document.createElement('div');
  head.className = 'search-box-head';
  let actionP = null;
  nodes.forEach((n) => {
    const a = n.tagName === 'P' ? n.querySelector('a[href]') : null;
    if (!actionP && a && n.textContent.trim() === a.textContent.trim()) {
      actionP = n;
    } else if (n.tagName === 'P' && n.querySelector('.icon') && !n.textContent.trim()) {
      const w = document.createElement('div');
      w.className = 'search-box-icon';
      w.append(n);
      head.append(w);
    } else {
      head.append(n);
    }
  });

  const form = document.createElement('form');
  form.className = 'search-box-form';
  form.setAttribute('role', 'search');
  form.method = 'get';
  const field = document.createElement('div');
  field.className = 'search-box-field';
  const label = document.createElement('label');
  label.className = 'search-box-label';
  label.htmlFor = 'search-box-query';
  const input = document.createElement('input');
  input.className = 'search-box-input';
  input.id = 'search-box-query';
  input.type = 'text';
  input.name = 'query';
  input.autocomplete = 'off';
  if (actionP) {
    const a = actionP.querySelector('a');
    form.action = a.href;
    const labelP = document.createElement('p');
    labelP.className = 'search-box-label-text';
    // the authored link's text becomes the label (moved, not copied)
    while (a.firstChild) labelP.append(a.firstChild);
    label.append(labelP);
    input.placeholder = labelP.textContent.trim();
  }
  const clear = document.createElement('button');
  clear.type = 'button';
  clear.className = 'search-box-clear';
  clear.setAttribute('aria-label', 'Eingabe löschen');
  clear.append(icon('schliessen-gross-outline', 'fill-white'));
  clear.addEventListener('click', () => {
    input.value = '';
    input.focus();
  });
  const submit = document.createElement('button');
  submit.type = 'submit';
  submit.className = 'search-box-submit';
  submit.setAttribute('aria-label', input.placeholder || 'Suche');
  submit.append(icon('suche-outline', 'fill-white'));
  field.append(label, input, clear);
  form.append(field, submit);

  block.replaceChildren(head, form);
  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
