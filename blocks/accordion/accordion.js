/**
 * accordion — FAQ list (source .module-accordion > .collapsible): question rows
 * that open an answer panel, red chevron on the right, grey rules between items.
 *
 * Section head: the <h2> above the block is default content, styled in place.
 * Authoring: one row per question — question | answer (rich text: paragraphs,
 * lists, links). A one-cell row reads its first element as the question and the
 * rest as the answer. A paragraph holding only a link renders as the arrow link.
 * Inline tooltip: :tip-info: where the trigger sits, the tooltip text as a
 * blockquote right after that paragraph.
 * The question text sits in a div[role=button] (EW7: no <button> hosts authored text).
 */

let instance = 0;

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function decorateTips(root, ui) {
  if (!ui || !ui.createTip) return;
  root.querySelectorAll('span.icon-tip-info').forEach((span) => {
    const host = span.closest('p, li');
    if (!host) return;
    let quote = host.nextElementSibling;
    while (quote && quote.classList.contains('tip-bubble')) quote = quote.nextElementSibling;
    if (!quote || quote.tagName !== 'BLOCKQUOTE') return;
    const tip = ui.createTip([...quote.children]);
    span.replaceWith(tip);
    quote.replaceWith(tip.tipBubble);
  });
}

function isArrowLinkP(p) {
  if (p.tagName !== 'P') return false;
  const links = p.querySelectorAll('a[href]');
  return links.length === 1 && p.textContent.trim() === links[0].textContent.trim()
    && !p.querySelector('img');
}

function rowParts(row) {
  const cells = [...row.children];
  if (cells.length >= 2) {
    return {
      question: [...cells[0].childNodes],
      answer: cells.slice(1).flatMap((c) => [...c.childNodes]),
    };
  }
  const nodes = cells.length ? [...cells[0].children] : [];
  if (!nodes.length && cells.length) return { question: [...cells[0].childNodes], answer: [] };
  return { question: nodes.slice(0, 1), answer: nodes.slice(1) };
}

function toggle(item, open) {
  const trigger = item.querySelector('.accordion-trigger');
  const panel = item.querySelector('.accordion-panel');
  item.classList.toggle('is-open', open);
  trigger.setAttribute('aria-expanded', String(open));
  panel.hidden = !open;
}

/**
 * variant "groups" (source nested .collapsible: category items holding question items):
 * a row with only a label (no answer) starts a group; the rows after it move into
 * that group's panel as a nested list of questions.
 */
function buildGroups(block, items) {
  const top = [];
  let group = null;
  items.forEach((item) => {
    const body = item.querySelector('.accordion-body');
    if (!body.textContent.trim() && !body.querySelector('img')) {
      group = body;
      item.classList.add('accordion-group');
      top.push(item);
      return;
    }
    if (group) group.append(item);
    else top.push(item);
  });
  block.replaceChildren(...top);
}

/**
 * variant "more" (source .module-accordion with a "Mehr anzeigen" collapsible holding the
 * remaining questions): the items sit in a collapsed list behind a secondary button.
 * @ew-exempt toggle labels "Mehr anzeigen" / "Weniger anzeigen" (UI strings of the source).
 */
function buildMore(block, items) {
  const list = document.createElement('div');
  list.className = 'accordion-more-list';
  list.id = `accordion-${instance}-more`;
  list.hidden = true;
  list.append(...items);
  const bar = document.createElement('div');
  bar.className = 'accordion-more';
  const btn = document.createElement('div');
  btn.className = 'btn btn-secondary accordion-more-toggle';
  btn.setAttribute('role', 'button');
  btn.tabIndex = 0;
  btn.setAttribute('aria-expanded', 'false');
  btn.setAttribute('aria-controls', list.id);
  const label = document.createElement('span');
  label.textContent = 'Mehr anzeigen';
  const icon = document.createElement('span');
  icon.className = 'icon size-s fill-red accordion-more-icon';
  icon.dataset.iconName = 'navigation-unten-outline';
  icon.setAttribute('aria-hidden', 'true');
  btn.append(label, icon);
  const flip = () => {
    const open = list.hidden;
    list.hidden = !open;
    btn.setAttribute('aria-expanded', String(open));
    label.textContent = open ? 'Weniger anzeigen' : 'Mehr anzeigen';
    bar.classList.toggle('is-open', open);
  };
  btn.addEventListener('click', flip);
  btn.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      flip();
    }
  });
  bar.append(btn);
  block.replaceChildren(bar, list);
}

export default async function decorate(block) {
  const rows = [...block.children].filter((r) => r.textContent.trim() || r.querySelector('img'));
  if (!rows.length) return;
  instance += 1;
  const items = rows.map((row, i) => {
    const { question, answer } = rowParts(row);
    const id = `accordion-${instance}-${i}`;
    const item = document.createElement('div');
    item.className = 'accordion-item';

    const trigger = document.createElement('div');
    trigger.className = 'accordion-trigger';
    trigger.setAttribute('role', 'button');
    trigger.tabIndex = 0;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.setAttribute('aria-controls', `${id}-panel`);
    const label = document.createElement('div');
    label.className = 'accordion-question';
    label.id = `${id}-label`;
    label.append(...question);
    const iconBox = document.createElement('span');
    iconBox.className = 'accordion-icon';
    const icon = document.createElement('span');
    icon.className = 'icon size-m fill-red';
    icon.dataset.iconName = 'navigation-rechts-outline';
    icon.setAttribute('aria-hidden', 'true');
    iconBox.append(icon);
    trigger.append(label, iconBox);

    const panel = document.createElement('div');
    panel.className = 'accordion-panel';
    panel.id = `${id}-panel`;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-labelledby', label.id);
    panel.hidden = true;
    const body = document.createElement('div');
    body.className = 'accordion-body';
    body.append(...answer);
    panel.append(body);

    item.append(trigger, panel);
    trigger.addEventListener('click', () => toggle(item, !item.classList.contains('is-open')));
    trigger.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle(item, !item.classList.contains('is-open'));
      }
    });
    return item;
  });
  block.replaceChildren(...items);
  if (block.classList.contains('groups')) buildGroups(block, items);
  if (block.classList.contains('more')) buildMore(block, items);

  const ui = await loadUi();
  decorateTips(block, ui);
  if (ui && ui.decorateArrowLink) {
    block.querySelectorAll('.accordion-body > p').forEach((p) => {
      if (!isArrowLinkP(p)) return;
      const wrap = document.createElement('div');
      wrap.className = 'accordion-link';
      p.replaceWith(wrap);
      wrap.append(p);
      ui.decorateArrowLink(p.querySelector('a[href]'));
    });
  }
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
