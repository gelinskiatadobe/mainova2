/*
 * Shared UI primitives for blocks: inline SVG icons (fill follows --icon-fill-color)
 * and the source tooltip (trigger button + bubble holding authored content).
 */

const iconCache = new Map();

/**
 * Creates an icon placeholder span; call inlineIcons() on an ancestor to fill it.
 * @param {string} name icon file name in /icons (without .svg)
 * @param {...string} classes extra classes (size-m, fill-red, ...)
 * @returns {HTMLSpanElement}
 */
export function createIcon(name, ...classes) {
  const span = document.createElement('span');
  span.className = 'icon';
  span.classList.add(...classes.filter(Boolean));
  span.dataset.iconName = name;
  span.setAttribute('aria-hidden', 'true');
  return span;
}

function iconName(span) {
  if (span.dataset.iconName) return span.dataset.iconName;
  const cls = [...span.classList].find((c) => c.startsWith('icon-'));
  return cls ? cls.substring(5) : '';
}

async function fetchIcon(name) {
  if (!iconCache.has(name)) {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    const req = fetch(`${base}/icons/${name}.svg`)
      .then((resp) => (resp.ok ? resp.text() : ''))
      .catch(() => '');
    iconCache.set(name, req);
  }
  return iconCache.get(name);
}

/**
 * Replaces every icon span's content (an <img> from decorateIcons, or nothing)
 * with the inline SVG so the fill can be themed through CSS.
 * @param {Element} root
 */
export async function inlineIcons(root) {
  const spans = [...root.querySelectorAll('span.icon')];
  await Promise.all(spans.map(async (span) => {
    const name = iconName(span);
    if (!name || span.querySelector(':scope > svg')) return;
    const text = await fetchIcon(name);
    if (!text) return;
    const doc = new DOMParser().parseFromString(text, 'image/svg+xml');
    const svg = doc.querySelector('svg');
    if (!svg) return;
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('focusable', 'false');
    svg.removeAttribute('width');
    svg.removeAttribute('height');
    span.replaceChildren(document.importNode(svg, true));
    span.setAttribute('aria-hidden', 'true');
  }));
}

/* ---------------- Tooltips ---------------- */

let openTip = null;
let tipCount = 0;

function placeBubble(trigger, bubble) {
  const r = trigger.getBoundingClientRect();
  const w = bubble.offsetWidth;
  const vw = document.documentElement.clientWidth;
  const left = Math.max(
    window.scrollX + 8,
    Math.min(window.scrollX + r.left + r.width / 2 - w / 2, window.scrollX + vw - w - 8),
  );
  bubble.style.left = `${left}px`;
  bubble.style.top = `${window.scrollY + r.bottom + 8}px`;
}

function closeTip(returnFocus = false) {
  if (!openTip) return;
  const { trigger, bubble } = openTip;
  bubble.hidden = true;
  trigger.setAttribute('aria-expanded', 'false');
  openTip = null;
  if (returnFocus) trigger.focus();
}

function openTipFor(trigger, bubble) {
  closeTip();
  if (bubble.parentElement !== document.body) document.body.append(bubble);
  bubble.hidden = false;
  placeBubble(trigger, bubble);
  trigger.setAttribute('aria-expanded', 'true');
  openTip = { trigger, bubble };
  bubble.focus({ preventScroll: true });
}

let tipsWired = false;
function wireTips() {
  if (tipsWired) return;
  tipsWired = true;
  document.addEventListener('click', (e) => {
    if (!openTip) return;
    if (e.target.closest('.tip-bubble') || e.target.closest('.tip')) return;
    closeTip();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && openTip) closeTip(true);
  });
}

/**
 * Builds a tooltip trigger whose bubble holds the given (moved) authored nodes.
 * @param {Node[]} nodes authored content to show in the bubble (moved, not copied)
 * @param {object} [opts]
 * @param {string} [opts.variant] 'on-dark' | 'light'
 * @param {string} [opts.label] accessible name of the trigger
 * @returns {HTMLButtonElement}
 */
export function createTip(nodes, opts = {}) {
  wireTips();
  tipCount += 1;
  const id = `tip-${tipCount}`;
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.className = 'tip';
  if (opts.variant) trigger.classList.add(`tip-${opts.variant}`);
  trigger.setAttribute('aria-expanded', 'false');
  trigger.setAttribute('aria-controls', id);
  const icon = document.createElement('span');
  icon.className = 'tip-icon';
  const label = document.createElement('span');
  label.className = 'visually-hidden';
  label.textContent = opts.label || 'Zusätzliche Informationen verfügbar';
  trigger.append(icon, label);

  const bubble = document.createElement('div');
  bubble.className = 'tip-bubble';
  bubble.id = id;
  bubble.hidden = true;
  bubble.tabIndex = -1;
  bubble.setAttribute('role', 'dialog');
  nodes.forEach((n) => bubble.append(n));
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'tip-close';
  close.setAttribute('aria-label', 'Tooltip schließen');
  close.append(createIcon('schliessen-gross-outline', 'fill-blue'));
  close.addEventListener('click', () => closeTip(true));
  bubble.append(close);
  inlineIcons(bubble);

  trigger.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (openTip && openTip.trigger === trigger) closeTip();
    else openTipFor(trigger, bubble);
  });
  trigger.tipBubble = bubble;
  return trigger;
}

/**
 * Strips Universal Editor / layout-view instrumentation from a presentational clone.
 * @param {Element} node
 * @returns {Element}
 */
export function stripInstrumentation(node) {
  [node, ...node.querySelectorAll('*')].forEach((el) => {
    [...el.attributes].forEach((attr) => {
      if (/^data-(aue|richtext)-/.test(attr.name)) el.removeAttribute(attr.name);
    });
  });
  return node;
}

/**
 * Moves all child nodes of `from` into `to`.
 * @param {Node} from
 * @param {Node} to
 * @returns {Node} to
 */
export function moveChildren(from, to) {
  while (from.firstChild) to.append(from.firstChild);
  return to;
}

/**
 * Turns an authored link into the source arrow link (chevron + animated text),
 * moving its text nodes into the text span.
 * @param {HTMLAnchorElement} a
 * @param {string} [icon]
 * @returns {HTMLAnchorElement}
 */
export function decorateArrowLink(a, icon = 'navigation-rechts-outline') {
  if (a.classList.contains('arrow-link')) return a;
  const text = document.createElement('span');
  text.className = 'arrow-link-text';
  moveChildren(a, text);
  a.append(createIcon(icon), text);
  a.classList.add('arrow-link');
  return a;
}
