/**
 * article-table — data table inside a blog article's reading column (source
 * .text-box table): 760 px, fixed layout, rows ruled in alto, 24 px cell padding.
 * Placed between two article-body blocks in the same section.
 *
 * Authoring: one block row per table row, one cell per table cell; cells hold
 * paragraphs and lists (bold for the head row, as in the source).
 */
export default function decorate(block) {
  if (block.querySelector(':scope > table')) return;
  const rows = [...block.querySelectorAll(':scope > div')];
  if (!rows.length) return;
  const table = document.createElement('table');
  const body = document.createElement('tbody');
  table.append(body);
  rows.forEach((row) => {
    const tr = document.createElement('tr');
    [...row.children].forEach((cell) => {
      const td = document.createElement('td');
      td.append(...cell.childNodes);
      tr.append(td);
    });
    body.append(tr);
  });
  block.replaceChildren(table);
}
