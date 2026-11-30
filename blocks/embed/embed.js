/**
 * embed — third-party iframe passthrough (source .module-iframe; dynamic feature
 * "embedded-journeys", disposition embed-passthrough: same iframe src).
 *
 * Authoring rows: a paragraph with the link to the embedded page (its href is the
 * iframe src); optional row: a paragraph with the desktop height in px (default 800);
 * optional next row: the phone height in px (below 768 px; default the desktop one).
 * The link paragraph stays in the block, visually hidden, as the fallback link.
 */
export default function decorate(block) {
  const link = block.querySelector('a[href]');
  if (!link || block.querySelector('iframe')) return;
  const nums = [...block.querySelectorAll('p')].filter((p) => /^\s*\d+\s*$/.test(p.textContent));
  const [heightP, phoneP] = nums;
  const height = heightP ? parseInt(heightP.textContent, 10) : 800;
  const frame = document.createElement('iframe');
  frame.src = link.href;
  frame.loading = 'lazy';
  frame.allowFullscreen = true;
  frame.title = link.textContent.trim();
  block.style.setProperty('--embed-height', `${height}px`);
  if (phoneP) block.style.setProperty('--embed-height-phone', `${parseInt(phoneP.textContent, 10)}px`);
  const box = document.createElement('div');
  box.className = 'embed-frame';
  box.append(frame);
  const fallback = link.closest('p') || link;
  fallback.classList.add('embed-fallback');
  nums.forEach((p) => p.classList.add('embed-height'));
  block.prepend(box);
}
