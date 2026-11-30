/**
 * blog-teaser — article teasers (source .module-article-threeitems).
 *
 * Section head: the <h2> above the block is default content, styled in place; an
 * intro paragraph may follow it (source .module-introbox--text). Inline tooltip in
 * the intro: :tip-info: where the trigger sits, the tooltip text as a blockquote
 * right after the paragraph. Variant "white": white band (default grey).
 * Authoring: one row per article — image | <h3> title, text paragraph(s), link
 * paragraph (the article link; rendered as the source arrow link, and the image
 * links to the same target). A flattened cell is segmented on the <h3>.
 * Variant "two": two articles per row (source .module-article-twoitems); variant "one":
 * a single article, image left and text right from 1024 px (source .module-article-oneitem).
 * Tooltips in article text: :tip-info: + blockquote, as in the intro.
 * Video articles: the player links (youtube-nocookie embed URLs) are authored as
 * default content right after the block, one link paragraph per article in article
 * order; each poster gets a play button and the player loads on click.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function decorateTips(root, ui) {
  if (!root || !ui || !ui.createTip) return;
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

function wrapNode(node, className) {
  const w = document.createElement('div');
  w.className = className;
  w.append(node);
  return w;
}

const HEADING = 'h1, h2, h3, h4, h5, h6';
const isMedia = (n) => n.matches('picture, img')
  || (!!n.querySelector('picture, img') && !n.textContent.trim());

function rowNodes(row) {
  const out = [];
  row.querySelectorAll(':scope > div').forEach((cell) => out.push(...cell.children));
  return out;
}

function segment(block) {
  const rows = [...block.children];
  if (rows.length > 1 && rows.every((r) => r.querySelectorAll(HEADING).length === 1)) {
    return rows.map(rowNodes);
  }
  // flattened: a heading opens an article; an image before it is buffered
  const groups = [];
  let pending = [];
  rows.flatMap(rowNodes).forEach((n) => {
    if (n.matches(HEADING)) {
      groups.push([...pending, n]);
      pending = [];
    } else if (isMedia(n) || !groups.length) {
      pending.push(n);
    } else {
      groups[groups.length - 1].push(n);
    }
  });
  if (pending.length) {
    if (groups.length) groups[groups.length - 1].push(...pending);
    else groups.push(pending);
  }
  return groups;
}

const EMBED = /youtube|youtu\.be|vimeo/;
const isVideoP = (n) => n.matches('p') && !!n.querySelector('a[href]')
  && EMBED.test(n.querySelector('a[href]').href)
  && n.textContent.trim() === n.querySelector('a[href]').textContent.trim();

/* video article (source .module-video in the image slot): poster + play button, the
   youtube-nocookie player loads on click; the authored player link stays, hidden */
function videoBox(box, media, videoP) {
  const a = videoP.querySelector('a[href]');
  box.classList.add('blog-teaser-video');
  box.append(media);
  const play = document.createElement('button');
  play.type = 'button';
  play.className = 'blog-teaser-play';
  play.setAttribute('aria-label', 'Video starten');
  box.append(play);
  videoP.classList.add('visually-hidden');
  box.append(videoP);
  box.addEventListener('click', () => {
    const iframe = document.createElement('iframe');
    const u = new URL(a.href);
    u.searchParams.set('autoplay', '1');
    iframe.src = u.toString();
    iframe.title = (media.querySelector('img') && media.querySelector('img').alt) || 'Video';
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    box.append(iframe);
    box.classList.add('is-playing');
  }, { once: true });
}

/* player links authored as default content right after the block (davids-model D1):
   one paragraph per article, in article order */
function videoLinksAfter(block, count) {
  const wrapper = block.parentElement;
  const next = wrapper && wrapper.nextElementSibling;
  if (!next || !next.classList.contains('default-content-wrapper')) return [];
  const ps = [];
  [...next.children].every((n) => (isVideoP(n) ? ps.push(n) : false));
  return ps.length === count ? ps : [];
}

function buildItem(nodes, decorateArrowLink, afterP) {
  const media = nodes.find(isMedia);
  const videoP = media ? (afterP || nodes.find(isVideoP)) : null;
  const heading = nodes.find((n) => n.matches(HEADING));
  const linkP = [...nodes].reverse().find((n) => n !== media && n !== videoP
    && n.querySelector('a[href]')
    && n.textContent.trim() === n.querySelector('a[href]').textContent.trim());
  const texts = nodes.filter((n) => n !== media && n !== videoP && n !== heading
    && n !== linkP);
  const link = linkP ? linkP.querySelector('a[href]') : null;

  const item = document.createElement('article');
  item.className = 'blog-teaser-item';
  if (media) {
    const box = document.createElement('div');
    box.className = 'blog-teaser-img';
    if (videoP) {
      videoBox(box, media, videoP);
    } else if (link) {
      const a = document.createElement('a');
      a.href = link.getAttribute('href');
      a.tabIndex = -1;
      a.setAttribute('aria-hidden', 'true');
      a.append(media);
      box.append(a);
    } else {
      box.append(media);
    }
    item.append(box);
  }
  const body = document.createElement('div');
  body.className = 'blog-teaser-body';
  if (heading) body.append(wrapNode(heading, 'blog-teaser-title'));
  const rule = document.createElement('div');
  rule.className = 'blog-teaser-rule';
  body.append(rule);
  if (texts.length) {
    const t = document.createElement('div');
    t.className = 'blog-teaser-text';
    t.append(...texts);
    body.append(t);
  }
  if (linkP) {
    if (link && decorateArrowLink) decorateArrowLink(link);
    body.append(wrapNode(linkP, 'blog-teaser-link'));
  }
  item.append(body);
  return item;
}

export default async function decorate(block) {
  const groups = segment(block).filter((g) => g.length);
  if (!groups.length) return;
  const ui = await loadUi();
  const arrow = ui && ui.decorateArrowLink ? ui.decorateArrowLink : null;
  const after = videoLinksAfter(block, groups.length);
  const source = after.length ? after[0].parentElement : null;
  block.replaceChildren(...groups.map((g, i) => buildItem(g, arrow, after[i])));
  if (source && !source.children.length) source.hidden = true;
  // section head (default content before the block): intro tooltips
  const wrapper = block.parentElement;
  const head = wrapper ? wrapper.previousElementSibling : null;
  if (head && head.classList.contains('default-content-wrapper')) decorateTips(head, ui);
  decorateTips(block, ui);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
