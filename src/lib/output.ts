/**
 * Output formatting — supports json (default), table, csv, markdown.
 * Designed for both human reading and AI agent consumption (json mode).
 */

export type Format = 'json' | 'table' | 'csv' | 'markdown';

export function output(data: unknown, format: Format = 'json'): void {
  switch (format) {
    case 'json':
      console.log(JSON.stringify(data, null, 2));
      break;
    case 'table':
      outputTable(data);
      break;
    case 'csv':
      outputCsv(data);
      break;
    case 'markdown':
      outputMarkdown(data);
      break;
  }
}

function isArray(data: unknown): data is Record<string, unknown>[] {
  return Array.isArray(data);
}

function getArray(data: unknown): Record<string, unknown>[] {
  // If data has a known array field, extract it
  if (isArray(data)) return data;
  if (typeof data === 'object' && data !== null) {
    for (const key of ['tweets', 'posts', 'comments', 'results']) {
      const val = (data as Record<string, unknown>)[key];
      if (isArray(val)) return val;
    }
  }
  return [];
}

function getColumns(rows: Record<string, unknown>[]): string[] {
  if (rows.length === 0) return [];
  // Pick key columns first, then add any extras
  const priority = ['id', 'title', 'name', 'screenName', 'author', 'score', 'favorites', 'views', 'comments'];
  const allKeys = Object.keys(rows[0]);
  const nestedKeys = new Set<string>();
  // Flatten one level of nesting for display
  for (const row of rows) {
    for (const [k, v] of Object.entries(row)) {
      if (typeof v === 'object' && v !== null && !Array.isArray(v)) {
        for (const subKey of Object.keys(v as Record<string, unknown>)) {
          nestedKeys.add(`${k}.${subKey}`);
        }
      }
    }
  }
  const cols = [...priority.filter((p) => allKeys.includes(p) || nestedKeys.has(p))];
  for (const key of [...allKeys, ...nestedKeys]) {
    if (!cols.includes(key) && !key.startsWith('_') && key !== 'url' && key !== 'text' && key !== 'body') {
      cols.push(key);
    }
  }
  return cols.slice(0, 8); // Limit to 8 columns
}

function getVal(row: Record<string, unknown>, col: string): string {
  if (col.includes('.')) {
    const [parent, child] = col.split('.');
    const val = (row[parent] as Record<string, unknown>)?.[child];
    return val != null ? String(val) : '';
  }
  const val = row[col];
  if (val == null) return '';
  if (typeof val === 'string' && val.length > 60) return val.slice(0, 57) + '...';
  return String(val);
}

function outputTable(data: unknown): void {
  const rows = getArray(data);
  if (rows.length === 0) {
    console.log(JSON.stringify(data, null, 2));
    return;
  }
  const cols = getColumns(rows);
  // Header
  const headerWidths = cols.map((c) => Math.max(c.length, ...rows.map((r) => getVal(r, c).length)));
  const header = cols.map((c, i) => c.padEnd(headerWidths[i])).join('  ');
  const separator = headerWidths.map((w) => '-'.repeat(w)).join('  ');
  console.log(header);
  console.log(separator);
  for (const row of rows) {
    console.log(cols.map((c, i) => getVal(row, c).padEnd(headerWidths[i])).join('  '));
  }
}

function outputCsv(data: unknown): void {
  const rows = getArray(data);
  if (rows.length === 0) {
    console.log(JSON.stringify(data));
    return;
  }
  const cols = getColumns(rows);
  console.log(cols.join(','));
  for (const row of rows) {
    console.log(cols.map((c) => {
      const v = getVal(row, c);
      return v.includes(',') ? `"${v}"` : v;
    }).join(','));
  }
}

function outputMarkdown(data: unknown): void {
  const rows = getArray(data);
  if (rows.length === 0) {
    console.log('```json');
    console.log(JSON.stringify(data, null, 2));
    console.log('```');
    return;
  }
  const cols = getColumns(rows);
  console.log(`| ${cols.join(' | ')} |`);
  console.log(`| ${cols.map(() => '---').join(' | ')} |`);
  for (const row of rows) {
    console.log(`| ${cols.map((c) => getVal(row, c)).join(' | ')} |`);
  }
}
