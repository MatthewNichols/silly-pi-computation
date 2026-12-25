import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ripple } from '../src/animations/ripple.ts';

test('ripple grows and fades, then finishes', () => {
  let radius = 0;
  const ctx = {
    globalAlpha: 1,
    beginPath() {},
    stroke() {},
    arc(_x: number, _y: number, r: number) {
      radius = r;
    },
  } as unknown as CanvasRenderingContext2D;
  const color = ({ x }: { x: number }) => (x < 0.5 ? 'teal' : 'pink');
  const draw = ripple({ color, radius: 40, duration: 800 });
  const point = { x: 0.9, y: 0.5 };

  assert.equal(draw(ctx, { point, x: 0, y: 0, elapsed: 200 }), true);
  assert.equal(radius, 10);
  assert.equal(ctx.globalAlpha, 0.75);
  assert.equal(ctx.strokeStyle, 'pink');
  assert.equal(draw(ctx, { point, x: 0, y: 0, elapsed: 800 }), false);
});
