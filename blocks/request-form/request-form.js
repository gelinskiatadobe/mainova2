/**
 * request-form — request / quick-check form (source .introbox + .form-container
 * form.form-interactive): centred head (line icon, headline, sub-headline, text),
 * then the fields in a 680 px column, the red submit pill right-aligned.
 *
 * Interim (stardust/dynamic-features.md row 5, contact-forms): no submission backend
 * is connected — submitting validates the fields and shows a visible notice; nothing
 * is sent anywhere.
 *
 * Authoring (classified by content):
 *   - the first one-cell row before the first field: the head (":frage-outline:" icon
 *     paragraph, heading, sub-heading, text; a paragraph holding only bold text is a
 *     non-heading title styled as the headline, as is an h1 heading; one holding only
 *     a link becomes an arrow link);
 *   - field rows: label | type | width | options —
 *       type: select, text, email, tel, number, date, textarea, checkbox, radio or
 *             file; a trailing "*" marks the field required;
 *       width: 25, 50, 75 or 100 (per cent of the form row; fields share a row until
 *             it is full);
 *       options (select, radio, checkbox): a list, for select the first item is the
 *             placeholder; radio / checkbox with a list = one control per item (the
 *             label cell, when filled, names the group);
 *     a checkbox label may hold links;
 *   - a row "submit | <label>": the submit control;
 *   - any other row with a content cell: a note in the form (a heading = form
 *     sub-headline; links in <em> = secondary buttons).
 *   - optional last cell, keywords: "info" (note as a blue info box), "line" (a
 *     separator before the row), "row" (the field starts a new form row) and
 *     "when KEY …" (the row shows only while an option revealing KEY is chosen);
 *     an option reveals keys through a nested list under its item.
 * Runtime values: the field placeholders mirror the authored labels (the labels stay
 * in the DOM for assistive tech); select options, radio / checkbox labels mirror the
 * authored list (@ew-exempt the option list is the authored <ul>, kept hidden in the
 * block).
 */

const TYPES = /^(select|text|email|tel|number|date|textarea|checkbox|radio|file)(\*)?$/i;
const KEYWORDS = /^((?:info|line|row)(?:\s+(?:info|line|row))*)?\s*(?:when\s+([\w\s,-]+))?$/i;
let instance = 0;

function cellText(cell) {
  return cell ? cell.textContent.trim() : '';
}

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

/** Reads the keyword cell (last cell, at or after `from`); returns null when absent. */
function readKeywords(cells, from) {
  if (cells.length <= from) return null;
  const last = cells[cells.length - 1];
  if (last.querySelector('ul, ol, a, img, picture')) return null;
  const text = cellText(last);
  const m = text && text.match(KEYWORDS);
  if (!m || (!m[1] && !m[2])) return null;
  const words = (m[1] || '').toLowerCase().split(/\s+/);
  return {
    cell: last,
    info: words.includes('info'),
    line: words.includes('line'),
    row: words.includes('row'),
    when: m[2] ? m[2].split(/[\s,]+/).filter(Boolean) : [],
  };
}

/** Option items of a list cell: [{ li, label nodes, reveal keys }]. */
function readOptions(cell) {
  const list = cell && cell.querySelector('ul, ol');
  if (!list) return { list: null, items: [] };
  const items = [...list.children].filter((li) => li.tagName === 'LI').map((li) => {
    const sub = li.querySelector(':scope > ul, :scope > ol');
    const keys = sub ? [...sub.querySelectorAll('li')].map((k) => k.textContent.trim()) : [];
    const label = [...li.childNodes].filter((n) => n !== sub).map((n) => n.textContent).join('');
    return { label: label.trim(), keys };
  });
  return { list, items };
}

export default async function decorate(block) {
  if (block.querySelector('form')) return;
  instance += 1;
  const ui = await loadUi();
  const head = document.createElement('div');
  head.className = 'request-form-head';
  const form = document.createElement('form');
  form.className = 'request-form-form';
  form.noValidate = true;
  let row = null;
  let rowWidth = 0;
  let rowWhen = '';
  let seenField = false;
  let headDone = false;
  let submit = null;
  let submitKw = null;
  const masters = [];

  const newRow = () => {
    row = document.createElement('div');
    row.className = 'request-form-row';
    form.append(row);
    rowWidth = 0;
  };
  const line = () => {
    const hr = document.createElement('div');
    hr.className = 'request-form-hr';
    hr.setAttribute('aria-hidden', 'true');
    form.append(hr);
    return hr;
  };
  const conditional = (el, kw) => {
    if (kw && kw.when.length) el.dataset.when = kw.when.join(' ');
  };

  [...block.children].forEach((r, i) => {
    const cells = [...r.children];
    const typeMatch = cells.length > 1 ? cellText(cells[1]).match(TYPES) : null;
    if (cells.length > 1 && cellText(cells[0]).toLowerCase() === 'submit') {
      submit = document.createElement('button');
      submit.type = 'submit';
      submit.className = 'request-form-submit';
      const label = document.createElement('span');
      label.className = 'request-form-submit-label';
      label.append(...cells[1].childNodes);
      submit.append(label);
      submitKw = readKeywords(cells, 2);
      return;
    }
    if (!typeMatch) {
      const kw = readKeywords(cells, 1);
      const content = cells.filter((c) => !kw || c !== kw.cell);
      if (!seenField && !headDone && !kw) {
        headDone = true;
        [...content[0].children].forEach((n) => {
          if (n.tagName === 'P' && n.querySelector('.icon') && !n.textContent.trim()) {
            const w = document.createElement('div');
            w.className = 'request-form-icon';
            w.append(n);
            head.append(w);
          } else {
            const strong = n.tagName === 'P' && n.children.length === 1
              ? n.querySelector(':scope > strong') : null;
            if (strong && n.textContent.trim() === strong.textContent.trim()) {
              n.classList.add('request-form-title');
            }
            const a = n.tagName === 'P' ? n.querySelector('a[href]') : null;
            const only = a && n.textContent.trim() === a.textContent.trim();
            if (only && !a.classList.contains('button') && ui && ui.decorateArrowLink) {
              ui.decorateArrowLink(a);
              n.classList.add('request-form-link');
            }
            head.append(n);
          }
        });
        return;
      }
      headDone = true;
      if (!content.length || !content[0].childNodes.length) return;
      if (kw && kw.line) conditional(line(), kw);
      const note = document.createElement('div');
      note.className = 'request-form-note';
      if (kw && kw.info) note.classList.add('request-form-info');
      if (/^H[1-6]$/.test((content[0].firstElementChild || {}).tagName || '')) {
        note.classList.add('request-form-headline');
      }
      note.append(...content[0].childNodes);
      conditional(note, kw);
      form.append(note);
      row = null;
      return;
    }
    seenField = true;
    headDone = true;
    const kw = readKeywords(cells, 3);
    const type = typeMatch[1].toLowerCase();
    const required = !!typeMatch[2];
    const width = parseInt(cellText(cells[2]), 10) || 100;
    const id = `request-form-${instance}-${i}`;
    const item = document.createElement('div');
    item.className = `request-form-item request-form-${type} request-form-w${width}`;
    const label = document.createElement('div');
    label.className = 'request-form-label';
    label.id = `${id}-label`;
    label.append(...cells[0].childNodes);
    const placeholder = label.textContent.trim();
    const { list, items } = readOptions(cells[3]);
    let control;
    if ((type === 'radio' || type === 'checkbox') && list) {
      // a group: one control per option item
      control = document.createElement('fieldset');
      control.className = 'request-form-group';
      control.setAttribute('aria-labelledby', label.id);
      items.forEach((opt, k) => {
        const optId = `${id}-${k}`;
        const wrap = document.createElement('div');
        wrap.className = 'request-form-option';
        const input = document.createElement('input');
        input.type = type;
        input.id = optId;
        input.name = id;
        input.value = opt.label;
        input.required = required && type === 'radio';
        if (opt.keys.length) input.dataset.reveal = opt.keys.join(' ');
        const optLabel = document.createElement('label');
        optLabel.htmlFor = optId;
        optLabel.textContent = opt.label;
        wrap.append(input, optLabel);
        control.append(wrap);
      });
      if (items.some((o) => o.keys.length)) masters.push(control);
      label.classList.add('visually-hidden');
      list.hidden = true;
      item.append(label, control, list);
    } else {
      if (type === 'select') {
        control = document.createElement('select');
        items.forEach((opt, k) => {
          const o = document.createElement('option');
          o.textContent = opt.label;
          if (k === 0) {
            o.value = '';
            o.disabled = true;
            o.selected = true;
          } else {
            o.value = opt.label;
          }
          if (opt.keys.length) o.dataset.reveal = opt.keys.join(' ');
          control.append(o);
        });
        if (items.some((o) => o.keys.length)) masters.push(control);
        if (list) {
          list.hidden = true;
          item.append(list);
        }
      } else if (type === 'textarea') {
        control = document.createElement('textarea');
        control.placeholder = placeholder;
      } else {
        control = document.createElement('input');
        control.type = type;
        if (!['checkbox', 'file', 'date'].includes(type)) control.placeholder = placeholder;
      }
      control.id = id;
      control.name = id;
      control.required = required;
      control.setAttribute('aria-labelledby', label.id);
      if (type === 'checkbox') {
        item.append(control, label);
      } else if (type === 'file' || type === 'date') {
        label.classList.add(`request-form-label-${type}`);
        item.append(label, control);
      } else {
        label.classList.add('visually-hidden');
        item.append(label, control);
      }
    }
    conditional(item, kw);
    const when = item.dataset.when || '';
    if (!row || (type === 'checkbox' && !list) || rowWidth + width > 100
      || (kw && kw.row) || when !== rowWhen) newRow();
    rowWhen = when;
    row.append(item);
    rowWidth += width;
  });

  const notice = document.createElement('p');
  notice.className = 'request-form-notice';
  notice.setAttribute('role', 'status');
  notice.hidden = true;
  if (submit) {
    if (submitKw && submitKw.line) conditional(line(), submitKw);
    const bar = document.createElement('div');
    bar.className = 'request-form-actions';
    bar.append(submit);
    conditional(bar, submitKw);
    form.append(bar);
  }
  form.append(notice);

  // conditional rows: shown while a visible master's chosen option reveals their key
  const dependants = [...form.querySelectorAll('[data-when]')];
  const reveal = (active) => {
    const next = new Set();
    masters.forEach((m) => {
      const host = m.closest('[data-when]');
      if (host && !host.dataset.when.split(' ').some((k) => active.has(k))) return;
      const chosen = m.tagName === 'SELECT'
        ? [m.options[m.selectedIndex]].filter(Boolean)
        : [...m.querySelectorAll('input:checked')];
      chosen.forEach((o) => (o.dataset.reveal || '').split(' ').filter(Boolean)
        .forEach((k) => next.add(k)));
    });
    return next;
  };
  const update = () => {
    // a revealed master can reveal further rows: settle in a few passes
    let active = new Set();
    for (let pass = 0; pass < 5; pass += 1) {
      const next = reveal(active);
      const prev = active;
      const same = next.size === prev.size && [...next].every((k) => prev.has(k));
      active = next;
      if (same) break;
    }
    dependants.forEach((el) => {
      const show = el.dataset.when.split(' ').some((k) => active.has(k));
      el.hidden = !show;
      el.querySelectorAll('input, select, textarea').forEach((c) => {
        c.disabled = !show;
      });
    });
  };
  if (dependants.length) {
    form.addEventListener('change', update);
    update();
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    notice.hidden = false;
    notice.textContent = 'Hinweis: Dieses Formular ist noch nicht angebunden. Ihre Angaben wurden nicht gesendet.';
  });

  // titled head (source .introbox, /de/kontakt): the line icon takes the newblue fill
  // (an h1 head — pages whose only headline is the form's — is titled the same way)
  const titled = head.querySelector('.request-form-title, h1');
  if (ui && ui.inlineIcons && titled) await ui.inlineIcons(head);
  const out = [];
  if (head.childNodes.length) out.push(head);
  out.push(form);
  block.replaceChildren(...out);
}
