/**
 * carousel — looping teaser carousel (source .module-carousel, Splide): image on top,
 * white text box below (heading, text, arrow link); neighbours peek in from both
 * sides, round blue arrows from 768 px, a progress bar under the slides.
 *   - default: one wide slide per view (source ImageType "carousel");
 *   - variant "slim": three slides per view, two below 1240 px, one on phones
 *     (source ImageType "slideSlim");
 *   - variant "linked": the slide image also links to the slide's link (source
 *     .carousel-teaser__image > a).
 *
 * Section head: the <h2> above the block is default content.
 * Authoring: one row per slide — picture | heading, text paragraphs, link paragraph.
 * The loop rotates the authored slides themselves (no clones): the last slide sits
 * before the first so it peeks in on the left.
 */

async function loadUi() {
  try {
    const base = (window.hlx && window.hlx.codeBasePath) || '';
    return await import(`${base}/scripts/ui.js`);
  } catch (e) {
    return null;
  }
}

function arrowButton(dir, label) {
  const b = document.createElement('button');
  b.type = 'button';
  b.className = `carousel-arrow carousel-arrow-${dir}`;
  b.setAttribute('aria-label', label);
  const icon = document.createElement('span');
  icon.className = 'icon';
  icon.dataset.iconName = 'navigation-rechts-outline';
  b.append(icon);
  return b;
}

export default async function decorate(block) {
  if (block.querySelector('.carousel-track')) return;
  const ui = await loadUi();
  const slides = [...block.children].map((row) => {
    const slide = document.createElement('div');
    slide.className = 'carousel-slide';
    const picture = row.querySelector('picture');
    const nodes = [...row.querySelectorAll(':scope > div > *')]
      .filter((n) => !(picture && (n === picture || n.contains(picture))));
    const link = row.querySelector('a[href]');
    if (picture) {
      const linked = block.classList.contains('linked') && link;
      const media = document.createElement(linked ? 'a' : 'div');
      media.className = 'carousel-image';
      if (linked) {
        media.href = link.getAttribute('href');
        media.tabIndex = -1;
      }
      media.append(picture);
      slide.append(media);
    }
    const body = document.createElement('div');
    body.className = 'carousel-body';
    body.append(...nodes);
    slide.append(body);
    return slide;
  });
  const n = slides.length;
  if (!n) return;
  if (ui && ui.decorateArrowLink) {
    slides.forEach((s) => s.querySelectorAll('.carousel-body p').forEach((p) => {
      const a = p.querySelector('a[href]');
      if (a && !a.classList.contains('button') && p.textContent.trim() === a.textContent.trim()) {
        p.classList.add('carousel-link');
        ui.decorateArrowLink(a);
      }
    }));
  }

  const track = document.createElement('div');
  track.className = 'carousel-track';
  const list = document.createElement('div');
  list.className = 'carousel-list';
  track.append(list);
  const progress = document.createElement('div');
  progress.className = 'carousel-progress';
  const bar = document.createElement('div');
  bar.className = 'carousel-progress-bar';
  progress.append(bar);
  const prev = arrowButton('prev', 'Zurück');
  const next = arrowButton('next', 'Vor');

  // loop without clones: the slide before the current one sits first in the list
  // (it peeks in on the left); moving rotates one slide from one end to the other
  list.append(slides[n - 1], ...slides.slice(0, n - 1));
  slides.forEach((s, i) => {
    s.setAttribute('role', 'group');
    s.setAttribute('aria-label', `${i + 1} von ${n}`);
  });

  block.replaceChildren(prev, track, next, progress);
  if (n < 2) block.classList.add('carousel-single');

  let index = 0;
  let busy = false;
  const step = () => {
    const gap = parseFloat(getComputedStyle(list).columnGap) || 0;
    return slides[0].getBoundingClientRect().width + gap;
  };
  const offset = () => (n > 1 ? 1 : 0);
  const setX = (k, animate) => {
    list.classList.toggle('is-moving', animate);
    list.style.transform = `translateX(${-k * step()}px)`;
  };
  const mark = () => {
    bar.style.width = `${((index + 1) / n) * 100}%`;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === index));
  };
  const go = (delta) => {
    if (busy || n < 2) return;
    busy = true;
    index = (index + delta + n) % n;
    if (delta > 0) {
      setX(offset() + 1, true);
    } else {
      list.prepend(list.lastElementChild);
      setX(offset() + 1, false);
      // eslint-disable-next-line no-unused-expressions
      list.offsetWidth;
      setX(offset(), true);
    }
    mark();
  };
  list.addEventListener('transitionend', () => {
    if (list.style.transform !== `translateX(${-offset() * step()}px)`) {
      list.append(list.firstElementChild);
      setX(offset(), false);
    }
    busy = false;
  });
  prev.addEventListener('click', () => go(-1));
  next.addEventListener('click', () => go(1));

  // swipe
  let startX = null;
  track.addEventListener('pointerdown', (e) => { startX = e.clientX; });
  track.addEventListener('pointerup', (e) => {
    if (startX === null) return;
    const dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  });

  setX(offset(), false);
  mark();
  new ResizeObserver(() => setX(offset(), false)).observe(track);
  if (ui && ui.inlineIcons) await ui.inlineIcons(block);
}
