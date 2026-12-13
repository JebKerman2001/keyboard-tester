'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');

const Layouts = require('../src/layouts.js');
const Diagnostics = require('../src/diagnostics.js');

test('all layouts have valid, non-overlapping grid cells and unique codes', () => {
  const layoutIds = Object.keys(Layouts.LAYOUTS);
  assert.ok(layoutIds.length >= 7, 'expected at least 7 layouts');

  for (const id of layoutIds) {
    const layout = Layouts.getLayout(id);
    const seenCodes = new Set();

    for (const section of layout.sections) {
      const occupied = new Set();

      for (const k of section.keys) {
        assert.ok(k.code, `${id}: key missing code`);
        assert.equal(
          seenCodes.has(k.code),
          false,
          `${id}: duplicate key code ${k.code}`
        );
        seenCodes.add(k.code);

        assert.ok(k.x >= 0 && k.y >= 0, `${id}/${k.code}: negative coords`);
        assert.ok(k.w > 0 && k.h > 0, `${id}/${k.code}: non-positive size`);
        assert.ok(
          k.x + k.w <= section.cols,
          `${id}/${k.code}: exceeds section cols (${k.x + k.w} > ${section.cols})`
        );
        assert.ok(
          k.y + k.h <= section.rows,
          `${id}/${k.code}: exceeds section rows (${k.y + k.h} > ${section.rows})`
        );

        for (let cx = k.x; cx < k.x + k.w; cx++) {
          for (let cy = k.y; cy < k.y + k.h; cy++) {
            const cellKey = `${cx},${cy}`;
            assert.equal(
              occupied.has(cellKey),
              false,
              `${id}/${section.id}: cell overlap at ${cellKey} on key ${k.code}`
            );
            occupied.add(cellKey);
          }
        }
      }
    }
  }
});

test('diagnostics engine tracks press, release, hold duration, and ignores OS repeat', () => {
  const engine = Diagnostics.createDiagnosticsEngine({ chatterThresholdMs: 55 });

  const d1 = engine.handleKeyDown({
    code: 'KeyA',
    key: 'a',
    location: 0,
    repeat: false,
    timestamp: 1000,
  });
  assert.equal(d1.ignoredRepeat, false);
  assert.equal(d1.isChatter, false);

  const rep = engine.handleKeyDown({
    code: 'KeyA',
    key: 'a',
    location: 0,
    repeat: true,
    timestamp: 1120,
  });
  assert.equal(rep.ignoredRepeat, true);
  assert.equal(engine.getKeyStats('KeyA').pressCount, 1);

  const u1 = engine.handleKeyUp({
    code: 'KeyA',
    key: 'a',
    location: 0,
    timestamp: 1180,
  });
  assert.equal(u1.holdMs, 180);

  const stats = engine.getKeyStats('KeyA');
  assert.equal(stats.pressed, false);
  assert.equal(stats.tested, true);
  assert.equal(stats.pressCount, 1);
  assert.equal(stats.chatterCount, 0);
  assert.equal(stats.lastHoldMs, 180);
});

test('diagnostics engine detects switch chatter below threshold and allows normal re-press above threshold', () => {
  const engine = Diagnostics.createDiagnosticsEngine({ chatterThresholdMs: 50 });

  engine.handleKeyDown({ code: 'Space', key: ' ', timestamp: 1000 });
  engine.handleKeyUp({ code: 'Space', key: ' ', timestamp: 1050 });

  // 25ms gap -> chatter!
  const bounce = engine.handleKeyDown({ code: 'Space', key: ' ', timestamp: 1075 });
  assert.equal(bounce.isChatter, true);
  assert.equal(bounce.intervalMs, 25);

  engine.handleKeyUp({ code: 'Space', key: ' ', timestamp: 1120 });

  // 80ms gap -> normal press
  const clean = engine.handleKeyDown({ code: 'Space', key: ' ', timestamp: 1200 });
  assert.equal(clean.isChatter, false);
  assert.equal(clean.intervalMs, 80);

  const stats = engine.getKeyStats('Space');
  assert.equal(stats.pressCount, 3);
  assert.equal(stats.chatterCount, 1);
  assert.equal(stats.minIntervalMs, 25);

  engine.setChatterThreshold(100);
  assert.equal(engine.getChatterThreshold(), 100);
});

test('diagnostics engine tracks NKRO peak, releaseAll on blur, extra unmapped keys, reset, and export', () => {
  const engine = Diagnostics.createDiagnosticsEngine();

  engine.handleKeyDown({ code: 'KeyW', key: 'w', timestamp: 100 });
  engine.handleKeyDown({ code: 'KeyA', key: 'a', timestamp: 110 });
  engine.handleKeyDown({ code: 'KeyD', key: 'd', timestamp: 120 });
  engine.handleKeyDown({ code: 'MediaPlayPause', key: 'MediaPlayPause', timestamp: 130 });

  assert.equal(engine.getActiveCodes().length, 4);

  const released = engine.releaseAll(200);
  assert.equal(released.length, 4);
  assert.equal(engine.getActiveCodes().length, 0);

  const layoutCodes = Layouts.getLayoutCodes('compact-60');
  const summary = engine.getSummary(layoutCodes);
  assert.equal(summary.maxSimultaneous, 4);
  assert.equal(summary.testedInLayout, 3);
  assert.deepEqual(summary.extraTestedCodes, ['MediaPlayPause']);

  const report = engine.exportReport({
    id: 'compact-60',
    name: '60% Compact',
    os: 'linux',
    codes: layoutCodes,
  });
  assert.equal(report.layout.id, 'compact-60');
  assert.equal(report.summary.maxSimultaneous, 4);
  assert.ok(report.keys.KeyW);

  engine.reset();
  const afterReset = engine.getSummary(layoutCodes);
  assert.equal(afterReset.testedInLayout, 0);
  assert.equal(afterReset.maxSimultaneous, 0);
  assert.equal(afterReset.totalPresses, 0);
  assert.equal(engine.getLog().length, 0);
});

test('diagnostics engine records keyup-only events such as PrintScreen when keydown is swallowed', () => {
  const engine = Diagnostics.createDiagnosticsEngine();

  const res = engine.handleKeyUp({
    code: 'PrintScreen',
    key: 'PrintScreen',
    timestamp: 500,
  });

  assert.equal(res.missedKeyDown, true);
  assert.equal(res.holdMs, null);

  const stats = engine.getKeyStats('PrintScreen');
  assert.equal(stats.tested, true);
  assert.equal(stats.pressed, false);
  assert.equal(stats.pressCount, 1);
  assert.equal(stats.lastHoldMs, null);
});
