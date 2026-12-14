export function clamp(v: number, min = 0, max = 1): number {
  return v < min ? min : v > max ? max : v;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function seg(v: number, a: number, b: number): number {
  return clamp((v - a) / (b - a), 0, 1);
}

export function smoothstep(t: number): number {
  return t * t * (3 - 2 * t);
}

export function easeOutCubic(t: number): number {
  return 1 - Math.pow(1 - t, 3);
}

export function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export type ClipKey = 'a' | 'b' | 'c';

export interface TimelineState {
  clip: ClipKey;
  time: number;
  seamClip: ClipKey | null;
  seamTime: number;
  seamAlpha: number;
}

export function getTimelineState(
  s: number,
  introElapsedSec: number,
  introDone: boolean,
  reducedMotion: boolean
): TimelineState {
  if (s <= 0 && !introDone) {
    const time = reducedMotion ? 4.24 : clamp(introElapsedSec, 0, 4.24);
    return { clip: 'a', time, seamClip: null, seamTime: 0, seamAlpha: 0 };
  }

  if (s <= 0.30) {
    const t = (clamp(s, 0, 0.30) / 0.30) * 2.0;
    const seamAlpha = t < 0.5 ? 1 - smoothstep(t / 0.5) : 0;
    return {
      clip: 'b',
      time: t,
      seamClip: seamAlpha > 0.001 ? 'a' : null,
      seamTime: 4.24,
      seamAlpha,
    };
  }

  if (s <= 0.40) {
    const u = (s - 0.30) / 0.10;
    const t = 2.0 + easeOutCubic(u) * 2.2;
    return { clip: 'b', time: t, seamClip: null, seamTime: 0, seamAlpha: 0 };
  }

  if (s <= 0.55) {
    return { clip: 'b', time: 4.2, seamClip: null, seamTime: 0, seamAlpha: 0 };
  }

  if (s <= 0.75) {
    const t = ((s - 0.55) / 0.20) * 3.3;
    const seamAlpha = t < 0.5 ? 1 - smoothstep(t / 0.5) : 0;
    return {
      clip: 'c',
      time: t,
      seamClip: seamAlpha > 0.001 ? 'b' : null,
      seamTime: 4.2,
      seamAlpha,
    };
  }

  return { clip: 'c', time: 3.3, seamClip: null, seamTime: 0, seamAlpha: 0 };
}

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export function getDesktopFrame(W: number, H: number, u: number, s: number): Rect {
  const k2 = easeInOutCubic(seg(s, 0.02, 0.14));
  const fw = lerp(1394, 1477, k2) * u;
  const fh = fw * (9 / 16);
  const fy = H / 2 + lerp(-431, -374, k2) * u;
  const fx = W / 2 + lerp(4, -16, k2) * u - lerp(0.492, 0.48, k2) * fw;
  return { x: fx, y: fy, w: fw, h: fh };
}

export function getMobileFrame(W: number, H: number, s: number): Rect {
  const k2 = easeInOutCubic(seg(s, 0.02, 0.14));
  const fw = 2.2 * W;
  const fh = fw * (9 / 16);
  const cx = lerp(0.5 * W, 0.385 * W, k2);
  const cy = lerp(0.5 * H, 0.53 * H, k2);
  return {
    x: cx - 0.485 * fw,
    y: cy - 0.5 * fh,
    w: fw,
    h: fh,
  };
}

export interface LandingState {
  land: number;
  drawRect: Rect;
  burgerCenterX: number;
  burgerCenterY: number;
  maskRx: number;
  maskRy: number;
}

export function getLandingState(frame: Rect, plate: Rect, s: number): LandingState {
  const land = easeInOutCubic(seg(s, 0.75, 0.85));
  const bx0 = frame.x + 0.493 * frame.w;
  const by0 = frame.y + 0.53 * frame.h;

  const k = (0.151 * plate.w) / (0.346 * frame.w);
  const bx1 = plate.x + 0.4155 * plate.w;
  const by1 = plate.y + 0.808 * plate.h - (0.833 - 0.53) * frame.h * k;

  const bx = lerp(bx0, bx1, land);
  const by = lerp(by0, by1, land);
  const scale = lerp(1, k, land);

  const dw = frame.w * scale;
  const dh = frame.h * scale;
  const dx = bx - 0.493 * dw;
  const dy = by - 0.53 * dh;

  const mask = clamp(land * 3, 0, 1);
  const mult = lerp(3, 1, mask);

  return {
    land,
    drawRect: { x: dx, y: dy, w: dw, h: dh },
    burgerCenterX: bx,
    burgerCenterY: by,
    maskRx: 0.2 * dw * mult,
    maskRy: 0.36 * dh * mult,
  };
}

export interface UiTimings {
  s1Opacity: number;
  s1DriftY: number;
  s2TitleOpacity: number;
  s2TitleY: number;
  labelOpacities: number[];
  labelLineScales: number[];
  arrowsOpacity: number;
  activeDash: 0 | 1;
  dashOpacity: number;
  plateOpacity: number;
  s3Opacity: number;
  s3Y: number;
  tagOpacities: number[];
  tagY: number[];
}

export function getUiTimings(s: number, H: number, u: number): UiTimings {
  const s1Opacity = 1 - smoothstep(seg(s, 0.02, 0.085));
  const s1DriftY = -seg(s, 0, 0.1) * 60 * u;

  const s2In = smoothstep(seg(s, 0.06, 0.12));
  const s2Out = 1 - smoothstep(seg(s, 0.60, 0.72));
  const s2Rise = (1 - easeOutCubic(seg(s, 0.06, 0.13))) * 26 * u;
  const s2Exit = -easeInOutCubic(seg(s, 0.60, 0.72)) * 0.28 * H;

  const labelOut = 1 - smoothstep(seg(s, 0.555, 0.585));
  const labelOpacities: number[] = [];
  const labelLineScales: number[] = [];
  for (let i = 0; i < 4; i++) {
    const p = seg(s, 0.36 + 0.012 * i, 0.40 + 0.012 * i);
    labelOpacities.push(smoothstep(p) * labelOut);
    labelLineScales.push(lerp(0.2, 1, easeOutCubic(p)));
  }

  const arrowsOpacity =
    smoothstep(seg(s, 0.10, 0.14)) * (1 - smoothstep(seg(s, 0.58, 0.66)));
  const activeDash: 0 | 1 = s < 0.08 ? 0 : 1;
  const dashOpacity = 1 - smoothstep(seg(s, 0.68, 0.76));
  const plateOpacity = smoothstep(seg(s, 0.765, 0.845));

  const s3P = seg(s, 0.80, 0.88);
  const s3Opacity = smoothstep(s3P);
  const s3Y = (1 - easeOutCubic(s3P)) * 30 * u;

  const tagOpacities: number[] = [];
  const tagY: number[] = [];
  for (let i = 0; i < 6; i++) {
    const tp = seg(s, 0.83 + 0.01 * i, 0.89 + 0.01 * i);
    tagOpacities.push(smoothstep(tp));
    tagY.push((1 - easeOutCubic(tp)) * 10);
  }

  return {
    s1Opacity,
    s1DriftY,
    s2TitleOpacity: s2In * s2Out,
    s2TitleY: s2Rise + s2Exit,
    labelOpacities,
    labelLineScales,
    arrowsOpacity,
    activeDash,
    dashOpacity,
    plateOpacity,
    s3Opacity,
    s3Y,
    tagOpacities,
    tagY,
  };
}
