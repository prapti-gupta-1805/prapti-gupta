/**
 * Procedural tattoo serpent (dragon / snake), drawn in a single red ink.
 * The body is built from chunks drawn tail → head so nearer coils overlap.
 * Each chunk carries its body position `s` (0 = head, 1 = tail) so a renderer can split
 * the beast into "under" and "over" layers and weave it through typography.
 */
import {
  type Group,
  type Item,
  type Pt,
  P,
  add,
  catmull,
  circle,
  lerp,
  matrix,
  mul,
  noise1,
  norm,
  pack,
  perp,
  poly,
  pt,
  resample,
  rng,
  rot,
  smooth,
  smoothstep,
  spiral,
  sub,
  tongue,
} from './geometry';

export type SerpentSpec = {
  seed: number;
  spine: Pt[];
  width: number;
  kind: 'dragon' | 'snake';
  step?: number;
  /** which normal side is the back (fins). Flip to mirror the anatomy. */
  dorsal?: 1 | -1;
  /** body positions (0..1) where legs attach (dragon only) */
  legs?: number[];
};

export type Chunk = { s: number; items: Item[] };
export type SerpentArt = { chunks: Chunk[]; head: Group };

const CHUNK = 10;

export function serpent(spec: SerpentSpec): SerpentArt {
  const r = rng(spec.seed);
  const step = spec.step ?? 5;
  const W = spec.width;
  const D = spec.dorsal ?? 1;
  const dragon = spec.kind === 'dragon';

  const ps = resample(catmull(spec.spine, 28), step);
  const N = ps.length;
  const T = ps.map((_, i) => norm(sub(ps[Math.min(N - 1, i + 1)], ps[Math.max(0, i - 1)])));
  const Nn = T.map((t) => mul(perp(t), D));
  const S = ps.map((_, i) => i / (N - 1));
  const wobA = noise1(r, 3);
  const wobB = noise1(r, 3);

  const w = S.map((s) => {
    const neck = dragon ? 0.6 + 0.4 * smoothstep(0, 0.09, s) : 0.78 + 0.22 * smoothstep(0, 0.05, s);
    const swell = dragon ? 1 + 0.08 * Math.sin(s * Math.PI * 1.3) : 1;
    const taper = Math.pow(1 - s, dragon ? 0.78 : 0.9);
    return Math.max(1.4, W * neck * swell * taper);
  });

  const off = (i: number, o: number) => add(ps[i], mul(Nn[i], o));
  const back = ps.map((_, i) => off(i, w[i] * (1 + 0.045 * wobA(i * 0.06))));
  const belly = ps.map((_, i) => off(i, -w[i] * (1 + 0.045 * wobB(i * 0.06))));
  const thBack = (i: number) => 0.9 + 0.025 * w[i];
  const thBelly = (i: number) => 1.3 + 0.06 * w[i];
  const backOut = ps.map((_, i) => add(back[i], mul(Nn[i], thBack(i))));
  const bellyOut = ps.map((_, i) => add(belly[i], mul(Nn[i], -thBelly(i))));

  const BL = -0.3; // belly line offset (fraction of w)

  // ---------- feature placement (global walks, then bucketed per chunk) ----------
  type Feat = { i: number; items: Item[]; pre?: boolean };
  const feats: Feat[] = [];

  // scales: shingled arcs in rows, alternating half offsets
  const ROWS = dragon ? 4 : 3;
  for (let row = 0; row < ROWS; row++) {
    let acc = row % 2 ? 6 : 0;
    for (let i = 2; i < N - 2; i++) {
      acc += step;
      const band = ((0.95 - BL) * w[i]) / ROWS;
      const h = 0.56 * band;
      if (h < 1.2) continue;
      if (acc < Math.max(3, 1.5 * h)) continue;
      acc = 0;
      const o = BL * w[i] + (row + 0.5) * band;
      const c = off(i, o);
      const A = add(c, mul(Nn[i], h));
      const B = add(c, mul(Nn[i], -h));
      const Q = add(c, mul(T[i], 1.75 * h));
      const items: Item[] = [{ k: 'line', w: 0.9, d: `M${pt(A)}Q${pt(Q)} ${pt(B)}` }];
      if (row === ROWS - 1 || row === 0 || r() < 0.25) {
        const c2 = add(c, mul(T[i], 0.35 * h));
        const h2 = h * 0.5;
        items.push({
          k: 'line',
          w: 0.6,
          d: `M${pt(add(c2, mul(Nn[i], h2)))}Q${pt(add(c2, mul(T[i], 1.5 * h2)))} ${pt(add(c2, mul(Nn[i], -h2)))}`,
        });
      }
      feats.push({ i, items });
    }
  }

  // belly plates (double line) + dense belly-edge hatching + stipple
  {
    let acc = 0;
    for (let i = 1; i < N - 1; i++) {
      acc += step;
      const items: Item[] = [];
      // hatching on the belly edge: the "shadow" of the tattoo
      if (i % (dragon ? 1 : 2) === 0) {
        const len = 0.14 + 0.16 * r();
        items.push({ k: 'line', w: 0.55, d: `M${pt(off(i, -0.97 * w[i]))}L${pt(off(i, -(0.97 - len) * w[i]))}` });
      }
      // lighter hatching on the back edge
      if (i % 3 === 0) {
        items.push({ k: 'line', w: 0.45, d: `M${pt(off(i, 0.96 * w[i]))}L${pt(off(i, (0.86 - 0.06 * r()) * w[i]))}` });
      }
      // stipple dots near the belly line
      if (r() < 0.45 && w[i] > 6) {
        items.push({ k: 'ink', d: circle(off(i, (BL + 0.04 + r() * 0.2) * w[i]), 0.45 + r() * 0.35) });
      }
      if (acc >= Math.max(4, 0.42 * w[i])) {
        acc = 0;
        const a = off(i, BL * w[i]);
        const b = off(i, -0.96 * w[i]);
        const c = add(off(i, (BL - 0.36) * w[i]), mul(T[i], 0.28 * w[i]));
        items.push({ k: 'line', w: 1.05, d: `M${pt(a)}Q${pt(c)} ${pt(b)}` });
        if (dragon) {
          const sh = mul(T[i], Math.min(2.6, 0.06 * w[i]));
          items.push({ k: 'line', w: 0.5, d: `M${pt(add(a, sh))}Q${pt(add(c, sh))} ${pt(add(b, sh))}` });
        }
      }
      feats.push({ i, items });
    }
  }

  // dorsal flame fins (dragon)
  if (dragon) {
    let acc = 0;
    for (let i = 4; i < N - 8; i++) {
      acc += step;
      const spacing = 0.95 * w[i] + 5;
      if (acc < spacing) continue;
      acc = 0;
      const span = Math.max(2, Math.round((spacing * 1.05) / step));
      const j = Math.min(N - 1, i + span);
      const m = Math.round((i + j) / 2);
      const h = w[m] * (0.7 + 0.5 * r()) * (S[m] < 0.15 ? 1.25 : 1);
      const a = off(i, 0.8 * w[i]);
      const b = off(j, 0.8 * w[j]);
      const tip = add(off(m, w[m]), add(mul(Nn[m], h), mul(T[m], 0.95 * h)));
      const c1 = add(a, mul(Nn[i], h * 0.95));
      const c2 = add(lerp(b, tip, 0.45), mul(Nn[m], -0.12 * h));
      const baseMid = off(m, 0.95 * w[m]);
      feats.push({
        i,
        pre: true,
        items: [
          { k: 'ink', d: `M${pt(a)}Q${pt(c1)} ${pt(tip)}Q${pt(c2)} ${pt(b)}Z` },
          { k: 'cut', w: 0.8, d: `M${pt(baseMid)}Q${pt(add(lerp(baseMid, tip, 0.4), mul(Nn[m], 0.05 * h)))} ${pt(lerp(baseMid, tip, 0.7))}` },
        ],
      });
    }
  }

  // legs with talons (dragon)
  if (dragon && spec.legs) {
    for (const ls of spec.legs) {
      const i = Math.round(ls * (N - 1));
      const L = Math.max(w[i], 0.8 * W) * 1.15;
      const t = T[i];
      const n = Nn[i];
      const sh = off(i, -0.45 * L);
      const K = add(off(i, -1.75 * L), mul(t, 0.55 * L));
      const A = add(K, add(mul(n, -0.75 * L), mul(t, -0.75 * L)));
      const items: Item[] = [];
      // elbow tufts trailing toward the tail
      for (let q = 0; q < 3; q++) {
        const dir = norm(add(mul(t, 1), mul(n, -0.25 + q * 0.32)));
        const tip = add(K, mul(dir, L * (1.0 + 0.25 * q)));
        const pn = perp(dir);
        items.push({ k: 'ink', d: tongue(add(K, mul(pn, 0.18 * L)), add(K, mul(pn, -0.18 * L)), tip, q % 2 ? -0.25 : 0.25) });
      }
      items.push({ k: 'line', w: 0.62 * L, d: smooth([sh, K, A]) });
      items.push({ k: 'cut', w: 0.07 * L, d: smooth([add(sh, mul(t, -0.12 * L)), add(K, mul(t, -0.14 * L)), add(A, mul(t, 0.08 * L))]) });
      // talons
      const base = norm(add(mul(n, -1), mul(t, -0.7)));
      for (let q = 0; q < 4; q++) {
        const dir = rot(base, -0.8 + q * 0.5);
        const pn = perp(dir);
        const Lt = 0.55 * L * (q === 0 ? 0.75 : 1);
        const tip = add(A, add(mul(dir, Lt), mul(pn, Lt * 0.32)));
        const o1 = add(add(A, mul(dir, Lt * 0.6)), mul(pn, Lt * 0.42));
        const o2 = add(add(A, mul(dir, Lt * 0.45)), mul(pn, Lt * 0.1));
        const b1 = add(A, mul(pn, 0.1 * Lt));
        const b2 = add(A, mul(pn, -0.12 * Lt));
        items.push({ k: 'ink', d: `M${pt(b1)}Q${pt(o1)} ${pt(tip)}Q${pt(o2)} ${pt(b2)}Z` });
      }
      feats.push({ i, pre: true, items });
    }
  }

  // tail: fan of flame tongues
  {
    const i = N - 1;
    const te = T[i];
    const base = ps[N - 7] ?? ps[i];
    const items: Item[] = [];
    for (let q = 0; q < 6; q++) {
      const ang = (q - 2.5) * 0.36;
      const dir = rot(te, ang);
      const L = W * (1.5 + 0.7 * r()) * (1 - Math.abs(q - 2.5) * 0.13);
      const pn = perp(dir);
      const tip = add(add(ps[i], mul(dir, L)), mul(pn, L * 0.18 * (q < 3 ? -1 : 1)));
      const a = add(base, mul(pn, W * 0.1));
      const b = add(base, mul(pn, -W * 0.1));
      items.push({ k: 'ink', d: tongue(a, b, tip, q < 3 ? 0.22 : -0.22) });
      const m = lerp(base, tip, 0.15);
      items.push({ k: 'cut', w: 0.9, d: `M${pt(m)}Q${pt(add(lerp(m, tip, 0.5), mul(pn, L * 0.06)))} ${pt(lerp(m, tip, 0.75))}` });
    }
    feats.push({ i: N - 2, pre: true, items });
  }

  // ---------- assemble chunks (tail first so head-side coils draw on top) ----------
  const nChunks = Math.ceil((N - 1) / CHUNK);
  const pre: Item[][] = Array.from({ length: nChunks }, () => []);
  const post: Item[][] = Array.from({ length: nChunks }, () => []);
  for (const f of feats) {
    const c = Math.min(nChunks - 1, Math.floor(f.i / CHUNK));
    (f.pre ? pre : post)[c].push(...f.items);
  }

  const chunks: Chunk[] = [];
  for (let c = nChunks - 1; c >= 0; c--) {
    const i0 = c * CHUNK;
    const i1 = Math.min(N - 1, i0 + CHUNK + 1);
    const idx = Array.from({ length: i1 - i0 + 1 }, (_, k) => i0 + k);
    const rev = [...idx].reverse();
    // group same-style details so pack() can merge them into a handful of paths per chunk
    const byStyle = (xs: Item[]) => {
      const order = (it: Item) => (it.k === 'ink' ? 0 : it.k === 'cut' ? 2 : 1);
      return [...xs].sort((a, b) => order(a) - order(b) || (b.w ?? 0) - (a.w ?? 0));
    };
    const items: Item[] = [...byStyle(pre[c])];
    items.push({ k: 'paper', d: poly([...idx.map((i) => backOut[i]), ...rev.map((i) => bellyOut[i])]) });
    items.push(...byStyle(post[c]).sort((a, b) => (a.k === 'ink' ? 1 : 0) - (b.k === 'ink' ? 1 : 0)));
    items.push({ k: 'line', w: 1.1, d: smooth(idx.map((i) => off(i, BL * w[i]))) });
    items.push({ k: 'ink', d: poly([...idx.map((i) => back[i]), ...rev.map((i) => backOut[i])]) });
    items.push({ k: 'ink', d: poly([...idx.map((i) => belly[i]), ...rev.map((i) => bellyOut[i])]) });
    chunks.push({ s: S[i0], items: pack(items) });
  }

  // ---------- head ----------
  const f = mul(T[0], -1);
  const ny = mul(Nn[0], -1); // local +y → belly side
  const scale = dragon ? W * 1.55 : W * 1.3;
  const origin = add(ps[0], mul(T[0], 0.35 * W));
  const transform = matrix(f.x * scale, f.y * scale, ny.x * scale, ny.y * scale, origin.x, origin.y);
  const head: Group = { transform, items: pack(dragon ? dragonHead(r) : snakeHead()) };

  return { chunks, head };
}

/* ------------------------------------------------------------------------ */
/* Head drawings in local units: x forward, y toward belly, neck half-width ≈ 0.6 */

const Q = (x: number, y: number) => P(x, y);

/** Fine-precision formatting for head-local units (the head is scaled ~70×, so 0.1 rounding = 7px jaggies). */
const f3 = (n: number) => String(Math.round(n * 1000) / 1000);
const hp = (p: Pt) => `${f3(p.x)} ${f3(p.y)}`;
const hsmooth = (ps: Pt[]) => {
  let d = `M${hp(ps[0])}`;
  for (let i = 1; i < ps.length - 1; i++) d += `Q${hp(ps[i])} ${hp(lerp(ps[i], ps[i + 1], 0.5))}`;
  return d + `L${hp(ps[ps.length - 1])}`;
};

/** A tapered, S-bent flame lock from a base centre to a tip. */
function flame(base: Pt, tip: Pt, wid: number, bend: number): string {
  const d = sub(tip, base);
  const L = Math.hypot(d.x, d.y);
  const pn = perp(norm(d));
  const b1 = add(base, mul(pn, wid));
  const b2 = add(base, mul(pn, -wid));
  const k1 = add(lerp(base, tip, 0.35), mul(pn, bend * L + wid * 0.6));
  const k2 = add(lerp(base, tip, 0.7), mul(pn, -bend * L * 0.55));
  const k3 = add(lerp(base, tip, 0.72), mul(pn, -bend * L * 0.55 - wid * 0.35));
  const k4 = add(lerp(base, tip, 0.38), mul(pn, bend * L - wid * 0.6));
  return `M${hp(b1)}C${hp(k1)} ${hp(k2)} ${hp(tip)}C${hp(k3)} ${hp(k4)} ${hp(b2)}Z`;
}
/** The centre vein of a flame lock (a paper "cut" that gives the tattoo its carved look). */
function vein(base: Pt, tip: Pt, bend: number): string {
  const d = sub(tip, base);
  const L = Math.hypot(d.x, d.y);
  const pn = perp(norm(d));
  const a = lerp(base, tip, 0.12);
  const b = lerp(base, tip, 0.72);
  return `M${hp(a)}C${hp(add(lerp(base, tip, 0.35), mul(pn, bend * L * 0.9)))} ${hp(add(lerp(base, tip, 0.6), mul(pn, -bend * L * 0.3)))} ${hp(b)}`;
}

/** Circle at head precision. */
const hcircle = (c: Pt, rad: number) =>
  `M${f3(c.x - rad)} ${f3(c.y)}a${f3(rad)} ${f3(rad)} 0 1 0 ${f3(2 * rad)} 0a${f3(rad)} ${f3(rad)} 0 1 0 ${f3(-2 * rad)} 0Z`;

/** A brush stroke: a filled ribbon along a Catmull-Rom curve, thick at the root and easing to a point. */
function taper(ctrl: Pt[], w0: number, w1 = 0.004, ease = 0.7): string {
  const ps = catmull(ctrl, 18);
  const n = ps.length;
  const L: Pt[] = [];
  const R: Pt[] = [];
  for (let i = 0; i < n; i++) {
    const a = ps[Math.max(0, i - 1)];
    const b = ps[Math.min(n - 1, i + 1)];
    const nn = perp(norm(sub(b, a)));
    const t = i / (n - 1);
    const w = w1 + (w0 - w1) * Math.pow(1 - t, ease);
    L.push(add(ps[i], mul(nn, w)));
    R.push(add(ps[i], mul(nn, -w)));
  }
  return 'M' + [...L, ...R.reverse()].map(hp).join('L') + 'Z';
}
/** A slice of a Catmull-Rom curve as an open path (veins, tongue midline). */
function along(ctrl: Pt[], from: number, to: number, shift = 0): string {
  const ps = catmull(ctrl, 18);
  const n = ps.length;
  const out: Pt[] = [];
  for (let i = Math.floor((n - 1) * from); i <= Math.floor((n - 1) * to); i++) {
    const a = ps[Math.max(0, i - 1)];
    const b = ps[Math.min(n - 1, i + 1)];
    out.push(add(ps[i], mul(perp(norm(sub(b, a))), shift)));
  }
  return 'M' + out.map(hp).join('L');
}

/** Point on a cubic Bezier. */
function bez(p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt {
  const u = 1 - t;
  return add(add(mul(p0, u * u * u), mul(p1, 3 * u * u * t)), add(mul(p2, 3 * u * t * t), mul(p3, t * t * t)));
}

function dragonHead(r: () => number): Item[] {
  const it: Item[] = [];
  const ink = (d: string) => it.push({ k: 'ink', d });
  const paper = (d: string) => it.push({ k: 'paper', d });
  const line = (d: string, w = 0.04) => it.push({ k: 'line', d, w });
  const cut = (d: string, w = 0.03) => it.push({ k: 'cut', d, w });
  const lock = (base: Pt, tip: Pt, wid: number, bend: number) => {
    ink(flame(base, tip, wid, bend));
    cut(vein(base, tip, bend), 0.026);
  };
  /** a fat brush lock with a short carved vein riding one edge */
  const brush = (ctrl: Pt[], w0: number) => {
    ink(taper(ctrl, w0));
    cut(along(ctrl, 0.12, 0.6, w0 * 0.28), 0.024);
  };

  // ── mane: fat flame locks streaming back off the skull ──
  brush([Q(0.9, -0.9), Q(0.1, -1.5), Q(-0.8, -1.6), Q(-1.6, -2.15), Q(-1.75, -2.7)], 0.3);
  brush([Q(0.6, -0.6), Q(-0.4, -0.95), Q(-1.4, -0.85), Q(-2.2, -1.3), Q(-2.65, -1.15)], 0.32);
  brush([Q(0.4, -0.25), Q(-0.6, -0.25), Q(-1.5, 0.05), Q(-2.35, -0.15), Q(-2.85, 0.15)], 0.3);
  brush([Q(0.4, 0.15), Q(-0.5, 0.45), Q(-1.4, 0.95), Q(-2.2, 0.85), Q(-2.6, 1.2)], 0.29);
  brush([Q(0.5, 0.45), Q(-0.3, 0.95), Q(-1.0, 1.6), Q(-1.75, 1.7), Q(-2.0, 2.1)], 0.26);
  brush([Q(0.8, 0.6), Q(0.3, 1.2), Q(-0.2, 1.9), Q(-0.85, 2.15), Q(-1.0, 2.55)], 0.22);
  // paper flicks cut between locks so the mane reads as separate strands
  lock(Q(0.3, -0.45), Q(-1.3, -1.3), 0.08, 0.2);
  lock(Q(0.25, 0.0), Q(-1.6, -0.45), 0.08, -0.2);
  lock(Q(0.3, 0.35), Q(-1.3, 0.55), 0.08, 0.2);

  // ── horns: ridged antlers sweeping back and curling up ──
  const horn = (ctrl: Pt[], w0: number, solid: boolean) => {
    const d = taper(ctrl, w0, 0.015, 1);
    if (solid) {
      ink(d);
      cut(along(ctrl, 0.08, 0.8), 0.024);
      return;
    }
    paper(d);
    const ps = catmull(ctrl, 18);
    const n = ps.length;
    // ink shading down the underside of the horn
    ink(taper(ctrl, w0 * 0.45, 0.004, 1));
    paper(taper(ctrl.map((p, i) => add(p, Q(0, -w0 * 0.35 * (1 - i / ctrl.length)))), w0 * 0.55, 0.008, 1));
    line(d, 0.04);
    for (let q = 1; q < 10; q++) {
      const i = Math.floor((n - 1) * (q / 11));
      const a = ps[Math.max(0, i - 1)];
      const b = ps[i + 1];
      const tn = norm(sub(b, a));
      const nn = perp(tn);
      const w = 0.015 + (w0 - 0.015) * (1 - i / (n - 1));
      line(`M${hp(add(ps[i], mul(nn, w)))}Q${hp(add(ps[i], mul(tn, -w * 0.6)))} ${hp(add(ps[i], mul(nn, -w)))}`, 0.022);
    }
  };
  horn([Q(1.35, -1.15), Q(0.85, -1.75), Q(0.1, -2.1), Q(-0.4, -2.6), Q(-0.3, -3.1)], 0.16, true);
  horn([Q(1.05, -1.05), Q(0.45, -1.6), Q(-0.35, -1.85), Q(-1.0, -2.3), Q(-1.05, -2.9)], 0.19, false);

  // ── cheek frills, under the skull ──
  lock(Q(1.0, 0.45), Q(-0.4, 1.5), 0.17, 0.2);
  lock(Q(0.9, 0.1), Q(-0.8, 0.85), 0.17, -0.2);

  // ── mouth: open jaws, ink throat ──
  ink('M1.32 0.0C2.0 -0.05 3.1 -0.36 3.72 -0.38C3.62 0.05 3.45 0.5 3.12 0.86C2.5 0.62 1.9 0.4 1.32 0.12Z');

  // beard: flame locks hanging from the chin (behind the jaw)
  lock(Q(3.05, 1.15), Q(2.85, 2.25), 0.15, 0.22);
  lock(Q(2.55, 1.15), Q(2.0, 2.15), 0.15, -0.2);
  lock(Q(2.0, 1.05), Q(1.2, 1.85), 0.14, 0.2);

  // lower jaw, shorter than the upper
  const jaw = 'M1.32 0.12C1.9 0.4 2.5 0.62 3.1 0.86C3.28 0.78 3.47 0.86 3.45 1.04C3.42 1.25 3.15 1.38 2.8 1.37C2.1 1.33 1.2 1.08 0.25 0.72Z';
  paper(jaw);
  {
    const J = [Q(1.32, 0.12), Q(1.9, 0.4), Q(2.5, 0.62), Q(3.1, 0.86)] as const;
    for (let q = 0; q < 6; q++) {
      const t = 0.2 + q * 0.13;
      const big = q === 5;
      const base = bez(...J, t);
      const dir = norm(sub(bez(...J, t + 0.01), bez(...J, t - 0.01)));
      const up = mul(perp(dir), -1); // into the mouth
      const hw = big ? 0.085 : 0.055;
      const L = big ? 0.42 : 0.11 + (q % 2) * 0.05;
      const tip = add(base, mul(up, L));
      const b1 = add(base, mul(dir, -hw));
      const b2 = add(base, mul(dir, hw));
      paper(`M${hp(b1)}L${hp(b2)}Q${hp(add(lerp(b2, tip, 0.5), mul(dir, hw * 0.4)))} ${hp(tip)}Z`);
    }
  }
  // ink weight along the underside of the jaw + lip line
  ink('M0.45 0.8C1.2 1.06 2.1 1.28 2.85 1.3C3.1 1.29 3.3 1.2 3.38 1.1C3.1 1.2 2.5 1.2 1.9 1.12C1.4 1.03 0.9 0.9 0.6 0.72Z');
  line(jaw, 0.05);
  for (let q = 0; q < 5; q++) {
    const c = Q(1.5 + q * 0.36, 0.62 + q * 0.11);
    line(`M${hp(add(c, Q(-0.04, -0.12)))}Q${hp(add(c, Q(0.09, -0.02)))} ${hp(add(c, Q(0.02, 0.12)))}`, 0.018);
  }

  // tongue: a long S-curl licking out past the jaw, forked
  const tCtrl = [Q(1.7, 0.2), Q(2.6, 0.38), Q(3.35, 0.45), Q(3.95, 0.4), Q(4.3, 0.7), Q(4.25, 1.1), Q(4.5, 1.32)];
  const tD = taper(tCtrl, 0.075, 0.035, 1);
  paper(tD);
  line(tD, 0.032);
  line(along(tCtrl, 0.18, 0.85), 0.016);
  const fk = Q(4.5, 1.3);
  ink(taper([fk, add(fk, Q(0.12, -0.06)), add(fk, Q(0.26, -0.03))], 0.04, 0.004, 1));
  ink(taper([fk, add(fk, Q(0.06, 0.12)), add(fk, Q(0.18, 0.2))], 0.04, 0.004, 1));

  // ── skull: brow bump, short snout, flared upper lip ──
  const skull =
    'M0.1 -0.78C0.6 -1.05 1.2 -1.22 1.55 -1.3' +
    'C1.85 -1.38 2.2 -1.3 2.35 -1.03' +
    'C2.6 -0.95 2.95 -0.98 3.15 -1.08' +
    'C3.38 -1.22 3.72 -1.15 3.76 -0.9' +
    'C3.8 -0.72 3.97 -0.6 3.98 -0.45' +
    'C3.98 -0.33 3.82 -0.32 3.72 -0.38' +
    'C3.1 -0.36 2.0 -0.05 1.32 0.0' +
    'C1.1 0.3 0.6 0.55 0.1 0.68';
  paper(skull + 'C-0.25 0.35 -0.25 -0.45 0.1 -0.78Z');

  // upper fangs hanging from the lip, front canine hooked
  {
    const U = [Q(1.32, 0.0), Q(2.0, -0.05), Q(3.1, -0.36), Q(3.72, -0.38)] as const;
    for (let q = 0; q < 7; q++) {
      const t = 0.2 + q * 0.115;
      const big = q === 6;
      const base = bez(...U, t);
      const dir = norm(sub(bez(...U, t + 0.01), bez(...U, t - 0.01)));
      const down = perp(dir); // into the mouth
      const hw = big ? 0.09 : 0.055;
      const L = big ? 0.5 : 0.12 + (q % 2) * 0.05;
      const tip = add(add(base, mul(down, L)), mul(dir, big ? -0.08 : 0));
      const b1 = add(base, mul(dir, -hw));
      const b2 = add(base, mul(dir, hw));
      paper(`M${hp(b1)}L${hp(b2)}Q${hp(add(lerp(b2, tip, 0.5), mul(dir, hw * 0.5)))} ${hp(tip)}Z`);
    }
  }
  line(skull, 0.055);

  // brow: heavy ink bump over the eye, breaking into flame
  ink('M1.22 -0.9C1.35 -1.22 1.8 -1.38 2.18 -1.2C2.34 -1.12 2.4 -1.0 2.4 -0.88C2.1 -1.04 1.65 -1.08 1.22 -0.9Z');
  brush([Q(1.45, -1.2), Q(0.9, -1.55), Q(0.25, -1.55), Q(-0.15, -1.85)], 0.1);
  lock(Q(1.95, -1.28), Q(1.3, -1.95), 0.07, -0.2);

  // eye: ink socket, slanted almond, round pupil with a glint
  ink('M1.34 -0.8Q1.9 -1.14 2.46 -0.84Q1.9 -0.56 1.34 -0.8Z');
  const eye = 'M1.5 -0.82Q1.92 -1.06 2.34 -0.86Q1.92 -0.66 1.5 -0.82Z';
  paper(eye);
  ink(hcircle(Q(1.96, -0.86), 0.1));
  cut('M1.93 -0.9L1.935 -0.895', 0.04);
  // under-eye shadow + folds
  ink('M1.4 -0.7C1.8 -0.52 2.2 -0.56 2.5 -0.78C2.3 -0.46 1.75 -0.44 1.4 -0.7Z');
  line('M1.6 -0.45Q1.95 -0.36 2.3 -0.46', 0.018);

  // snout: bridge wrinkles, curled nostril, lip line
  for (let q = 0; q < 4; q++) {
    const x = 2.5 + q * 0.13;
    line(`M${f3(x)} ${f3(-0.97 - q * 0.01)}Q${f3(x + 0.06)} ${f3(-0.87)} ${f3(x + 0.01)} ${f3(-0.76)}`, 0.02);
  }
  line(hsmooth(spiral(Q(3.5, -0.85), 0.15, 1.6, Math.PI * 0.9, -1, 40)), 0.035);
  ink('M2.3 -0.24C2.9 -0.42 3.45 -0.56 3.8 -0.58C3.9 -0.52 3.92 -0.46 3.88 -0.42C3.45 -0.46 2.9 -0.34 2.3 -0.24Z');
  line('M1.55 -0.15C2.0 -0.2 2.5 -0.32 2.9 -0.42', 0.018);

  // cheek: jowl spiral with ink shading, scales between eye and spiral
  line(hsmooth(spiral(Q(0.85, -0.05), 0.32, 1.7, -Math.PI * 0.5, 1, 50)), 0.035);
  ink('M0.47 -0.25C0.38 0.12 0.6 0.42 0.95 0.45C0.7 0.36 0.55 0.1 0.6 -0.22Z');
  for (let row = 0; row < 2; row++)
    for (let q = 0; q < 3; q++) {
      const c = Q(1.35 + q * 0.19 + row * 0.1, -0.32 + row * 0.16);
      line(`M${hp(add(c, Q(0.02, -0.075)))}Q${hp(add(c, Q(-0.11, 0)))} ${hp(add(c, Q(0.02, 0.075)))}`, 0.018);
    }
  // forehead plates
  for (let q = 0; q < 3; q++) {
    const x = 0.45 + q * 0.26;
    line(`M${f3(x)} ${f3(-0.92 - q * 0.06)}Q${f3(x + 0.1)} ${f3(-0.8 - q * 0.04)} ${f3(x + 0.04)} ${f3(-0.62 - q * 0.04)}`, 0.018);
  }
  // hatching where the skull meets the mane
  for (let q = 0; q < 5; q++) {
    const y = -0.45 + q * 0.22 + r() * 0.03;
    line(`M0.18 ${f3(y)}Q0.3 ${f3(y + 0.06)} 0.26 ${f3(y + 0.16)}`, 0.016);
  }

  // ── whiskers: long tapering brush strokes off the lip and nose ──
  ink(taper([Q(3.9, -0.45), Q(4.6, -0.4), Q(4.85, 0.2), Q(4.5, 0.9), Q(4.3, 1.7), Q(4.75, 2.35), Q(5.15, 2.4)], 0.05, 0.004, 1));
  ink(taper([Q(3.5, -1.1), Q(3.8, -1.7), Q(3.35, -2.2), Q(2.65, -2.25), Q(2.35, -2.7), Q(2.6, -3.1)], 0.045, 0.004, 1));
  return it;
}

function snakeHead(): Item[] {
  const it: Item[] = [];
  const skull = 'M0 -0.62C0.6 -0.95 1.55 -0.92 2.1 -0.55C2.5 -0.28 2.5 0.22 2.12 0.45C1.6 0.75 0.6 0.82 0 0.62Z';
  it.push({ k: 'line', w: 0.05, d: 'M2.42 0.08L3.05 0.12L3.3 -0.08M3.05 0.12L3.3 0.32' });
  it.push({ k: 'paper', d: skull });
  // head plates
  it.push({ k: 'line', w: 0.025, d: 'M0.7 -0.78Q0.9 -0.3 0.7 0.1M1.25 -0.82Q1.35 -0.45 1.15 -0.15M1.75 -0.68Q1.75 -0.4 1.6 -0.25M0.25 -0.6Q0.4 -0.2 0.25 0.3' });
  it.push({ k: 'line', w: 0.035, d: 'M2.3 0.12Q1.6 0.3 0.95 0.18' });
  for (let q = 0; q < 6; q++) {
    const x = 0.35 + q * 0.28;
    it.push({ k: 'line', w: 0.018, d: `M${x} 0.36L${x - 0.06} 0.62` });
  }
  const eye = 'M1.32 -0.38Q1.55 -0.56 1.8 -0.38Q1.55 -0.24 1.32 -0.38Z';
  it.push({ k: 'paper', d: eye });
  it.push({ k: 'line', w: 0.03, d: eye });
  it.push({ k: 'ink', d: 'M1.52 -0.48L1.58 -0.48L1.58 -0.28L1.52 -0.28Z' });
  it.push({ k: 'ink', d: 'M1.2 -0.5Q1.6 -0.75 2.05 -0.52Q1.6 -0.6 1.25 -0.42Z' });
  it.push({ k: 'ink', d: circle(Q(2.22, -0.18), 0.04) });
  it.push({ k: 'line', w: 0.05, d: skull });
  return it;
}
