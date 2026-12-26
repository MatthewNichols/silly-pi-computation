import assert from 'node:assert/strict';
import { test } from 'node:test';
import { linearTicks, logTicks } from '../src/axis.ts';

test('picks round linear ticks', () => {
  assert.deepEqual(linearTicks(3.1, 3.18), { values: [3.1, 3.12, 3.14, 3.16, 3.18], decimals: 2 });
});

test('picks log ticks to suit the range', () => {
  assert.deepEqual(logTicks(1, 1000), [1, 10, 100, 1000]);
  assert.deepEqual(logTicks(300, 6000), [500, 1000, 2000, 5000]);
  assert.deepEqual(logTicks(10_000, 20_000), [10_000, 12_000, 14_000, 16_000, 18_000, 20_000]);
});
