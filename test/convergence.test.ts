import assert from 'node:assert/strict';
import { test } from 'node:test';
import { Convergence, samplesFrom } from '../src/convergence.ts';

const inside = { x: 0.5, y: 0.5 };
const outside = { x: 0, y: 0 };

test('records the estimate after each early point', () => {
  const history = new Convergence();
  history.add(inside);
  history.add(outside);
  assert.deepEqual(history.samples, [{ n: 1, pi: 4 }, { n: 2, pi: 2 }]);
});

test('thins a long run but keeps the latest estimate', () => {
  const history = new Convergence();
  for (let i = 0; i < 100_000; i++) history.add(inside);
  assert.equal(history.count, 100_000);
  assert.ok(history.samples.length < 3000);
  assert.deepEqual(history.samples.at(-1), { n: 100_000, pi: 4 });
});

test('samples a window in detail, from its start to the latest point', () => {
  const samples = samplesFrom(Array.from({ length: 20_000 }, () => inside), 10_000);
  assert.equal(samples[0]?.n, 10_000);
  assert.equal(samples.at(-1)?.n, 20_000);
  assert.ok(samples.length > 1000 && samples.length <= 2001);
});
