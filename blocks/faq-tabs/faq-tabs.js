/**
 * faq-tabs — tabbed FAQ (source .tabs > .tabs--contentpage + .tabs__content, each
 * panel a .module-accordion): a white pill of tab labels, one accordion per tab.
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring (classified by content): a one-cell row holding only a short label
 * (one paragraph or heading, no link) starts a tab; every other row is a
 * question | answer row of that tab, authored exactly as in the accordion block
 * (answers: paragraphs, lists, links, :tip-info: + blockquote tooltips).
 * Question rows before the first label form a tab without a label; with no label
 * at all the block renders one plain accordion.
 * Each panel is rendered by the accordion block (loaded through scripts/aem.js),
 * so both share one FAQ look. The tab label is moved into a div[role=tab] (EW7).
 */

let instance = 0;

function isLabelRow(row) {
  const cells = [...row.children];
  if (cells.length !== 1) return false;
  const kids = [...cells[0].children];
  if (kids.length > 1) return false;
  if (kids.length === 1) {
    const k = kids[0];
    return k.matches('p, h2, h3, h4, h5, h6') && !k.querySelector('a, img, picture');
  }
  const text = cells[0].textContent.trim();
  return !!text && text.length < 60;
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
  block.querySelectorAll('.faq-tabs-tab').forEach((tab, i) => {
    const on = i === index;
    tab.classList.toggle('is-active', on);
    tab.setAttribute('aria-selected', String(on));
    tab.tabIndex = on ? 0 : -1;
  });
  block.querySelectorAll('.faq-tabs-panel').forEach((panel, i) => {
    panel.hidden = i !== index;
  });
}

export default async function decorate(block) {
  const rows = [...block.children];
  if (!rows.length) return;
  instance += 1;

  const groups = [];
  rows.forEach((row) => {
    if (isLabelRow(row)) {
      const cell = row.firstElementChild;
      groups.push({ label: cell.firstElementChild || cell, rows: [] });
      return;
    }
    if (!row.textContent.trim() && !row.querySelector('img')) return;
    if (!groups.length) groups.push({ label: null, rows: [] });
    groups[groups.length - 1].rows.push(row);
  });
  if (!groups.length) return;
  if (!groups[0].label && groups.length > 1) {
    groups[1].rows.unshift(...groups[0].rows);
    groups.shift();
  }

  const out = [];
  const labelled = groups.filter((g) => g.label);
  const tablist = document.createElement('div');
  tablist.className = 'faq-tabs-list';
  tablist.setAttribute('role', 'tablist');
  if (labelled.length) out.push(tablist);

  const accordions = [];
  groups.forEach((g, i) => {
    const id = `faq-tabs-${instance}-${i}`;
    const panel = document.createElement('div');
    panel.className = 'faq-tabs-panel';
    panel.id = `${id}-panel`;
    if (g.label) {
      const tab = document.createElement('div');
      tab.className = 'faq-tabs-tab';
      tab.id = `${id}-tab`;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      tab.append(g.label);
      tablist.append(tab);
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
    }
    const acc = document.createElement('div');
    acc.className = 'accordion';
    acc.append(...g.rows);
    panel.append(acc);
    accordions.push(acc);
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
  await Promise.all(accordions.map((acc) => {
    acc.classList.add('block');
    acc.dataset.blockName = 'accordion';
    acc.dataset.blockStatus = 'initialized';
    return aem.loadBlock(acc);
  }));
}
