/**
 * video — YouTube video teaser (source .module-video): poster image with a round
 * play button; a click replaces the poster with the player iframe (the source loads
 * the youtube-nocookie embed only on click). Caption text below.
 *
 * Section head: the <h2> above the block is default content.
 * Authoring (classified by content):
 *   - the picture: the poster;
 *   - the player link (youtube / youtube-nocookie embed URL) as a plain link
 *     paragraph in default content directly after the block (or inside the block):
 *     the block moves it in and keeps it visually hidden (the source shows no URL);
 *   - every other paragraph: caption text under the player.
 */

function embedUrl(href) {
  try {
    const u = new URL(href);
    if (/youtu\.be$/.test(u.hostname)) return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}?autoplay=1`;
    const v = u.searchParams.get('v');
    if (v) return `https://www.youtube-nocookie.com/embed/${v}?autoplay=1`;
    if (!u.searchParams.has('autoplay')) u.searchParams.set('autoplay', '1');
    return u.toString();
  } catch (e) {
    return href;
  }
}

const EMBED = /youtube|youtu\.be|vimeo/;

/* the player link authored as default content right after the block (davids-model D1) */
function linkAfter(block) {
  const wrapper = block.parentElement;
  const next = wrapper && wrapper.nextElementSibling;
  if (!next || !next.classList.contains('default-content-wrapper')) return null;
  return [...next.querySelectorAll('p a[href]')].find((a) => EMBED.test(a.href)
    && a.closest('p').textContent.trim() === a.textContent.trim()) || null;
}

export default function decorate(block) {
  if (block.querySelector('.video-player')) return;
  const picture = block.querySelector('picture');
  const link = [...block.querySelectorAll('a[href]')].find((a) => EMBED.test(a.href))
    || linkAfter(block);
  const linkP = link ? link.closest('p') || link : null;
  const caption = [...block.querySelectorAll(':scope > div > div > *')]
    .filter((n) => n !== linkP && !(picture && (n === picture || n.contains(picture))));

  const player = document.createElement('div');
  player.className = 'video-player';
  if (picture) player.append(picture);
  if (link) {
    const play = document.createElement('button');
    play.type = 'button';
    play.className = 'video-play';
    play.setAttribute('aria-label', 'Video abspielen');
    const icon = document.createElement('span');
    icon.className = 'video-play-icon';
    icon.setAttribute('aria-hidden', 'true');
    play.append(icon);
    player.append(play);
    const start = () => {
      const iframe = document.createElement('iframe');
      iframe.src = embedUrl(link.href);
      iframe.title = (picture && picture.querySelector('img') && picture.querySelector('img').alt) || 'Video';
      iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      iframe.allowFullscreen = true;
      player.append(iframe);
      player.classList.add('is-playing');
    };
    player.addEventListener('click', start, { once: true });
  }

  const out = [player];
  const source = linkP && linkP.parentElement;
  if (linkP) {
    const hidden = document.createElement('div');
    hidden.className = 'video-source visually-hidden';
    hidden.append(linkP);
    out.push(hidden);
  }
  if (caption.length) {
    const cap = document.createElement('div');
    cap.className = 'video-caption';
    cap.append(...caption);
    out.push(cap);
  }
  block.replaceChildren(...out);
  if (source && source.classList.contains('default-content-wrapper') && !source.children.length) {
    source.hidden = true;
  }
}
