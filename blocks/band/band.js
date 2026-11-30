/**
 * band — section band marker (source .container--grey / .container--white /
 * .container-collapse-padding). This runtime does not process section metadata,
 * so a band block placed in a section sets that section's band, whatever other
 * block the section carries.
 *
 * Authoring: an empty block, last in its section, with variants:
 *   "grey" (aqua-haze band), "white" (white band), "collapse" (no top padding,
 *   source .container-collapse-padding — the band continues the one above).
 * The block holds no authored content and renders nothing. A section with only
 * default content and the band gets the section-head style (centred heading, 960 px).
 */

const VARIANTS = ['grey', 'white', 'collapse'];

export default function decorate(block) {
  const section = block.closest('.section');
  if (!section) return;
  VARIANTS.forEach((v) => {
    if (block.classList.contains(v)) section.classList.add(`band-${v}`);
  });
  // a section holding only default content and the band (source .module-introbox
  // band): its heading is styled as a section head
  const others = [...section.children].filter((w) => !w.classList.contains('default-content-wrapper')
    && !w.classList.contains('band-wrapper'));
  if (!others.length) section.classList.add('band-only');
}
