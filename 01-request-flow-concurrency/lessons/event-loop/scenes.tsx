/**
 * The event loop (narrator am_michael). One continuous scene:
 *   The load balancer picks one of three servers. That box becomes the Node process → your API → JS thread. It keeps one slot: whatever runs right now sits in it.
 *   The load balancer's box becomes the browser, on the left; database on the right, then the operating system above it (it holds what waits); the ready line below the thread.
 *   Requests are cards that live the whole video and hop: browser → ready → thread → operating system → ready → thread → browser.
 *   A time strip at the bottom: 50 orders tiled (2 s) → the same 50 on top of each other (60 ms) → report vs order 42, replayed for each async attempt → 8 cores → folds into the worker thread.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BarChart3, Braces, Clock, Cpu, Database, FileText, Globe, HeartPulse, Inbox, Monitor, Network, Package, Regex, Server} from 'lucide-react';
import {Cue, D, makePoster, makeStage, measure, Reveal, revealCues, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Icon = React.FC<any>;

/* every time comes from speech */
const T = {
  lb: at('load balancer'), pick: at('picked a'), node: at('one Node'), api: at('your API'),
  req: at('A request'), comes: at('comes in'), get42: at('order 42'), asks: at('asks the'), db: at('database for'), then: at('Then it needs'), almost: at('Almost all'),
  oneTh: at('one thread'), stood: at('stood there'), fifty: at('50 orders'), one1: at('one after'), twoS: at('two full'),
  sends: at('It sends the'), hands: at('hands the'), os: at('operating system'), watches: at('watches'), free: at('free again'),
  o43: at('Order 43 comes'), o43in: at('comes in', at('Order 43 comes')), runs43: at('runs.', a.a9), o44: at('Then 44'), three: at('Three orders'),
  ans: at('the database answers'), notices: at('notices'), cb: at('callback, the'), ready: at('ready to run'), line: at('stands in line'), picks: at('picks it up'), runsEnd: at('runs it to'), sendsR: at('sends the response'),
  next1: at('takes the next'), next2: at('And the next'), oneCb: at('One callback'), compl: at('to completion', a.a13),
  loop: at('This is the event'), take: at("Take what's"), run2: at('run it to'), round: at('go round'), sleep: at('sleep until'), some: at('something is'),
  lib: at('Lib U'), files: at('reading files'), few: at('a few threads'), timers: at('timers'), poll: at('poll'), check: at('check.', a.b4), names: at('the names are'),
  works: at('it works'), at50: at('50 orders at'), allDone: at('All of them'), sixty: at('60 milliseconds'),
  because: at("That's because"), moment: at('needs the thread'), thenDb: at('then the database'), io: at('I-O bound'), know: at('You know'),
  other: at('Now the other'), rep: at('Get report'), adds: at('It adds'), comp: at('computes for'), comp2: at('two seconds', a.c2), hand: at('nothing to hand'), noDb: at('No database'), itself: at('The thread itself'), cpu: at('CPU bound'), real: at('In real code'), json: at('parsing a'), regex: at('a bad regular'),
  both: at('Now put both'), zero: at('At zero'), starts: at('report starts'), hundred: at('100 milliseconds'), in42: at('order 42 comes'), accept: at('accepts the'), alive: at('looks alive'),
  cant: at("can't start"), only: at('loop only moves'), was43: at('Order 43 was'), already: at('already answered'), too: at('waits too'), health: at('Even a health'), hWaits: at('waits.', a.d7), every: at('Every request'), stuck: at('is stuck'), second: at('a second report'), four: at('almost four'),
  twoSec: at('two seconds', a.d8), ends: at('report ends'), gets: at('gets its'), total: at('In total'), n1940: at('1,940.', a.d9), instead: at('Instead of'), nothing: at('Nothing is wrong'), fast: at('code is fast'), itsDb: at('its database', a.d10), behind: at('just behind'),
  make: at('So make the'), slice: at('gives everyone'), time: at('slice of time'), no: at('No. This'), doesnt: at("doesn't slice"), anything: at('anything'), calling: at('Calling an'), same: at('the same thread'), none: at('has none'), full2: at('full two'), sec3: at('seconds.', at('full two')), still: at('still takes'), b1940: at('1,940.', a.e4), word: at('The word async'), where: at('not where'),
  wrap: at('Then wrap'), calls: at('promise calls'), same2: at('Same two'), add: at('Then add'), resolved: at('already resolved'), micro: at('a microtask'), before: at('before the loop'), beh2: at('still behind'),
  what: at('So what does'), gives: at('It gives the'), when: at("when there's something"), exactly: at('does exactly'), serves: at('serves someone'), way: at('Async is a way'), share: at('to share'), interrupts: at('Nothing interrupts'), finish: at('has to finish'), rtc: at('run to completion'),
  fix: at('So the fix'), eight: at('eight cores'), oneCore: at('only use one'), leave: at('leave this'), wt: at('worker threads'), last: at('the last lesson'),
  g1: at('In one sentence'), gOne: at('one thread,', a.g2), gCb: at('one callback', a.g2), gFree: at('Waiting is free'), gComp: at('Computing blocks'), gAsync: at('async', a.g2),
};

/* ── hops: every card's whole life, [time it leaves, where to, how long] ── */
type Hop = [number, string, number?];
const cyc = (s: number, rd: number): Hop[] => [[s, `RD${rd}`], [s + 0.8, 'TH'], [s + 1.5, 'OS0'], [s + 2.6, `RD${rd}`], [s + 3.4, 'TH'], [s + 4.1, 'BR']];
const H42: Hop[] = [
  [T.comes + 0.2, 'TH', 0.8], [T.os - 0.1, 'OS0', 0.8], [T.ready + 0.1, 'RD0', 0.7], [T.picks, 'TH'], [T.sendsR + 0.4, 'BR', 0.7],
  [T.loop + 1.3, 'RD0'], [T.take + 0.5, 'TH'], [T.round, 'OS0', 0.7], [T.some + 0.4, 'RD0'], [T.some + 1.2, 'TH'], [T.some + 2.0, 'BR'],
  ...cyc(T.works + 0.9, 0),
  [T.moment - 1.0, 'RD0'], [T.moment + 0.1, 'TH'], [T.thenDb, 'OS0', 0.7], [T.io - 0.6, 'RD0'], [T.io + 0.4, 'TH'], [T.io + 1.2, 'BR'],
  [T.in42, 'RD0', 0.9], [T.ends + 0.55, 'TH'], [T.gets - 0.3, 'OS0', 0.5], [T.total - 0.3, 'RD0', 0.5], [T.total + 0.3, 'TH', 0.5], [T.total + 0.95, 'BR', 0.6],
  [T.nothing + 0.9, 'RD0'], [T.fast - 0.5, 'TH'], [T.itsDb - 0.6, 'OS0'], [T.behind - 0.5, 'RD0', 0.5], [T.behind + 0.2, 'TH', 0.5], [T.behind + 0.95, 'BR', 0.5],
  [T.time - 1.0, 'RD0', 0.7], [T.gives + 0.1, 'TH'], [T.when - 0.1, 'OS0', 0.8], [T.serves + 1.3, 'RD0'], [T.way + 0.2, 'TH'], [T.way + 0.95, 'BR'],
  [T.interrupts + 1.4, 'RD0'], [T.leave + 0.6, 'TH'], [T.leave + 1.5, 'BR'],
  ...cyc(T.g1 + 0.2, 0).slice(0, 3), [T.gFree + 1.1, 'RD0'],
];
const H43: Hop[] = [
  [T.o43in - 0.3, 'TH', 0.8], [T.o44 - 0.5, 'OS1', 0.7], [T.line, 'RD1'], [T.next1 - 0.55, 'TH'], [T.next2 - 0.3, 'BR'],
  [T.files - 1.0, 'RD1'], [T.files - 0.2, 'TH'], [T.few - 0.4, 'OS0', 0.7], [T.timers - 2.0, 'RD1'], [T.timers - 1.2, 'TH'], [T.timers - 0.4, 'BR'],
  ...cyc(T.works + 2.25, 1),
  [T.both, 'RD1', 0.5], [T.both + 0.6, 'TH', 0.5], [T.both + 1.3, 'OS0', 0.55], [T.too - 0.5, 'RD1'], [T.gets + 0.25, 'TH', 0.5], [T.gets + 0.9, 'BR', 0.5],
  [T.serves - 0.9, 'RD1'], [T.serves - 0.1, 'TH'], [T.serves + 0.8, 'BR'],
  ...cyc(T.way + 1.0, 1).slice(0, 5), [T.interrupts + 0.1, 'BR', 0.5],
  ...cyc(T.wt - 0.4, 1), [T.gOne - 0.4, 'RD1'], [T.gCb, 'TH'], [T.gFree - 0.4, 'OS1'], [T.gComp - 0.3, 'RD1'],
];
const H44: Hop[] = [
  [T.o44 + 0.1, 'TH', 0.7], [T.o44 + 1.0, 'OS2', 0.7], [T.line + 1.0, 'RD2'], [T.next2 + 0.05, 'TH'], [T.compl, 'BR'],
  [T.timers + 0.3, 'RD2'], [T.timers + 1.1, 'TH'], [T.timers + 1.8, 'OS0'], [T.check + 1.3, 'RD2'], [T.check + 2.1, 'TH'], [T.check + 2.8, 'BR'],
  [T.health + 0.4, 'RD2', 0.8], [T.gets + 1.15, 'TH', 0.5], [T.gets + 1.8, 'BR', 0.5],
  [T.gComp + 0.1, 'RD2'],
];
const HRP: Hop[] = [
  [T.notices, 'TH', 0.8], [T.picks - 0.75, 'BR', 0.6],
  [T.rep - 0.1, 'RD1', 0.7], [T.adds - 0.2, 'TH', 0.7], [T.both - 0.6, 'BR', 0.6],
  [T.zero - 0.4, 'RD2'], [T.starts - 0.6, 'TH'], [T.ends, 'BR'],
  [T.make + 0.2, 'RD1'], [T.make + 1.0, 'TH'], [T.gives - 0.7, 'BR', 0.7],
  [T.interrupts - 0.3, 'RD2'], [T.interrupts + 0.6, 'TH'], [T.leave, 'WK', 1.2], [T.gComp - 0.1, 'TH', 0.8],
];
const BAD: string[] = [];
[H42, H43, H44, HRP].forEach((h, i) => h.slice(1).forEach((x, j) => { if (x[0] < h[j][0] + (h[j][2] ?? 0.6) - 0.02) BAD.push(`card ${i}: hop ${j + 1} (${x[1]}) at ${x[0].toFixed(2)} starts before the previous one (${h[j][1]} at ${h[j][0].toFixed(2)}) ends`); }));
/** when each card sits in the thread: [arrives, leaves] */
const stays = (h: Hop[], where: string): [number, number][] => h.flatMap((x, i) => (x[1] === where ? [[x[0] + (x[2] ?? 0.6) * 0.6, (h[i + 1]?.[0] ?? END + 9) + 0.2] as [number, number]] : []));
{ const all = [H42, H43, H44, HRP].flatMap((h, i) => ['TH', 'OS0'].flatMap((w) => stays(h, w).map(([s, e]) => ({i, w, s, e}))));
  all.forEach((p) => all.forEach((q) => { if (p.i < q.i && p.w === q.w && p.s < q.e - 0.15 && q.s < p.e - 0.15) BAD.push(`two cards in ${p.w}: ${p.i} ${p.s.toFixed(2)}-${p.e.toFixed(2)} and ${q.i} ${q.s.toFixed(2)}-${q.e.toFixed(2)}`); })); }
if (BAD.length) throw new Error('\n' + BAD.join('\n'));

/** the report holds the thread: the loop stands still */
const BLOCKED: [number, number][] = [[T.adds + 0.4, T.both - 0.6], [T.starts, T.ends], [T.make + 1.6, T.gives - 0.6], [T.interrupts + 1.2, T.leave], [T.gComp + 0.7, END + 9]];
/** distance travelled by the quiet traffic, integrated once: the loop's speed changes, its position never jumps */
const DIST = (() => { const out = [0]; for (let f = 1; f < (END + 3) * 30; f++) { const s = f / 30;
  const go = Math.min(...BLOCKED.map(([p, q]) => 1 - env(s, p, q)), 1 - 0.8 * env(s, T.sleep, T.some)); out.push(out[f - 1] + (110 * go) / 30); } return out; })();
const dist = (t: number) => DIST[Math.min(DIST.length - 1, Math.max(0, Math.round(t * 30)))];

/* ── local pieces ── */
type P2 = [number, number];
type LSig = {at: number; c: string; back?: boolean; d?: number};
/** Straight wire between two points, with quiet traffic and fill → drain signals. */
const Link: React.FC<{p: P2; q: P2; draw: number; undraw?: number; flow: number; sigs?: LSig[]}> = ({p, q, draw, undraw = 0, flow, sigs = []}) => {
  const t = useT(); const L = Math.max(0, draw - undraw); if (L < 0.005) return null;
  const at2 = (f: number): P2 => [mix(p[0], q[0], f), mix(p[1], q[1], f)];
  const e = at2(L);
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke={G.g4} strokeWidth={2} />
    <line x1={p[0]} y1={p[1]} x2={e[0]} y2={e[1]} stroke={G.g3} strokeWidth={4} strokeDasharray="46 74" strokeDashoffset={-flow} opacity={Math.max(0, (L - 0.9) / 0.1)} />
    {sigs.map((g, i) => { const d = g.d ?? 0.5; const h = ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= 0.999) return null; const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = at2(f0), v = at2(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={5} strokeLinecap="round" />; })}
  </svg>;
};
/** Icon that changes by flipping. */
const Ic: React.FC<{steps: [number, Icon][]; s: number; c?: string}> = ({steps, s, c = G.g1}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const p = j > 0 ? k(steps[j][0], 0.44) : 1; const I = p < 0.5 ? steps[j - 1][1] : steps[j][1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${Math.abs(1 - 2 * p)})`}}><I size={s} color={c} strokeWidth={1.7} style={{display: 'block'}} /></div>;
};
/** State ring: turns at constant speed. */
const Ring: React.FC<{c: string; s?: number}> = ({c, s = 32}) => { const t = useT(); return <svg width={s} height={s} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
/** Width of a rolling label: always fits the old and the new text, widens before the roll, narrows after. */
const labelW = (t: number, steps: Steps, size: number) => {
  let w = 0;
  steps.forEach(([ti, s], i) => { const next = steps[i + 1]?.[0] ?? 1e9;
    const up = i === 0 ? 1 : ease(Math.min(1, Math.max(0, (t - ti + 0.35) / 0.35))), down = ease(Math.min(1, Math.max(0, (t - next - 0.4 - s.length * 0.03) / 0.35)));
    w = Math.max(w, mix(60, measure(s, size), up * (1 - down))); });
  return w;
};
const max2 = (l: [number, string][]) => { let h = 0, c = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
const cur = (s: Steps, t: number) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);

/* ── card labels ── */
const L42: Steps = [[0, 'Request'], [T.get42 - 0.1, 'Order 42'], [T.loop + 0.6, 'Order 46'], [T.moment - 1.6, 'Order 42']];
const L43: Steps = [[0, 'Order 43'], [T.lib - 1, 'Read file'], [T.timers + 0.6, 'Order 48'], [T.both - 1, 'Order 43']];
const L44: Steps = [[0, 'Order 44'], [T.lib, 'Order 47'], [T.real, 'Health'], [T.second - 0.1, 'Report'], [T.twoSec, 'Health'], [T.make, 'Order 44']];
const LRP: Steps = [[0, 'Order 45'], [T.loop, 'Report'], [T.json + 0.2, 'JSON.parse'], [T.regex + 0.2, 'Regex'], [T.both - 0.8, 'Report'], [T.make + 0.8, 'async report()'], [T.wrap + 0.3, 'new Promise(report)'], [T.add + 0.6, 'await Promise.resolve()'], [T.what + 0.1, 'Report'], [T.gAsync, 'async report()']];
const I43: [number, Icon][] = [[0, Package], [T.lib - 1, FileText], [T.timers + 0.6, Package]];
const I44: [number, Icon][] = [[0, Package], [T.real, HeartPulse], [T.second - 0.1, BarChart3], [T.twoSec, HeartPulse], [T.make, Package]];
const IRP: [number, Icon][] = [[0, Package], [T.loop, BarChart3], [T.json + 0.2, Braces], [T.regex + 0.2, Regex], [T.both - 0.8, BarChart3]];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const lin = (f: [number, number][]) => { if (t <= f[0][0]) return f[0][1]; for (let i = 1; i < f.length; i++) if (t <= f[i][0]) return mix(f[i - 1][1], f[i][1], (t - f[i - 1][0]) / Math.max(0.001, f[i][0] - f[i - 1][0])); return f[f.length - 1][1]; };

  /* ── layout phases ── */
  const jB = X([[T.pick - 0.4, 0], [T.pick + 0.4, 1]]), jD = X([[T.asks, 0], [T.db + 0.3, 1]]), jO = X([[T.os - 0.9, 0], [T.os - 0.2, 1]]), jR = X([[T.ready - 1.0, 0], [T.ready, 1]]);
  const tl = X([[T.works - 0.4, 0], [T.works + 0.7, 1], [T.g1 - 0.2, 1], [T.g1 + 0.8, 0]]);
  const slot = X([[T.req - 0.3, 0], [T.req + 0.4, 1]]);

  /* ── the five boxes ── */
  const inTH = k(T.pick - 0.1, 0.6);
  const TH: Obj = {x: mix(1240, 960, jD), y: mix(mix(570, 400, jR), 325, tl), w: mix(400, 520, slot) * mix(0.75, 1, inTH), h: mix(120, 190, slot) * mix(0.75, 1, inTH), o: inTH};
  const inBR = k(T.lb - 0.1, 0.6), bst = X([[T.then - 0.1, 0], [T.then + 0.5, 1]]);
  const BR: Obj = {x: mix(mix(960, 560, jB), 290, jD), y: mix(570, 462, tl), w: X([[T.req + 0.7, 370], [T.req + 1.2, 290]]), h: mix(112, 178, bst), o: inBR};
  /** the two servers that were not picked: they slide back under the one that was */
  const others = [-1, 1].map((d, i): Obj => { const out = k(T.pick + 0.05 + i * 0.1, 0.6), back = X([[T.node - 0.2 + i * 0.1, 0], [T.node + 0.6 + i * 0.1, 1]]); return {x: TH.x, y: TH.y + d * 200 * out * (1 - back), w: 400, h: 104, o: out > 0.01 && back < 0.999 ? 1 : 0}; });
  const three = X([[T.o43 - 0.2, 0], [T.o43 + 0.6, 1], [T.line + 1.6, 1], [T.line + 2.5, 0], [T.g1 + 0.9, 0], [T.gCb, 1], [T.gComp + 0.5, 1], [T.gComp + 1.2, 0]]);
  const OS: Obj = {x: 1590, y: mix(400, 325, tl), w: 380, h: mix(176, 334, three) * mix(0.5, 1, jO), o: jO > 0.3 ? 1 : jO / 0.3};
  const DB: Obj = {x: 1590, y: mix(mix(570, 745, jO), 600, tl), w: 300, h: 116, o: k(T.db - 0.1)};
  const SZ = 30, TPAD = 2 * 20 + 26 + 12, CW = TPAD + measure('Order 42', SZ), CH = 68;
  const RDW = 3 * CW + 2 * 16 + 2 * 26;
  const inRD = X([[T.ready - 0.7, 0], [T.ready, 1]]);
  const RD: Obj = {x: 960, y: mix(mix(TH.y, 745, inRD), 600, tl), w: mix(500, RDW, inRD), h: 160, o: inRD > 0.001 ? 1 : 0};
  const inWK = X([[T.leave - 0.7, 0], [T.leave, 1], [T.g1, 1], [T.g1 + 0.8, 0]]);
  const WK: Obj = {x: 960, y: mix(RD.y, 872, inWK), w: 520, h: mix(150, 176, inWK), o: inWK > 0.001 ? 1 : 0};

  const spot = (n: string): P2 => {
    if (n === 'BR') return [BR.x, BR.y]; if (n === 'TH') return [TH.x, TH.y + 28]; if (n === 'WK') return [WK.x, WK.y + 24 * inWK];
    const i = Number(n.slice(2)); return n[0] === 'O' ? [OS.x, OS.y + OS.h / 2 - 32 - CH / 2 - i * 80] : [RD.x + (i - 1) * (CW + 16), RD.y - 28];
  };
  type Card = {o: Obj; where: string; p: number; from: string; wait: number; waitO: number; live: boolean};
  const card = (h: Hop[], w: number): Card => {
    let pos = spot('BR'), from = 'BR', where = 'BR', p = 1, wait = 0, waitO = 0;
    h.forEach(([s, to, d = 0.6], i) => { if (t < s) return; from = where; where = to; p = ease(Math.min(1, (t - s) / d)); const q = spot(to); pos = [mix(pos[0], q[0], p), mix(pos[1], q[1], p)];
      const nx = h[i + 1]?.[0] ?? END; wait = to[0] === 'O' ? Math.min(1, Math.max(0, (t - s - d) / Math.max(0.2, nx - s - d - 0.25))) : from[0] === 'O' ? 1 : 0; waitO = to[0] === 'O' ? Math.max(0, (p - 0.8) / 0.2) : 1 - p; });
    return {o: {x: pos[0], y: pos[1], w, h: CH}, where, p, from, wait, waitO, live: t > h[0][0] && !(where === 'BR' && p > 0.999)};
  };
  const c42 = card(H42, CW), c43 = card(H43, CW), c44 = card(H44, CW), cRP = card(HRP, TPAD + labelW(t, LRP, SZ));
  if (t < T.os - 0.1 && t > T.then) { c42.wait = 0.85 * Math.min(1, (t - T.then) / (T.os - 0.4 - T.then)); c42.waitO = env(t, T.then, T.os - 0.6); }         // it waits inside the thread first
  const inside = (c: Card, w: string) => (c.where === w ? c.p : c.from === w ? 1 - c.p : 0);
  const early = t < T.loop, occ = Math.max(inside(c42, 'TH'), inside(c43, 'TH'), inside(c44, 'TH'), early ? inside(cRP, 'TH') : 0), occR = early ? 0 : inside(cRP, 'TH');
  const occO = Math.max(...['OS0', 'OS1', 'OS2'].flatMap((w) => [inside(c42, w), inside(c43, w), inside(c44, w)]));
  const occW = inside(cRP, 'WK');

  /* ── heat ── */
  const stuck = Math.max(env(t, T.cant, T.was43 - 0.3), env(t, T.too, T.twoSec), env(t, T.beh2, T.what), env(t, T.gComp + 0.6, END + 9));
  Object.assign(c42.o, max2([[c42.live ? 0.35 : 0, BLUE], [env(t, T.stood, T.fifty + 0.3), RED], [env(t, T.ans + 0.7, T.cb - 0.3), SAND], [env(t, T.runsEnd, T.sendsR + 0.8), SAND], [env(t, T.gets, T.total + 1.6), SAND], [env(t, T.cant, T.was43 - 0.3), RED], [env(t, T.stuck - 0.6, T.second), RED], [env(t, T.beh2, T.what), RED], [env(t, T.exactly, T.serves), BLUE], [env(t, T.gFree, T.gComp), GREEN], [env(t, T.gComp + 0.9, END + 9), RED]]));
  Object.assign(c43.o, max2([[c43.live ? 0.35 : 0, BLUE], [env(t, T.runs43 - 0.3, T.o44 - 0.6), SAND], [env(t, T.oneCb - 1.5, T.oneCb - 0.4), SAND], [env(t, T.was43, T.already), BLUE], [env(t, T.already + 0.4, T.too), SAND], [env(t, T.too, T.health), RED], [env(t, T.stuck - 0.5, T.second), RED], [env(t, T.serves, T.serves + 1.1), SAND], [env(t, T.gComp + 0.9, END + 9), RED]]));
  Object.assign(c44.o, max2([[c44.live ? 0.35 : 0, BLUE], [env(t, T.oneCb, T.compl), SAND], [env(t, T.health + 0.6, T.hWaits), BLUE], [env(t, T.hWaits, T.every), RED], [env(t, T.stuck - 0.4, T.second), RED], [env(t, T.second, T.twoSec - 0.2), SAND], [env(t, T.gComp + 1.0, END + 9), RED]]));
  Object.assign(cRP.o, max2([[cRP.live ? (early ? 0.35 : 0.55) : 0, early ? BLUE : SAND], [env(t, T.itself, T.real), SAND], [env(t, T.only, T.was43), RED], [env(t, T.none - 0.5, T.still), RED], [env(t, T.calls, T.same2 + 1), RED], [env(t, T.beh2, T.what), RED], [env(t, T.gComp + 0.6, END + 9), RED]]));
  Object.assign(TH, max2([[env(t, T.pick + 1.0, T.api), BLUE], [0.45 * occ, BLUE], [0.55 * occR, SAND], [env(t, T.oneTh, T.stood - 0.2), SAND], [env(t, T.stood, T.fifty + 0.3), RED], [env(t, T.free, T.o43 - 0.3), GREEN], [env(t, T.itself, T.real - 0.3), SAND], [stuck, RED], [env(t, T.same, T.none), SAND], [env(t, T.where, T.wrap), SAND], [env(t, T.gives, T.when), GREEN], [env(t, T.share, T.interrupts - 0.4), SAND], [env(t, T.leave + 0.8, T.wt), GREEN], [env(t, T.gOne, T.gFree - 0.3), SAND]]));
  const rung = (x: number) => env(t, x - 0.1, x + 0.4);
  Object.assign(OS, max2([[0.35 * occO, BLUE], [env(t, T.watches, T.free - 0.4), BLUE], [env(t, T.three, T.ans - 0.8), BLUE], [env(t, T.notices, T.cb), SAND], [env(t, T.lib, T.files - 0.4), SAND], [env(t, T.few, T.timers - 1.8), SAND], [env(t, T.accept, T.alive), GREEN], [env(t, T.gFree, T.gComp), GREEN]]));
  Object.assign(DB, max2([[env(t, T.db, T.then), BLUE], [env(t, T.almost, T.oneTh - 1), BLUE], [env(t, T.ans, T.ans + 1.4), SAND], [env(t, T.thenDb + 0.4, T.io - 0.6), BLUE], [env(t, T.already, T.already + 1), SAND], [env(t, T.itsDb, T.behind - 0.4), GREEN], [env(t, T.when + 0.6, T.serves), BLUE], [env(t, T.files, T.few), BLUE]]));
  Object.assign(RD, max2([[env(t, T.ready, T.ready + 1.2), SAND], [env(t, T.line, T.picks), SAND], [env(t, T.take, T.take + 1.2), SAND], [0.7 * env(t, T.every, T.second), RED]]));
  Object.assign(WK, max2([[occW * (1 - 0.0), SAND]]));
  const bs: Steps = [[0, ''], [T.then + 0.1, 'Waiting'], [T.sendsR + 1.1, 'Answered'], [T.loop + 1, 'Waiting'], [T.some + 2.7, 'Answered'], [T.files - 1.2, 'Waiting'], [T.check + 3.5, 'Answered'], [T.works + 0.8, 'Waiting'], [T.works + 6.9, 'Answered'], [T.moment - 1.1, 'Waiting'], [T.io + 1.8, 'Answered'], [T.rep + 0.1, 'Waiting'], [T.accept + 0.7, 'Connected'], [T.cant, 'Waiting'], [T.total + 1.5, 'Answered'], [T.time - 0.6, 'Waiting'], [T.way + 1.5, 'Answered'], [T.interrupts + 1.6, 'Waiting'], [T.leave + 2.1, 'Answered'], [T.g1 + 0.6, 'Waiting']];
  const bc = {Answered: GREEN, Connected: GREEN}[cur(bs, t)] ?? (stuck > 0.3 ? RED : SAND);
  Object.assign(BR, max2([[env(t, T.accept + 0.6, T.alive + 0.8), GREEN], [rung(T.sendsR + 1.2), SAND], [rung(T.total + 1.6), RED], [env(t, T.stuck, T.second), RED]]));

  /* ── wires ── */
  const F = dist(t), Fin = 110 * t;
  const gone = (o: Obj, sx: number, sy: number): P2 => [o.x + (sx * o.w) / 2, o.y + (sy * o.h) / 2];
  const wBT = [gone(BR, 1, -0.3 * jR), gone(TH, -1, 0)] as const, wTO = [gone(TH, 1, 0), gone(OS, -1, mix(0.2, 0, jR))] as const;
  const wOD = [gone(OS, 0, 1), gone(DB, 0, -1)] as const, wOR = [gone(OS, -1, 0.62), gone(RD, 1, -0.1)] as const, wRT = [gone(RD, 0, -1), gone(TH, 0, 1)] as const, wBR = [gone(BR, 1, 0.35), gone(RD, -1, 0)] as const;
  const F0 = dist(T.ready - 0.5);
  const flowBT = t < T.ready - 0.5 ? F : 2 * F0 - F;                                                    // requests in, then responses out
  const dbSigs: LSig[] = [T.os + 0.8, T.watches + 0.3, T.o43 + 2.9, T.o44 + 1.6, T.three + 0.6, T.three + 3.0, T.round + 0.7, T.few + 0.3, T.works + 2.9, T.works + 4.3, T.thenDb + 0.6, T.both + 1.9, T.gets + 0.3, T.itsDb + 0.05, T.when + 0.7, T.exactly, T.way + 3.0, T.wt + 1.6, T.g1 + 2.2].map((x) => ({at: x, c: BLUE}));
  const dbBack: LSig[] = [T.ans + 0.2, T.line - 0.7, T.line + 0.3, T.some - 0.2, T.files + 2.6, T.check + 0.3, T.works + 3.0 - 0.1, T.works + 4.4, T.io - 1.2, T.already, T.total - 0.8, T.behind - 0.95, T.serves + 0.8, T.way + 3.1 + 0.3, T.wt + 1.8, T.gFree + 0.5].map((x) => ({at: x, c: SAND, back: true}));

  /** one lap of the loop: thread → operating system → ready → thread */
  const laps = [T.loop + 1.9, T.lib - 2.3, T.lib - 0.1, T.timers, T.poll + 0.1, T.names + 1.2, T.gOne].flatMap((x) => [x, x + 0.42, x + 0.84]);
  const lap = (n: number): LSig[] => laps.filter((_, i) => i % 3 === n).map((x) => ({at: x, c: SAND, d: 0.42}));

  /* ── time strip ── */
  const two = X([[T.rep - 0.4, 0], [T.rep + 0.4, 1], [T.fix, 1], [T.eight - 0.2, 0]]);
  const s1 = X([[T.fifty - 0.4, 0], [T.fifty + 0.3, 1], [T.sends, 1], [T.sends + 0.7, 0]]), s2 = X([[T.at50 - 1.4, 0], [T.at50 - 0.6, 1], [T.fix, 1], [T.eight - 0.2, 0]]);
  const inO = Math.max(s1, s2), inR = X([[T.rep, 0], [T.rep + 0.8, 1], [T.leave - 0.8, 1], [T.leave - 0.1, 0]]);
  const sc = X([[T.second - 0.6, 1], [T.second + 0.4, 0.5], [T.twoSec - 0.6, 0.5], [T.twoSec, 1]]);
  const MS = 0.6 * sc, X0 = 385, SPAN = 2040 * 0.6, BH = 58;
  const yR = mix(880, 836, Math.max(two, t < T.rep + 1 ? 1 : 0)), yO = mix(880, 922, two);
  // how far each run has got, in milliseconds. Every attempt drains the strip and plays it again
  const ms = lin([[T.comp, 0], [T.comp2 + 0.5, 2000], [T.both - 0.5, 2000], [T.both + 0.3, 0], [T.starts, 0], [T.hundred + 0.6, 100], [T.in42 + 0.3, 115], [T.second - 0.2, 1500], [T.twoSec + 0.6, 2000], [T.gets, 2000], [T.total - 0.3, 2040],
    [T.make, 2040], [T.make + 0.7, 0], [T.slice, 0], [T.time + 0.6, 2040], [T.calling - 0.5, 2040], [T.calling + 0.2, 0], [T.calling + 1.2, 0], [T.sec3 + 0.3, 2000], [T.still, 2040], [T.wrap - 0.2, 2040], [T.wrap + 0.6, 0], [T.calls, 0], [T.same2 + 0.7, 2040], [T.add - 0.1, 2040], [T.add + 0.7, 0], [T.add + 1.3, 0], [T.beh2, 2040], [T.what - 0.1, 2040], [T.what + 0.6, 0],
    [T.interrupts + 1.2, 0], [T.finish + 1.6, 2000]]);
  const second = X([[T.second - 0.1, 0], [T.four, 1], [T.twoSec - 0.7, 1], [T.twoSec - 0.1, 0]]);
  const solo = t < T.both + 0.45;                                                                        // chapter 2: the report alone
  const msR = Math.min(2000, ms);
  const bel = X([[T.slice - 0.2, 0], [T.slice, 1], [T.doesnt - 0.1, 1], [T.anything + 0.2, 0]]), notch = X([[T.micro - 0.6, 0], [T.micro + 0.2, 1], [T.what, 1], [T.what + 0.6, 0]]), cores = X([[T.eight - 0.6, 0], [T.eight + 0.2, 1]]);
  const gap = 1 - Math.max(0.42 * bel, 0.05 * notch, 0.2 * cores), seg = 250;
  const waitMs = solo ? 0 : mix(Math.max(0, msR - 100) * (1 - bel), 3900, second);
  const o40 = solo ? 0 : Math.min(40, Math.max(0, ms - 2000)) * (1 - second);
  const own = X([[T.when, 0], [T.when + 1.0, 40], [T.way + 0.4, 40], [T.way + 0.9, 0]]);                      // the order's own wait, with nobody in front
  const cIn = lin([[T.fifty, 0], [T.twoS + 0.5, 50], [T.at50 - 0.4, 50]]), cIn2 = lin([[T.at50 - 0.5, 0], [T.allDone - 0.2, 50]]);
  const pile = X([[T.allDone - 0.1, 0], [T.sixty - 0.2, 1]]), oneO = X([[T.because, 0], [T.because + 0.7, 1]]), cellsOut = X([[T.both - 0.5, 0], [T.both + 0.1, 1]]);
  const cellsN = t < T.at50 - 0.6 ? cIn : cIn2;

  const resO: Steps = [[0, ''], [T.twoS, '2,000 ms'], [T.sends - 0.2, ''], [T.sixty, '~60 ms'], [T.because + 0.5, '40 ms'], [T.both - 0.4, ''], [T.four, '3,900 ms'], [T.twoSec - 0.6, ''], [T.n1940, '1,940 ms'], [T.make, ''], [T.b1940, '1,940 ms'], [T.wrap - 0.2, ''], [T.same2 + 0.7, '1,940 ms'], [T.add - 0.1, ''], [T.beh2, '1,940 ms'], [T.what, ''], [T.when + 0.8, '40 ms'], [T.way + 0.3, '']];
  const resR: Steps = [[0, ''], [T.comp2, '2,000 ms'], [T.both - 0.4, '']];
  const resC = t > T.four - 0.1 && !(t > T.when && t < T.interrupts) ? RED : D.text;
  const labO: Steps = [[0, '50 orders'], [T.because + 0.3, 'Order 42']], labR: Steps = [[0, 'Report'], [T.eight - 0.4, '8 cores']];
  const redBar = Math.max(env(t, T.behind, T.make - 0.3), env(t, T.only, T.was43));
  const row = (y: number, p: number, icons: [number, Icon][], lab: Steps, res: Steps, col: string, bars: React.ReactNode, key: string, from: number) => p > 0.004 && <React.Fragment key={key}>
    <div style={{position: 'absolute', left: X0, top: y - BH / 2, width: SPAN * p, height: BH, boxSizing: 'border-box', background: G.g6, border: `1.5px solid ${G.g5}`, borderRadius: 4, overflow: 'hidden'}}>{bars}</div>
    <div style={{position: 'absolute', left: 150, width: 215, top: y - 20, height: 40, display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 12, opacity: Math.max(0, (p - 0.3) / 0.7), transform: `translateX(${(1 - p) * 60}px)`}}><Ic steps={icons} s={28} c={G.g2} /><Roll size={32} steps={lab} color={G.g2} /></div>
    <div style={{position: 'absolute', left: X0 + SPAN + 12, width: 200, top: y - 19, textAlign: 'center'}}><Roll size={38} steps={res} color={col} /></div>
  </React.Fragment>;
  const block = (key: string, x: number, w: number, c: string, fill: number, border = 0, radius = 2) => w > 0.3 && <div key={key} style={{position: 'absolute', left: x, top: 4, height: BH - 11, width: w, boxSizing: 'border-box', borderRadius: radius, background: `color-mix(in srgb, ${c} ${Math.round(fill)}%, ${G.g6})`, border: border ? `1.5px solid color-mix(in srgb, ${c} ${border}%, ${G.g6})` : 'none'}} />;
  const rBars = <>
    {Array.from({length: 8}, (_, i) => { const w = Math.min(seg * gap, msR - i * seg) * MS; const lit = cores > 0 && i > 0 ? mix(78, 14, cores) : 78; return block(`r${i}`, i * seg * MS, w + (gap > 0.995 && msR > (i + 1) * seg ? 1.5 : 0), redBar > 0.001 ? `color-mix(in srgb, ${RED} ${Math.round(100 * redBar)}%, ${SAND})` : SAND, lit + 14 * redBar, 0, gap > 0.995 ? 0 : 2); })}
    {block('r2', 2000 * MS + 6, 2000 * MS * second - 6, SAND, 40, 80)}
  </>;
  const oBars = <>
    {(t < T.sends + 1 || (t > T.at50 - 0.6 && cellsOut < 1)) && Array.from({length: 50}, (_, i) => { const p = Math.min(1, Math.max(0, cellsN - i)); const x = mix(i * 40, i * 0.4, pile) * (1 - oneO); return block(`c${i}`, x * 0.6 + 1, (40 * 0.6 - 4) * p * (1 - cellsOut), BLUE, 60); })}
    {bel > 0.001 && Array.from({length: 8}, (_, i) => block(`b${i}`, (i * seg + seg * (1 - 0.42 * bel) + 8) * MS, Math.max(0, Math.min(seg * 0.42 * bel - 16, msR - i * seg - seg * 0.6)) * MS, BLUE, 75))}
    {block('w', 100 * MS, waitMs * MS, RED, 22, 85)}
    {block('o', (100 + 1900) * MS + 1, o40 * MS - 1, BLUE, 90)}
    {block('own', 100 * MS, own * MS, BLUE, 90)}
  </>;

  /* ── status inside the thread's slot, title ── */
  const sl: Steps = [[0, ''], [T.free - 0.2, 'Free'], [T.sleep, 'Sleeping'], [T.some + 0.8, 'Free']];
  const title: Steps = [[0, ''], [T.oneTh, 'One thread'], [T.sends, ''], [T.oneCb, 'One callback at a time'], [T.loop + 1.9, 'Event loop'], [T.lib, 'libuv'], [T.timers, 'Timers'], [T.poll, 'Poll'], [T.check, 'Check'], [T.names, 'Event loop'], [T.io, 'I/O-bound'], [T.rep, 'GET /report'], [T.cpu, 'CPU-bound'], [T.both, 'Same server'], [T.hundred, 'GET /orders/42'], [T.alive, 'Looks alive'], [T.cant, "Can't start"], [T.stuck, 'Everyone is stuck'], [T.second, 'Two reports'], [T.twoSec, 'Order 42 runs'], [T.n1940, '1,940 ms instead of 40'], [T.behind, 'Behind the wrong request'],
    [T.make, 'Make it async?'], [T.slice, 'A slice for everyone?'], [T.doesnt, "Async doesn't slice"], [T.calling, 'async function'], [T.where, 'Same thread'], [T.wrap, 'new Promise'], [T.same2, 'Same thread'], [T.add, 'await, already resolved'], [T.micro, 'Microtask'], [T.what, 'await'], [T.when, 'await = really waiting'], [T.way, 'A way to wait'], [T.share, 'Not a way to share'], [T.interrupts, 'Nothing interrupts'], [T.rtc + 1.9, 'Run to completion'], [T.oneCore, 'One thread, one core'], [T.leave, 'Leave this thread'], [T.wt, 'Worker threads'], [T.gOne, 'One thread'], [T.gCb, 'One callback at a time'], [T.gFree, 'Waiting is free'], [T.gComp, 'Computing blocks everyone']];

  /* ── drawing ── */
  const head = (icon: React.ReactNode, label: React.ReactNode) => <div style={{height: 44, display: 'flex', alignItems: 'center', gap: 14}}>{icon}{label}</div>;
  const dip = notch * 9 * Math.max(0, Math.sin((t - T.micro) * 5.2));                                     // a microtask: steps out of the slot and straight back in
  const work = ((t * 0.7) % 1) * 140 - 40;                                                                // the report computing: a stripe that never stops, clipped to its track
  const drawCard = (c: Card, L: Steps, I: [number, Icon][], name: string, dy = 0) => c.live && <Box key={name} s={{...c.o, y: c.o.y - dy}} name={name}>
    <div style={{display: 'flex', alignItems: 'center', gap: 12}}><Ic steps={I} s={26} /><Roll size={SZ} steps={L} /></div>
    {c.waitO > 0.01 && c.wait > 0 && <div style={{position: 'absolute', left: 10, right: 10, bottom: 6, height: 4, borderRadius: 2, background: G.g4, opacity: c.waitO}}><div style={{width: `${100 * c.wait}%`, height: '100%', borderRadius: 2, background: c.wait > 0.99 ? GREEN : BLUE}} /></div>}
    {name === 'RP' && !early && Math.max(occR, occW) > 0.7 && <div style={{position: 'absolute', left: 10, right: 10, bottom: 5, height: 6, borderRadius: 2, background: G.g4, overflow: 'hidden', opacity: (Math.max(occR, occW) - 0.7) / 0.3}}>
      <div style={{position: 'absolute', left: `${Math.max(0, work)}%`, width: `${Math.max(0, Math.min(100, work + 40) - Math.max(0, work))}%`, height: '100%', borderRadius: 2, background: c.o.hc ?? SAND}} /></div>}
  </Box>;
  const under = t > T.leave - 0.1 && t < T.gComp + 0.35;                                                  // on its way to and from the worker it slides below the ready line
  const icS = 32;
  return (<AbsoluteFill>
    {/* wires */}
    {others.map((o, i) => (o.o ?? 0) > 0 && <Link key={i} p={gone(BR, 1, 0)} q={gone(o, -1, 0)} draw={k(T.pick + 0.3 + i * 0.1, 0.4)} undraw={k(T.node - 0.5 + i * 0.05, 0.3)} flow={F} />)}
    <Link p={wBT[0]} q={wBT[1]} draw={k(T.pick + 0.2, 0.4)} flow={flowBT} sigs={[{at: T.pick + 0.65, c: BLUE}, {at: T.api - 0.1, c: BLUE}]} />
    <Link p={gone(TH, 1, 0)} q={gone(DB, -1, 0)} draw={k(T.db + 0.1, 0.4)} undraw={k(T.os - 1.3, 0.4)} flow={F} sigs={[{at: T.db + 0.6, c: BLUE}, {at: T.almost, c: BLUE}, {at: T.sends + 0.5, c: BLUE}]} />
    <Link p={wTO[0]} q={wTO[1]} draw={k(T.os - 0.3, 0.4)} flow={F} sigs={lap(0)} />
    <Link p={wOD[0]} q={wOD[1]} draw={k(T.os - 0.1, 0.4)} flow={F} sigs={[...dbSigs, ...dbBack]} />
    <Link p={wOR[0]} q={wOR[1]} draw={k(T.ready - 0.2, 0.4)} flow={F} sigs={lap(1)} />
    <Link p={wRT[0]} q={wRT[1]} draw={k(T.ready + 0.1, 0.4)} flow={F} sigs={lap(2)} />
    <Link p={wBR[0]} q={wBR[1]} draw={k(T.ready + 0.2, 0.4)} flow={Fin} sigs={[{at: T.accept + 0.1, c: GREEN, back: true, d: 0.6}, {at: T.every, c: BLUE}, {at: T.every + 1.2, c: BLUE}, {at: T.stuck + 0.6, c: BLUE}]} />

    {/* worker thread and the report on its way there: both slide out from under the ready line */}
    {(WK.o ?? 0) > 0 && <Box s={WK} name="WK"><div style={{alignSelf: 'flex-start', paddingTop: 16, opacity: Math.max(0, (inWK - 0.8) / 0.2)}}>{head(<Cpu size={icS} color={G.g1} strokeWidth={1.7} />, <Roll size={34} steps={[[0, 'Another thread'], [T.wt, 'Worker thread']]} />)}</div></Box>}
    {under && drawCard(cRP, LRP, IRP, 'RP')}
    {/* the ready line slides out from under the thread */}
    {(RD.o ?? 0) > 0 && <Box s={RD} name="RD"><div style={{alignSelf: 'flex-end', paddingBottom: 14, opacity: Math.max(0, (inRD - 0.85) / 0.15)}}>{head(<Inbox size={icS} color={G.g1} strokeWidth={1.7} />, <Glyphs text="Ready" at={T.ready - 0.1} size={34} />)}</div></Box>}

    {others.map((o, i) => (o.o ?? 0) > 0 && <Box key={i} s={o} name={`S${i}`}><Server size={32} color={G.g2} strokeWidth={1.7} /><Glyphs text="Server" at={T.pick + 0.2 + i * 0.1} size={34} color={G.g2} /></Box>)}
    {/* thread, with the slot for what runs now */}
    <Box s={TH} name="TH"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {head(<><Ic steps={[[0, Server], [T.oneTh, Cpu]]} s={36} /></>, <Roll size={38} steps={[[0, 'Server'], [T.node, 'Node process'], [T.api, 'Your API'], [T.oneTh, 'JS thread']]} />)}
      <div style={{height: 100 * slot, opacity: Math.max(0, (slot - 0.8) / 0.2), overflow: 'hidden', display: 'flex', alignItems: 'flex-end'}}>
        <div style={{width: 470, height: 84, boxSizing: 'border-box', border: `1.5px solid ${G.g4}`, borderRadius: 4, background: '#000', display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Roll size={28} steps={sl} color={G.g3} /></div></div>
    </div></Box>
    {t > T.req && <div style={{position: 'absolute', left: TH.x + TH.w / 2 - 54, top: TH.y - TH.h / 2 + 20, opacity: Math.min(1, slot)}}><Ring c={occR > 0.5 ? RED : occ > 0.3 ? SAND : GREEN} s={30} /></div>}

    {/* operating system (what waits) and database */}
    {(DB.o ?? 0) > 0 && <Box s={DB} name="DB" dim={env(t, T.noDb, T.itself)}><Ic steps={[[0, Database], [T.files - 0.3, FileText], [T.timers - 1.6, Database]]} s={icS} /><Roll size={36} steps={[[0, 'Database'], [T.files - 0.3, 'Files'], [T.timers - 1.6, 'Database']]} /></Box>}
    {jO > 0 && <Box s={OS} name="OS" dim={env(t, T.noDb, T.itself)}><div style={{alignSelf: 'flex-start', paddingTop: 16, opacity: Math.max(0, (jO - 0.85) / 0.15)}}>{head(<Monitor size={icS} color={G.g1} strokeWidth={1.7} />, <Roll size={32} steps={[[0, 'Operating system'], [T.few - 0.3, 'libuv threads'], [T.timers - 1.2, 'Operating system']]} />)}</div></Box>}

    {/* the cards */}
    {drawCard(c44, L44, I44, 'C44')}
    {drawCard(c43, L43, I43, 'C43')}
    {drawCard(c42, L42, [[0, Package]], 'C42')}
    {!under && drawCard(cRP, LRP, IRP, 'RP', dip)}

    {/* browser: cards come out from under it and go back under it */}
    {(BR.o ?? 0) > 0 && <Box s={BR} name="BR"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      {head(<Ic steps={[[0, Network], [T.req, Globe]]} s={34} />, <Roll size={38} steps={[[0, 'Load balancer'], [T.req, 'Browser'], [T.o43, 'Browsers']]} />)}
      <div style={{height: 66 * bst, opacity: Math.max(0, (bst - 0.8) / 0.2), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 12}}><Ring c={bc} s={28} /><Roll size={30} steps={bs} color={G.g1} /></div>
    </div></Box>}

    {/* time strip */}
    {row(yO, inO, [[0, Package]], labO, resO, resC, oBars, 'O', T.fifty)}
    {row(yR, inR, [[0, BarChart3], [T.eight - 0.4, Cpu]], labR, resR, D.text, rBars, 'R', T.rep)}

    <div style={{position: 'absolute', left: 0, width: W, top: 100, textAlign: 'center'}}><Roll size={54} steps={title} colorAt={[T.gFree, SAND]} /></div>

    <Reveal at={T.loop + 0.2} dur={1.4} term="Event loop" def="run what is ready, to the end, then go round again" />
    <Reveal at={T.rtc} dur={1.4} term="Run to completion" def="nothing interrupts running JavaScript" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: [...revealCues(T.loop + 0.2), ...revealCues(T.rtc)] as Cue[]}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'The event loop', 'Why one slow report freezes every request');
