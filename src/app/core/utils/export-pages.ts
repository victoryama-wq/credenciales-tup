export const exportPageSize = 500;

// Only return a result after every page succeeds; never export partial data.
export async function readExportPages<T>(loadPage: (cursor?: T) => Promise<T[]>): Promise<T[]> {
  const rows: T[] = [];
  let cursor: T | undefined;
  while (true) {
    const page = await loadPage(cursor);
    rows.push(...page);
    if (page.length < exportPageSize) return rows;
    cursor = page[page.length - 1];
  }
}
