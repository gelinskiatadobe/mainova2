/**
 * stage — campaign stage (source .module-stage-start): full-bleed image with
 * art direction, bonus eyecatcher with tooltip, linked trust seal.
 *
 * Authoring rows (classified by content, order-tolerant):
 *   - picture: the wide image (27:10, shown from 1024 px)
 *   - picture: the narrow image (16:9, below 1024 px) — optional; without it the
 *     wide image serves every width
 *   - eyecatcher paragraph: small text with the amount in <strong>
 *     ("Bis zu <strong>450 €</strong> Neukundenbonus"), followed by a
 *     blockquote holding the tooltip text
 *   - a paragraph whose link wraps an image: the trust seal
 *   - content box (city / product stages, source .module-stage__contentbox--bgblue
 *     .module-stage-start__contentbox--fixed): a heading (<h1>) and its text
 *     paragraphs. When the block carries a heading, the eyecatcher is only a
 *     paragraph followed by its tooltip blockquote, or a paragraph alone in its own
 *     row (no tooltip); the other text joins the box.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function wrapNode(node, className, tag = 'div') {
  const w = document.createElement(tag);
  w.className = className;
  w.append(node);
  return w;
}

export default async function decorate(block) {
  // 1. query authored nodes before moving anything
  const imgs = [...block.querySelectorAll('img')];
  const media = imgs
    .filter((img) => !img.closest('a'))
    .map((img) => img.closest('picture') || img);
  const sealImg = imgs.find((img) => img.closest('a'));
  const sealLink = sealImg ? sealImg.closest('a') : null;
  const seal = sealLink ? (sealLink.closest('p') || sealLink) : null;
  const quote = block.querySelector('blockquote');
  const heading = block.querySelector('h1, h2, h3');
  const textPs = [...block.querySelectorAll('p')]
    .filter((p) => !p.closest('blockquote') && !p.querySelector('img') && p.textContent.trim());
  // with a heading: the paragraph before the tooltip quote, else a link-less paragraph
  // alone in its own cell (program stages: eyecatcher row without tooltip)
  const soloCell = (p) => p.parentElement && p.parentElement.children.length === 1
    && !p.parentElement.querySelector('h1, h2, h3') && !p.querySelector('a');
  const eyecatcher = heading
    ? (textPs.find((p) => p.nextElementSibling && p.nextElementSibling === quote)
      || textPs.find(soloCell))
    : textPs.find((p) => !p.querySelector('a'));
  const isMedia = (el) => media.some((m) => m === el || el.contains(m));
  const boxNodes = heading
    ? [...block.querySelectorAll(':scope > div > div > *')]
      .filter((el) => el !== seal && el !== quote && el !== eyecatcher && !isMedia(el))
    : [];
  // a box CTA (link alone in its paragraph) also links the stage image (source parity)
  const boxCta = boxNodes.map((n) => {
    const a = n.tagName === 'P' ? n.querySelector('a[href]') : null;
    return a && n.textContent.trim() === a.textContent.trim() ? a : null;
  }).find(Boolean);
  const leftovers = [...block.querySelectorAll(':scope > div > div > *')]
    .filter((el) => el !== seal && el !== quote && el !== eyecatcher
      && !boxNodes.includes(el) && !isMedia(el));

  // 2. build the layout and move the authored nodes into it
  const out = [];
  let bubble = null;
  if (media.length) {
    const box = document.createElement('div');
    box.className = 'stage-media';
    if (media.length > 1) {
      box.append(wrapNode(media[0], 'stage-media-wide'), wrapNode(media[1], 'stage-media-narrow'));
    } else {
      box.append(wrapNode(media[0], 'stage-media-only'));
    }
    if (boxCta && !seal) {
      const link = document.createElement('a');
      link.className = 'stage-media-link';
      link.href = boxCta.getAttribute('href');
      link.tabIndex = -1;
      link.append(...box.childNodes);
      box.append(link);
    }
    out.push(box);
  }

  if (eyecatcher) {
    const wrap = document.createElement('div');
    wrap.className = 'stage-eyecatcher-wrap';
    const badge = document.createElement('div');
    badge.className = 'stage-eyecatcher';
    const line = wrapNode(eyecatcher, 'stage-eyecatcher-line');
    badge.append(line);
    wrap.append(badge);
    out.push(wrap);

    if (quote) {
      const ui = await loadUi();
      if (ui && ui.createTip) {
        const tip = ui.createTip([...quote.children], { variant: 'on-dark' });
        line.append(tip);
        // keep the bubble (authored tooltip text) in the block until it opens
        bubble = tip.tipBubble;
        badge.addEventListener('click', (e) => {
          if (e.target.closest('.tip') || e.target.closest('a')) return;
          e.stopPropagation();
          tip.click();
        });
        quote.remove();
      } else {
        // runtime helper unavailable: keep the tooltip text in the DOM, hidden
        out.push(wrapNode(quote, 'stage-tip-text visually-hidden'));
      }
    }
  } else if (quote) {
    out.push(wrapNode(quote, 'stage-tip-text visually-hidden'));
  }

  if (seal) {
    out.push(wrapNode(seal, 'stage-seal'));
  }

  if (boxNodes.length) {
    const box = document.createElement('div');
    box.className = 'stage-box';
    const text = document.createElement('div');
    text.className = 'stage-box-text';
    boxNodes.forEach((n) => {
      if (n === heading || n.contains(heading)) box.append(wrapNode(n, 'stage-box-title'));
      else text.append(n);
    });
    if (text.children.length) box.append(text);
    out.push(box);
    block.classList.add('stage-has-box');
  }

  // leftovers pass: anything authored that no slot consumed stays visible
  leftovers.forEach((el) => {
    if (!out.some((o) => o.contains(el))) out.push(wrapNode(el, 'stage-extra'));
  });

  block.replaceChildren(...out);
  if (bubble) block.append(bubble);
}
