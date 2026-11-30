/**
 * content-tabs — tabbed content (source .tabs > .tabs-wrapper.tabs--contentpage +
 * .tabs__content panels holding other modules): the white / grey pill of tab
 * labels, one panel per tab. Each panel is rendered by an existing block, loaded
 * through scripts/aem.js, so the panel looks like that module elsewhere:
 *   - variant "contacts": each panel is a contact-person card (source .module-contact);
 *   - variant "teasers": each panel is a teaser block (source .module-teaser);
 *   - default: each panel is a text-columns block (source .module-imgtext).
 *
 * Authoring (classified by content):
 *   - a one-cell row holding only a short label paragraph (no link, no image)
 *     starts a tab;
 *   - a one-cell row that starts with a heading (h2 / h3) is the panel head
 *     (heading + intro text and lists), shown centred above the panel block;
 *   - every other row belongs to the panel block, authored exactly as in that
 *     block (contact-person rows: picture | heading, contact entries, button;
 *     text-columns rows: one cell per column, CTA-only row = button row).
 * Section head: an <h2> above the block is default content. Tab labels are moved
 * into div[role=tab] (EW7).
 */

let instance = 0;

function isLabelRow(row) {
  const cells = [...row.children];
  if (cells.length !== 1) return false;
  const kids = [...cells[0].children];
  if (kids.length !== 1) return false;
  const k = kids[0];
  return k.tagName === 'P' && !k.querySelector('a, img, picture')
    && k.textContent.trim().length > 0 && k.textContent.trim().length < 60;
}

function isHeadRow(row) {
  const cells = [...row.children];
  if (cells.length !== 1) return false;
  const first = cells[0].firstElementChild;
  return !!first && /^H[23]$/.test(first.tagName);
}

async function loadAem() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/aem.js`);
  } catch (e) {
    return null;
  }
}

function select(block, index) {
  block.querySelectorAll('.content-tabs-tab').forEach((tab, i) => {
    const on = i === index;
    tab.classList.toggle('is-active', on);
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
  });
  block.querySelectorAll('.content-tabs-panel').forEach((panel, i) => {
    panel.hidden = i !== index;
  });
}

export default async function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  instance += 1;
  const contacts = block.classList.contains('contacts');
  const teasers = block.classList.contains('teasers');
  let inner = 'text-columns';
  if (contacts) inner = 'contact-person';
  else if (teasers) inner = 'teaser';
  const band = block.classList.contains('white') ? 'white' : 'grey';

  const groups = [];
  rows.forEach((row) => {
    if (isLabelRow(row)) {
      groups.push({ label: row.firstElementChild.firstElementChild, head: [], rows: [] });
      return;
    }
    if (!row.textContent.trim() && !row.querySelector('img')) return;
    if (!groups.length) groups.push({ label: null, head: [], rows: [] });
    const g = groups[groups.length - 1];
    if (isHeadRow(row) && !g.rows.length) g.head.push(row);
    else g.rows.push(row);
  });
  if (!groups.length) return;

  const out = [];
  const tablist = document.createElement('div');
  tablist.className = 'content-tabs-list';
  tablist.setAttribute('role', 'tablist');
  if (groups.some((g) => g.label)) out.push(tablist);

  const blocks = [];
  groups.forEach((g, i) => {
    const id = `content-tabs-${instance}-${i}`;
    const panel = document.createElement('div');
    panel.className = 'content-tabs-panel';
    panel.id = `${id}-panel`;
    if (g.label) {
      const tab = document.createElement('div');
      tab.className = 'content-tabs-tab';
      tab.id = `${id}-tab`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      tab.append(g.label);
      tablist.append(tab);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
    }
    if (g.head.length) {
      const head = document.createElement('div');
      head.className = 'content-tabs-head';
      g.head.forEach((row) => head.append(...row.firstElementChild.childNodes));
      panel.append(head);
    }
    if (g.rows.length) {
      const b = document.createElement('div');
      b.className = `${inner}${contacts && band === 'white' ? ' white' : ''}`;
      b.append(...g.rows);
      panel.append(b);
      blocks.push(b);
    }
    out.push(panel);
  });

  block.replaceChildren(...out);
  const tabs = [...tablist.children];
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => select(block, i));
    tab.addEventListener('keydown', (e) => {
      let next = -1;
      if (e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      if (e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      if (e.key === 'Enter' || e.key === ' ') next = i;
      if (next < 0) return;
      e.preventDefault();
      select(block, next);
      tabs[next].focus();
    });
  });
  if (tabs.length) select(block, 0);

  const aem = await loadAem();
  if (!aem || !aem.loadBlock) return;
  await Promise.all(blocks.map((b) => {
    b.classList.add('block');
    b.dataset.blockName = inner;
    b.dataset.blockStatus = 'initialized';
    return aem.loadBlock(b);
  }));
}
