import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  getDesktopFrame,
  getMobileFrame,
  getLandingState,
  getTimelineState,
  getUiTimings,
} from './storyMath';

test('timeline plays clip A on load and skips intro for reduced motion', () => {
  const normal = getTimelineState(0, 1.5, false, false);
  assert.equal(normal.clip, 'a');
  assert.equal(normal.time, 1.5);

  const reduced = getTimelineState(0, 0.2, false, true);
  assert.equal(reduced.clip, 'a');
  assert.equal(reduced.time, 4.24);
});

test('timeline transitions through clip B and clip C and never un-pours after 3.3s', () => {
  const bStart = getTimelineState(0, 4.24, true, false);
  assert.equal(bStart.clip, 'b');
  assert.equal(bStart.time, 0);
  assert.equal(bStart.seamClip, 'a');
  assert.equal(bStart.seamAlpha, 1);

  const bMid = getTimelineState(0.15, 4.24, true, false);
  assert.equal(bMid.clip, 'b');
  assert.ok(Math.abs(bMid.time - 1.0) < 1e-6);

  const bHold = getTimelineState(0.48, 4.24, true, false);
  assert.equal(bHold.clip, 'b');
  assert.equal(bHold.time, 4.2);

  const cPour = getTimelineState(0.65, 4.24, true, false);
  assert.equal(cPour.clip, 'c');
  assert.ok(Math.abs(cPour.time - 1.65) < 1e-6);

  const cEnd = getTimelineState(1.0, 4.24, true, false);
  assert.equal(cEnd.clip, 'c');
  assert.equal(cEnd.time, 3.3);
});

test('desktop framing aligns section 1 and section 2 on 1440x810', () => {
  const f1 = getDesktopFrame(1440, 810, 1, 0);
  assert.ok(Math.abs(f1.w - 1394) < 1e-6);
  assert.ok(Math.abs(f1.y - (405 - 431)) < 1e-6);

  const f2 = getDesktopFrame(1440, 810, 1, 0.5);
  assert.ok(Math.abs(f2.w - 1477) < 1e-6);
  assert.ok(Math.abs(f2.y - (405 - 374)) < 1e-6);
});

test('landing transform lands burger bottom bun on TRUFFLE plinth at s >= 0.85', () => {
  const frame = getDesktopFrame(1440, 810, 1, 0.85);
  const plate = { x: 0, y: 0, w: 1440, h: 810 };
  const landing = getLandingState(frame, plate, 0.85);

  assert.equal(landing.land, 1);
  // Burger bottom bun is at 0.833 of drawn frame height -> should land at 0.808 of plate height
  const bottomBunY = landing.drawRect.y + 0.833 * landing.drawRect.h;
  assert.ok(Math.abs(bottomBunY - 0.808 * plate.h) < 1e-4);
  // Burger width (0.346 of drawn frame) -> should match 0.151 of plate width
  assert.ok(Math.abs(0.346 * landing.drawRect.w - 0.151 * plate.w) < 1e-4);
});

test('UI timings cross-fade cleanly across sections', () => {
  const t0 = getUiTimings(0, 810, 1);
  assert.equal(t0.s1Opacity, 1);
  assert.equal(t0.s2TitleOpacity, 0);
  assert.equal(t0.activeDash, 0);
  assert.equal(t0.plateOpacity, 0);

  const tMid = getUiTimings(0.45, 810, 1);
  assert.equal(tMid.s1Opacity, 0);
  assert.equal(tMid.s2TitleOpacity, 1);
  assert.equal(tMid.activeDash, 1);
  assert.deepEqual(tMid.labelOpacities, [1, 1, 1, 1]);
  assert.equal(tMid.arrowsOpacity, 1);

  const tEnd = getUiTimings(1, 810, 1);
  assert.equal(tEnd.s2TitleOpacity, 0);
  assert.equal(tEnd.dashOpacity, 0);
  assert.equal(tEnd.plateOpacity, 1);
  assert.equal(tEnd.s3Opacity, 1);
  assert.deepEqual(tEnd.tagOpacities, [1, 1, 1, 1, 1, 1]);
});

test('mobile frame matches 2.2*W spec', () => {
  const m1 = getMobileFrame(390, 844, 0);
  assert.equal(m1.w, 2.2 * 390);
  assert.ok(Math.abs(m1.x - (0.5 * 390 - 0.485 * m1.w)) < 1e-6);
});

test('index.html has required scroll story assets, structure, and M-One Burgers branding', () => {
  const html = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf8');
  assert.ok(html.includes('M-One Burgers') || html.includes('M-ONE BURGERS'));
  assert.ok(html.includes('lenis@1.1.13/dist/lenis.min.js'));
  assert.ok(html.includes('mp4box@0.5.2/dist/mp4box.all.min.js'));
  assert.ok(html.includes('id="story"'));
  assert.ok(html.includes('id="stage"'));
  assert.ok(html.includes('id="plate"'));
  assert.ok(html.includes('id="cv"'));
  assert.ok(html.includes('id="nav"'));
  assert.ok(html.includes('id="chat"'));
  assert.ok(!html.includes('/src/main.tsx'));
});
