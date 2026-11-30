#!/usr/bin/env node
// Assemble a prototype page: node stardust/prototypes/shared/assemble.mjs <slug>
// Reads stardust/prototypes/src/<slug>.html and writes stardust/prototypes/<slug>-proposed.html:
//   <!-- @include shared/<file>.html -->  -> the shared partial (header, footer)
//   {{icon:<name>}}                      -> inline SVG from shared/icons.json (harvested verbatim from the source)
//   {{article:<id>|<file>|<alt>|<href>|<title>|<text>|<link>}} -> article teaser (16:9, renditions per breakpoint)
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const slug = process.argv[2];
if (!slug || slug === '--help') { console.log('usage: assemble.mjs <slug>'); process.exit(slug ? 0 : 125); }
const icons = JSON.parse(readFileSync(join(root, 'shared/icons.json'), 'utf8'));
let html = readFileSync(join(root, 'src', `${slug}.html`), 'utf8');
html = html.replace(/<!-- @include (shared\/[\w-]+\.html) -->/g, (_, f) => readFileSync(join(root, f), 'utf8').trimEnd());

const media = (id, file, size) => `assets/media/${id}-16x9-${size}-${file}.avif`;
html = html.replace(/\{\{article:([^}]*)\}\}/g, (_, args) => {
  const [id, file, alt, href, title, text, link] = args.split('|');
  for (const s of ['372x209', '309x173', '690x388']) {
    if (!existsSync(join(root, media(id, file, s)))) throw new Error(`missing rendition ${media(id, file, s)}`);
  }
  return `<article class="articles__item">
        <div class="articles__img"><a href="${href}"><picture>
            <source media="(min-width: 1024px)" srcset="${media(id, file, '372x209')}" width="372" height="209">
            <source media="(min-width: 768px)" srcset="${media(id, file, '309x173')}" width="309" height="173">
            <img src="${media(id, file, '690x388')}" width="690" height="388" alt="${alt}" loading="lazy">
          </picture></a></div>
        <div class="articles__body">
          <h3 class="articles__title">${title}</h3>
          <div class="articles__rule"></div>
          <div class="articles__text"><p>${text}</p></div>
          <span class="articles__link"><a class="arrow-link" href="${href}">{{icon-red}}<span>${link}</span></a></span>
        </div>
      </article>`;
});
html = html.replace(/\{\{icon-red\}\}/g, '<span class="icon icon--red" aria-hidden="true">{{icon:navigation-rechts_outline}}</span>');
html = html.replace(/\{\{icon:([\w-]+)\}\}/g, (_, n) => {
  if (!icons[n]) throw new Error(`unknown icon ${n}`);
  return icons[n].replace('<svg', '<svg aria-hidden="true" focusable="false"');
});
const left = html.match(/\{\{[^}]*\}\}/);
if (left) throw new Error(`unresolved placeholder ${left[0]}`);
const out = join(root, `${slug}-proposed.html`);
writeFileSync(out, html);
console.log(`assembled ${out} (${html.length} bytes)`);
