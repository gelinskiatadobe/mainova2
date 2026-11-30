/**
 * tariff-calculator — tariff calculator over the stage (source .box.over-stage with
 * .tabs--pill and the rate calculator form).
 *
 * Section head: the headline (<h1> on the home page, <h2> elsewhere) is default
 * content directly before the block; the block moves it into the form head.
 * Authoring rows: one row per product tab, three cells:
 *      tab label  — ":strom-outline: Strom" (the icon names the product:
 *                   strom | erdgas | autostrom | waermestrom)
 *      field labels, one paragraph each, in display order: PLZ, then the stepper
 *                   label when the product has one (Personenanzahl / Wohnfläche),
 *                   then the consumption label
 *      the submit label as a link — its href is the tariff result endpoint the
 *                   form opens (interim: the source host, stardust/dynamic-features.md
 *                   row 3); the label renders as the submit control
 *
 * Variant "inline": the calculator stands alone in its section (city pages); the
 * section head above it stays centred default content instead of the blue form head.
 *
 * Runtime values (allowlisted generated text): the stepper display ("2 Personen",
 * "100m²") and the consumption figure.
 */

const PRODUCTS = {
  strom: { kwhName: 'consumptions[ELECTRICITY]', kwh: 2500, stepper: 'persons' },
  erdgas: { kwhName: 'consumptions[GAS]', kwh: 12000, stepper: 'area' },
  autostrom: { kwhName: 'consumptions[CAR_POWER]', kwh: 4500 },
  waermestrom: {},
  wasser: { kwhName: 'consumptions[WATER]', kwh: 50, stepper: 'water' },
};

const STEPPERS = {
  persons: {
    values: [1, 2, 3, 4, 5],
    kwh: [1500, 2500, 3500, 4250, 5000],
    label: (v) => `${v} ${v === 1 ? 'Person' : 'Personen'}`,
    start: 1,
    icon: 'benutzer-2-outline',
  },
  area: {
    values: [50, 75, 100, 125, 150, 200],
    kwh: [6000, 9000, 12000, 15000, 18000, 24000],
    label: (v) => `${v}m²`,
    start: 2,
    icon: 'einfamilienhaus-outline',
  },
  water: {
    values: [1, 2, 3, 4, 5],
    kwh: [25, 50, 75, 100, 125],
    label: (v) => {
      if (v === 1) return '1 Person';
      return v === 5 ? '5+ Personen' : `${v} Personen`;
    },
    start: 1,
    icon: 'benutzer-2-outline',
  },
};

let instance = 0;

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function el(tag, className, attrs = {}) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  Object.entries(attrs).forEach(([k, v]) => node.setAttribute(k, v));
  return node;
}

function iconEl(name, ...classes) {
  const span = el('span', ['icon', ...classes].join(' '), { 'aria-hidden': 'true' });
  span.dataset.iconName = name;
  return span;
}

/** icon name carried by an authored paragraph (pipeline span.icon or a :name: token) */
function iconName(p) {
  const span = p.querySelector('span.icon');
  if (span) {
    const cls = [...span.classList].find((c) => c.startsWith('icon-'));
    return cls ? cls.substring(5) : '';
  }
  const m = p.textContent.match(/^\s*:([a-z0-9-]+):/);
  return m ? m[1] : '';
}

function rowParts(row) {
  const cells = [...row.children];
  const ps = [...row.querySelectorAll('p')];
  const link = row.querySelector('a[href]');
  const submit = link ? (link.closest('p') || link) : null;
  let tab;
  let labels;
  if (cells.length >= 3) {
    [tab] = [...cells[0].querySelectorAll('p')];
    labels = [...cells[1].querySelectorAll('p')];
  } else {
    const rest = ps.filter((p) => p !== submit && !p.contains(link));
    [tab, ...labels] = rest;
  }
  return {
    tab, labels: labels || [], submit, link,
  };
}

function labelWrap(p, id) {
  const w = el('div', 'tariff-calculator-label');
  p.id = id;
  w.append(p);
  return w;
}

function buildStepper(kind, labelId) {
  const cfg = STEPPERS[kind];
  const box = el('div', 'tariff-calculator-stepper');
  const minus = el('button', 'tariff-calculator-step', { type: 'button', 'aria-label': 'Wert verringern' });
  minus.dataset.dir = '-1';
  minus.append(iconEl('minus-outline', 'fill-blue'));
  const plus = el('button', 'tariff-calculator-step', { type: 'button', 'aria-label': 'Wert erhöhen' });
  plus.dataset.dir = '1';
  plus.append(iconEl('plus-outline', 'fill-blue'));
  const value = el('span', 'tariff-calculator-step-value', {
    role: 'spinbutton',
    'aria-labelledby': labelId,
    'aria-valuemin': String(cfg.values[0]),
    'aria-valuemax': String(cfg.values[cfg.values.length - 1]),
    'aria-valuenow': String(cfg.values[cfg.start]),
  });
  const display = el('span', 'tariff-calculator-step-display');
  display.textContent = cfg.label(cfg.values[cfg.start]);
  value.append(iconEl(cfg.icon, 'fill-blue', 'tariff-calculator-step-icon'), display);
  box.append(minus, value, plus);
  return box;
}

function wireStepper(box, kind, kwhInput) {
  const cfg = STEPPERS[kind];
  let idx = cfg.start;
  const display = box.querySelector('.tariff-calculator-step-display');
  const spin = box.querySelector('[role="spinbutton"]');
  box.querySelectorAll('.tariff-calculator-step').forEach((b) => {
    b.addEventListener('click', () => {
      idx = Math.max(0, Math.min(cfg.values.length - 1, idx + Number(b.dataset.dir)));
      const v = cfg.values[idx];
      display.textContent = cfg.label(v);
      spin.setAttribute('aria-valuenow', String(v));
      if (kwhInput) kwhInput.value = String(cfg.kwh[idx]);
    });
  });
}

function input(className, attrs) {
  return el('input', `tariff-calculator-input ${className}`.trim(), attrs);
}

export default async function decorate(block) {
  instance += 1;
  const uid = `tc${instance}`;
  const rows = [...block.children];
  // section head: default content before the block (EW8: move it, drop the wrapper);
  // a heading row inside the block is the fallback
  // variant "inline" (standalone calculator under a centred section head, source
  // .module-introbox + .box): the head stays default content, nothing is reabsorbed
  const inline = block.classList.contains('inline');
  const wrapper = block.parentElement;
  const prev = wrapper && !inline ? wrapper.previousElementSibling : null;
  const headNodes = prev && prev.classList.contains('default-content-wrapper') ? [...prev.children] : [];
  const heading = headNodes.find((n) => n.matches('h1, h2, h3'))
    || (inline ? null : block.querySelector('h1, h2, h3'));
  const headRows = rows.filter((r) => heading && r.contains(heading));
  const tabRows = rows.filter((r) => !headRows.includes(r) && r.querySelector('p'));

  const form = el('form', 'tariff-calculator-form', {
    method: 'get',
    target: '_blank',
    novalidate: '',
    autocomplete: 'off',
  });

  if (heading) {
    const head = el('div', 'tariff-calculator-head');
    const title = el('div', 'tariff-calculator-title');
    title.append(heading);
    head.append(title);
    headNodes.filter((n) => n !== heading).forEach((n) => head.append(n));
    form.append(head);
  }
  if (headNodes.length && !prev.children.length) prev.remove();

  const body = el('div', 'tariff-calculator-body');
  const tablist = el('div', 'tariff-calculator-tabs', { role: 'tablist' });
  body.append(tablist);
  form.append(body);

  const tabs = [];
  const panels = [];
  tabRows.forEach((row, i) => {
    const {
      tab, labels, submit, link,
    } = rowParts(row);
    if (!tab) return;
    const n = i + 1;
    const name = iconName(tab);
    const product = PRODUCTS[name.replace(/-(outline|filled)$/, '')] || { kwhName: 'consumptions[ELECTRICITY]' };

    const tabEl = el('div', 'tariff-calculator-tab', {
      role: 'tab',
      id: `${uid}-tab-${n}`,
      'aria-controls': `${uid}-panel-${n}`,
      'aria-selected': 'false',
      tabindex: '-1',
    });
    if (name) tabEl.append(iconEl(name.replace(/-outline$/, '-filled'), 'tariff-calculator-tab-on'));
    tabEl.append(tab);
    tablist.append(tabEl);
    tabs.push(tabEl);

    const panel = el('div', 'tariff-calculator-panel', {
      role: 'tabpanel',
      id: `${uid}-panel-${n}`,
      'aria-labelledby': `${uid}-tab-${n}`,
    });
    panel.hidden = true;
    const fieldRow = el('div', 'tariff-calculator-row');
    const queue = [...labels];

    // PLZ
    const zipLabel = queue.shift();
    if (zipLabel) {
      const id = `${uid}-zip-${n}`;
      const field = el('div', 'tariff-calculator-field tariff-calculator-field-zip');
      field.append(labelWrap(zipLabel, `${id}-label`));
      field.append(input('', {
        id,
        name: 'zipAndCity',
        type: 'text',
        inputmode: 'numeric',
        placeholder: zipLabel.textContent.trim(),
        'aria-labelledby': `${id}-label`,
        required: '',
      }));
      fieldRow.append(field);
    }

    // stepper (persons / living area)
    let stepper = null;
    if (product.stepper && queue.length > 1) {
      const label = queue.shift();
      const labelId = `${uid}-step-${n}-label`;
      const field = el('div', 'tariff-calculator-field tariff-calculator-field-stepper', {
        role: 'group',
        'aria-labelledby': labelId,
      });
      field.append(labelWrap(label, labelId));
      stepper = buildStepper(product.stepper, labelId);
      field.append(stepper);
      fieldRow.append(field);
    }

    // consumption
    let kwhInput = null;
    const kwhLabel = product.kwhName ? queue.shift() : null;
    if (kwhLabel) {
      const id = `${uid}-kwh-${n}`;
      const field = el('div', 'tariff-calculator-field tariff-calculator-field-kwh');
      field.append(labelWrap(kwhLabel, `${id}-label`));
      kwhInput = input('tariff-calculator-input-filled', {
        id,
        name: product.kwhName,
        type: 'number',
        inputmode: 'numeric',
        min: '1',
        max: '9999999',
        step: '1',
        placeholder: kwhLabel.textContent.trim(),
        'aria-labelledby': `${id}-label`,
        required: '',
      });
      if (product.kwh) kwhInput.value = String(product.kwh);
      field.append(kwhInput);
      fieldRow.append(field);
    }
    if (stepper) wireStepper(stepper, product.stepper, kwhInput);

    // unconsumed labels stay visible (leftovers pass)
    queue.forEach((p) => fieldRow.append(labelWrap(p, `${uid}-extra-${n}-${fieldRow.children.length}`)));

    if (submit) {
      // the authored link names the endpoint; the label becomes the submit control
      // (EW6/EW7: read the href, unwrap the anchor, keep the paragraph editable)
      if (link) {
        panel.dataset.action = link.getAttribute('href');
        link.replaceWith(...link.childNodes);
      }
      const s = el('div', 'tariff-calculator-submit');
      const btn = el('div', 'tariff-calculator-submit-btn btn btn-primary btn-large', {
        role: 'button',
        tabindex: '0',
      });
      btn.append(submit);
      const go = () => {
        if (panel.dataset.action) form.action = panel.dataset.action;
        form.submit();
      };
      btn.addEventListener('click', go);
      btn.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          go();
        }
      });
      s.append(btn);
      fieldRow.append(s);
    }
    panel.append(fieldRow);
    body.append(panel);
    panels.push(panel);
  });

  const select = (tabEl) => {
    const zip = [...form.querySelectorAll('input[name="zipAndCity"]')]
      .map((i) => i.value).find(Boolean) || '';
    tabs.forEach((t, i) => {
      const on = t === tabEl;
      t.classList.toggle('is-active', on);
      t.setAttribute('aria-selected', String(on));
      t.tabIndex = on ? 0 : -1;
      panels[i].hidden = !on;
      panels[i].classList.toggle('is-active', on);
      panels[i].querySelectorAll('input').forEach((inp) => { inp.disabled = !on; });
      if (on && panels[i].dataset.action) form.action = panels[i].dataset.action;
    });
    form.querySelectorAll('input[name="zipAndCity"]').forEach((inp) => { inp.value = zip; });
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => select(t));
    t.addEventListener('keydown', (e) => {
      const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        select(t);
        return;
      }
      if (!d) return;
      e.preventDefault();
      const next = tabs[(i + d + tabs.length) % tabs.length];
      select(next);
      next.focus();
    });
  });
  form.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input')) {
      e.preventDefault();
      form.submit();
    }
  });
  if (tabs.length) select(tabs[0]);
  // one product (source form without .tabs, e.g. water): no tab bar, the label stays for AT
  if (tabs.length === 1) block.classList.add('single');

  block.replaceChildren(form);
  const ui = await loadUi();
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
