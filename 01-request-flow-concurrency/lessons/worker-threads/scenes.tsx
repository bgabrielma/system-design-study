/**
 * Worker threads (narrator am_michael). One continuous scene, left to right: requests → main thread → messages → worker.
 *   The report's work is one box: it blocks the main thread, then moves to the worker that slides out from under it.
 *   Each thread shows its own event loop and memory. A block of data is copied, transferred and shared between the two memories.
 *   The worker becomes 100 workers, then a pool of 8. The machine's 8 cores stay at the bottom and show who is really computing.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ban, BarChart3, Clock, Cpu, Database, FileText, HardDrive, Hash, Layers, Mail, MemoryStick, Package, RefreshCw, Share2, Archive} from 'lucide-react';
import {Cue, D, makePoster, makeStage, measure, MONO, Reveal, revealCues, Scene, useFontsReady, useT, W} from '../ds';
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
  report: at('The report'), comp: at('computes for'), two: at('two seconds,'), only: at('the only thread'), js: at('your JavaScript.'), o42: at('Order 42 needs'), n40: at('40 milliseconds.'), waits: at('It waits'), almost: at('almost two'),
  async: at("Async doesn't"), same: at('the same thread'), machine: at('at the machine'), eight: at('eight cores.'), one: at('is using one'), give: at('So give'), own: at('its own.'),
  wt: at('a worker thread'), proc: at('Same process'), ownT: at('its own JavaScript'), ownL: at('its own event'), ownM: at('its own memory'), dont: at("Don't mix"), uv: at('the threads that'), uvHas: at('already has'), files: at('reading files'), hash: at('hashing a'), they: at("They don't"), aWorker: at('A worker does.'),
  replay: at('Now replay'), zero: at('At zero'), comes: at('report comes in'), doesnt: at("doesn't compute it"), sends: at('It sends a'), post: at('post message'), back: at('And it goes'), hundred: at('At 100'), c42: at('order 42 comes'), free: at('thread is free'), later: at('40 milliseconds later'), answered: at("it's answered"),
  all: at('All this time'), comp2: at('is computing.'), at2: at('At two seconds'), msgBack: at('sends a message', a.c4), total: at('the total'), ansRep: at('answers the report'), went: at('The order went'), n1940: at('1,940'), to40: at('to 40.'), still: at('still takes'), faster: at("doesn't make"), moves: at('It moves it'), way: at('the way.'), make: at('To make the'), split: at('split it,'), piece: at('each piece'), diff: at('different worker'),
  why: at('Why messages'), cant: at("can't see"), copied: at('is copied.'), fn: at('And a function'), sent: at("can't be sent"), small: at('For a small'), nothing: at("that's nothing"), mb: at('For 100 megabytes'), stops: at('stops to copy'), hold: at('now you hold'), twice: at('twice.'),
  transfer: at('So you can'), noCopy: at('Nothing is copied'), itMoves: at('It moves to'), side: at('on your side'), empty: at("it's empty"), share: at('Or you can'), sab: at('A shared array'), bothSee: at('both threads see'), bothW: at('both can write'), sameTime: at('the same time'), safe: at('keeping that safe'),
  every: at('So, one new'), start: at('Starting one'), ms30: at('30 milliseconds'), mb12: at('12 megabytes'), each: at('Every time'), r100: at('And 100 reports'), w100: at('100 workers'), fight: at('fighting for'), few: at('start a few'), keep: at('keep them'), goes: at('A report goes'), freeW: at('a free worker'), busy: at("If they're"), line: at('waits in line'),
  pool: at('a worker pool'), size: at('Its size'), cores: at('number of cores'), more: at('More workers than'), never: at('And if the line'), machines: at('more machines'),
  f42: at('And order 42?'), should: at('Should that go'), no: at('No.', a.f2), db: at('the database'), need: at("doesn't need a"), inW: at('In a worker,'), somewhere: at('somewhere else'), hashing: at('Hashing a', a.f1), runs: at('already runs'), noW: at('No worker needed'), forComp: at('Workers are for'),
  g1: a.g1, waiting: at('waiting stays'), loop: at('the event loop,', a.g2), compG: at('computing goes'), poolG: at('small pool'), conn: at('messages connect'),
};

/* ── local pieces (wires, ring, icon and label width as in the TCP lesson) ── */
type HSig = {at: number; d: number; c: string; back?: boolean};
/** Wire through any list of points, with fill → drain signals and quiet grey traffic. */
const PWire: React.FC<{pts: [number, number][]; draw: number; fromEnd?: boolean; sigs?: HSig[]; flow: number}> = ({pts, draw, fromEnd, sigs = [], flow}) => {
  const t = useT(); if (draw < 0.005) return null;
  const ls = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1])), tot = ls.reduce((s, x) => s + x, 0);
  if (tot < 2) return null;
  const pt = (f: number): [number, number] => { let d = Math.min(1, Math.max(0, f)) * tot; for (let i = 0; i < ls.length; i++) { if (d <= ls[i] || i === ls.length - 1) { const q = ls[i] ? Math.min(1, d / ls[i]) : 0; return [mix(pts[i][0], pts[i + 1][0], q), mix(pts[i][1], pts[i + 1][1], q)]; } d -= ls[i]; } return pts[0]; };
  const seg = (f0: number, f1: number) => { const out = [pt(f0)]; let acc = 0; ls.forEach((l, i) => { acc += l; const f = acc / tot; if (i < ls.length - 1 && f > f0 && f < f1) out.push(pts[i + 1]); }); out.push(pt(f1)); return out.map((p) => p.join(',')).join(' '); };
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <polyline points={fromEnd ? seg(1 - draw, 1) : seg(0, draw)} fill="none" stroke={G.g4} strokeWidth={2} />
    {draw > 0.98 && <polyline points={seg(0, 1)} fill="none" stroke={G.g3} strokeWidth={3} strokeDasharray="46 74" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const h = ease(Math.min(1, Math.max(0, (t - g.at) / g.d))), tl = ease(Math.min(1, Math.max(0, (t - g.at - g.d * 0.65) / (g.d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= 0.999) return null;
      return <polyline key={i} points={g.back ? seg(1 - h, 1 - tl) : seg(tl, h)} fill="none" stroke={g.c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>;
};
const Ic: React.FC<{steps: [number, Icon][]; s: number; c?: string}> = ({steps, s, c = G.g1}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const p = j > 0 ? k(steps[j][0], 0.44) : 1; const I = p < 0.5 ? steps[j - 1][1] : steps[j][1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${Math.abs(1 - 2 * p)})`}}><I size={s} color={c} strokeWidth={1.7} style={{display: 'block'}} /></div>;
};
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={32} height={32} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
/** Width for a rolling label: fits the old and the new text, widens before the roll, narrows after. */
const labelW = (t: number, steps: Steps, size: number, min = 0) => {
  let w = 0;
  steps.forEach(([ti, s], i) => {
    const next = steps[i + 1]?.[0] ?? 1e9;
    const up = i === 0 ? 1 : ease(Math.min(1, Math.max(0, (t - ti + 0.35) / 0.35))), down = ease(Math.min(1, Math.max(0, (t - next - 0.4 - s.length * 0.03) / 0.35)));
    w = Math.max(w, mix(min, measure(s, size), up * (1 - down)));
  });
  return w;
};
/** Roll in the code font. */
const MRoll: React.FC<{steps: Steps; size: number; color?: string}> = ({steps, size, color = G.g1}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const [tj, cur] = steps[j], prev = j > 0 ? steps[j - 1][1] : ''; const m = (s: string) => measure(s, size, 500, MONO);
  const all = j > 0 ? k(tj, 0.35 + cur.length * 0.03) : 1;
  const layer = (s: string, isNew: boolean) => <span style={{position: 'absolute', right: 0, top: 0, whiteSpace: 'pre'}}>{[...s].map((c, i) => { const p = j === 0 ? 1 : k(tj + i * 0.03, 0.35);
    return <span key={i} style={{display: 'inline-block', transform: `translateY(${isNew ? (1 - p) * 0.7 : -p * 0.7}em)`, opacity: isNew ? p : 1 - p, filter: `blur(${(isNew ? 1 - p : p) * 4}px)`}}>{c}</span>; })}</span>;
  return <span style={{display: 'inline-block', position: 'relative', width: mix(m(prev || cur), m(cur), all), height: '1em', lineHeight: 1, fontFamily: MONO, fontWeight: 500, fontSize: size, color}}>{prev && all < 1 && layer(prev, false)}{layer(cur, true)}</span>;
};

/* ── labels ── */
const msgL: Steps = [[0, 'Message'], [T.sends + 0.2, 'Year 2026'], [T.at2, 'Total'], [T.every - 0.6, 'Report'], [T.goes - 0.4, 'Report 1'], [T.busy, 'Report 9'], [T.never, 'Report 40'], [T.f42, 'Order 42'], [T.no, 'Database'], [T.g1, 'Message']];
const msgI: [number, Icon][] = [[0, Mail], [T.every - 0.6, BarChart3], [T.f42, Package], [T.no, Database], [T.g1, Mail]];
const wkL: Steps = [[0, 'Worker'], [T.piece, '4 workers'], [T.why, 'Worker'], [T.w100, '100 workers'], [T.few, 'Workers'], [T.pool, 'Worker pool']];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const pres = (iv: [number, number][], u = 0.6, d = 0.5) => Math.max(0, ...iv.map(([t0, t1]) => X([[t0, 0], [t0 + u, 1]]) * (1 - X([[t1, 0], [t1 + d, 1]]))));
  const NEVER = END + 9;
  const max2 = (l: [number, string][]) => { let h = 0, c = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
  const FL = 110 * t;

  /* ── phases ── */
  const jw = X([[T.give + 0.2, 0], [T.give + 1.4, 1]]);                                  // the worker slides out from under the main thread
  const own = X([[T.ownL - 0.4, 0], [T.ownL + 0.3, 1]]);                                 // both threads show their loop…
  const ownM = X([[T.ownM - 0.4, 0], [T.ownM + 0.3, 1]]);                                // …and their memory
  const dm = pres([[T.why - 0.1, T.every - 0.1]], 0.8, 0.7);                              // memory opens up
  const lv = pres([[T.uv - 0.1, T.replay - 0.2], [T.hashing - 0.2, T.g1 - 0.1]], 0.7, 0.6);  // libuv's threads
  const crs = pres([[T.eight - 0.7, NEVER]], 0.6);
  const grid = X([[T.r100 - 0.2, 0], [T.r100 + 0.5, 1]]);                                // worker box → many workers
  const few = X([[T.few - 0.1, 0], [T.few + 0.9, 1]]);                                   // 100 → 8
  const m2 = pres([[T.machines - 0.2, T.f42 - 0.2]], 0.8, 0.7);                           // a second machine

  /* ── the clock of the two replays ── */
  const clA = X([[T.comp, 0], [T.o42, 100], [T.waits, 420], [T.async - 0.1, 2040]]);
  const clB = X([[T.zero, 0], [T.back, 40], [T.hundred + 0.5, 100], [T.later, 100], [T.answered + 0.2, 140], [T.all, 160], [T.at2 + 0.6, 2000]]);
  const ms = Math.round(t < T.replay ? clA : clB);
  const prog = t < T.replay ? (t < T.give + 1.2 ? Math.min(1, clA / 2000) * (1 - X([[T.give, 0], [T.give + 1.0, 1]])) : X([[T.give + 1.2, 0], [T.replay - 0.2, 1]])) : Math.min(1, Math.max(0, (clB - 25) / 1975));

  /* ── boxes ── */
  const CY = 430, TW = 350, HT = mix(mix(270, 360, own), 450, ownM), RW = 360;
  const inR = k(0.25, 0.6), inM = k(T.comp - 0.3, 0.6), inO = k(T.o42 - 0.1, 0.6);
  const cy = mix(540, CY, Math.max(crs * 0.6, jw));
  const RP: Obj = {x: mix(707, 305, jw), y: cy - 95 * inO, w: RW * mix(0.7, 1, inR), h: 140 * mix(0.7, 1, inR), o: inR};
  const OR: Obj = {x: RP.x, y: cy + 95 * inO, w: RW * mix(0.7, 1, inO), h: 140 * mix(0.7, 1, inO), o: inO};
  const MT: Obj = {x: mix(1217, 815, jw), y: cy, w: TW * mix(0.7, 1, inM), h: HT * mix(0.7, 1, inM), o: inM};
  const wp = X([[T.give + 0.2, 0], [T.give + 1.4, 1]]) * (1 - pres([[T.start - 1.5, T.start - 0.75]], 0.7, 0.8));    // at "one new worker" it starts again
  const WK: Obj = {x: mix(MT.x, 1610, wp), y: cy, w: mix(TW - 10, TW, wp), h: mix(HT - 10, HT, wp), o: wp > 0.004 ? 1 : 0};
  const top = (b: Obj) => b.y - b.h / 2, slot = (i: number) => 207 + 90 * i;               // slot centres inside a thread box
  const S0 = cy - 225;                                                                 // top edge of a full-size thread box

  /* ── the report's work: one box, first on the main thread, then on the worker ── */
  const jp = pres([[T.comp + 0.1, T.replay], [T.sends + 1.7, T.why - 0.2]], 0.5);
  const JOB: Obj = {x: t < T.zero ? mix(MT.x, WK.x, 1) : WK.x, y: top(MT) + 207, w: 300 * mix(0.8, 1, jp), h: 76 * jp, o: jp > 0.05 ? 1 : 0};
  if (t < T.give + 0.2) JOB.x = MT.x;

  /* ── a block of data, in one memory, in both, or between them ── */
  const slotY = top(MT) + 367, MIDX = 1212.5, DW = 262;
  const dIn = pres([[T.cant - 0.2, T.every - 0.2]], 0.5);
  const mv = X([[T.itMoves, 0], [T.itMoves + 1.0, 1], [T.share, 1], [T.share + 0.9, 0.5]]);
  const SL: Obj = {x: mix(MT.x, WK.x, mv), y: slotY, w: DW, h: 70 * dIn, o: dIn > 0.05 ? 1 : 0};
  const cp = Math.max(pres([[T.copied - 0.3, T.fn - 0.1]], 0.9), X([[T.stops - 0.6, 0], [T.stops + 1.2, 1]]) * (1 - X([[T.transfer, 0], [T.transfer + 0.8, 1]])));
  const SC: Obj = {x: mix(MT.x, WK.x, cp), y: slotY, w: DW - 4, h: 66 * dIn, o: cp > 0.004 && dIn > 0.05 ? 1 : 0};
  const slL: Steps = [[0, 'Year 2026'], [T.fn, 'Function'], [T.small, 'Year 2026'], [T.mb, 'Sales 100 MB']];

  /* ── message card between the threads ── */
  const mp = pres([[T.sends, T.why - 0.3], [T.goes - 0.6, T.f42 + 0.4], [T.f42 - 0.1, T.hashing - 0.2], [T.waiting + 1.2, NEVER]]);
  const MG: Obj = {x: mix(MT.x, 1212.5, mp), y: cy, w: Math.max(170, 60 + 28 + 14 + labelW(t, msgL, 30)), h: 88, o: mp > 0.004 ? 1 : 0};

  /* ── libuv's threads and the cores ── */
  const LVW = 820, LV: Obj = {x: mix(MT.x, 960, lv), y: mix(cy + 100, 760, lv), w: mix(TW - 10, LVW, lv), h: 92, o: lv > 0.004 ? 1 : 0};
  const CW = 770, cY = mix(mix(1000, 800, crs), 910, lv);
  const C1: Obj = {x: mix(960, 545, m2), y: cY, w: CW, h: 88, o: crs}, C2: Obj = {x: mix(960, 1375, m2), y: cY, w: CW - 4 * (1 - m2), h: 88 - 4 * (1 - m2), o: m2 > 0.004 ? 1 : 0};

  /* ── signals ── */
  type Sg = {at: number; c: string; back?: boolean; d?: number};
  const sg = (l: Sg[]): HSig[] => l.map((s) => ({d: 0.5, ...s}));
  const rpS = sg([{at: T.report + 0.8, c: BLUE}, {at: T.comes - 0.1, c: BLUE}, {at: T.ansRep, c: SAND, back: true}, {at: T.goes - 0.9, c: BLUE}, {at: T.busy + 0.2, c: BLUE}, {at: T.never + 0.5, c: BLUE}, {at: T.compG, c: BLUE}]);
  const orS = sg([{at: T.o42 + 0.4, c: BLUE}, {at: T.almost + 0.9, c: RED, back: true}, {at: T.async + 0.9, c: BLUE}, {at: T.same - 0.1, c: BLUE}, {at: T.c42, c: BLUE}, {at: T.answered, c: SAND, back: true}, {at: T.should - 0.3, c: BLUE}, {at: T.need + 0.6, c: SAND, back: true}, {at: T.waiting, c: BLUE}, {at: T.loop + 0.3, c: SAND, back: true}]);
  const nearS = sg([{at: T.sends + 0.6, c: BLUE}, {at: T.msgBack + 0.8, c: SAND, back: true}, {at: T.goes, c: BLUE}, {at: T.busy + 0.8, c: BLUE}, {at: T.never + 1.1, c: BLUE}, {at: T.should + 0.3, c: BLUE}, {at: T.no + 0.6, c: BLUE}, {at: T.db + 0.5, c: SAND, back: true}, {at: T.need - 0.3, c: BLUE}, {at: T.need + 0.4, c: SAND, back: true}, {at: T.inW, c: BLUE}, {at: T.somewhere, c: SAND, back: true}, {at: T.poolG, c: BLUE}, {at: T.conn, c: BLUE}, {at: T.conn + 1.2, c: SAND, back: true}]);
  const farS = sg([{at: T.sends + 1.2, c: BLUE}, {at: T.msgBack + 0.2, c: SAND, back: true}, {at: T.goes + 0.6, c: BLUE}, {at: T.line + 1.0, c: BLUE}, {at: T.should + 0.9, c: RED}, {at: T.poolG + 0.6, c: BLUE}, {at: T.conn + 0.5, c: BLUE}, {at: T.conn + 0.7 + 0.1, c: SAND, back: true}]);
  const memS = sg([{at: T.copied - 0.1, c: BLUE}, {at: T.sent, c: RED, d: 0.4}, {at: T.stops - 0.4, c: BLUE, d: 1.4}, {at: T.itMoves, c: BLUE, d: 0.9}]);
  const shL = sg([{at: T.sab + 0.7, c: BLUE}, {at: T.bothSee, c: BLUE}, {at: T.bothW, c: RED}, {at: T.sameTime, c: RED}, {at: T.safe, c: RED}]), shR = shL;

  const wire = (iv: [number, number][]) => pres(iv, 0.4, 0.3);
  const dRP = wire([[T.report + 0.4, NEVER]]) * inM, dOR = wire([[T.o42 + 0.2, NEVER]]);
  const lane = wire([[T.sends + 0.4, T.why - 0.6], [T.goes - 0.2, T.f42 - 0.4], [T.f42 + 0.4, T.hashing - 0.5], [T.waiting + 1.7, NEVER]]), laneFar = wire([[T.sends + 0.5, T.why - 0.6], [T.goes - 0.1, T.f42 - 0.4], [T.f42 + 0.5, T.no], [T.waiting + 1.8, NEVER]]);
  const direct = wire([[T.wt + 0.3, T.sends], [T.why + 0.6, T.share + 0.2]]) * (wp > 0.98 ? 1 : 0), dY = mix(cy, slotY, dm), shared = wire([[T.share + 0.9, T.every - 0.6]]);
  const mr = MT.x + MT.w / 2, wl = WK.x - WK.w / 2;

  /* ── cores at work ── */
  const fightI = Math.floor(t * 3.5);
  const cellBusy = (i: number): number => {                                             // the eight workers of the pool
    if (t < T.goes) return 0;
    const from = [T.goes + 1.2, ...Array.from({length: 7}, (_, j) => T.busy - 0.5 + j * 0.13)][i], to = i === 2 ? T.line + 0.9 : T.f42 - 0.2 + i * 0.08;
    let v = env(t, from, to, 0.3, 0.3); if (i === 2) v = Math.max(v, env(t, T.line + 1.6, T.f42, 0.3, 0.3));
    if (t > T.f42) v = Math.max(v, i === 0 ? env(t, T.should + 1.5, T.no, 0.3, 0.3) : 0, env(t, T.forComp + i * 0.09, T.g1, 0.3, 0.3), env(t, T.poolG + 1.2 + i * 0.1, NEVER, 0.3, 0.3)); return v; };
  const coreOn = (i: number): [number, string] => {
    const main = Math.max(env(t, T.one - 0.2, T.give), env(t, T.sends, T.sends + 0.5) , env(t, T.c42 + 0.4, T.c42 + 0.9), env(t, T.answered, T.answered + 0.5), env(t, T.ansRep, T.ansRep + 0.5), env(t, T.stops, T.twice));
    if (t < T.replay && i === 0) return [Math.max(main, env(t, T.eight - 0.1, T.eight + 0.6)), t > T.one - 0.4 ? RED : BLUE];
    if (t < T.one - 0.2) return [env(t, T.eight - 0.1 + i * 0.07, T.eight + 0.6 + i * 0.07), BLUE];
    if (t < T.make - 0.1) return i === 0 ? [main, BLUE] : i === 1 ? [Math.max(env(t, T.give + 1.2, T.replay), env(t, T.sends + 1.8, T.msgBack + 0.4)), SAND] : [0, SAND];
    if (t < T.every) return i === 0 ? [main, RED] : [i < 5 ? env(t, T.piece + i * 0.12, T.why - 0.2) : 0, SAND];
    if (t < T.few) return [env(t, T.fight - 0.3, T.few - 0.3) * (0.65 + 0.35 * Math.sin(t * 9 + i * 1.7)), RED];
    if (t > T.f42 + 1 && t < T.hashing) return [0, SAND];                                // a worker that only waits uses no core
    if (t < T.forComp && t > T.hashing) return [i === 2 ? env(t, T.runs, T.noW + 1.0) * (0.75 + 0.25 * Math.sin(t * 5)) : 0, BLUE];   // hashing does
    return [Math.max(cellBusy(i), env(t, T.size + 0.4 + i * 0.12, T.more - 0.2)), SAND]; };

  /* ── lights ── */
  Object.assign(RP, max2([[env(t, T.comes - 0.4, T.comes + 0.6), BLUE], [env(t, T.ansRep + 0.4, T.ansRep + 1.3), GREEN], [env(t, T.still - 0.4, T.still + 1.2), SAND], [env(t, T.make, T.split - 0.3), SAND], [env(t, T.compG - 0.2, T.compG + 1.0), SAND]]));
  Object.assign(OR, max2([[env(t, T.waits, T.async + 0.2), RED], [env(t, T.answered + 0.4, T.all + 0.5), GREEN], [env(t, T.went, T.n1940 + 0.3), RED], [env(t, T.to40 - 0.2, T.to40 + 0.9), GREEN], [env(t, T.f42, T.should + 0.6), BLUE], [env(t, T.waiting, T.loop + 0.6), GREEN]]));
  Object.assign(MT, max2([[env(t, T.only, T.js + 0.8), RED], [env(t, T.waits, T.machine - 0.2) * (0.72 + 0.28 * Math.cos((t - T.waits) * 3)), RED], [env(t, T.proc, T.ownT - 0.3), BLUE], [env(t, T.free - 0.3, T.free + 1.0), GREEN], [env(t, T.back + 0.2, T.back + 1.4), GREEN], [env(t, T.stops, T.hold), RED], [env(t, T.side, T.empty + 0.8), RED], [env(t, T.need, T.need + 1.2), GREEN], [env(t, T.loop - 0.3, T.loop + 0.8), GREEN]]));
  Object.assign(WK, max2([[env(t, T.wt, T.wt + 1.0), SAND], [env(t, T.proc, T.ownT - 0.3), BLUE], [env(t, T.ownT, T.ownT + 0.9), SAND], [env(t, T.faster - 0.3, T.moves - 0.4), SAND], [env(t, T.more, T.never - 0.8), RED], [env(t, T.aWorker, T.aWorker + 1.1), SAND], [env(t, T.comp2 - 0.6, T.at2), SAND], [env(t, T.itMoves + 0.8, T.side), GREEN], [env(t, T.ms30 - 0.3, T.each + 0.7), RED], [env(t, T.w100, T.few - 0.2), RED], [env(t, T.pool, T.pool + 1.2), SAND], [env(t, T.inW, T.somewhere + 0.6), RED], [env(t, T.forComp, T.forComp + 1.4), SAND], [env(t, T.poolG + 0.6, T.conn), SAND]]));
  Object.assign(JOB, max2([[env(t, T.comp, T.give), RED], [env(t, T.give, T.wt + 0.6), SAND], [env(t, T.comp2 - 1.0, T.at2 + 0.4), SAND], [env(t, T.moves, T.way + 0.7), SAND], [env(t, T.split, T.diff + 0.6), SAND]]));
  Object.assign(SL, max2([[env(t, T.cant - 0.1, T.copied), BLUE], [env(t, T.fn, T.small - 0.2), RED], [env(t, T.mb, T.stops), BLUE], [env(t, T.hold, T.twice + 0.8), RED], [env(t, T.transfer + 0.7, T.noCopy - 0.4), BLUE], [env(t, T.noCopy, T.side), GREEN], [env(t, T.sab, T.bothSee + 0.8), GREEN], [env(t, T.bothW, T.safe + 0.9), RED]]));
  Object.assign(SC, max2([[env(t, T.copied, T.copied + 0.9), BLUE], [env(t, T.stops, T.hold), BLUE], [env(t, T.hold, T.twice + 0.8), RED]]));
  Object.assign(MG, max2([[env(t, T.post - 0.2, T.post + 0.9), BLUE], [env(t, T.total - 0.3, T.total + 0.8), SAND], [env(t, T.line - 0.4, T.line + 0.9), RED], [env(t, T.never, T.machines), RED], [env(t, T.should, T.no), RED], [env(t, T.db - 0.2, T.need), BLUE], [env(t, T.conn, T.conn + 1.6), SAND]]));
  Object.assign(LV, max2([[env(t, T.uvHas - 0.6, T.uvHas + 0.7), BLUE], [env(t, T.uvHas + 1.4, T.files - 0.4), BLUE], [env(t, T.runs, T.noW + 0.9), GREEN]]));
  Object.assign(C1, max2([[env(t, T.cores - 0.2, T.more), SAND]])); Object.assign(C2, max2([[env(t, T.machines, T.machines + 1.6), GREEN]]));

  /* ── inner pieces ── */
  const tone = (hot: number, hc: string, bg = 20) => ({border: `1.5px solid color-mix(in srgb, ${hc} ${Math.round(100 * hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${hc} ${Math.round(bg * hot)}%, ${G.g5})`});
  const cur = (s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
  const bad = ['Computing here', 'Stuck', 'Still stuck', 'Copying', 'Fighting for cores', 'All busy', 'Nothing left', 'Both can write', 'Just waiting'], good = ['Free', 'Got the buffer', 'Ready'];
  const sc = (s: string) => (bad.includes(s) ? RED : good.includes(s) ? GREEN : SAND);
  const mStat: Steps = [[0, 'Ready'], [T.comp, 'Computing here'], [T.o42 + 0.6, 'Stuck'], [T.async + 0.2, 'Still stuck'], [T.machine, 'Stuck'], [T.give + 1.2, 'Free'], [T.sends, 'Sends a message'], [T.back, 'Free'], [T.c42 + 0.5, 'Asks the database'], [T.free - 0.1, 'Free'], [T.answered, 'Answers'], [T.all, 'Free'], [T.msgBack + 1.0, 'Answers'], [T.went, 'Free'], [T.copied - 0.1, 'Copying'], [T.fn, 'Free'], [T.stops - 0.3, 'Copying'], [T.hold, 'Holds one copy'], [T.itMoves + 0.8, 'Nothing left'], [T.share + 0.6, 'Sees it'], [T.bothW, 'Both can write'], [T.every, 'Free']];
  const wStat: Steps = [[0, 'Computing'], [T.replay, 'Ready'], [T.sends + 1.6, 'Computing'], [T.msgBack, 'Answers'], [T.went, 'Ready'], [T.split, 'Computing'], [T.why, 'Ready'], [T.copied + 0.7, 'Has its own copy'], [T.fn, 'Ready'], [T.hold, 'Holds one copy'], [T.transfer + 0.4, 'Ready'], [T.itMoves + 0.8, 'Got the buffer'], [T.share + 0.6, 'Sees it'], [T.bothW, 'Both can write'], [T.every, 'Ready'], [T.start - 0.6, 'Starting'], [T.fight - 0.3, 'Fighting for cores'], [T.few, 'Ready'], [T.busy + 0.3, 'All busy'], [T.f42, 'Ready'], [T.should + 1.4, 'Just waiting'], [T.no + 0.2, 'Ready'], [T.inW, 'Just waiting'], [T.hashing - 0.2, 'Ready'], [T.forComp, 'Computing'], [T.g1, 'Ready'], [T.poolG + 1.2, 'Computing']];
  const head = (icon: React.ReactNode, name: React.ReactNode, st: Steps) => <>
    <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0}}>{icon}{name}</div>
    <div style={{height: 66, display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0}}><Ring c={sc(cur(st))} /><Roll size={27} steps={st} color={G.g1} /></div></>;
  /** panel inside a thread box, by slot */
  const Panel = (key: string, y: number, h: number, p: number, icon: React.ReactNode, l: Steps, v: Steps | null, hot: number, hc: string) => p > 0.02 && <div key={key} style={{position: 'absolute', left: (TW - 303) / 2, top: y - h / 2, width: 300, height: h, boxSizing: 'border-box', borderRadius: 4, opacity: Math.max(0, (p - 0.75) / 0.25), padding: '0 18px', ...tone(hot, hc)}}>
    <div style={{height: 74, display: 'flex', alignItems: 'center', gap: 12}}>{icon}<Roll size={27} steps={l} color={G.g2} /><span style={{flex: 1}} />{v && <MRoll size={28} steps={v} />}</div></div>;
  const spin = (c: string) => <RefreshCw size={26} color={c} strokeWidth={1.8} style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 120) % 360}deg)`}} />;
  const noJob = 1 - pres([[T.comp - 1, T.replay], [T.sends + 1.2, T.why - 0.1]], 0.6, 0.6);                 // when the report is not here, loop and memory take its place
  const memY = (w: boolean) => mix(slot(2), (slot(1) + slot(2)) / 2, w ? noJob : 1), memH = (w: boolean) => mix(76, 166, w ? noJob : 1), loopY = (w: boolean) => mix(slot(1), slot(0), w ? noJob : 1), loopM = X([[T.give + 1.0, 0], [T.give + 1.6, 1]]), panelOut = 1 - X([[T.r100 - 0.5, 0], [T.r100, 1]]);
  const reqCard = (icon: React.ReactNode, name: string, at0: number, st: Steps, col: string) => <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
    <div style={{height: 48, display: 'flex', alignItems: 'center', gap: 14}}>{icon}<Glyphs text={name} at={at0} size={32} /></div><div style={{height: 44, display: 'flex', alignItems: 'center'}}><Roll size={30} steps={st} color={col} /></div></div>;
  const rSt: Steps = [[0, 'Waiting'], [T.two - 0.2, 'Needs 2 seconds'], [T.replay, 'Waiting'], [T.ansRep + 0.4, '2,000 ms'], [T.goes, 'Waiting'], [T.f42 - 0.2, '2,000 ms'], [T.compG, 'Waiting']], oSt: Steps = [[0, 'Needs 40 ms'], [T.waits, 'Waiting'], [T.almost + 1.0, '1,940 ms'], [T.replay, 'Not here yet'], [T.c42, 'Waiting'], [T.answered + 0.4, '40 ms'], [T.went, '1,940 ms'], [T.to40, '40 ms'], [T.no, 'Waiting'], [T.need + 1.0, '40 ms'], [T.waiting, 'Waiting'], [T.loop + 0.7, '40 ms']];
  const red40 = cur(oSt) === '1,940 ms';

  /* ── one worker → 100 → 8: the same squares ── */
  const cells = grid > 0.01 && Array.from({length: 100}, (_, i) => {
    const born = k(T.r100 + 0.1 + (i % 10) * 0.05 + Math.floor(i / 10) * 0.09, 0.3), gone = i < 8 ? 0 : X([[T.few - 0.2 + (99 - i) * 0.006, 0], [T.few + 0.2 + (99 - i) * 0.006, 1]]);
    const sx = -117 + (i % 10) * 26, sy = -117 + Math.floor(i / 10) * 26, bx = i % 2 ? 77 : -77, by = -99 + Math.floor(i / 2) * 66;
    const f = i < 8 ? few : 0, s = born * (1 - gone); if (s < 0.05) return null;
    const lit = i < 8 && few > 0.5 ? Math.max(cellBusy(i), env(t, T.size + 0.4 + i * 0.12, T.more - 0.2)) : (i * 37 + fightI * 13) % 100 < 8 && t > T.fight - 0.3 ? 1 : 0;
    const w = mix(20, 144, f) * s, h = mix(20, 56, f) * s;
    return <div key={i} style={{position: 'absolute', left: TW / 2 - 1.5 + mix(sx, bx, f) - w / 2, top: 297 + mix(sy, by, f) - h / 2, width: w, height: h, boxSizing: 'border-box', borderRadius: 3, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, ...tone(lit, few < 0.5 || (i === 0 && t > T.should && t < T.hashing) ? RED : SAND, 45)}}>
      {f > 0.95 && <><Cpu size={24} color={G.g1} strokeWidth={1.7} /><span style={{fontFamily: MONO, fontSize: 26, color: G.g1}}>{i + 1}</span></>}</div>; });

  const coreRow = (label: string, at0: number, second: boolean) => <div style={{display: 'flex', alignItems: 'center', gap: 16}}><Cpu size={30} color={G.g1} strokeWidth={1.7} /><Glyphs text={label} at={at0} size={30} /><div style={{display: 'flex', gap: 10, marginLeft: 10}}>
    {Array.from({length: 8}, (_, i) => { const [h, c] = second ? [env(t, T.machines + 0.5 + i * 0.08, T.f42 - 0.4), GREEN] as [number, string] : coreOn(i); return <div key={i} style={{width: 52, height: 48, boxSizing: 'border-box', borderRadius: 4, ...tone(h, c, 40)}} />; })}</div></div>;

  const chips: [string, Icon, number][] = [['Files', FileText, env(t, T.files, T.files + 0.9)], ['Hashing', Hash, Math.max(env(t, T.hash, T.hash + 0.9), env(t, T.hashing, T.noW + 0.8))], ['Zip', Archive, 0]];
  const clockOn = Math.max(pres([[T.comp, T.machine - 0.2]], 0.4, 0.4), pres([[T.zero, T.went - 0.3]], 0.4, 0.4));
  const title: Steps = [[T.eight - 0.2, 'One thread, eight cores'], [T.own, 'A thread of its own'], [T.wt, 'Worker thread'], [T.uv, 'Not the libuv threads'], [T.aWorker, 'Runs your JavaScript'], [T.replay, 'Replay'], [T.went - 0.6, 'The order: 1,940 → 40 ms'], [T.still, 'The report: still 2 seconds'], [T.moves, 'Out of the way, not faster'], [T.split, 'Faster? Split it'], [T.why, 'Why messages?'], [T.copied, 'Copied'], [T.sent, 'Functions cannot go'], [T.small, 'Copied'], [T.twice - 0.3, 'Held twice'], [T.transfer + 0.3, 'Transferred'], [T.share + 0.3, 'Shared'], [T.sab, 'SharedArrayBuffer'],
    [T.every, 'A new worker every time?'], [T.start, 'What one start costs'], [T.w100, '100 workers, 8 cores'], [T.few, 'Start a few, keep them'], [T.line - 0.2, 'Wait in line'], [T.pool, 'Worker pool'], [T.cores, 'About one per core'], [T.machines, 'More machines'], [T.f42, 'Order 42 in a worker?'], [T.need - 0.4, 'Waiting needs no thread'], [T.hashing, 'Hashing: no worker needed'], [T.forComp, 'Workers are for computing'], [T.waiting, 'Waiting: the event loop'], [T.compG, 'Computing: the worker pool'], [T.conn, 'Messages connect the two']];

  const thread = (b: Obj, isW: boolean) => <Box s={b} name={isW ? 'WK' : 'MT'}><div style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: 26}}>
      {isW ? head(<Ic steps={[[0, Cpu], [T.few, Layers]]} s={34} />, <Roll size={38} steps={wkL} />, wStat) : head(<Cpu size={34} color={G.g1} strokeWidth={1.7} />, <Glyphs text="Main thread" at={T.comp} size={38} />, mStat)}</div>
    {(!isW || panelOut > 0.01) && <>
      {Panel('l', loopY(isW), 76, isW ? own * panelOut : loopM, spin(isW ? SAND : BLUE), isW ? [[0, 'Event loop'], [T.start, 'Start']] : [[0, 'Event loop']], isW ? [[0, ''], [T.ms30, '30 ms']] : null, isW ? Math.max(env(t, T.ownL, T.ownL + 1.0), env(t, T.ms30, T.ms30 + 1.2), env(t, T.each, T.each + 0.7)) : Math.max(env(t, T.back + 0.3, T.back + 1.5), env(t, T.need, T.need + 1.2), env(t, T.loop - 0.2, T.loop + 1.0)), isW ? (t > T.start ? RED : SAND) : GREEN)}
      {Panel('m', memY(isW), memH(isW), isW ? ownM * panelOut : ownM, <MemoryStick size={26} color={G.g2} strokeWidth={1.8} style={{flexShrink: 0}} />, [[0, 'Memory']], isW ? [[0, ''], [T.mb12, '12 MB']] : [[0, ''], [T.empty, 'Empty'], [T.share, '']], isW ? Math.max(env(t, T.ownM, T.ownM + 1.0), env(t, T.mb12, T.mb12 + 1.2), env(t, T.each, T.each + 0.7)) : env(t, T.empty - 0.2, T.empty + 1.0), isW && t < T.start ? SAND : RED)}</>}
    {isW && cells}
  </Box>;

  return (<AbsoluteFill>
    {/* wires */}
    <PWire pts={[[RP.x + RP.w / 2, RP.y], [MT.x - MT.w / 2, RP.y]]} draw={dRP} sigs={rpS} flow={FL} />
    <PWire pts={[[OR.x + OR.w / 2, OR.y], [MT.x - MT.w / 2, OR.y]]} draw={dOR} sigs={orS} flow={FL} />
    <PWire pts={[[mr, dY], [wl, dY]]} draw={direct} sigs={memS} flow={FL} />
    <PWire pts={[[mr, cy], [MG.x - MG.w / 2, cy]]} draw={lane} sigs={nearS} flow={FL} />
    <PWire pts={[[MG.x + MG.w / 2, cy], [wl, cy]]} draw={laneFar} sigs={farS} flow={FL} />
    <PWire pts={[[mr, slotY], [MIDX - DW / 2, slotY]]} draw={shared} sigs={shL} flow={FL} />
    <PWire pts={[[wl, slotY], [MIDX + DW / 2, slotY]]} draw={shared} sigs={shR} flow={FL} />
    <PWire pts={[[MT.x, MT.y + MT.h / 2], [MT.x, LV.y - LV.h / 2]]} draw={lv > 0.98 ? 1 : 0} sigs={sg([{at: T.uvHas, c: BLUE, d: 0.4}, {at: T.files - 0.3, c: BLUE, d: 0.4}, {at: T.hash - 0.3, c: BLUE, d: 0.4}, {at: T.hashing + 0.7, c: BLUE, d: 0.4}, {at: T.runs + 0.6, c: BLUE, d: 0.4}, {at: T.noW - 0.5, c: SAND, back: true, d: 0.4}])} flow={FL} />

    {/* cores of the machine */}
    {(C2.o ?? 0) > 0 && <Box s={C2} name="C2">{m2 > 0.5 && coreRow('8 cores', T.machines + 0.2, true)}</Box>}
    {crs > 0.01 && <Box s={C1} name="C1">{coreRow('8 cores', T.eight - 0.25, false)}</Box>}

    {/* everything that slides out from under the main thread */}
    {(LV.o ?? 0) > 0 && <Box s={LV} name="LV"><div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: Math.max(0, (lv - 0.85) / 0.15)}}><Layers size={30} color={G.g1} strokeWidth={1.7} /><Glyphs text="libuv threads" at={0} size={32} />
      {chips.map(([n, I, h]) => <div key={n} style={{height: 54, padding: '0 16px', display: 'flex', alignItems: 'center', gap: 10, borderRadius: 4, ...tone(h, BLUE, 30)}}><I size={24} color={G.g1} strokeWidth={1.7} /><Glyphs text={n} at={0} size={27} /></div>)}</div></Box>}
    {(MG.o ?? 0) > 0 && <Box s={MG} name="MG"><div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: Math.min(1, Math.max(0, (mp - 0.8) / 0.2))}}><Ic steps={msgI} s={28} /><Roll size={30} steps={msgL} /></div></Box>}
    {(WK.o ?? 0) > 0 && thread(WK, true)}
    {inM > 0.01 && thread(MT, false)}

    {/* the report's work */}
    {(JOB.o ?? 0) > 0 && <Box s={JOB} name="JOB">{jp > 0.98 && <><BarChart3 size={28} color={G.g1} strokeWidth={1.7} /><Roll size={29} steps={[[0, 'Report']]} />
      <div style={{width: 112, height: 12, display: 'flex', gap: 6 * k(T.split, 0.5)}}>{[0, 1, 2, 3].map((i) => { const p = t > T.split ? Math.min(1, Math.max(0, (t - T.piece) / 2.4)) : Math.min(1, Math.max(0, prog * 4 - i));
        return <div key={i} style={{flex: 1, background: G.g4, overflow: 'hidden', borderRadius: 2}}><div style={{width: `${100 * p}%`, height: '100%', background: t < T.give ? RED : SAND}} /></div>; })}</div></>}</Box>}

    {/* the data */}
    {(SC.o ?? 0) > 0 && <Box s={SC} name="SC">{dIn > 0.98 && <><HardDrive size={26} color={G.g1} strokeWidth={1.7} /><Roll size={25} steps={slL} /></>}</Box>}
    {(SL.o ?? 0) > 0 && <Box s={SL} name="SL">{dIn > 0.98 && <><Ic steps={[[0, HardDrive], [T.fn, Ban], [T.small, HardDrive], [T.share + 0.3, Share2]]} s={26} /><Roll size={25} steps={slL} /></>}</Box>}

    {/* requests */}
    <Box s={OR} name="OR">{reqCard(<Package size={30} color={G.g1} strokeWidth={1.7} />, 'GET /orders/42', T.o42, oSt, red40 ? RED : cur(oSt) === '40 ms' ? GREEN : G.g2)}</Box>
    <Box s={RP} name="RP">{reqCard(<BarChart3 size={30} color={G.g1} strokeWidth={1.7} />, 'GET /report', T.report, rSt, cur(rSt) === '2,000 ms' ? SAND : G.g2)}</Box>

    {/* clock, then title */}
    {clockOn > 0.01 && <div style={{position: 'absolute', left: 0, width: W, top: 92, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: clockOn, transform: `translateY(${(1 - clockOn) * -14}px)`, filter: `blur(${(1 - clockOn) * 6}px)`}}>
      <Clock size={42} color={SAND} strokeWidth={1.7} /><span style={{fontFamily: MONO, fontSize: 58, lineHeight: 1, color: D.text, whiteSpace: 'pre'}}>{`${ms.toLocaleString('en-US')} ms`}</span></div>}
    <div style={{position: 'absolute', left: 0, width: W, top: 100, textAlign: 'center', opacity: k(T.eight - 0.2, 0.3) * (1 - pres([[T.zero - 0.2, T.went + 0.1]], 0.3, 0.3))}}><Roll size={54} steps={title} colorAt={[T.conn, SAND]} /></div>

    <Reveal at={T.wt} dur={1.3} term="Worker thread" def="a second thread that runs your JavaScript" />
    <Reveal at={T.pool} dur={1.2} term="Worker pool" def="a few workers, started once and kept" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: [...revealCues(T.wt), ...revealCues(T.pool)] as Cue[]}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Worker threads', 'Moving CPU work off the main thread');
