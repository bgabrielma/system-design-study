/**
 * Vertical vs horizontal scaling (narrator am_michael, ~7 min). One continuous scene, read left to right:
 *   Buyers → (queue, later load balancer) → API servers → PostgreSQL, on one row the whole video.
 *   The bar panel under it always shows the requests per second that come in and that are completed.
 *   One full server → a bigger one and its three limits → A, B, C behind a load balancer → N + 1 → the database is full → why it is harder to copy
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Database, Inbox, Server, Shuffle, User, Users} from 'lucide-react';
import {D, FONT, makePoster, makeStage, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at0 = makeAt(WORDS as any);
/** phrase inside one line of the script */
const L = (id: string, phrase: string) => at0(phrase, a[id] - 0.08);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Icon = React.FC<any>;

/* every time comes from speech */
const T = {
  web: L('a1', 'website of'), shop: L('a1', 'The shop runs'), api: L('a1', 'API server,'), db: L('a1', 'database.'),
  n100: L('a2', '100 requests'), n5000: L('a2', "it's 5,000."), thr: L('a3', 'Throughput is'), comp: L('a3', 'completes'),
  c2000: L('a4', 'complete 2,000.'), test: L('a4', 'load test:'), send: L('a4', 'send more'), stops: L('a4', 'stops keeping'),
  arrive: L('a5', '5,000 arrive,'), q: L('a5', 'wait in'), fail: L('a5', 'or fail.'), lat: L('a6', 'Latency is'), took: L('a6', 'took 100'), secs: L('a6', 'can now wait'),
  find: L('b1', 'find out'), has: L('b2', 'has CPU,'), mem: L('b2', 'memory,'), disk: L('b2', 'disk,'), net: L('b2', 'and network.'), fills: L('b2', 'fills up'), bott: L('b2', "That's the bottleneck."),
  conns: L('b3', 'the number of'), cpu100: L('b4', 'CPU is'), room: L('b4', 'the database still'), isB: L('b4', 'the API server is'),
  bigger: L('c1', 'a bigger machine.'), vert: L('c1', "That's vertical"), cores: L('c2', 'three times'), up6: L('c2', 'up to 6,000'), only: L('c2', 'only if'),
  node: L('c3', 'Node, for'), thread: L('c3', 'one main thread.'), procs: L('c3', 'start more'), simple: L('c4', "that it's simple."),
  l1: L('c5', 'First, there'), list: L('c5', "On Amazon's"), k1: L('c5', 'has about'), ceil: L('c5', "it's a ceiling."),
  l2: L('c6', 'Second, the'), stop: L('c6', 'has to stop'), size: L('c6', 'change its'), offl: L('c6', 'the shop is'),
  l3: L('c7', "Third, it's"), dies: L('c7', 'it dies,'), spof: L('c7', "That's a single"),
  more: L('d1', 'more machines'), hor: L('d1', "That's horizontal"), sA: L('d2', 'A, B,'), sB: L('d2', 'B, and'), sC: L('d2', 'C, handle'), d6000: L('d2', 'up to 6,000'),
  choose: L('d3', 'something has'), lb: L('d3', 'the load balancer.'), one: L('d3', 'one address,'), pass: L('d3', 'it passes each'),
  rr: L('d4', 'round robin:'), rA: L('d4', 'First A,'), rB: L('d4', 'then B,'), rC: L('d4', 'then C,'), rA2: L('d4', 'then A again.'),
  same: L('d5', 'cost about'), busy: L('d5', 'B is busy'), turn: L('d5', 'it still gets'), lc: L('d6', 'least connections:'), pickL: L('d6', 'pick the server'), longer: L('d6', 'take much longer'),
  hc: L('d7', 'health checks.'), small: L('d7', 'sends a small'), again: L('d7', 'again and'), bd: L('d8', 'B dies.'), until: L('d8', 'Until the'), rf: L('d8', 'some requests'), after: L('d8', 'After that,'), open: L('d8', 'the shop is'),
  gain: L('d9', 'Know what'), gone: L('d9', 'the queue is'), but1: L('d9', 'But one'),
  many: L('e1', 'how many'), div: L('e1', '5,000 divided'), three: L('e1', 'So, three.'), down1: L('e2', 'B is down,'), four: L('e2', "That's 4,000"), spare: L('e3', 'add a spare.'), n1: L('e3', 'N plus one.'), nIs: L('e3', 'N is the'), plus: L('e3', 'plus one. So'), sD: L('e3', 'server D,'),
  down2: L('e4', 'with one down,'), h6: L('e4', 'handle 6,000.'), goes: L('e4', 'The sale goes'), price: L('e5', 'What about'), dbl: L('e5', 'double the size'), per: L('e5', 'per core,'),
  spare2: L('e6', 'the spare.'), second: L('e6', 'a second big'), bigS: L('e6', 'One big machine'), p12: L('e6', 'You pay for 12,000'), smS: L('e6', 'With small'), p8: L('e6', 'You pay for 8,000.'),
  once: L('f1', 'Two pieces'), lbx: L('f1', 'the load balancer.'), lbd: L('f1', 'it dies,'), nog: L('f1', 'four healthy'), two: L('f2', 'at least two.'), cloud: L('f2', 'Some cloud'), sep: L('f2', 'in at least'),
  dbx: L('f3', 'is the database.'), all4: L('f3', 'All four'), full: L('f4', 'at 100'), waitf: L('f4', 'just wait'), fifth: L('f4', 'Add a fifth,'), noone: L('f4', "doesn't sell"), opens: L('f4', 'It only opens'), moves: L('f5', 'moves the'), meas: L('f5', 'Measure again'),
  why2: L('g1', 'add a second'), copy: L('g2', 'easy to'), statel: L('g2', "it's stateless."), keeps: L('g2', 'it keeps'), statef: L('g3', 'is stateful.'), holds: L('g3', 'It holds'), twoC: L('g3', 'two copies,'), left1: L('g3', 'one ticket'), ana: L('g3', 'Ana buys'), ben: L('g3', 'Ben asks'), still1: L('g3', 'it still'),
  write: L('g4', 'every write'), hard: L('g4', "that's hard"), bigDb: L('g4', 'a bigger machine'), intv: L('h1', 'In an'), est: L('h1', 'estimate the'), one2: L('h1', 'what one'),
  h2: L('h2', 'scale out.'), h2n: L('h2', 'N plus'), h2l: L('h2', 'behind a'), cost2: L('h2', 'The cost'), h3: L('h3', 'scale up'), cost3: L('h3', 'The cost'), stand: L('h3', 'a standby:'),
  comb: L('h4', 'combine them:'), eachB: L('h4', 'each one'), giants: L('h4', "don't go"), l2o: L('h4', 'one of two,'), half: L('h4', 'half your'), l10: L('h4', 'one of ten,'), tenth: L('h4', "it's a tenth."),
  sum: L('i1', 'In one'), up: L('i2', 'scale up'), out: L('i2', 'scale out'), surv: L('i2', 'to survive'), next: L('i2', 'and then look'), brk: L('i3', 'break something'), log: L('i3', 'Ana logs'), nreq: L('i3', 'her next'), knows: L('i3', "B doesn't"),
};

/* ── local pieces ── */
type Pt = [number, number];
type PSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
/** Wire along a polyline, with signals that fill and drain along it. */
const Path: React.FC<{pts: Pt[]; draw: number; sigs?: PSig[]; dim?: number; bare?: boolean}> = ({pts, draw, sigs = [], dim = 0, bare}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])); const tot = seg.reduce((x, y) => x + y, 0);
  const cut = (f0: number, f1: number) => { const o: Pt[] = []; let d = 0; const s = f0 * tot, e = f1 * tot;
    const P = (x: number): Pt => { let r = 0; for (let i = 0; i < seg.length; i++) { if (x <= r + seg[i] || i === seg.length - 1) { const q = seg[i] < 0.01 ? 0 : (x - r) / seg[i]; return [mix(pts[i][0], pts[i + 1][0], q), mix(pts[i][1], pts[i + 1][1], q)]; } r += seg[i]; } return pts[0]; };
    o.push(P(s)); seg.forEach((l, i) => { d += l; if (d > s && d < e && i < seg.length - 1) o.push(pts[i + 1]); }); o.push(P(e)); return o.map((p) => p.join(',')).join(' '); };
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - 0.65 * dim}} width={W} height={1080}>
    {!bare && <polyline points={cut(0, draw)} fill="none" stroke={G.g4} strokeWidth={2} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.9, lim = g.stop ?? 1; if (t < g.at || t > g.at + d * 1.6 + 0.3) return null;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.4) / d)));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h];
      return <polyline key={i} points={cut(f0, f1)} fill="none" stroke={g.c} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />;
    })}
  </svg>;
};
const Ic: React.FC<{steps: [number, Icon][]; s: number; c?: string}> = ({steps, s, c = G.g1}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const p = j > 0 ? k(steps[j][0], 0.44) : 1; const I = p < 0.5 ? steps[j - 1][1] : steps[j][1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${Math.abs(1 - 2 * p)})`}}><I size={s} color={c} strokeWidth={1.7} style={{display: 'block'}} /></div>;
};
/** Roll aligned to the left: a long label that leaves never hangs out of the panel. */
const LRoll: React.FC<{steps: Steps; size: number; color?: string}> = ({steps, size, color = G.g1}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const [tj, cur] = steps[j]; const prev = j > 0 ? steps[j - 1][1] : '';
  const layer = (s: string, isNew: boolean) => <span style={{position: 'absolute', left: 0, top: 0, whiteSpace: 'pre'}}>{[...s].map((c, i) => {
    const p = j === 0 ? 1 : k(tj + i * 0.03, 0.35); return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(isNew ? 1 - p : -p) * 0.7}em)`, opacity: isNew ? p : 1 - p, filter: `blur(${(isNew ? 1 - p : p) * 4}px)`}}>{c}</span>; })}</span>;
  return <span style={{display: 'inline-block', position: 'relative', width: 1, height: '1em', overflow: 'visible', fontFamily: FONT, fontWeight: 600, fontSize: size, color, letterSpacing: '0.02em', lineHeight: 1}}>
    {prev && t < tj + 0.35 + prev.length * 0.03 && layer(prev, false)}{layer(cur, true)}</span>;
};
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
const N = (x: number) => Math.round(x).toLocaleString('en-US');
const per = (x: number) => `${N(x)}/s`;
const every = (t0: number, t1: number, step: number) => Array.from({length: Math.max(0, Math.floor((t1 - t0) / step) + 1)}, (_, i) => t0 + i * step);

/* ── requests per second: in, capacity of the API servers, completed ── */
const IN: [number, number][] = [[T.n100 - 0.3, 0], [T.n100 + 0.2, 100], [T.n5000 - 0.4, 100], [T.n5000 + 0.6, 5000], [T.test - 0.2, 5000], [T.test + 0.4, 500], [T.send, 500], [T.stops + 0.4, 3000], [T.arrive - 0.4, 3000], [T.arrive + 0.2, 5000]];
const CAP: [number, number][] = [[T.c2000 - 0.3, 0], [T.c2000 + 0.3, 2000], [T.up6 - 0.2, 2000], [T.up6 + 0.6, 6000], [T.stop, 6000], [T.stop + 0.4, 0], [T.l3 - 0.2, 0], [T.l3 + 0.4, 6000], [T.dies, 6000], [T.dies + 0.4, 0], [T.more - 0.4, 0], [T.more + 0.2, 2000],
  [T.d6000 - 0.3, 2000], [T.d6000 + 0.5, 6000], [T.bd + 0.1, 6000], [T.bd + 0.6, 4000], [T.gain - 0.4, 4000], [T.gain + 0.2, 6000], [T.down1, 6000], [T.down1 + 0.5, 4000], [T.spare - 0.2, 4000], [T.spare + 0.4, 6000], [T.sD, 6000], [T.sD + 0.5, 8000], [T.down2, 8000], [T.down2 + 0.5, 6000], [T.price - 0.3, 6000], [T.price + 0.3, 8000],
  [T.fifth + 0.3, 8000], [T.fifth + 0.9, 10000], [T.why2 - 0.9, 10000], [T.why2 - 0.3, 8000], [T.up - 0.1, 8000], [T.up + 0.6, 6000], [T.out, 6000], [T.out + 0.8, 8000], [T.surv, 8000], [T.surv + 0.5, 6000], [T.next, 6000], [T.next + 0.5, 8000]];
/** the database lets fewer through while it is full; no load balancer means nothing gets through */
const LIM: [number, number][] = [[T.up6, 2000], [T.procs + 0.1, 2000], [T.procs + 1.0, 99999], [T.more - 0.3, 99999], [T.more, 2000], [T.pass, 2000], [T.pass + 0.8, 5000], [T.lbd, 5000], [T.lbd + 0.4, 0], [T.two + 0.2, 0], [T.two + 0.9, 5000], [T.full - 0.2, 5000], [T.full + 0.6, 3000], [T.why2 - 0.6, 3000], [T.why2, 5000]];

/* ── geometry shared by wires and boxes ── */
const CY = 480;

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const on = (u: number, v: number, d = 0.5) => X([[u, 0], [u + d, 1]]) * (1 - X([[v, 0], [v + d, 1]]));

  const inR = X(IN), cap = X(CAP), done = Math.min(inR, cap, X(LIM));

  /* ── phases ── */
  const wide = Math.max(on(T.q - 0.5, T.simple - 0.5, 0.7), X([[T.lb - 0.9, 0], [T.lb - 0.1, 1]]));           // room for a middle box
  const qP = on(T.q - 0.2, T.procs + 0.5, 0.6);
  const lbP = X([[T.lb - 0.4, 0], [T.lb + 0.3, 1]]);
  const lb2 = X([[T.two - 0.4, 0], [T.two + 0.3, 1]]) * (1 - X([[T.intv - 0.6, 0], [T.intv, 1]])) + X([[T.h2l - 0.2, 0], [T.h2l + 0.5, 1]]) * (1 - X([[T.comb - 0.5, 0], [T.comb + 0.1, 1]]));
  const db2 = Math.max(on(T.why2 - 0.1, T.bigDb - 0.5, 0.7), on(T.stand - 0.3, T.comb - 0.2, 0.6));
  const one = X([[T.up - 0.2, 0], [T.up + 0.6, 1]]) * (1 - X([[T.out - 0.1, 0], [T.out + 0.7, 1]]));             // back to one machine in the summary
  const pres = [1, on(T.more - 0.1, END + 9, 0.6) * (1 - one), on(T.more + 0.4, END + 9, 0.6) * (1 - one), on(T.spare - 0.1, END + 9, 0.6) * (1 - one), on(T.fifth - 0.1, T.why2 - 0.9, 0.6)];
  const n = pres.reduce((x, y) => x + y, 0);
  const pitch = kf(n, [[1, 190], [3, 190], [4, 156], [5, 128]]), sh = kf(n, [[1, 100], [3, 100], [4, 92], [5, 70]]);

  /* ── server A as one big box ── */
  const resR = [T.has, T.mem, T.disk, T.net].map((x, i) => on(x - 0.35, T.bigger - 0.5 + i * 0.05, 0.35));
  const coreRows = Math.max(0, X([[T.bigger - 0.1, 0], [T.bigger + 0.3, 1], [T.cores - 0.1, 1], [T.cores + 0.7, 3], [T.l1, 3], [T.list, 5], [T.k1 + 0.6, 8], [T.l2 - 0.4, 8], [T.l2 + 0.4, 3], [T.size - 0.2, 3], [T.size + 0.6, 5], [T.l3 + 0.2, 5], [T.l3 + 0.8, 3], [T.more - 0.7, 3], [T.more - 0.1, 0]]) + 3 * one);
  const bodyH = resR.reduce((x, y) => x + y, 0) * 44 + coreRows * 56, bodyP = Math.min(1, bodyH / 44);
  const cw = 380;

  /* ── columns ── */
  const inB = k(0.25, 0.6), inS = k(T.api - 0.4, 0.6), inD = k(T.db - 0.25, 0.6);
  const midP = Math.max(k(T.api - 0.6, 0.7) * 0, 0);
  const start = X([[T.api - 0.9, 0], [T.api - 0.1, 1]]), start2 = X([[T.db - 0.8, 0], [T.db, 1]]);
  const BR: Obj = {x: mix(mix(mix(960, 620, start), 400, start2), 285, wide) + midP, y: CY, w: 300 * mix(0.7, 1, inB), h: 132 * mix(0.7, 1, inB), o: inB};
  const sx = mix(mix(1300, 960, start2), 1165, wide);
  const DB: Obj = {x: mix(1520, 1630, wide), y: 0, w: 310, h: 132, o: inD};
  const connP = Math.max(on(T.conns - 0.3, T.bigger - 0.4), on(T.fifth - 0.5, T.why2 - 0.9));
  const dbBig = Math.max(on(T.bigDb - 0.1, T.intv - 0.4), on(T.h3 - 0.1, T.comb - 0.3));
  const DB_H = 132 + 50 * connP + 110 * dbBig * (1 - 0.45 * db2);
  DB.h = DB_H * mix(0.7, 1, inD); DB.w = 310 * mix(0.7, 1, inD); DB.y = CY - 135 * db2 - 20 * db2 * dbBig;
  const D2: Obj = {x: DB.x, y: CY + 135 * db2 + 10 * db2 * dbBig, w: mix(296, 310, db2), h: mix(118, 132, db2), o: db2 > 0.01 ? 1 : 0};
  const SV: Obj[] = pres.map((p, i) => { const idx = pres.slice(0, i + 1).reduce((x, y) => x + y, 0) - 1; const born = i === 0 ? 1 : p;
    const grow = i < 4 ? on(T.eachB - 0.1, T.giants) : 0;
    return {x: sx, y: CY + (idx - (n - 1) / 2) * pitch, w: (i === 0 ? cw * mix(0.7, 1, inS) : mix(cw - 14, cw, born)) + 34 * grow, h: (i === 0 ? (sh + bodyH + 20 * bodyP) * mix(0.7, 1, inS) : mix(sh - 10, sh, born)) + 4 * grow, o: i === 0 ? inS : p > 0.01 ? 1 : 0}; });
  const s0 = SV[0];
  const Q: Obj = {x: mix(sx, 725, qP), y: CY, w: mix(280, 320, qP), h: mix(90, 262, qP), o: qP > 0.01 ? 1 : 0};
  const lbs = [CY - 110 * lb2, CY + 110 * lb2];
  const LB: Obj = {x: mix(BR.x, 725, lbP), y: lbs[0], w: mix(286, 320, lbP), h: mix(112, 124, lbP), o: lbP > 0.01 ? 1 : 0};
  const LB2: Obj = {x: LB.x, y: lbs[1], w: mix(306, 320, Math.min(1, lb2)), h: mix(112, 124, Math.min(1, lb2)), o: lb2 > 0.01 ? 1 : 0};

  /* ── what is down ── */
  const stopP = on(T.stop, T.l3 - 0.3), dieP = on(T.dies, T.more - 0.4);
  const bDown = Math.max(on(T.bd, T.gain - 0.4), on(T.down1, T.spare - 0.3), on(T.down2, T.price - 0.4), on(T.surv, T.next + 0.1));
  const lbDown = on(T.lbd, T.cloud);
  const a0Down = Math.max(stopP, dieP);

  /* ── wires ── */
  const br = BR.x + BR.w / 2, sl = (i: number) => SV[i].x - SV[i].w / 2, sr = (i: number) => SV[i].x + SV[i].w / 2, dl = DB.x - DB.w / 2;
  const bus1 = mix((br + sl(0)) / 2 - 20, 500, wide), bus2 = mix((br + sl(0)) / 2, 930, wide), bus3 = (sr(0) + dl) / 2;
  const pIn = (i: number, l: 0 | 1 = 0): Pt[] => [[br, CY], [bus1, CY], [bus1, lbs[l] ], [bus2, lbs[l]], [bus2, SV[i].y], [sl(i), SV[i].y]];
  const pOut = (i: number, d: 0 | 1 = 0): Pt[] => { const y = d ? D2.y : DB.y; return [[sr(i), SV[i].y], [bus3, SV[i].y], [bus3, y], [dl, y]]; };
  const pLb = (l: 0 | 1): Pt[] => [[br, CY], [bus1, CY], [bus1, lbs[l]], [LB.x - LB.w / 2, lbs[l]]];
  const wA = X([[T.api - 0.1, 0], [T.api + 0.4, 1]]), wD = X([[T.db, 0], [T.db + 0.4, 1]]);
  const wB = X([[T.pass - 0.2, 0], [T.pass + 0.2, 1]]);
  const cutB = Math.max(on(T.after - 0.4, T.gain - 0.2, 0.4), on(T.down1 + 0.3, T.spare - 0.2, 0.4), on(T.down2 + 0.3, T.price - 0.3, 0.4), on(T.surv + 0.3, T.next + 0.2, 0.4));
  const wire = [wA, wB * (1 - cutB) * X([[T.up - 0.3, 1], [T.up, 0], [T.out + 0.6, 0], [T.out + 0.9, 1]]), wB * X([[T.up - 0.3, 1], [T.up, 0], [T.out + 0.6, 0], [T.out + 0.9, 1]]),
    X([[T.sD + 0.2, 0], [T.sD + 0.6, 1]]) * X([[T.up - 0.3, 1], [T.up, 0], [T.out + 0.6, 0], [T.out + 0.9, 1]]), on(T.fifth + 0.5, T.why2 - 1.1, 0.4)];

  /* ── labels ── */
  const lat = X([[T.took + 0.2, 0.1], [T.secs + 0.2, 0.1], [T.secs + 2.6, 3]]);
  const bName: Steps = [[0, 'Ana'], [T.n100 - 0.2, 'Buyers'], [T.test, 'Load test'], [T.arrive - 0.2, 'Buyers'], [T.ana - 0.2, 'Ana'], [T.ben - 0.2, 'Ben'], [T.write, 'Buyers'], [T.log - 0.3, 'Ana']];
  const bSub: Steps = [[0, 'Online'], [T.web, 'On the website'], [T.n100, `${per(inR)} in`], [T.lat + 0.2, `Latency ${lat < 0.95 ? `${Math.round(lat * 10) * 100} ms` : `${lat.toFixed(1)} s`}`], [T.find, `${per(inR)} in`], [T.but1, 'Latency 100 ms'], [T.many, `${per(inR)} in`], [T.ana - 0.2, 'Buys the ticket'], [T.ben - 0.2, 'Asks next'], [T.write + 0.1, `${per(inR)} in`], [T.log - 0.3, 'Logs in'], [T.nreq, 'Next request']];
  const lbSub: Steps = [[0, 'Chooses a server'], [T.one, 'One address'], [T.rr, 'Round robin'], [T.lc, 'Least connections'], [T.hc, 'Health checks'], [T.many, 'One address'], [T.lbd, 'Down'], [T.cloud, 'Online'], [T.sep, 'Location 1'], [T.dbx, 'Online']];
  const lb2Sub: Steps = [[0, 'Takes over'], [T.sep + 0.2, 'Location 2'], [T.dbx, 'Online'], [T.h2l - 0.4, 'The spare']];
  const dbSub: Steps = [[0, 'Database'], [T.room, 'Has room'], [T.bigger, 'Database'], [T.all4, 'Shared by all four'], [T.full, 'CPU 100%'], [T.why2 - 0.6, 'Database'], [T.holds, 'Holds the data'], [T.left1, '1 ticket left'], [T.ana + 1.4, '0 tickets left'], [T.bigDb - 0.2, 'Bigger machine'], [T.intv, 'Database'], [T.h3, 'Bigger machine'], [T.comb, 'Database'], [T.next + 0.2, 'Full next?'], [T.brk, 'Database']];
  const db2Sub: Steps = [[0, 'Second copy'], [T.left1 + 0.1, '1 ticket left'], [T.write + 1.0, '0 tickets left'], [T.stand - 0.5, 'Can take over']];
  const run: string = '2,000/s';
  const sName = (i: number): Steps => i === 0 ? [[0, 'API server'], [T.sA - 0.1, 'Server A']] : i === 1 ? [[0, 'API server'], [T.sB, 'Server B']] : i === 2 ? [[0, 'API server'], [T.sC, 'Server C']] : i === 3 ? [[0, 'Spare'], [T.sD, 'Server D']] : [[0, 'Server E']];
  const mid = (x: Steps): Steps => x.filter(([z]) => z >= 0).sort((p, q) => p[0] - q[0]);
  const info: Steps[] = [
    mid([[0, 'Online'], [T.c2000, run], [T.cpu100, 'CPU 100%'], [T.bigger, 'Bigger'], [T.thread, '1 thread'], [T.procs, '12 processes'], [T.simple, 'One server'], [T.k1, '1,000 cores'], [T.l2, 'Resize'], [T.stop, 'Stopped'], [T.offl, 'Offline'], [T.l3 - 0.2, 'Online'], [T.dies, 'Down'], [T.more - 0.3, run], [T.rA, 'Request 1'], [T.rA2, 'Request 4'], [T.same, 'Idle'], [T.pickL, '2 active'], [T.hc, 'Online'], [T.small + 0.7, 'Healthy'], [T.gain, 'Online'], [T.three, run], [T.price, run], [T.nog, 'No traffic'], [T.two + 0.5, run], [T.waitf, 'Waiting'], [T.moves, 'Has room'], [T.why2, 'Online'], [T.keeps, 'Keeps nothing'], [T.statef, 'Online'], [T.intv, 'CPU?'], [T.one2, run], [T.eachB, 'Bigger'], [T.giants, run], [T.up, 'Bigger'], [T.out, run], [T.brk, 'Online'], [T.log + 0.9, 'Knows Ana']]),
    mid([[0, run], [T.rB, 'Request 2'], [T.rA2 + 1.1, 'Request 5'], [T.same, 'Idle'], [T.busy, 'Slow reports'], [T.pickL + 0.1, '5 active'], [T.hc, 'Online'], [T.small + 0.9, 'Healthy'], [T.bd, 'Down'], [T.gain - 0.3, 'Online'], [T.three + 0.1, run], [T.down1, 'Down'], [T.spare - 0.2, run], [T.down2, 'Down'], [T.price - 0.3, run], [T.nog + 0.1, 'No traffic'], [T.two + 0.6, run], [T.waitf + 0.1, 'Waiting'], [T.moves + 0.1, 'Has room'], [T.why2, 'Online'], [T.keeps + 0.1, 'Keeps nothing'], [T.statef, 'Online'], [T.intv + 0.1, 'CPU?'], [T.one2 + 0.1, run], [T.eachB, 'Bigger'], [T.giants, run], [T.surv, 'Down'], [T.next + 0.1, run], [T.brk, 'Online'], [T.knows, 'Who is Ana?']]),
    mid([[0, run], [T.rC, 'Request 3'], [T.rA2 + 2.0, 'Request 6'], [T.same, 'Idle'], [T.pickL + 0.2, '3 active'], [T.hc, 'Online'], [T.small + 1.1, 'Healthy'], [T.gain, 'Online'], [T.three + 0.2, run], [T.nog + 0.2, 'No traffic'], [T.two + 0.7, run], [T.waitf + 0.2, 'Waiting'], [T.moves + 0.2, 'Has room'], [T.why2, 'Online'], [T.keeps + 0.2, 'Keeps nothing'], [T.statef, 'Online'], [T.intv + 0.2, 'CPU?'], [T.one2 + 0.2, run], [T.eachB, 'Bigger'], [T.giants, run], [T.brk, 'Online']]),
    mid([[0, 'N + 1'], [T.sD + 0.3, run], [T.nog + 0.3, 'No traffic'], [T.two + 0.8, run], [T.waitf + 0.3, 'Waiting'], [T.moves + 0.3, 'Has room'], [T.why2, 'Online'], [T.keeps + 0.3, 'Keeps nothing'], [T.statef, 'Online'], [T.intv + 0.3, 'CPU?'], [T.one2 + 0.3, run], [T.eachB, 'Bigger'], [T.giants, run], [T.brk, 'Online']]),
    [[0, 'Waiting'], [T.moves + 0.4, 'Has room']],
  ];
  const title: Steps = [[T.n5000 - 0.2, 'Sale day'], [T.thr, 'Throughput: completed per second'], [T.test - 0.1, 'Load test'], [T.arrive, 'More in than out'], [T.lat, 'Latency: the time of one request'], [T.find, 'What is full?'], [T.bott, 'The bottleneck'], [T.vert, 'Vertical: scale up'], [T.node, 'One process, one main thread'], [T.simple, 'Simple: still one server'], [T.l1, 'Limit 1: the largest machine'], [T.l2, 'Limit 2: the resize'], [T.l3, 'Limit 3: still one machine'], [T.spof, 'A single point of failure'],
    [T.hor, 'Horizontal: scale out'], [T.choose, 'Who chooses the server?'], [T.lb, 'The load balancer'], [T.rr, 'Round robin: in turn'], [T.lc, 'The fewest active connections'], [T.hc, 'Health checks'], [T.bd, 'B dies'], [T.after, 'Only healthy servers'], [T.gain, 'More at once, not faster'], [T.many, 'How many servers?'], [T.div, '5,000 / 2,000 = 2.5'], [T.three, 'Three carry the peak'], [T.down1, 'One down: not enough'], [T.n1, 'N + 1'], [T.sD, 'N + 1 = 4 servers'], [T.down2, 'One down: still enough'],
    [T.price, 'What about the price?'], [T.per, 'The same price per core'], [T.spare2, 'The spare makes the difference'], [T.once, 'What still exists only once?'], [T.two, 'At least two load balancers'], [T.dbx, 'One database for all'], [T.full, 'The database is full'], [T.fifth, 'A fifth server does not help'], [T.moves, 'The bottleneck moved'], [T.meas, 'Measure again'], [T.why2, 'A second database?'], [T.statel, 'Stateless'], [T.statef, 'Stateful'], [T.still1, 'The copies disagree'], [T.write, 'Every write to every copy'], [T.bigDb, 'Often scaled up first'],
    [T.intv, 'In an interview'], [T.est, 'Estimate the peak'], [T.h2, 'API servers: scale out'], [T.cost2, 'Cost: more pieces to run'], [T.h3, 'Database: scale up first'], [T.cost3, 'Cost: a ceiling, one machine'], [T.stand, 'Add a standby'], [T.comb, 'Combine both'], [T.giants, 'Not two giants'], [T.sum - 0.1, 'In one sentence'], [T.up, 'Scale up, while one is enough'], [T.out, 'Scale out, to grow further'], [T.surv, 'Scale out, to survive a failure'], [T.next, 'Then the next bottleneck'], [T.brk, 'What breaks next: logins']];

  /* ── signals ── */
  const flash = (l: PSig[], c?: string) => 0.7 * Math.max(0, ...l.filter((s) => !s.back && (!c || s.c === c)).map((s) => env(t, s.at + (s.d ?? 0.9) * 0.8, s.at + (s.d ?? 0.9) + 0.3)));

  /* ── light ── */
  Object.assign(BR, max2([[env(t, 0.9, T.api - 0.6) * (0.45 + 0.25 * Math.sin(t * 3)), BLUE], [env(t, T.n5000, T.n5000 + 1.2), SAND], [env(t, T.secs, T.secs + 2.6), RED], [env(t, T.took, T.took + 1), BLUE], [env(t, T.ana, T.ana + 1), BLUE], [env(t, T.ben, T.ben + 1), BLUE], [env(t, T.log, T.nreq + 1), BLUE]]));
  Object.assign(Q, max2([[env(t, T.q, T.fail), SAND], [env(t, T.fail - 0.1, T.fail + 0.9), RED], [env(t, T.secs + 0.8, T.secs + 2.6), RED]]));
  Object.assign(s0, max2([[flash(IN_S[0]), BLUE], [flash(IN_S[0], RED) * 1.3, RED], [a0Down * (0.8 + 0.2 * Math.sin(t * 3)), RED], [env(t, T.c2000, T.c2000 + 0.9), SAND], [env(t, T.stops, T.stops + 1), RED], [env(t, T.fills, T.bott + 1), RED], [env(t, T.cpu100, T.isB + 1.4), RED], [env(t, T.bigger, T.vert + 1.4), SAND], [env(t, T.simple, T.simple + 1.2), GREEN], [env(t, T.ceil - 0.2, T.ceil + 1.0), RED], [env(t, T.rA, T.rA + 0.7), BLUE], [env(t, T.pickL + 0.6, T.longer), GREEN], [env(t, T.up, T.out - 0.2), SAND], [env(t, T.log + 0.8, T.nreq + 0.6), GREEN]]));
  [1, 2, 3, 4].forEach((i) => Object.assign(SV[i], max2([[flash(IN_S[i]), BLUE], [i === 1 ? bDown : 0, RED], [i < 3 ? env(t, T.more + 0.3 * i, T.hor + 1.2) : 0, SAND], [i === 1 ? env(t, T.busy, T.lc) : 0, RED], [i === 3 ? env(t, T.spare, T.n1 + 0.8) : 0, SAND], [i === 3 ? env(t, T.sD, T.sD + 1.2) : 0, SAND], [i === 4 ? env(t, T.fifth, T.noone + 1.2) : 0, SAND], [i === 1 ? env(t, T.knows, END + 9) : 0, RED]])));
  SV.forEach((s, i) => { if (i < 4) { const h = max2([[s.hot ?? 0, s.hc ?? SAND], [i < 3 ? env(t, T.nIs + 0.15 * i, T.nIs + 2.0) : 0, BLUE], [env(t, T.small + 0.6 + 0.2 * i, T.again + 0.6) * (i < 3 ? 1 : 0), GREEN], [env(t, T.statel, T.statef - 0.3), GREEN], [env(t, T.h2 + 0.1 * i, T.h2n + 1), GREEN], [env(t, T.eachB, T.giants), SAND], [n > 3.9 && i !== 1 ? env(t, T.h6, T.goes + 1) : 0, GREEN]]); Object.assign(s, h); } });
  Object.assign(LB, max2([[lbDown, RED], [env(t, T.lb, T.pass), SAND], [env(t, T.rr, T.rA), SAND], [env(t, T.lc, T.pickL + 0.6), SAND], [env(t, T.hc, T.small + 0.6), GREEN], [env(t, T.lbx, T.lbd), SAND], [env(t, T.sep, T.sep + 1.4), SAND], [env(t, T.h2l, T.h2l + 1.2), GREEN]]));
  Object.assign(LB2, max2([[env(t, T.two, T.cloud), GREEN], [env(t, T.sep + 0.2, T.sep + 1.6), SAND], [env(t, T.h2l + 0.2, T.h2l + 1.4), GREEN]]));
  Object.assign(DB, max2([[flash(OUT_S.flat()) * 0.7, BLUE], [env(t, T.db, T.db + 0.8), SAND], [env(t, T.conns, T.conns + 1.2), SAND], [env(t, T.room, T.isB - 0.2), GREEN], [env(t, T.dbx, T.all4 + 1.4), SAND], [env(t, T.full, T.why2 - 0.9), RED], [env(t, T.statef, T.holds + 1), SAND], [env(t, T.ana + 1.3, T.ben), GREEN], [env(t, T.write, T.write + 1), BLUE], [env(t, T.bigDb, T.bigDb + 1.6), SAND], [env(t, T.h3, T.cost3 + 1), SAND], [env(t, T.next, T.brk - 0.4), RED]]));
  Object.assign(D2, max2([[env(t, T.why2, T.why2 + 1.2), SAND], [env(t, T.still1, T.write - 0.2), RED], [env(t, T.write + 0.8, T.hard + 1), GREEN], [env(t, T.stand, T.stand + 1.6), GREEN]]));

  /* ── bars ── */
  const priceP = on(T.dbl - 0.5, T.once - 0.6, 0.6), combP = on(T.giants - 0.3, T.sum - 0.6, 0.6), segP = Math.max(priceP, combP);
  const dimP = Math.max(priceP, combP) * 0.85;
  const rowIn = X([[T.n100 - 0.4, 0], [T.n100 + 0.1, 1]]), row2 = X([[T.comp - 0.5, 0], [T.comp, 1]]) * (1 - on(T.bigS - 0.5, T.smS - 0.3, 0.4)) * (1 - on(T.giants - 0.5, T.l10 - 1.3, 0.4)); // the second row waits for its word
  const PH = 24 + 46 * rowIn + 46 * row2;
  const PN: Obj = {x: 960, y: 902, w: 1650 * mix(0.7, 1, rowIn), h: PH, o: rowIn};
  Object.assign(PN, max2([[env(t, T.thr, T.thr + 1.4), SAND], [segP * 0.6, SAND]]));
  const u = 1080 / X([[T.spare - 0.8, 8000], [T.spare, 13500]]);
  const seg1 = [X([[T.dbl - 0.3, 0], [T.dbl + 0.3, 3000], [T.bigS - 0.3, 3000], [T.bigS + 0.4, 6000]]), X([[T.second - 0.1, 0], [T.second + 0.6, 6000]])];
  const seg2 = Array.from({length: 10}, (_, i) => { const big = i === 0 ? X([[T.dbl + 0.3, 0], [T.dbl + 1.0, 6000], [T.bigS - 0.5, 6000], [T.bigS - 0.1, 0]]) : 0;
    const sm = i < 4 ? X([[T.smS + 0.15 * i, 0], [T.smS + 0.15 * i + 0.5, 2000], [T.comb, 2000], [T.comb + 0.4, 0]]) : 0; const ten = X([[T.l10 - 1.2 + 0.06 * i, 0], [T.l10 - 0.7 + 0.06 * i, 1200]]);
    return Math.max(big, sm, ten); });
  const dead1 = env(t, T.l2o, END + 9), dead2 = env(t, T.l10, END + 9);
  const segRow = (ws: number[], spare: number, dead: number) => <div style={{position: 'absolute', left: 0, top: 5, display: 'flex', gap: 6, height: 25, transform: segP > 0.999 ? undefined : `scaleY(${segP})`}}>
    {ws.map((w, i) => w * u < 8 ? null : <div key={i} style={{width: w * u - 6, height: 25, boxSizing: 'border-box', borderRadius: 4, background: `color-mix(in srgb, ${RED} ${Math.round(100 * (i === ws.length - 1 ? dead : 0))}%, ${priceP > 0.02 && i === spare ? SAND : BLUE})`, opacity: 0.85}} />)}</div>;
  const bar = (v: number, c: string, track?: number) => <div style={{position: 'absolute', left: 0, top: 5, height: 25, transform: segP < 0.001 ? undefined : `scaleY(${1 - segP})`}}>
    {/* the track starts under the end of the bar: two edges on the same line would shimmer */}
    {track !== undefined && track * u > 6 && track * u > v * u + 2 && <div style={{position: 'absolute', left: v * u > 3 ? Math.max(0, v * u - 8) : 0, top: 0, width: track * u - (v * u > 3 ? Math.max(0, v * u - 8) : 0), height: 25, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid ${G.g3}`, background: G.g5}} />}
    {v * u > 3 && <div style={{position: 'absolute', left: 0, top: 0, width: v * u, height: 25, borderRadius: 4, background: c}} />}
    {track !== undefined && track > 60 && <div style={{position: 'absolute', left: track * u + 16, top: -4, whiteSpace: 'pre', fontFamily: FONT, fontWeight: 500, fontSize: 24, color: G.g2}}>{`Capacity ${per(track)}`}</div>}
  </div>;
  const short = done < inR - 40;
  const lab = (p: number, steps: Steps, body: React.ReactNode, val: Steps, c: string) => <div style={{height: 46 * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: p < 0.99 ? 'hidden' : 'visible', display: 'flex', alignItems: 'center', gap: 20}}>
    <div style={{width: 230, display: 'flex', justifyContent: 'flex-start'}}><LRoll size={28} steps={steps} color={G.g1} /></div>
    <div style={{width: 1080, height: 38, position: 'relative'}}>{body}</div>
    <div style={{width: 210, display: 'flex', justifyContent: 'flex-end'}}><Roll size={30} steps={val} color={c} /></div></div>;

  /* ── server content ── */
  const res: [string, number][] = [['CPU', X([[T.fills - 0.2, 0.55], [T.fills + 0.7, 1]])], ['Memory', 0.42], ['Disk', 0.25], ['Network', 0.33]];
  const litCores = X([[T.procs, 4], [T.procs + 1.2, 12]]);
  const core = (i: number) => { if (a0Down > 0.5) return G.g4; if (t > T.sum) return BLUE; if (t > T.l1 - 0.2) return BLUE; if (i === 0 && t > T.thread - 0.1 && t < T.procs - 0.1) return SAND; return i < litCores ? BLUE : G.g4; };
  const srv = (i: number) => (SV[i].o ?? 0) > 0 && <Box key={i} s={SV[i]} name={`S${i}`} dim={dimP}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: i === 0 ? k(T.api - 0.1, 0.3) : Math.max(0, (pres[i] - 0.7) / 0.3)}}>
      <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 10}}><Server size={28} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />
        <div style={{width: 154, display: 'flex', justifyContent: 'center'}}><Roll size={28} steps={sName(i)} /></div>
        <div style={{width: 148, height: 42, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid ${G.g4}`, background: G.g5, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Roll size={20} steps={info[i]} color={G.g1} /></div></div>
      {i === 0 && <>
        <div style={{height: 10 * bodyP}} />
        {res.map(([l, v], j) => <div key={l} style={{height: 44 * resR[j], opacity: Math.max(0, (resR[j] - 0.7) / 0.3), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14}}>
          <span style={{width: 116, fontFamily: FONT, fontWeight: 500, fontSize: 24, color: G.g1}}>{l}</span>
          <div style={{width: 190, height: 20, borderRadius: 4, background: G.g5, border: `1.5px solid ${G.g4}`, boxSizing: 'border-box', overflow: 'hidden'}}><div style={{width: `${100 * Math.min(1, v + (v < 0.99 ? 0.03 * Math.sin(t * 2 + j) : 0))}%`, height: '100%', background: v > 0.97 ? RED : BLUE}} /></div></div>)}
        {Array.from({length: Math.ceil(coreRows - 0.02)}, (_, q) => { const p = Math.min(1, coreRows - q); return <div key={`r${q}`} style={{height: 56 * p, opacity: Math.max(0, (p - 0.75) / 0.25), display: 'flex', alignItems: 'center', gap: 14}}>
          {[0, 1, 2, 3].map((c) => { const j = 4 * q + c; return <div key={j} style={{width: 42, height: 42, flexShrink: 0, borderRadius: 4, boxSizing: 'border-box', border: `1.5px solid ${core(j)}`, background: `color-mix(in srgb, ${core(j)} ${a0Down > 0.5 ? 8 : Math.round(38 + 14 * Math.sin(t * 3 + j * 1.7))}%, ${G.g6})`}} />; })}
        </div>; })}
        </>}
    </div></Box>;

  /* ── queue tiles: they pile up while more comes in than goes out ── */
  const tiles = Math.round(X([[T.q + 0.3, 0], [T.fail + 0.4, 9], [T.secs, 13], [T.secs + 2.4, 21], [T.procs + 0.1, 21], [T.procs + 0.9, 0]]));
  const cap0 = k(T.n5000 - 0.2, 0.4);
  const small = (o: Obj, icon: React.ReactNode, name: Steps, sub: Steps, size: number, vis: number, extra?: React.ReactNode, key?: string, dim = 0) => (o.o ?? 0) > 0 && <Box key={key} s={o} name={key} dim={dim}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: vis}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 16}}>{icon}<Roll size={size} steps={name} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Roll size={26} steps={sub} color={G.g2} /></div>{extra}
    </div></Box>;
  /** black plate: a dimmed box must not show the wire behind it */
  const under = (o: Obj) => (o.o ?? 0) > 0 && <div style={{position: 'absolute', left: o.x - o.w / 2, top: o.y - o.h / 2, width: o.w, height: o.h, borderRadius: 6, background: '#000'}} />;
  const ic = (I: Icon) => <I size={32} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />;
  const conn = X([[T.conns, 0.2], [T.conns + 1, 0.6], [T.bigger, 0.6], [T.fifth, 0.8], [T.opens, 0.8], [T.opens + 1.2, 1]]);

  return (<AbsoluteFill>
    {/* wires, under every box */}
    {[4, 3, 2, 1, 0].map((i) => <React.Fragment key={i}>
      <Path pts={pIn(i)} draw={wire[i] * (1 - lbDown)} sigs={lb2 > 0.5 && t < T.cloud ? [] : IN_S[i]} dim={dimP} />
      {lb2 > 0.02 && <Path pts={pIn(i, 1)} draw={wire[i] > 0.98 && lb2 > 0.98 ? 1 : 0} sigs={IN_S2[i]} dim={dimP} />}
      <Path pts={pOut(i)} draw={i === 0 ? wD : wire[i]} sigs={OUT_S[i]} dim={dimP} />
    </React.Fragment>)}
    {/* health checks leave the load balancer, not the buyers */}
    {t > T.small - 0.5 && t < T.after + 0.5 && [0, 1, 2].map((i) => <Path key={`h${i}`} bare pts={[[LB.x + LB.w / 2, CY], [bus2, CY], [bus2, SV[i].y], [sl(i), SV[i].y]]} draw={1} sigs={CHECKS[i]} />)}
    {lbDown > 0.01 && <Path pts={pLb(0)} draw={1} sigs={LB_FAIL} />}
    {db2 > 0.98 && t < T.stand - 1 && <Path pts={pOut(3, 1)} draw={1} sigs={[{at: T.ben + 0.9, d: 0.7, c: BLUE}, {at: T.still1, d: 0.9, c: RED, back: true}]} />}
    <Path pts={[[DB.x, DB.y], [D2.x, D2.y]]} draw={Math.max(on(T.write - 0.1, T.bigDb - 0.6, 0.4), on(T.stand + 0.4, T.comb - 0.4, 0.3))} sigs={[{at: T.write + 0.3, d: 0.8, c: BLUE}, {at: T.hard, d: 0.8, c: BLUE}, {at: T.stand + 0.9, d: 0.8, c: BLUE}]} />

    {/* servers, the later ones slide out from under the earlier ones */}
    {(Q.o ?? 0) > 0 && <Box s={Q} name="Q"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (qP - 0.8) / 0.2)}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 16}}><Inbox size={32} color={G.g1} strokeWidth={1.7} /><Roll size={34} steps={[[0, 'Queue']]} /></div>
      <div style={{width: 266, height: 150, display: 'grid', gridTemplateColumns: 'repeat(7, 38px)', gridAutoRows: 46, alignContent: 'start', alignItems: 'center', justifyItems: 'center'}}>
        {Array.from({length: tiles}, (_, i) => <div key={i} style={{width: 28, height: 28, borderRadius: 4, boxSizing: 'border-box', border: `1.5px solid ${BLUE}`, background: `color-mix(in srgb, ${t > T.fail - 0.1 && t < T.lat && i % 4 === 3 ? RED : BLUE} ${Math.round(40 + 16 * Math.sin(t * 3 + i))}%, ${G.g6})`}} />)}
      </div></div></Box>}
    {srv(4)}{srv(3)}{srv(2)}{srv(1)}{srv(0)}

    {/* databases */}
    {small(D2, ic(Database), [[0, 'PostgreSQL 2'], [T.stand - 0.5, 'Standby']], db2Sub, 32, Math.max(0, (db2 - 0.8) / 0.2), undefined, 'DB2')}
    {small(DB, ic(Database), [[0, 'PostgreSQL']], dbSub, 34, k(T.db + 0.05, 0.3), <div style={{height: 50 * connP, opacity: Math.max(0, (connP - 0.7) / 0.3), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 12}}>
      <span style={{fontFamily: FONT, fontWeight: 500, fontSize: 22, color: G.g1}}>Connections</span><div style={{width: 110, height: 20, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid ${G.g4}`, background: G.g5, overflow: 'hidden'}}><div style={{width: `${100 * conn}%`, height: '100%', background: conn > 0.95 ? RED : BLUE}} /></div></div>, 'DB', dimP)}

    {/* load balancers slide out from under the buyers */}
    {under(LB2)}{small(LB2, ic(Shuffle), [[0, 'Load balancer 2']], lb2Sub, 30, Math.max(0, (lb2 - 0.8) / 0.2), undefined, 'LB2')}
    {under(LB)}{small(LB, ic(Shuffle), [[0, 'Load balancer']], lbSub, 32, Math.max(0, (lbP - 0.8) / 0.2), undefined, 'LB', dimP)}
    {small(BR, <Ic steps={[[0, User], [T.n100 - 0.2, Users], [T.ana - 0.2, User], [T.write, Users], [T.log - 0.3, User]]} s={34} />, bName, bSub, 36, k(0.5, 0.3), undefined, 'BR', dimP)}

    {/* requests per second */}
    {rowIn > 0.01 && <Box s={PN} name="PN"><div style={{display: 'flex', flexDirection: 'column'}}>
      {lab(rowIn, [[0, 'In'], [T.dbl - 0.3, 'Size x 1'], [T.bigS - 0.2, 'Big machines'], [T.once - 0.4, 'In'], [T.giants, '2 servers'], [T.sum - 0.4, 'In']], <>{bar(inR, BLUE)}{segP > 0.02 && segRow(seg1, 1, combP > 0.02 ? dead1 : 0)}</>,
        [[0, per(inR)], [T.dbl - 0.3, 'Price x 1'], [T.bigS - 0.2, '6,000/s'], [T.second + 0.5, '2 x 6,000'], [T.p12, '12,000/s'], [T.once - 0.4, per(inR)], [T.giants, '100%'], [T.half, '50% left'], [T.sum - 0.4, per(inR)]], G.g1)}
      {lab(row2, [[0, 'Completed'], [T.dbl - 0.3, 'Size x 2'], [T.bigS + 0.3, 'Small machines'], [T.once - 0.4, 'Completed'], [T.giants, '10 servers'], [T.sum - 0.4, 'Completed']], <>{bar(done, short ? RED : GREEN, cap)}{segP > 0.02 && segRow(seg2, 3, combP > 0.02 ? dead2 : 0)}</>,
        [[0, t < T.c2000 - 0.3 ? '?' : per(done)], [T.dbl - 0.3, 'Price x 2'], [T.bigS + 0.3, '4 x 2,000'], [T.p8, '8,000/s'], [T.once - 0.4, per(done)], [T.giants, '100%'], [T.tenth, '90% left'], [T.sum - 0.4, per(done)]], G.g1)}
    </div></Box>}

    {/* title */}
    <div style={{position: 'absolute', left: 0, width: W, top: 84, textAlign: 'center', opacity: cap0, transform: `translateY(${(1 - cap0) * 14}px)`, filter: `blur(${(1 - cap0) * 6}px)`}}><Roll size={52} steps={title} colorAt={[T.sum, SAND]} /></div>
  </AbsoluteFill>);
};

/* ── traffic ── */
type R = {at: number; to: number; c?: string; stop?: number; lb?: 0 | 1; out?: boolean; back?: boolean};
const REQ: R[] = [
  {at: T.rA - 0.5, to: 0}, {at: T.rB - 0.5, to: 1}, {at: T.rC - 0.5, to: 2}, {at: T.rA2 - 0.4, to: 0}, {at: T.rA2 + 0.6, to: 1}, {at: T.rA2 + 1.5, to: 2},
  {at: T.turn - 0.4, to: 1, c: SAND}, {at: T.pickL + 0.7, to: 0},
  {at: T.until - 0.4, to: 1, c: RED, out: false}, {at: T.rf - 0.3, to: 1, c: RED, out: false}, {at: T.rf + 0.8, to: 1, c: RED, out: false}, {at: T.after + 0.3, to: 0}, {at: T.after + 1.2, to: 2},
  ...[...every(T.stop + 0.3, T.l3 - 1.5, 1.2), ...every(T.dies + 0.3, T.more - 1.6, 1.2)].map((x): R => ({at: x, to: 0, c: RED, out: false})),
  {at: T.ana, to: 0}, {at: T.log + 0.2, to: 0}, {at: T.nreq + 0.4, to: 1},
  {at: T.ben - 0.1, to: 3, lb: 1, out: false}, {at: T.still1 + 0.8, to: 3, lb: 1, c: RED, out: false, back: true},
  {at: T.knows + 0.1, to: 1, c: RED, out: false, back: true}, {at: T.knows + 1.3, to: 1, out: false}, {at: T.knows + 2.5, to: 1, c: RED, out: false, back: true},
];
// background traffic: round robin over the servers that are up at that moment, never during the special moments above
const up = (x: number): number[] => {
  const w = (u: number, v: number) => x > u && x < v;
  if (x < T.pass + 0.3 || w(T.up - 1.2, T.out + 1)) return [0];
  if (w(T.lc - 0.5, T.hc - 0.7)) return [0];                     // least connections: never to the busy one
  const b = w(T.bd - 1.2, T.gain) || w(T.down1 - 1.2, T.spare + 0.2) || w(T.down2 - 1.2, T.price) || w(T.surv - 1.2, T.next + 0.7);
  const l = b ? [0, 2] : [0, 1, 2];
  if (x > T.sD + 0.7) l.push(3);
  if (w(T.fifth + 1.1, T.why2 - 2.2)) l.push(4);
  return l;
};
const QUIET: [number, number][] = [[T.stop - 1.2, T.l3 + 0.2], [T.dies - 1.2, T.more + 0.2], [T.rA - 1.5, T.rA2 + 2.2], [T.turn - 1.2, T.turn + 0.5], [T.small - 1.0, T.again + 1.0], [T.lbd - 1.2, T.two + 0.6], [T.twoC - 0.6, T.write + 0.6], [T.log - 0.9, END]];
let turn = 0;
every(T.api + 0.7, END - 2, 0.35).forEach((x) => {
  if (QUIET.some(([u, v]) => x > u && x < v) || REQ.some((r) => Math.abs(r.at - x) < 0.9)) return;
  if (x < T.n100) { if (REQ.some((r) => Math.abs(r.at - x) < 1.8)) return; }
  const l = up(x); REQ.push({at: x, to: l[turn++ % l.length], lb: x > T.two && x < T.cloud ? 1 : (x > T.cloud && x < T.intv - 1.4 && turn % 2 ? 1 : 0)});
});
const IN_S: PSig[][] = [0, 1, 2, 3, 4].map((i) => REQ.filter((r) => r.to === i && !r.lb).map((r) => ({at: r.at, d: 0.9, c: r.c ?? BLUE, back: r.back})));
const IN_S2: PSig[][] = [0, 1, 2, 3, 4].map((i) => REQ.filter((r) => r.to === i && r.lb === 1).map((r) => ({at: r.at, d: 0.9, c: r.c ?? BLUE, back: r.back})));
const OUT_S: PSig[][] = [0, 1, 2, 3, 4].map((i) => REQ.filter((r) => r.to === i && r.out !== false && r.at > T.db - 0.5).map((r) => ({at: r.at + 1.0, d: 0.6, c: BLUE})));
const CHECKS: PSig[][] = [0, 1, 2].map((i) => every(T.small, T.after - 1.4, 1.4).map((x) => ({at: x + 0.12 * i, d: 0.7, c: i === 1 && x > T.bd - 0.8 ? RED : GREEN})));
const LB_FAIL: PSig[] = every(T.lbd + 0.3, T.two + 0.2, 1.0).map((x) => ({at: x, d: 0.6, c: RED}));

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Vertical vs horizontal scaling', 'A bigger machine, or more machines');
