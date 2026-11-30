/**
 * page-headline — the page's centred head (source h1.module-headline at the top of a
 * .module-imgtext__wrapper on static/legal pages), placed in the same section as the
 * text block it heads (e.g. imgtext), whose section band it shares.
 *
 * Authoring: one cell — the page heading (h1), optionally followed by a sub-heading
 * paragraph or heading (source .module-headline--small).
 * Variant "start": the text-only start stage of a legal page (source
 * .module-stage.module-stage-start.module-background--white without an image): its own
 * white section, an 820 px centred box with the 52 px h1 and an optional newblue subline.
 * Variant "wide": the head above a full-width module (source .module-iframe h1): the
 * 960 px headline cap instead of the 760 px text column.
 * D1: a block, not default content — the runtime does not process section-metadata,
 * and the imgtext section only styles h2/h3 heads.
 */
export default function decorate(block) {
  if (block.querySelector(':scope > .page-headline-inner')) return;
  const nodes = [...block.querySelectorAll(':scope > div > div > *')];
  if (!nodes.length) return;
  const inner = document.createElement('div');
  inner.className = 'page-headline-inner';
  const head = document.createElement('div');
  head.className = 'page-headline-head';
  const sub = document.createElement('div');
  sub.className = 'page-headline-small';
  const first = nodes.findIndex((n) => /^H[1-6]$/.test(n.tagName));
  nodes.forEach((n, i) => {
    if (i === first) head.append(n);
    else sub.append(n);
  });
  inner.append(head);
  if (sub.children.length) inner.append(sub);
  block.replaceChildren(inner);
}
