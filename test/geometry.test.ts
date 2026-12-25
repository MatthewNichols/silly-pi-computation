import assert from 'node:assert/strict';
import { test } from 'node:test';
import { estimatePi, isInInscribedCircle, isInUnitSquare } from '../src/geometry.ts';

test('unit square includes its edges and rejects NaN', () => {
  assert.ok(isInUnitSquare({ x: 0, y: 1 }));
  assert.ok(!isInUnitSquare({ x: 1.01, y: 0.5 }));
  assert.ok(!isInUnitSquare({ x: NaN, y: 0.5 }));
});

test('inscribed circle includes the center and edge, not the corners', () => {
  assert.ok(isInInscribedCircle({ x: 0.5, y: 0.5 }));
  assert.ok(isInInscribedCircle({ x: 1, y: 0.5 }));
  assert.ok(!isInInscribedCircle({ x: 0, y: 0 }));
});

test('estimate is four times the inside fraction', () => {
  assert.equal(estimatePi(0, 0), undefined);
  assert.equal(estimatePi(3, 4), 3);
});
