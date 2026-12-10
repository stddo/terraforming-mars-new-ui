import {expect} from 'chai';
import {balancedRows} from '@/client/components/layout/balancedRows';
import {range} from '@/common/utils/utils';

describe('balancedRows', () => {
  for (const run of [
    {count: 0, maxPerRow: 3, expected: []},
    {count: 3, maxPerRow: 3, expected: [3]},
    {count: 5, maxPerRow: 3, expected: [3, 2]},
    {count: 7, maxPerRow: 3, expected: [3, 2, 2]},
    {count: 13, maxPerRow: 4, expected: [4, 3, 3, 3]},
  ]) {
    it(JSON.stringify(run), () => {
      const rows = balancedRows(range(run.count), run.maxPerRow);
      expect(rows.map((row) => row.length)).deep.eq(run.expected);
      expect(rows.flat()).deep.eq(range(run.count));
    });
  }
});
