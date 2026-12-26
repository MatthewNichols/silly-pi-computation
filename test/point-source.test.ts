import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseCsv } from '../src/csv.ts';
import { columnsToPoints, guessRange, listSource } from '../src/point-source.ts';

test('parses quoted fields, CRLF, a byte order mark and blank lines', () => {
  assert.deepEqual(parseCsv('\uFEFFa,b\r\n"1,5","say ""hi"""\r\n\r\n2,\n'), [
    ['a', 'b'],
    ['1,5', 'say "hi"'],
    ['2', ''],
  ]);
});

test('places whole numbers in the middle of equal slices', () => {
  assert.deepEqual(columnsToPoints([['1', '20']], 0, 1, 1, 20), [{ x: 0.025, y: 0.975 }]);
});

test('scales decimals and skips rows that are blank or out of range', () => {
  const rows = [['0.25', '1'], ['', '0.5'], ['2', '0.5'], ['x', '0.5']];
  assert.deepEqual(columnsToPoints(rows, 0, 1, 0, 1), [{ x: 0.25, y: 1 }]);
});

test('guesses that whole numbers start at 1', () => {
  assert.deepEqual(guessRange([2, 20, 7]), { low: 1, high: 20 });
  assert.deepEqual(guessRange([0.2, 0.9]), { low: 0, high: 1 });
});

test('gives out listed points once, until rewound', () => {
  const source = listSource([{ x: 0, y: 0 }]);
  assert.ok(source.next());
  assert.equal(source.next(), undefined);
  source.rewind();
  assert.ok(source.next());
});
