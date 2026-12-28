/**
 * Event loop basics (am_michael, ~3:10). One continuous drawing: code, call stack, memory, queue, event loop.
 *   getOrder(42) runs on the stack, pauses in memory, comes back through the queue as a callback
 *   the same trip with a report on the stack: the callback is ready, but the stack is not free
 *   the code panel changes to the A, B, C example; memory becomes the printed output; the queue splits into microtasks and callbacks
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {CodeXml, Database, Layers, ListOrdered, LoaderCircle, MemoryStick, Pause, Play, RefreshCw, Terminal} from 'lucide-react';
import {Cue, D, makePoster, makeStage, measure, MONO, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, Sig, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const p = (id: string, phrase: string) => at(phrase, a[id] - 0.05);
const RED = '#E5736B', SAND = D.sand, END = a.end;
const sig = (x: number, c?: string, back?: boolean): Sig => ({at: x, c, back});

const T = {
  db: p('a2', 'database'), l1: p('a2', 'first line'), l2: p('a2', 'second line'), ms: p('a3', '40'),
  stack: p('b1', 'call stack'), running: p('b2', 'are running'), req: p('b3', 'request comes'), on: p('b3', 'goes on'), one: p('b4', 'one thread'),
  aw: p('c1', 'reaches'), ask: p('c1', 'question goes'), move: a.c2 + 0.2, pause: p('c2', 'pauses'), leave: p('c2', 'leaves'), mem: p('c3', 'memory'), vars: p('c3', 'variables'), line: p('c3', 'line where'),
  empty: p('c4', 'stack is empty'), in43: p('c5', 'can run'), p43: p('c5', 'pauses'), two: p('c6', 'Two orders'), none: p('c6', 'nothing'),
  ans: p('d1', 'answers'), code: p('d2', 'code after'), cb: p('d2', 'callback'), toQ: p('d3', 'goes in'), last: p('d4', 'last piece'), take: p('d4', 'takes the next'), runs: p('d4', 'runs it'), loop: p('d5', 'event loop'),
  up: p('d6', 'goes on'), send: p('d6', 'sends'), done: p('d6', 'done'),
  same: p('e1', 'with a problem'), pause2: p('e2', 'pauses'), rep: p('e2', 'comes in'), adds: p('e2', 'adds up'), own: p('e3', 'Your own'), stays: p('e3', 'stays on'), ans2: p('e4', 'answers'), toQ2: p('e4', 'goes in'),
  notEmpty: p('e5', 'stack is not'), cant: p('e5', 'event loop'), ends: p('e6', 'ends'), turn: p('e6', 'gets its'), blocked: p('e7', 'blocked'), ready: p('e7', 'answer was'), notFree: p('e7', 'stack was'),
  last2: p('f1', 'One last'), order: p('f1', 'what order'), tm: p('f2', 'timer'), pa: at('A.', p('f2', 'zero')), pw: p('f2', 'await'), pc: p('f2', 'C.'),
  normal: p('f3', 'normal code'), top: p('f3', 'top to'), prA: p('f3', 'prints'), w8: p('f3', 'await pauses'), prC: p('f3', 'C is'),
  bare: p('f3b', 'stack is'), split: p('f3b', 'two queues'), mq: p('f3c', 'code after'), mqn: p('f3c', 'microtask queue'), cq: p('f3c', 'Timers'), cqn: p('f3c', 'callback queue'),
  second: p('f4', 'microtask queue'), prB: p('f4', 'prints'), third: p('f5', 'takes one'), prT: p('f5', 'timer is'),
  s1: p('f6', 'normal'), s2: p('f6', 'microtasks'), s3: p('f6', 'timers'),
  g: a.g1, gRun: p('g2', 'what is running'), gQ: p('g2', 'queue is'), gReady: p('g2', 'what is ready'), gLoop: p('g2', 'event loop'), gTake: p('g2', 'when the stack'),
};

const CODE1 = ['async function getOrder(id) {', '  const order = await db.query(id);', '  res.json(order);', '}'];
const CODE2 = ["setTimeout(() => log('timer'), 0);", '(async () => {', "  log('A');", '  await null;', "  log('B');", '})();', "log('C');"];
const CS = 27, LH = 44;

/** Wire between any two objects, edge to edge, with fill → drain signals. */
const CWire: React.FC<{a: Obj; b: Obj; draw: number; undraw?: number; sigs?: Sig[]}> = ({a, b, draw, undraw = 0, sigs = []}) => {
  const t = useT();
  const edge = (q: Obj, dx: number, dy: number) => { const s = Math.min(q.w / 2 / Math.abs(dx || 1e-6), q.h / 2 / Math.abs(dy || 1e-6)); return [q.x + dx * s, q.y + dy * s]; };
  const dx = b.x - a.x, dy = b.y - a.y; const [x1, y1] = edge(a, dx, dy), [x2, y2] = edge(b, -dx, -dy);
  const L = Math.max(0, draw - undraw); if (L < 0.005) return null;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={x1} y1={y1} x2={mix(x1, x2, L)} y2={mix(y1, y2, L)} stroke={G.g4} strokeWidth={2} />
    {L > 0.99 && sigs.map((g, i) => { const h = Math.min(1, Math.max(0, (t - g.at) / 0.5)), tl = Math.min(1, Math.max(0, (t - g.at - 0.35) / 0.45));
      if (h <= 0 || tl >= 1) return null; const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h];
      return <line key={i} x1={mix(x1, x2, f0)} y1={mix(y1, y2, f0)} x2={mix(x1, x2, f1)} y2={mix(y1, y2, f1)} stroke={g.c ?? BLUE} strokeWidth={4} strokeLinecap="round" />; })}
  </svg>;
};

/** Icon of a task: spins while it runs, flips to pause while it waits, to play when it is ready. */
type Kind = 'run' | 'pause' | 'ready';
const State: React.FC<{steps: [number, Kind][]}> = ({steps}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const f = j > 0 ? k(steps[j][0], 0.4) : 1; const kind = f < 0.5 ? steps[j - 1][1] : steps[j][1];
  const sx = Math.abs(1 - 2 * Math.min(1, f)); const c = kind === 'run' ? BLUE : kind === 'ready' ? SAND : G.g2;
  return <div style={{width: 26, height: 26, flexShrink: 0, transform: `scaleX(${sx})`}}>
    {kind === 'run' ? <div style={{width: 26, height: 26, transform: `rotate(${t * 220}deg)`}}><LoaderCircle size={26} color={c} strokeWidth={2} /></div> : kind === 'pause' ? <Pause size={26} color={c} strokeWidth={1.8} /> : <Play size={26} color={c} strokeWidth={1.8} />}
  </div>;
};

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const go = (s: number, d = 0.9) => X([[s, 0], [s + d, 1]]);

  /* ── layout ── */
  const toRow = go(T.stack - 0.7, 0.9), toCol = go(T.move, 1.1), toF = go(T.last2 + 0.5, 1), toG = go(T.g + 0.2, 1.5);
  const shut = go(T.g - 0.1, 0.7);
  const sp = Math.min(go(T.split - 0.2, 0.9), 1 - go(T.g + 0.1, 0.8));
  const MIDY = 577, ST = {w: 400, h: 270};
  const codeW = 2 * 40 + Math.max(...[...CODE1, ...CODE2].map((l) => measure(l, CS, 400, MONO)));
  const codeH = mix(4 * LH + 72, 7 * LH + 72, go(T.last2 + 0.3, 0.8));
  const cx0 = mix(960, 640, go(T.db - 0.9, 0.8));
  const CO: Obj = {x: mix(cx0, 430, toRow), y: mix(mix(540, MIDY, toCol), 480, sp), w: codeW * (1 - shut), h: codeH * (1 - shut), o: k(0.2)};
  const dbW = 2 * 36 + 34 + 18 + mix(measure('Database', 34), measure('Database · 40 ms', 34), go(T.ms - 0.4, 0.5));
  const dbOff = go(T.last2 + 0.2, 0.6);
  const DB: Obj = {x: mix(1400, 1560, toRow), y: mix(540, 825, toCol), w: dbW * (1 - dbOff), h: 110 * (1 - dbOff), o: k(T.db - 0.15)};
  const S: Obj = {x: mix(1010, 1480, toG), y: mix(mix(540, 330, toCol), 540, toG), ...ST, o: k(T.stack)};
  const memS = go(T.mem - 0.6, 0.6);
  const M: Obj = {x: 1560, y: mix(mix(330, MIDY, toF), 480, sp), w: mix(400, 360, toF) * memS * (1 - shut), h: mix(270, 380, toF) * memS * (1 - shut), o: 1};
  const Q: Obj = {x: mix(mix(1010, 780, sp), 440, toG), y: mix(mix(825, 860, sp), 540, toG), w: 400, h: mix(270, 200, sp), o: k(T.toQ - 0.5)};
  const Q2: Obj = {...Q, x: mix(Q.x, 1240, sp), o: 1};
  const loopIn = go(T.last - 0.1, 0.5), loopW = 2 * 32 + 34 + 16 + measure('Event loop', 34);
  const LO: Obj = {x: mix(1010, 960, toG), y: mix(MIDY, 540, toG), w: mix(90, loopW, go(T.loop - 0.7, 0.6)) * loopIn, h: 90 * loopIn, o: 1};

  /* ── highlights ── */
  const E = (...r: [number, number][]) => Math.max(0, ...r.map(([x, y]) => env(t, x, y)));
  const sRed = E([T.notEmpty, T.notEmpty + 1.5], [T.notFree, T.notFree + 1.4]);
  S.hot = Math.max(sRed, E([T.running, T.running + 1.0], [T.one, T.one + 2], [T.empty, T.empty + 2.2], [T.none, T.none + 1.6], [T.bare, T.bare + 1.2], [a.d6 + 0.2, a.d6 + 1.0], [a.g2, T.gRun + 0.7])); S.hc = sRed > 0.01 ? RED : SAND;
  M.hot = E([T.mem, T.mem + 0.8], [T.two, T.two + 1.7]); M.hc = SAND;
  Q.hot = E([T.toQ + 0.8, T.toQ + 1.4], [T.toQ2 + 0.8, T.toQ2 + 1.4], [T.ready, T.ready + 0.9], [T.mq, T.mqn + 1.2], [T.second, T.second + 1.6], [T.gQ, T.gReady + 0.8]); Q.hc = SAND;
  Q2.hot = E([T.cq, T.cqn + 1.0], [T.third + 0.3, T.third + 1.4]); Q2.hc = SAND;
  const lRed = E([T.cant, T.cant + 1.5]);
  LO.hot = Math.max(lRed, E([T.take + 0.4, T.take + 0.9], [T.loop, T.loop + 1.2], [T.up + 0.1, T.up + 0.5], [T.turn - 0.3, T.turn + 0.2], [T.second + 0.6, T.second + 1.0], [T.third + 0.5, T.third + 0.9], [T.gLoop, T.gLoop + 1.6])); LO.hc = lRed > 0.01 ? RED : SAND;
  DB.hot = E([T.ask + 0.6, T.ask + 1.3], [T.in43 + 1.0, T.in43 + 1.6], [T.same + 1.2, T.same + 1.8], [T.ms, T.ms + 1.0]); DB.hc = BLUE;

  /* ── tasks: one element each, born and closed by growing and shrinking ── */
  const TH = 72;
  const TW = 2 * 24 + 26 + 14 + Math.max(...['getOrder(42)', 'Callback 42', 'Normal code'].map((l) => measure(l, 30)));
  const life = (ws: [number, number][]) => { let s = 0, c = 0; ws.forEach(([b, d]) => {
    s = Math.max(s, Math.min(X([[b, 0], [b + 0.45, 1]]), X([[d, 1], [d + 0.4, 0]]))); c = Math.max(c, Math.min(X([[b + 0.42, 0], [b + 0.7, 1]]), X([[d - 0.3, 1], [d, 0]]))); }); return {s, c}; };
  const PL = {s: [S.x, S.y + 22], m1: [1560, 312], m2: [1560, 402], q1: [Q.x, Q.y - 75], q2: [Q.x, Q.y + 13], mq: [Q.x, Q.y - 36], cq: [Q2.x, Q2.y - 36], l: [LO.x, LO.y]} as Record<string, number[]>;
  type Hop = [number, string, number?];
  /** position along the hops; on the way to the queue, x starts a little after y */
  const walk = (hops: Hop[]) => { let [x, y] = PL[hops[0][1]]; hops.slice(1).forEach(([s, to, d = 1.0]) => { const [nx, ny] = PL[to]; const arc = to === 'q1' && nx !== x;
    x = mix(x, nx, go(arc ? s + 0.06 : s, d)); y = mix(y, ny, go(s, d)); }); return {x, y}; };
  const done42 = T.done - 0.1, up43 = T.done + 0.3, end43 = T.done + 1.5, end42b = T.turn + 1.5;
  const b42 = life([[T.on, done42], [T.same - 0.1, end42b], [T.blocked + 0.2, T.last2 - 0.5], [T.w8 + 0.7, T.prB + 1.4], [T.gReady - 0.2, END + 9]]);
  const p42 = walk(t < T.same - 0.2 ? [[0, 's'], [T.leave, 'm1'], [T.toQ, 'q1'], [T.up, 's', 0.9]]
    : t < T.blocked + 0.15 ? [[0, 's'], [T.pause2 + 0.2, 'm1'], [T.toQ2, 'q1'], [T.turn - 0.6, 's', 0.9]]
    : t < T.last2 ? [[0, 'q1']]
    : t < T.g ? [[0, 'q1'], [T.split - 0.2, 'mq', 0.9], [T.second + 0.2, 'l', 0.6], [T.second + 0.9, 's', 0.6]] : [[0, 'q1'], [T.gTake + 0.9, 's', 0.9]]);
  const b43 = life([[T.in43 - 0.3, end43], [T.top + 0.1, T.prT + 1.3], [T.gReady + 0.1, END + 9]]);
  const p43 = walk(t < T.last2 ? [[0, 's'], [T.p43 + 0.1, 'm2'], [a.d6 + 0.6, 'q2'], [T.up + 0.3, 'q1', 0.6], [up43, 's', 0.8]]
    : t < T.g ? [[0, 'q1'], [T.w8 + 0.1, 'q2', 0.6], [T.split - 0.2, 'cq', 0.9], [T.third + 0.1, 'l', 0.6], [T.third + 0.8, 's', 0.6]] : [[0, 'q2'], [T.gTake + 1.3, 'q1', 0.6]]);
  const bR = life([[T.rep - 0.1, T.ends + 0.1], [T.blocked + 0.4, T.last2 - 0.4], [T.normal - 0.1, T.prC + 1.0], [T.gRun, T.gTake + 0.3]]);
  const pR = {x: PL.s[0], y: PL.s[1]};
  const box = (q: {x: number; y: number}, b: {s: number}, hot = 0, hc = SAND): Obj => ({x: q.x, y: q.y, w: TW * b.s, h: TH * b.s, o: 1, hot, hc});
  const o42 = box(p42, b42, E([T.ans + 0.5, T.ans + 1.4], [T.cb, T.cb + 1.2], [T.ans2 + 0.5, T.ans2 + 1.3], [T.ready, T.ready + 1.0]));
  const o43 = box(p43, b43);
  const oR = box(pR, bR, E([T.own, T.own + 1.8], [T.stays, T.stays + 2.0], [T.notFree, T.notFree + 1.2]), t > T.last2 ? SAND : RED);
  const prog = t > T.ends + 1 ? 0.7 : Math.min(1, Math.max(0, (t - T.adds) / (T.ends - T.adds))); const secs = (2 * prog).toFixed(1);

  /* ── code panel ── */
  const hot1 = [0, E([T.l1, T.l1 + 3.2], [T.aw, T.aw + 1.6]), E([T.l2, T.l2 + 1.5], [T.code, T.cb + 0.8], [T.send, T.done]), 0];
  const hot2 = [E([T.tm, T.tm + 1.4], [T.top - 0.2, T.top + 0.7], [T.cq, T.cq + 0.8], [T.prT, T.prT + 0.8]), 0, E([T.pa, T.pa + 0.2], [T.prA, T.prA + 0.5]), E([T.pw, T.pw + 0.2], [T.w8 + 0.2, T.w8 + 1.8]), E([T.pw + 0.5, T.pw + 0.7], [T.mq + 0.2, T.mq + 1.4], [T.second + 1.0, T.prB + 0.7]), 0, E([T.pc, T.pc + 0.6], [T.prC, T.prC + 0.6])];
  const lines = (L: string[], hot: number[], inAt: number, outAt: number, gap = 0.12) => (
    <div style={{position: 'absolute', left: 28, right: 28, top: 36}}>
      {L.map((l, i) => <div key={i} style={{height: LH, display: 'flex', alignItems: 'center', padding: '0 12px', borderRadius: 4, whiteSpace: 'pre', background: `color-mix(in srgb, ${BLUE} ${Math.round(26 * hot[i])}%, transparent)`}}>
        <Glyphs text={l} at={inAt + i * gap} out={outAt + i * 0.05} size={CS} mono weight={400} step={0.008} color={G.g1} /></div>)}
    </div>);
  const swap = T.last2 + 0.4, in2 = T.order - 0.5;

  const head = (icon: React.ReactNode, label: React.ReactNode, o = 1, low = false) => <div style={{position: 'absolute', left: 0, right: 0, ...(low ? {bottom: 14} : {top: 14}), height: 44, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: o}}>{icon}{label}</div>;
  const ic = {size: 28, color: G.g2, strokeWidth: 1.7};
  const task = (o: Obj, c: number, kids: React.ReactNode) => o.w > 0.02 * TW && <Box s={o}><div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: c}}>{c > 0.02 && kids}</div></Box>;

  return (<AbsoluteFill>
    {/* wires */}
    <CWire a={CO} b={DB} draw={k(T.db + 0.2, 0.5)} undraw={k(a.b1 - 0.5, 0.4)} sigs={[sig(T.db + 1.0), sig(T.ms - 0.9), sig(T.ms + 1.4, SAND, true)]} />
    <CWire a={CO} b={S} draw={k(T.stack + 0.5, 0.5)} undraw={k(T.g - 0.5, 0.4)} sigs={[sig(T.req), sig(T.on - 0.5), sig(T.in43 - 0.9), sig(T.send + 0.1, SAND, true), sig(end43 - 0.5, SAND, true), sig(T.same - 0.6), sig(T.rep - 0.6), sig(end42b - 0.7, SAND, true), sig(T.normal - 0.6)]} />
    <CWire a={S} b={DB} draw={k(T.aw, 0.5)} undraw={k(T.last2, 0.4)} sigs={[sig(T.ask + 0.1), sig(T.in43 + 0.5), sig(T.same + 0.7)]} />
    <CWire a={M} b={DB} draw={k(a.d1, 0.5)} undraw={k(T.last2, 0.4)} sigs={[sig(T.ans, SAND, true), sig(a.d6 + 0.1, SAND, true), sig(T.ans2, SAND, true)]} />
    <CWire a={Q} b={LO} draw={k(T.last + 0.3, 0.4)} sigs={[sig(T.take), sig(T.second - 0.1), sig(T.gLoop + 0.2)]} />
    <CWire a={Q2} b={LO} draw={sp > 0.99 ? k(T.split + 0.7, 0.4) : 0} sigs={[sig(T.third - 0.2)]} />
    <CWire a={LO} b={S} draw={k(T.last + 0.5, 0.4)} sigs={[sig(T.last + 0.9), sig(T.take + 0.7), sig(T.runs + 0.3), sig(T.cant + 0.2, RED), sig(T.ends - 2.2, RED), sig(T.gLoop + 0.9)]} />

    {/* code */}
    {CO.w > 12 && <Box s={CO} name="code">{shut < 0.02 && <>{t < swap + 1.2 && lines(CODE1, hot1, 0.5, swap)}{t > in2 && lines(CODE2, hot2, in2, T.g - 0.7, 0.4)}</>}</Box>}

    {/* containers */}
    {DB.w > 12 && <Box s={DB} name="db">{dbOff < 0.02 && <><Database size={34} color={G.g1} strokeWidth={1.6} /><Roll size={34} steps={[[0, 'Database'], [T.ms, 'Database · 40 ms']]} /></>}</Box>}
    <Box s={S} name="stack">{head(<Layers {...ic} />, <Glyphs text="Call stack" at={T.stack + 0.1} size={32} />)}</Box>
    {M.w > 12 && <Box s={M} name="memory">{memS > 0.98 && shut < 0.02 && <>
      {head(t < T.order ? <MemoryStick {...ic} /> : <Terminal {...ic} />, <Roll size={32} steps={[[0, 'Memory'], [T.order, 'Printed']]} />, k(T.mem, 0.3) * (1 - k(T.g - 0.5, 0.3)))}
      {t < T.in43 && <div style={{position: 'absolute', left: 0, right: 0, top: 184, display: 'flex', justifyContent: 'center', gap: 22}}>
        <Glyphs text="id = 42" at={T.vars} out={a.c5 - 0.6} size={24} mono weight={400} color={G.g1} /><Glyphs text="stopped: await" at={T.line} out={a.c5 - 0.5} size={24} mono weight={400} color={G.g1} /></div>}
      {t > T.prA - 0.5 && <div style={{position: 'absolute', left: 0, right: 0, top: 92, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
        {([['A', T.prA + 0.3, T.s1], ['C', T.prC + 0.1, T.s1], ['B', T.prB + 0.3, T.s2], ['timer', T.prT + 0.1, T.s3]] as [string, number, number][]).map(([l, x, h], i) =>
          <div key={l} style={{height: 58, width: 240, display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: 4, background: `color-mix(in srgb, ${SAND} ${Math.round(24 * env(t, h, h + 0.9))}%, transparent)`}}><Glyphs text={l} at={x} out={T.g - 0.7 + i * 0.05} size={34} mono weight={500} /></div>)}
      </div>}</>}</Box>}
    {sp > 0.02 && <Box s={Q2} name="callback queue">{sp > 0.98 && head(<ListOrdered {...ic} />, <Glyphs text="Callback queue" at={T.split + 0.7} out={T.g - 0.4} size={32} />, 1, true)}</Box>}
    <Box s={Q} name="queue">{head(<ListOrdered {...ic} />, <Roll size={32} steps={[[0, 'Queue'], [T.split, 'Microtask queue'], [T.g + 0.2, 'Queue']]} />, k(T.toQ - 0.4, 0.4), true)}</Box>

    {/* tasks, then the event loop on top: a callback passes through it on the way to the stack */}
    {task(oR, bR.c, <>{t < T.last2 ? <><div style={{width: 26, height: 26, flexShrink: 0, transform: `rotate(${t * 220}deg)`}}><LoaderCircle size={26} color={RED} strokeWidth={2} /></div><div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${100 * prog}%`, borderRadius: 3, background: RED}} /></> : t < T.g ? <CodeXml size={26} color={BLUE} strokeWidth={1.8} /> : <State steps={[[0, 'run']]} />}
      <Roll size={30} steps={[[0, 'Report'], [T.last2 + 1, 'Normal code'], [T.g, 'Running']]} />{t < T.last2 && <span style={{fontFamily: MONO, fontSize: 28, color: G.g1, width: measure('0.0 s', 28, 400, MONO), whiteSpace: 'pre'}}>{secs} s</span>}</>)}
    {task(o43, b43.c, <><State steps={[[0, 'run'], [T.p43, 'pause'], [a.d6 + 0.6, 'ready'], [up43 + 0.8, 'run'], [T.last2, 'ready'], [T.third + 1.4, 'run'], [T.g, 'ready']]} />
      <Roll size={30} steps={[[0, 'getOrder(43)'], [a.d6 + 0.6, 'Callback 43'], [T.last2 + 1, 'timer'], [T.g, 'Ready']]} /></>)}
    {task(o42, b42.c, <><State steps={[[0, 'run'], [T.pause, 'pause'], [T.cb + 0.4, 'ready'], [T.up + 0.9, 'run'], [T.done + 0.5, 'run'], [T.pause2, 'pause'], [T.ans2 + 0.6, 'ready'], [T.turn + 0.3, 'run'], [T.blocked, 'ready'], [T.last2, 'ready'], [T.second + 1.2, 'run'], [T.g, 'ready'], [T.gTake + 1.8, 'run']]} />
      <Roll size={30} steps={[[0, 'getOrder(42)'], [T.cb, 'Callback 42'], [T.done + 0.6, 'getOrder(42)'], [T.ans2 + 1.6, 'Callback 42'], [T.last2 + 1, "log('B')"], [T.g, 'Ready'], [T.gTake + 1.6, 'Running']]} /></>)}
    {LO.w > 4 && <Box s={LO} name="loop">{loopIn > 0.98 && <><div style={{width: 34, height: 34, flexShrink: 0, transform: `rotate(${t * 150}deg)`}}><RefreshCw size={34} color={SAND} strokeWidth={1.8} /></div>{t > T.loop - 0.1 && <Glyphs text="Event loop" at={T.loop - 0.1} size={34} />}</>}</Box>}

    {/* title */}
    <div style={{position: 'absolute', left: 0, width: W, top: 76, display: 'flex', justifyContent: 'center'}}>
      <Roll size={52} steps={[[0, ''], [T.blocked, 'Blocked'], [T.last2 - 0.6, ''], [T.normal, '1. Normal code'], [T.split - 0.2, 'Two queues'], [T.second - 0.1, '2. Microtasks'], [T.third, '3. Timers and other callbacks'], [T.s1 - 0.2, '1. Normal code'], [T.s2 - 0.2, '2. Microtasks'], [T.s3 - 0.2, '3. Timers and new requests'], [T.g - 0.4, '']]} color={SAND} />
    </div>
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: [] as Cue[]}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Event loop basics', 'Where your function is while it waits');
