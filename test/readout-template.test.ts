import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fillTemplate } from '../src/readout-template.ts';

const chart = { points: [1, 2], insideCount: 1234, pi: 3, lastPoint: { x: 0.25 } };

test('fills properties, including nested ones', () => {
  assert.equal(fillTemplate('{{points.length}} of {{ insideCount }}', chart), `2 of ${(1234).toLocaleString()}`);
});

test('formats decimals', () => {
  assert.equal(fillTemplate('{{pi}} {{pi:2}} {{lastPoint.x}}', chart), '3.00000 3.00 0.250');
});

test('shows ? for a missing value and leaves unknown names alone', () => {
  assert.equal(fillTemplate('{{lastPoint.x}} {{nope}}', { lastPoint: undefined }), '? {{nope}}');
});
