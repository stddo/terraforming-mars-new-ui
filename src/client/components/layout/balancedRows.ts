/**
 * Splits `items` into as few rows as fit `maxPerRow`, with row lengths differing by at most one.
 *
 * Longer rows come first, so 13 items at 4 per row become rows of 4, 3, 3 and 3.
 */
export function balancedRows<T>(items: ReadonlyArray<T>, maxPerRow: number): Array<Array<T>> {
  if (items.length === 0 || maxPerRow <= 0) {
    return [];
  }
  const rowCount = Math.ceil(items.length / maxPerRow);
  const shortLength = Math.floor(items.length / rowCount);
  const longRows = items.length % rowCount;
  const rows: Array<Array<T>> = [];
  let start = 0;
  for (let row = 0; row < rowCount; row++) {
    const length = shortLength + (row < longRows ? 1 : 0);
    rows.push(items.slice(start, start + length));
    start += length;
  }
  return rows;
}
