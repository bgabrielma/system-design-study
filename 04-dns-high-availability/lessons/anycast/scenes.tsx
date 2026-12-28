/**
 * Anycast (narrator am_michael). One continuous scene:
 *   Resolver → name server in New York → that server becomes one of three locations with the same address
 *   The router slides out from under the resolver and fills its route list as the locations announce
 *   A second pair (resolver + router, New York) slides out from under the Paris pair and takes over the New York wire
 *   Madrid fails → withdraws → its wire retracts → London answers → comparison cards on top → TCP across a route change
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Network, RadioTower, Repeat, Router, Search, Server, Waves} from 'lucide-react';
import {D, makePoster, makeStage, MONO, Reveal, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Icon = React.FC<any>;
type Pt = [number, number];

/* every time comes from speech */
const T = {
  res: at('resolver is looking'), api: at('API dot'), ns: at('a name server of'), prov: at('provider A.'),
  hasA: at('has an address'), onePl: at('means one place'), ny: at('New York.', a.a3), q: at('a question from'), paris: at('Paris crosses'), atl: at('the Atlantic,'), ans: at('so does the'),
  fails: at('New York fails'), nobody: at('nobody at'),
  adds: at('adds two more'), lon: at('London and', a.b1), mad: at('Madrid.', a.b1), noNew: at("doesn't give"), all3: at('All three'), same1: at('the same one'),
  look: at('Look at how'), trav: at('the question travels'), routers: at('through routers'), list: at('a list of'), forA: at('for this address'), way: at('that way'),
  ann: at('announces a route'), reach: at('you can reach'), pass: at('Routers pass'), other: at('other routers'), bgp: at('they do it'), three: at('three locations'), sameA: at('the same address.', a.b7), any: at("That's anycast"),
  who: at('who picks'), not: at('Not the resolver'), only: at('It only knows'), pick: at('The routers pick'), comp: at('compares its routes'), best: at('uses the best'),
  ny2: at('New York asks'), bestNY: at('Its best route'), pAsks: at('Now Paris asks'), closer: at('London is closer'),
  four: at('crosses four'), madR: at('The route to Madrid'), two: at('only two'), pref: at('Unless a'), wins: at('the shorter path'), madA: at('So Madrid answers'),
  near: at('The nearest'), km: at('not the one'), every: at('And every location'), rec: at('the same records'),
  dead: at('Madrid fails'), still: at('its route is still'), keeps: at('keeps sending', a.d2), nothing: at('gets nothing'), see: at("can't see"), follow: at('They only follow'),
  check: at('Madrid checks'), chkF: at('the check fails'), wd: at('withdraws its route'), news: at('The news goes'), drops: at('Paris drops'), next: at('the next best'), lon2: at('London.', a.d5), sq: at('Same question'), sameB: at('same address.', a.d6), another: at('Another location'),
  cmp: at('Compare that'), rec2: at('the record gets'), newA: at('a new address', a.e1), old: at('old copies'), out: at('runs out'), withA: at('With anycast'), never: at('never changes'), noTtl: at('nobody waits'),
  inst: at("It still isn't"), until: at('Until the news'), keep2: at('keeps sending', a.e3),
  opens: at('Paris opens'), tcp: at('a TCP'), many: at('is many packets'), onlyL: at('only London knows'), rep: at('Madrid is repaired'), ann2: at('announces its route'), chg: at('The route changes'),
  pkt: at('The next packet'), lands: at('lands in Madrid'), unk: at("doesn't know"), reset: at('it resets it'), again: at('connect again'),
  most: at('Most DNS'), outP: at('one packet out'), backP: at('one packet back'), rare: at('A route change rarely'), rule: at('So the rule'), stable: at('must stay stable'),
  one: at('In one sentence'), manyL: at('many locations'), pick2: at('routers pick the'), fail2: at('a location that'), wd2: at('must withdraw'),
};

/* ── local pieces ── */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
/** Wire with quiet grey traffic and signals (fill → drain into the destination). */
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number}> = ({p0, p1, draw, sigs = [], flow}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {flow !== undefined && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g3} strokeWidth={3} strokeDasharray="30 50" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.5, lim = g.stop ?? 1;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={5} strokeLinecap="round" />;
    })}
  </svg>;
};
/** When the head of a signal passes the fraction f of its wire. */
const pass = (g: LSig, f: number) => { const w = g.back ? 1 - f : f; let lo = 0, hi = 1; for (let i = 0; i < 14; i++) { const m = (lo + hi) / 2; if (ease(m) < w) lo = m; else hi = m; } return g.at + (g.d ?? 0.5) * lo; };
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={26} height={26} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
const BAD = ['No answer', 'Check failed', 'Route withdrawn', 'Unknown connection', 'Reset'];
const tone = (s: string) => (BAD.includes(s) ? RED : ['Asking', 'Waiting', 'Checking'].includes(s) ? SAND : GREEN);

const ADDR = '192.0.2.53';

/* ── who talks to whom ── */
/** One round trip: resolver → router (0.35) → location (0.55) → router → resolver. */
const TR = 0.35, TL = 0.55;
const trip = (x: number) => ({r: [{at: x, d: TR, c: BLUE}, {at: x + TR + 2 * TL + 0.2, d: TR, c: SAND, back: true}] as LSig[], l: [{at: x + TR, d: TL, c: BLUE}, {at: x + TR + TL + 0.1, d: TL, c: SAND, back: true}] as LSig[]});
/** Round trips every `gap` seconds inside a stretch of the video. */
const every = (from: number, to: number, gap: number) => { const o: number[] = []; for (let x = from; x + 2 < to; x += gap) o.push(x); return o; };
const trips = (xs: number[]) => { const v = xs.map(trip); return {r: v.flatMap((q) => q.r), l: v.flatMap((q) => q.l)}; };

const newsAt = T.news + 0.2, NEWS = 1.7;                       // the withdrawal travels to the router
const newsAt2 = T.until + 0.1, NEWS2 = Math.max(1.6, T.keep2 - T.until + 1.5);
const gone1 = Math.max(newsAt + NEWS + 0.1, T.drops), gone2 = newsAt2 + NEWS2 + 0.1, gone3 = T.wd2 + 0.8;
const back1 = T.inst - 0.2, back2 = T.ann2 - 0.1;
const nyT = trips([T.ny2 + 0.1, T.bestNY + 1.2, ...every(T.pAsks + 1.2, END - 0.6, 3.1)]);
const madT = trips([T.madA - 0.2, ...every(T.near + 0.3, T.dead - 0.2, 2.6)]);
const lonT = trips([T.lon2 - 0.1, T.sq + 0.4, T.another + 0.1, ...every(T.cmp + 1.2, T.inst + 0.6, 2.7), gone2 + 1.0, T.wd2 + 1.0]);
const resetT = T.reset - 0.1;
const again = trip(T.again - 0.1), dnsOut = T.outP, dnsBack = T.backP;
const late = trips([T.rare + 0.6, T.stable - 0.4, T.stable + 1.8]);

const S0: LSig[] = [{at: T.prov - 0.1, d: 0.7, c: BLUE}, {at: a.a2 + 0.2, d: 0.7, c: SAND, back: true}, {at: T.onePl - 1.4, d: 0.7, c: BLUE}, {at: T.onePl - 0.5, d: 0.7, c: SAND, back: true}, {at: T.onePl + 1.0, d: 0.7, c: BLUE}, {at: T.onePl + 1.9, d: 0.7, c: SAND, back: true}, {at: T.q, d: 1.5, c: BLUE}, {at: T.ans - 0.1, d: 1.1, c: SAND, back: true}, {at: T.nobody - 0.2, d: 0.8, c: RED, stop: 0.8}, {at: T.nobody + 1.2, d: 0.8, c: RED, stop: 0.8}, {at: T.nobody + 2.4, d: 0.8, c: RED, stop: 0.8},
  {at: T.adds, d: 0.7, c: BLUE}, {at: T.adds + 0.9, d: 0.7, c: SAND, back: true}, {at: T.mad + 0.9, d: 0.7, c: BLUE}, {at: T.mad + 1.8, d: 0.7, c: SAND, back: true}, {at: T.same1 - 0.7, d: 0.7, c: BLUE}, {at: T.same1 + 0.2, d: 0.7, c: SAND, back: true}, {at: T.trav, d: 0.9, c: BLUE}, {at: T.way + 0.1, d: 0.6, c: BLUE}, {at: T.way + 0.9, d: 0.6, c: SAND, back: true},
  {at: T.ann, d: 0.8, c: SAND, back: true}, {at: T.reach + 0.6, d: 0.8, c: SAND, back: true}, {at: T.other, d: 1.0, c: SAND, back: true}, {at: T.bgp, d: 1.0, c: SAND, back: true}, {at: T.three, d: 0.9, c: SAND, back: true}, ...nyT.l, {at: T.manyL, d: 0.8, c: SAND, back: true}];
const S1: LSig[] = [{at: T.ann + 0.35, d: 0.8, c: SAND, back: true}, {at: T.reach + 0.9, d: 0.8, c: SAND, back: true}, {at: T.other + 0.15, d: 1.0, c: SAND, back: true}, {at: T.bgp + 0.15, d: 1.0, c: SAND, back: true}, {at: T.three + 0.15, d: 0.9, c: SAND, back: true}, ...lonT.l,
  {at: T.tcp + 0.35, d: TL, c: BLUE}, {at: T.tcp + 1.0, d: TL, c: SAND, back: true}, ...[0, 0.75, 1.5].flatMap((x) => [{at: T.many - 0.3 + x, d: 0.45, c: BLUE}, {at: T.many + 0.1 + x, d: 0.45, c: SAND, back: true}]),
  ...every(T.onlyL + 0.4, T.chg + 2.4, 1.2).flatMap((x) => [{at: x, d: 0.45, c: BLUE}, {at: x + 0.55, d: 0.45, c: SAND, back: true}]), {at: T.manyL + 0.15, d: 0.8, c: SAND, back: true}];
const S2: LSig[] = [{at: T.ann + 0.7, d: 0.8, c: SAND, back: true}, {at: T.reach + 1.2, d: 0.8, c: SAND, back: true}, {at: T.other + 0.3, d: 1.0, c: SAND, back: true}, {at: T.bgp + 0.3, d: 1.0, c: SAND, back: true}, {at: T.three + 0.3, d: 0.9, c: SAND, back: true}, ...madT.l,
  {at: T.keeps, d: TL, c: BLUE}, {at: T.keeps + 1.0, d: TL, c: BLUE}, {at: T.see + 0.2, d: TL, c: BLUE}, {at: T.follow + 0.3, d: TL, c: BLUE}, {at: T.check + 0.2, d: TL, c: BLUE}, {at: newsAt, d: NEWS, c: RED, back: true},
  {at: newsAt2, d: NEWS2, c: RED, back: true}, {at: T.inst + 0.9, d: TL, c: BLUE}, {at: T.keep2 - 0.1, d: TL, c: BLUE}, {at: T.keep2 + 0.8, d: TL, c: BLUE},
  {at: T.ann2 + 0.5, d: 0.8, c: SAND, back: true}, {at: T.pkt + 0.5, d: 0.6, c: BLUE}, {at: resetT, d: 0.6, c: RED, back: true}, ...again.l, {at: dnsOut + TR, d: 0.5, c: BLUE}, {at: dnsBack, d: 0.5, c: SAND, back: true}, ...late.l, {at: T.manyL + 0.3, d: 0.8, c: SAND, back: true}, {at: T.wd2, d: 0.7, c: RED, back: true}];
const SP: LSig[] = [{at: T.routers + 0.9, d: TR, c: BLUE}, {at: T.way - 0.3, d: TR, c: BLUE}, {at: T.way + 1.5, d: TR, c: SAND, back: true}, {at: T.not + 0.1, d: TR, c: BLUE}, {at: T.pick + 0.1, d: TR, c: BLUE}, {at: T.pAsks + 0.3, d: TR, c: BLUE}, {at: T.closer, d: TR, c: BLUE}, ...madT.r, ...lonT.r,
  ...[T.keeps, T.keeps + 1.0, T.see + 0.2, T.follow + 0.3, T.check + 0.2, T.inst + 0.9, T.keep2 - 0.1, T.keep2 + 0.8].map((x) => ({at: x - TR, d: TR, c: BLUE})),
  {at: T.tcp, d: TR, c: BLUE}, {at: T.tcp + 1.55, d: TR, c: SAND, back: true}, {at: T.pkt + 0.1, d: TR, c: BLUE}, {at: resetT + 0.6, d: TR, c: RED, back: true}, ...again.r, ...every(T.many - 0.6, T.chg + 3, 1.0).flatMap((x) => [{at: x, d: 0.3, c: BLUE}, {at: x + 0.45, d: 0.3, c: SAND, back: true}]), {at: dnsOut, d: TR, c: BLUE}, {at: dnsBack + 0.5, d: TR, c: SAND, back: true}, ...late.r];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const step = (x: number, d = 0.6) => X([[x, 0], [x + d, 1]]);
  const land = (l: LSig[], back: boolean, c?: string) => 0.8 * Math.max(0, ...l.filter((s) => !!s.back === back && !s.stop && (!c || s.c === c)).map((s) => env(t, s.at + (s.d ?? 0.5) - 0.15, s.at + (s.d ?? 0.5) + 0.3)));

  /* ── phases ── */
  const net = step(T.adds - 0.5, 0.9);                                        // one server → three locations
  const split = step(a.c3 - 0.5, 1.0);                                        // second resolver + router
  const small = X([[T.cmp - 0.2, 0], [T.cmp + 0.6, 1], [T.inst - 0.9, 1], [T.inst - 0.1, 0]]);

  /* ── resolvers ── */
  const LY = [264, 540, 816];
  const inR = k(T.res - 0.1, 0.6), city = step(T.paris - 0.3, 0.4), nameR = step(T.api - 0.3, 0.4);
  const rH = 128 + 40 * city + 44 * nameR;
  const RP: Obj = {x: mix(mix(960, 480, step(T.ns - 0.8, 0.7)), 285, net), y: mix(mix(560, 540, net), 678, split), w: 320 * mix(0.7, 1, inR), h: rH * mix(0.7, 1, inR), o: inR};
  const RR: Obj = {x: RP.x, y: mix(RP.y, LY[0], split), w: 320, h: rH - 4 + 4 * split, o: split > 0.01 ? 1 : 0};

  /* ── locations ── */
  const inS = k(T.ns - 0.1, 0.6), addrH = step(T.hasA - 0.2, 0.4);
  const LX = mix(1440, 1600, net);
  const out1 = step(T.lon - 0.4, 0.7), out2 = step(T.mad - 0.4, 0.7);
  const annAt = [T.ann, T.ann + 0.35, T.ann + 0.7];
  const rowA = annAt.map((x) => step(x - 0.4, 0.4));
  const lh = (i: number) => 128 + 42 * addrH + 42 * rowA[i];
  const L0: Obj = {x: LX, y: mix(560, LY[0], net), w: 380 * mix(0.7, 1, inS), h: lh(0) * mix(0.7, 1, inS), o: inS};
  const L1: Obj = {x: LX, y: mix(L0.y, LY[1], out1), w: 380, h: lh(1) - 4 + 4 * out1, o: out1 > 0.01 ? 1 : 0};
  const L2: Obj = {x: LX, y: mix(out1 > 0.01 ? L1.y : L0.y, LY[2], out2), w: 380, h: lh(2) - 4 + 4 * out2, o: out2 > 0.01 ? 1 : 0};
  const LS = [L0, L1, L2];

  /* ── routers: slide out from under their resolver ── */
  const rOut = step(T.routers - 0.5, 0.8), rAddr = step(T.forA - 0.3, 0.4);
  const has2 = X([[annAt[2] + 0.7, 0], [annAt[2] + 1.1, 1], [gone1, 1], [gone1 + 0.4, 0], [back1, 0], [back1 + 0.4, 1], [gone2, 1], [gone2 + 0.4, 0], [back2 + 1.2, 0], [back2 + 1.6, 1], [gone3, 1], [gone3 + 0.4, 0]]);
  const rowsR = [step(T.way - 0.3, 0.4), step(annAt[1] + 0.7, 0.4), has2];
  const rtH = 76 + 38 * rAddr + 48 * rowsR.reduce((s, r) => s + r, 0) + 14 * rowsR[0];
  const RT: Obj = {x: mix(RP.x, 700, rOut), y: RP.y, w: 262, h: rtH, o: rOut > 0.01 ? 1 : 0};
  const RN: Obj = {x: 700, y: mix(RP.y, LY[0], split), w: 262, h: rtH - 4 + 4 * split, o: split > 0.01 ? 1 : 0};

  /* ── the ocean between Paris and New York, on the first wire ── */
  const sea = X([[T.atl - 0.35, 0], [T.atl + 0.1, 1], [T.adds - 0.6, 1], [T.adds - 0.25, 0]]);
  const SEA: Obj = {x: 935, y: 560, w: 250 * sea, h: 92 * sea, o: sea > 0.02 ? 1 : 0};

  /* ── wires ── */
  const right = (o: Obj) => o.x + o.w / 2, left = (o: Obj) => o.x - o.w / 2;
  const start = rOut > 0.01 ? Math.max(right(RP), right(RT)) : right(RP);
  const p0: Pt[] = [[start, mix(RP.y - Math.min(70, RT.h / 2 - 16) * rOut, RN.y, split)], [start, RP.y - 55 * split], [start, RP.y + mix(Math.min(70, RT.h / 2 - 16), 55, split)]];
  const draw = [step(T.ns + 0.3, 0.5), step(annAt[1] - 0.3, 0.4), X([[annAt[2] - 0.3, 0], [annAt[2] + 0.1, 1], [gone1 + 0.1, 1], [gone1 + 0.7, 0], [back1, 0], [back1 + 0.5, 1], [gone2 + 0.1, 1], [gone2 + 0.7, 0], [back2, 0], [back2 + 0.5, 1], [gone3 + 0.1, 1], [gone3 + 0.7, 0]])];
  const p1: Pt[] = LS.map((l) => [left(l), l.y]);
  const sigs = [S0, S1, S2], FL = 90 * t;
  const N = [1, 4, 2];
  const nodes = N.flatMap((n, w) => Array.from({length: n}, (_, i) => {
    const f = (i + 1) / (n + 1), pop = X([[T.other - 0.2 + i * 0.1 + w * 0.08, 0], [T.other + 0.25 + i * 0.1 + w * 0.08, 1]]) * Math.min(1, Math.max(0, (draw[w] - f) / 0.1));
    const count = w === 1 ? env(t, T.four + 0.1 + i * 0.3, T.madR - 0.2) : w === 2 ? env(t, T.two + i * 0.35, T.pref) : 0;
    const o: Obj = {x: mix(p0[w][0], p1[w][0], f), y: mix(p0[w][1], p1[w][1], f), w: 56 * pop, h: 56 * pop, o: pop > 0.02 ? 1 : 0};
    const lit = pop < 0.9 ? 0 : 0.8 * Math.max(0, ...sigs[w].map((g) => { const x = pass(g, f); return g.stop ? 0 : env(t, x - 0.1, x + 0.15, 0.15, 0.3); }));
    const col = sigs[w].reduce((c, g) => (Math.abs(t - pass(g, f)) < 0.5 ? g.c : c), SAND as string);
    return {o: {...o, ...max2([[count, w === 1 ? SAND : GREEN], [lit, col]])}, key: `${w}-${i}`, pop};
  }));

  /* ── labels ── */
  const title: Steps[] = [[[0, 'Name server'], [T.ny - 0.1, 'New York']], [[0, 'London']], [[0, 'Madrid']]];
  const st: Steps[] = [
    [[0, 'Answering'], [T.fails + 0.3, 'No answer'], [T.adds, 'Answering'], [T.rec - 0.2, 'Same records'], [T.dead - 0.4, 'Answering']],
    [[0, 'Answering'], [T.rec, 'Same records'], [T.dead - 0.4, 'Answering'], [T.tcp + 0.9, 'TCP with Paris'], [T.again + 0.6, 'Answering']],
    [[0, 'Answering'], [T.rec + 0.2, 'Same records'], [T.dead + 0.3, 'No answer'], [T.check + 0.3, 'Checking'], [T.chkF + 0.4, 'Check failed'], [T.rep + 0.5, 'Answering'], [T.unk, 'Unknown connection'], [T.again + 0.7, 'TCP with Paris'], [a.f5, 'Answering'], [T.fail2 + 0.6, 'No answer']],
  ];
  const rt: Steps[] = [[[0, 'Route announced']], [[0, 'Route announced']], [[0, 'Route announced'], [T.wd + 0.1, 'Route withdrawn'], [T.ann2, 'Route announced'], [T.wd2, 'Route withdrawn']]];
  const rs: Steps = [[0, 'Asking'], [a.a2 + 0.9, 'Answered'], [T.q - 0.2, 'Asking'], [T.ans + 1.0, 'Answered'], [T.nobody + 0.5, 'No answer'], [T.adds + 1.6, 'Answered'], [T.trav, 'Asking'], [T.way + 1.9, 'Answered'], [T.not, 'Asking'], [T.madA + 1.4, 'Answered'], [T.keeps - 0.3, 'Asking'], [T.nothing + 0.2, 'No answer'], [T.lon2 + 1.5, 'Answered'], [T.inst + 0.6, 'Asking'], [T.keep2 + 0.9, 'No answer'], [gone2 + 2.9, 'Answered'],
    [T.tcp, 'Connecting'], [T.tcp + 1.9, 'Connected'], [resetT + 1.0, 'Reset'], [T.again + 1.4, 'Connected'], [dnsOut, 'Asking'], [dnsBack + 0.9, 'Answered'], [T.fail2 + 0.9, 'Waiting'], [T.wd2 + 2.6, 'Answered']];
  const rsN: Steps = [[0, 'Asking'], [T.ny2 + 1.9, 'Answered']];
  const cOn = (i: number) => k([T.four - 0.1, T.four + 1.3, T.two + 0.6][i], 0.4);
  const best = (i: number) => { const lonBest = Math.max(env(t, T.next, T.cmp + 0.2), env(t, gone2 + 0.4, back2 + 1.2), env(t, gone3 + 0.4, END + 5));
    return i === 1 ? lonBest : i === 2 ? Math.max(env(t, T.wins + 0.2, T.see), env(t, T.follow, gone1), env(t, back1 + 0.3, gone2), env(t, back2 + 1.7, gone3)) : 0; };
  const sweepR = (i: number) => env(t, T.comp - 0.1 + i * 0.3, T.comp + 0.15 + i * 0.3, 0.2, 0.3);

  /* ── light ── */
  Object.assign(RP, max2([[land(SP, true, SAND), SAND], [land(SP, true, RED), RED], [t < T.routers ? land(S0, true) : 0, SAND], [env(t, T.not, T.only + 0.9), BLUE], [env(t, T.nothing, T.see), RED], [env(t, resetT + 0.9, T.again), RED], [env(t, T.nobody + 0.3, T.adds - 0.5), RED]]));
  Object.assign(RR, max2([[land(nyT.r, true), SAND], [env(t, T.ny2 - 0.5, T.ny2 + 0.2), BLUE]]));
  Object.assign(RT, max2([[land(SP, false), BLUE], [Math.max(land(S1, true), land(S2, true, SAND)), SAND], [land(S2, true, RED), RED], [t < a.c3 ? land(S0, true) : 0, SAND], [env(t, T.list, T.way + 0.5), SAND], [env(t, T.pick, T.best + 0.6), BLUE], [env(t, T.see, T.follow + 1.0), BLUE], [env(t, T.pick2, T.fail2 - 0.3), BLUE], [env(t, T.stable, T.stable + 1.6), GREEN]]));
  Object.assign(RN, max2([[land(nyT.r, false), BLUE], [land(nyT.l, true), SAND], [env(t, T.bestNY - 0.1, T.bestNY + 1.0), GREEN], [env(t, T.pick2, T.fail2 - 0.3), BLUE]]));
  const annL = [0, 1, 2].map((i) => Math.max(env(t, T.three + i * 0.15, T.any), env(t, T.manyL + i * 0.15, T.pick2 - 0.2), env(t, annAt[i] - 0.2, annAt[i] + 0.5)));
  const aLit = [0, 1, 2].map((i) => Math.max(i === 0 ? env(t, T.hasA, T.onePl + 0.6) : 0, env(t, T.all3 + i * 0.15, T.look - 0.1), env(t, T.sameA - 0.2, T.any), env(t, T.sameB - 0.1, T.another + 0.4)));
  Object.assign(L0, max2([[land(S0, false), BLUE], [env(t, T.onePl - 0.2, T.onePl + 0.8), SAND], [annL[0], SAND], [env(t, T.fails, T.adds - 0.3), RED], [env(t, T.rec - 0.3, T.rec + 1.4), GREEN]]));
  Object.assign(L1, max2([[land(S1, false), BLUE], [annL[1], SAND], [env(t, T.closer, T.closer + 1.0), SAND], [env(t, T.rec - 0.15, T.rec + 1.5), GREEN], [env(t, T.another, T.another + 1.2), GREEN], [env(t, T.onlyL, T.rep - 0.4), GREEN]]));
  Object.assign(L2, max2([[land(S2, false), BLUE], [annL[2], SAND], [env(t, T.madA, T.madA + 1.2), GREEN], [env(t, T.rec, T.rec + 1.6), GREEN], [env(t, T.dead, T.keeps), RED], [env(t, T.chkF, T.news), RED], [env(t, T.keep2 + 0.4, gone2 + 0.4), RED], [env(t, T.rep, T.ann2), GREEN], [env(t, T.ann2, T.chg), SAND], [env(t, T.unk - 0.2, resetT + 0.4), RED], [env(t, T.fail2 + 0.5, T.wd2 + 1.6), RED]]));

  /* ── comparison cards ── */
  const c1 = X([[T.cmp + 0.3, 0], [T.cmp + 0.9, 1], [T.inst - 0.8, 1], [T.inst - 0.3, 0]]), c2 = X([[T.withA - 0.3, 0], [T.withA + 0.3, 1], [T.inst - 0.8, 1], [T.inst - 0.3, 0]]);
  const apart = step(T.withA - 0.7, 0.6), CW = 720;
  const CF: Obj = {x: mix(960, 960 - CW / 2 - 40, apart), y: 200, w: CW * c1, h: 156 * c1, o: c1 > 0.02 ? 1 : 0, ...max2([[env(t, T.newA - 0.1, T.newA + 0.8), SAND], [env(t, T.old, T.withA - 0.4), RED]])};
  const CA: Obj = {x: 960 + CW / 2 + 40, y: 200, w: CW * c2, h: 156 * c2, o: c2 > 0.02 ? 1 : 0, ...max2([[env(t, T.never - 0.1, T.inst - 0.9), GREEN]])};
  const secs = Math.round(X([[T.old - 0.2, 300], [T.out + 0.4, 0]]));
  const c1In = X([[T.cmp + 0.85, 0], [T.cmp + 1.1, 1], [T.inst - 1.05, 1], [T.inst - 0.8, 0]]), c2In = X([[T.withA + 0.28, 0], [T.withA + 0.5, 1], [T.inst - 1.05, 1], [T.inst - 0.8, 0]]);

  /* ── content of the repeated boxes ── */
  const mono = (s: string, hot = 0, size = 26) => <span style={{fontFamily: MONO, fontSize: size, lineHeight: 1, color: `color-mix(in srgb, ${SAND} ${Math.round(100 * hot)}%, ${G.g2})`}}>{s}</span>;
  const grow = (p: number, h: number, kids: React.ReactNode) => <div style={{height: h * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12}}>{kids}</div>;
  const resolver = (o: Obj, name: string, where: string, steps: Steps) => (o.o ?? 0) > 0 && <Box s={o} name={name}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
    <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 16}}><Search size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Resolver" at={T.res} size={36} /></div>
    {grow(city, 40, <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 28, lineHeight: 1, color: G.g2}}>{where}</span>)}
    {grow(nameR, 44, mono('api.shop.example'))}
    <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 12, opacity: k(T.res + 0.4, 0.4)}}><Ring c={tone(cur(t, steps))} /><Roll size={28} steps={steps} color={G.g1} /></div>
  </div></Box>;
  const router = (o: Obj, name: string, counts: number[], hot: (i: number) => number) => (o.o ?? 0) > 0 && <Box s={o} name={name}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: t < T.routers + 0.4 ? Math.max(0, (rOut - 0.6) / 0.4) : 1}}>
    <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 16}}><Router size={32} color={G.g1} strokeWidth={1.7} /><span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 34, lineHeight: 1, letterSpacing: '0.02em', color: D.text}}>Router</span></div>
    {grow(rAddr, 38, mono(ADDR, Math.max(env(t, T.forA, T.way), env(t, T.pAsks + 0.6, T.closer - 0.4)), 24))}
    {['New York', 'London', 'Madrid'].map((n, i) => { const h = Math.max(hot(i), 0.7 * sweepR(i)), c = hot(i) > 0.7 * sweepR(i) ? GREEN : BLUE;
      return <div key={n} style={{height: 48 * rowsR[i], opacity: Math.max(0, (rowsR[i] - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
        <div style={{width: 218, height: 42, boxSizing: 'border-box', padding: '0 14px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `1.5px solid color-mix(in srgb, ${c} ${Math.round(100 * h)}%, ${G.g4})`, background: `color-mix(in srgb, ${c} ${Math.round(20 * h)}%, ${G.g5})`}}>
          <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 25, lineHeight: 1, color: D.text}}>{n}</span>
          <span style={{display: 'flex', alignItems: 'center', gap: 6, opacity: cOn(i)}}><Network size={18} color={G.g2} strokeWidth={1.8} />{mono(String(counts[i]), 0, 24)}</span></div></div>; })}
  </div></Box>;
  const location = (i: number) => { const o = LS[i]; if ((o.o ?? 0) <= 0) return null; const r = cur(t, rt[i]), chk = i === 2 ? env(t, T.check, T.chkF + 0.2) : 0;
    return <Box key={`L${i}`} s={o} name={`L${i}`}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 16}}><Server size={32} color={G.g1} strokeWidth={1.7} /><Roll size={36} steps={title[i]} /></div>
      {grow(addrH, 42, mono(ADDR, aLit[i], 28))}
      <div style={{position: 'relative', height: 44, display: 'flex', alignItems: 'center', gap: 12, opacity: i === 0 ? k(T.ns + 0.4, 0.4) : 1}}><Ring c={tone(cur(t, st[i]))} /><Roll size={27} steps={st[i]} color={G.g1} />
        {chk > 0 && <div style={{position: 'absolute', left: `${35 - 35 * Math.cos((t - T.check) * 4)}%`, bottom: 0, width: '30%', height: 4, background: BLUE, opacity: chk}} />}</div>
      {grow(rowA[i], 42, <><RadioTower size={24} color={r === 'Route withdrawn' ? RED : SAND} strokeWidth={1.8} style={{flexShrink: 0}} /><Roll size={26} steps={rt[i]} color={r === 'Route withdrawn' ? RED : i === 2 ? `color-mix(in srgb, ${SAND} ${Math.round(100 * env(t, T.still - 0.1, T.still + 1.6))}%, ${G.g1})` : G.g1} /></>)}
    </div></Box>; };

  const sc = 1 - 0.22 * small;
  return (<AbsoluteFill>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1080, transformOrigin: '960px 1010px', transform: `scale(${sc})`, opacity: 1 - 0.55 * small}}>
      {/* wires */}
      {[1, 2, 0].map((i) => <Line key={i} p0={p0[i]} p1={p1[i]} draw={draw[i]} flow={FL} sigs={sigs[i]} />)}
      {rOut > 0.6 && <Line p0={[right(RP), RP.y]} p1={[left(RT), RT.y]} draw={step(T.routers + 0.25, 0.3)} flow={FL} sigs={SP} />}
      {split > 0.5 && <Line p0={[right(RR), RR.y]} p1={[left(RN), RN.y]} draw={step(a.c3 + 0.1, 0.4)} flow={FL} sigs={nyT.r} />}
      {nodes.map((n) => (n.o.o ?? 0) > 0 && <Box key={n.key} s={n.o} name={n.key}>{n.pop > 0.9 && <Network size={28} color={G.g1} strokeWidth={1.6} />}</Box>)}
      {(SEA.o ?? 0) > 0 && <Box s={SEA} name="SEA">{sea > 0.98 && <><Waves size={30} color={G.g1} strokeWidth={1.7} /><Glyphs text="Atlantic" at={T.atl} size={34} /></>}</Box>}

      {/* locations: the later ones slide out from under the earlier one */}
      {location(2)}{location(1)}{location(0)}

      {/* the New York pair slides out from under the Paris pair */}
      {router(RN, 'RN', [1, 4, 5], (i) => (i === 0 ? env(t, T.bestNY, END + 5) : 0))}
      {router(RT, 'RT', [5, 4, 2], best)}
      {resolver(RR, 'RR', 'New York', rsN)}
      {resolver(RP, 'RP', 'Paris', rs)}
    </div>

    {/* what changes in each kind of switch */}
    {(CF.o ?? 0) > 0 && <Box s={CF} name="CF"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: c1In}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 16}}><Repeat size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="DNS failover" at={T.cmp + 0.9} size={36} /></div>
      <div style={{height: 56, display: 'flex', alignItems: 'center'}}><Roll size={32} steps={[[0, '203.0.113.10'], [T.newA, '198.51.100.20']]} />
        <div style={{width: 210 * step(T.old - 0.4, 0.4), overflow: 'hidden', whiteSpace: 'pre', textAlign: 'right'}}><span style={{fontFamily: MONO, fontSize: 28, color: secs === 0 ? GREEN : RED, opacity: k(T.old, 0.4)}}>{`TTL ${secs} s`}</span></div></div>
    </div><div style={{position: 'absolute', left: 0, bottom: 0, height: 5, width: `${secs / 3}%`, background: RED, opacity: k(T.old, 0.4) * c1In}} /></Box>}
    {(CA.o ?? 0) > 0 && <Box s={CA} name="CA"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: c2In}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 16}}><RadioTower size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Anycast" at={T.withA + 0.3} size={36} /></div>
      <div style={{height: 56, display: 'flex', alignItems: 'center'}}><Roll size={32} steps={[[0, ADDR]]} /><div style={{width: 230 * step(T.noTtl - 0.4, 0.4), whiteSpace: 'pre', textAlign: 'right'}}>{t > T.noTtl - 0.02 && <Glyphs text="No TTL wait" at={T.noTtl} size={28} color={GREEN} />}</div></div>
    </div></Box>}

    <Reveal at={T.any + 0.25} dur={1.9} term="Anycast" def="One address, announced from many locations" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Anycast', 'One address, many locations');
