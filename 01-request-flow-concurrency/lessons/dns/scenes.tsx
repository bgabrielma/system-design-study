/**
 * DNS resolution (narrator am_michael, ~2:20). One continuous scene:
 *   Browser on the left the whole video, growing the two caches of its machine.
 *   Name card: slides out of the browser → rises to the top → comes back down holding the address
 *   Network → one shared file → splits into three servers (root, .example, shop.example)
 *   Resolver between them → three questions → the copies stay in the caches → everything folds, and the API server is next
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cloud, FileText, Globe, Hash, MapPin, Search, Server, ShieldCheck} from 'lucide-react';
import {D, makePoster, makeStage, measure, MONO, Scene, useFontsReady, useT, W} from '../ds';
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
  browser: at('browser is about'), order: at('an order'), api: at('API dot'),
  net: at("network can't"), cant: at("can't deliver"), needs: at('It delivers'), so: at('So the name'), become: at('become an address'),
  early: at('The early'), file: at('one shared file'), grew: at('It grew'), copy: at('copy around'), today: at('So today'), single: at('no single'), own: at('its own part'), next: at('who to ask next'),
  ownCache: at('its own cache'), os: at('the operating system'), both: at('Both empty'), leaves: at('the question leaves'), goes: at('goes to a'), rr: at('recursive resolver'),
  legwork: at('does the legwork'), checks: at('It checks its'), nothing: at('Nothing there'),
  asks: at('it asks a'), root: at('root server'), rootNo: at("Root doesn't"), rootKnows: at('But it knows'), ex1: at('dot example.', at('But it knows')),
  exS: at('The dot example'), exNo: at("don't have it"), exKnows: at('But they know'), shop: at('shop dot example.', a.b5),
  that: at('And that one'), answer: at('the answer.'), auth: at('the authoritative server', a.b6), real: at('the real record'),
  look: at('Now look'), once: at('asked once'), final: at('a final answer'), recq: at('a recursive query'), three: at('asked three'), ptr: at('followed each'), iter: at("That's iterative"),
  nobody: at('Nobody wants'), way: at('on the way back'), each: at('each cache keeps'), howLong: at('For how long'), says: at('The record says'), ttl: at('the TTL,'), n300: at('300 seconds'),
  until: at('Until then'), stops: at('stops at the'), first: at('the first cache'), never: at('Root never'),
  stale: at('But copies'), move: at('Move the API'), newA: at('a new address'), some: at('some caches'), old: at('the old one'), out: at('their time runs'), well: at('So well before'), lower: at('lower the TTL'),
  one: at('In one sentence'), caches: at('caches first'), r2: at('then root'), ex2: at('dot example,', a.e2), auth2: at('the authoritative server', a.e2), has: at('The browser has'), hasAddr: at('the address.', a.e3), now: at('Now it needs'), conn: at('a connection'),
};

/* ── local pieces ── */
/** Wire between two points, with quiet grey traffic and signals (fill → drain into the destination). */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
type Pt = [number, number];
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number; dim?: number}> = ({p0, p1, draw, sigs = [], flow, dim = 0}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - 0.65 * dim}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {flow !== undefined && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g3} strokeWidth={3} strokeDasharray="30 50" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.5, lim = g.stop ?? 1;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>;
};
/** Icon that changes by flipping. */
const Ic: React.FC<{steps: [number, Icon][]; s: number}> = ({steps, s}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const p = j > 0 ? k(steps[j][0], 0.44) : 1; const I = p < 0.5 ? steps[j - 1][1] : steps[j][1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${Math.abs(1 - 2 * p)})`}}><I size={s} color={G.g1} strokeWidth={1.7} style={{display: 'block'}} /></div>;
};
/** State ring: turns at constant speed. */
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={30} height={30} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
/** Width of a rolling label: always fits the old and the new text. */
const labelW = (t: number, steps: Steps, size: number) => {
  let w = 0;
  steps.forEach(([ti, s], i) => {
    const next = steps[i + 1]?.[0] ?? 1e9;
    const up = i === 0 ? 1 : ease(Math.min(1, Math.max(0, (t - ti + 0.35) / 0.35)));
    const down = ease(Math.min(1, Math.max(0, (t - next - 0.4 - s.length * 0.03) / 0.35)));
    w = Math.max(w, measure(s, size) * up * (1 - down));
  });
  return w;
};
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };

const ADDR = '203.0.113.10', MOVED = '203.0.113.20';
const FILE: [string, string][] = [['mail.example', '192.0.2.4'], ['news.example', '192.0.2.17'], ['docs.example', '198.51.100.8'], ['chat.example', '198.51.100.21'], ['maps.example', '192.0.2.90'],
  ['wiki.example', '198.51.100.3'], ['files.example', '192.0.2.55'], ['music.example', '198.51.100.64'], ['games.example', '192.0.2.120'], ['video.example', '198.51.100.99']];

/* ── who talks to whom ── */
const fill = [T.each + 1.0, T.each + 0.6, T.each + 0.1];                       // copies land: browser cache, system cache, resolver cache
const bye = [T.out + 0.9, T.out + 1.1, T.out + 0.6];                           // and run out
const last = [T.hasAddr + 0.1, T.hasAddr - 0.2, T.has - 0.1];
const askS = [T.asks + 0.35, T.exS - 0.5, T.that - 0.5];                       // the resolver asks each server
const S_SIG: LSig[][] = [
  [{at: askS[0], c: BLUE}, {at: T.rootNo + 0.4, c: SAND, back: true}, {at: T.look + 0.8, c: BLUE}, {at: T.ex1 - 0.5, c: SAND, back: true}, {at: T.three, c: BLUE}, {at: T.three + 0.55, c: SAND, back: true}, {at: T.nobody + 0.9, d: 0.35, c: BLUE}, {at: T.r2, c: BLUE}, {at: T.r2 + 0.55, d: 0.4, c: SAND, back: true}],
  [{at: askS[1], c: BLUE}, {at: T.exNo - 1.0, c: BLUE}, {at: T.look + 1.1, c: BLUE}, {at: T.shop - 0.3, c: SAND, back: true}, {at: T.ptr - 0.1, c: BLUE}, {at: T.ptr + 0.45, c: SAND, back: true}, {at: T.nobody + 1.3, d: 0.35, c: BLUE}, {at: T.ex2, c: BLUE}, {at: T.ex2 + 0.55, d: 0.4, c: SAND, back: true}],
  [{at: askS[2], c: BLUE}, {at: T.answer + 0.3, c: SAND, back: true}, {at: T.real - 0.4, c: SAND, back: true}, {at: T.look + 1.4, c: BLUE}, {at: T.says + 0.3, c: SAND, back: true}, {at: T.n300 - 0.6, c: SAND, back: true}, {at: T.ptr + 1.0, c: BLUE}, {at: T.ptr + 1.55, c: SAND, back: true}, {at: T.nobody + 1.7, d: 0.35, c: BLUE}, {at: T.way, c: SAND, back: true}, {at: T.auth2 + 0.2, c: BLUE}, {at: T.auth2 + 0.8, d: 0.4, c: SAND, back: true}],
];
const R_SIG: LSig[] = [{at: T.legwork - 1.6, c: BLUE}, {at: T.look + 0.1, c: BLUE}, {at: T.look + 1.4, c: SAND, back: true}, {at: T.goes + 0.6, c: BLUE}, {at: T.once, c: BLUE}, {at: T.final, c: SAND, back: true}, {at: T.nobody + 0.4, c: BLUE}, {at: T.each + 0.15, c: SAND, back: true},
  {at: T.some, c: BLUE}, {at: T.old - 0.2, c: RED, back: true}, {at: T.caches + 0.5, c: BLUE}, {at: T.auth2 + 1.25, d: 0.4, c: SAND, back: true}];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const CY = 580;

  /* ── phases ── */
  const two = X([[T.api - 0.7, 0], [T.api + 0.1, 1]]);                       // browser → browser + name
  const row3 = X([[T.net - 0.6, 0], [T.net + 0.1, 1]]);                      // + network
  const up = X([[T.early - 0.1, 0], [T.early + 0.8, 1]]);                    // the name goes to the top, the network becomes the file
  const split = X([[T.today + 0.2, 0], [T.today + 1.1, 1]]);                 // file → three servers
  const wide = X([[T.leaves - 0.2, 0], [T.leaves + 0.7, 1]]);                // room for the resolver
  const fold = [0, 1, 2].map((i) => X([[T.has - 0.2 + i * 0.08, 0], [T.has + 0.45 + i * 0.08, 1]]));     // servers under the resolver
  const foldR = X([[T.has + 0.6, 0], [T.has + 1.2, 1]]);                     // resolver under the name card
  const down = X([[T.has + 0.35, 0], [T.has + 1.15, 1]]);

  /* ── browser and its machine ── */
  const c1 = X([[T.ownCache - 0.5, 0], [T.ownCache + 0.1, 1]]), c2 = X([[T.os - 0.5, 0], [T.os + 0.1, 1]]);
  const c0 = X([[T.has + 0.9, 0], [T.has + 1.5, 1]]);                         // caches fold away at the end
  const cell = [c1 * (1 - c0), c2 * (1 - c0)];
  const inBR = k(T.browser, 0.6);
  const bx = mix(mix(mix(mix(960, 640, two), 330, row3), 480, up), 330, wide);
  const BR: Obj = {x: bx, y: mix(540, CY, up) - 40 * down, w: 420 * mix(0.7, 1, inBR), h: (236 + 112 * (cell[0] + cell[1])) * mix(0.7, 1, inBR), o: inBR};

  /* ── name card ── */
  const NAME: Steps = [[0, 'api.shop.example'], [T.become, 'api.shop.example = ?'], [T.final + 0.4, `api.shop.example = ${ADDR}`], [T.nobody, 'api.shop.example'], [T.hasAddr - 0.1, ADDR]];
  const bornN = X([[T.api - 0.5, 0], [T.api + 0.1, 1]]);
  const NC: Obj = {x: mix(mix(mix(bx, 1230, two), 960, row3), 960, down), y: mix(mix(540, 130, up), CY - 40, down), w: 2 * 44 + 32 + 18 + labelW(t, NAME, 34), h: 92, o: bornN > 0.02 ? 1 : 0};

  /* ── network → file → middle server ── */
  const inNet = k(T.net - 0.1, 0.6);
  const rows = FILE.map((_, i) => X([[(i < 4 ? T.file + i * 0.12 : T.grew + (i - 4) * 0.2), 0], [(i < 4 ? T.file + 0.4 + i * 0.12 : T.grew + 0.4 + (i - 4) * 0.2), 1]]) * (1 - split));
  const rowsH = rows.reduce((s, r) => s + r, 0);
  const rowsO = 1 - k(T.today, 0.25);
  const SY = [330, 580, 830], sx = mix(1400, 1560, wide), SW = 440;
  /* row under each server name: what it answers */
  const ans = [T.rootNo - 0.2, T.exNo - 0.2, T.answer - 0.3].map((x) => X([[x, 0], [x + 0.45, 1]]));
  const SH = ans.map((r) => 96 + 72 * r);
  /* folded servers slide under the resolver */
  const RX = 930, RW = 400;
  const S1: Obj = {x: mix(mix(1590, sx, up), RX, fold[1]), y: mix(mix(540, CY, up), CY, fold[1]), w: mix(mix(mix(440, 540, up), SW, split), RW - 20, fold[1]) * mix(0.7, 1, inNet), h: (mix(110, 100, up) + rowsH * 54 + 20 * Math.min(1, rowsH) + (SH[1] - 96) + (split > 0 ? -4 * split : 0)) * mix(0.7, 1, inNet), o: fold[1] < 0.995 ? inNet : 0};
  const outer = (i: 0 | 2): Obj => ({x: mix(sx, RX, fold[i]), y: mix(mix(CY, SY[i], split), CY, fold[i]), w: mix(SW - 8, SW, split) + (RW - 20 - SW) * fold[i], h: SH[i], o: split > 0.02 && fold[i] < 0.995 ? 1 : 0});
  const S0 = outer(0), S2 = outer(2);
  const SV3 = [S0, S1, S2];

  /* ── resolver ── */
  const inR = k(T.goes, 0.6), rc = X([[T.checks - 0.3, 0], [T.checks + 0.3, 1]]);
  const RS: Obj = {x: mix(RX, NC.x, foldR), y: mix(CY, NC.y, foldR), w: mix(RW * mix(0.7, 1, inR), NC.w - 10, foldR), h: mix((236 + 112 * rc) * mix(0.7, 1, inR), 84, foldR), o: foldR < 0.995 ? inR : 0};
  const rIn = 1 - k(T.has + 0.5, 0.25);

  /* ── API server at the end ── */
  const api = X([[T.now - 0.1, 0], [T.now + 0.6, 1]]);
  const SV: Obj = {x: mix(NC.x, 1590, api), y: NC.y, w: mix(NC.w - 12, 420, api), h: mix(80, 160, api), o: api > 0.01 ? 1 : 0};

  /* ── light ── */
  const flash = (l: number[]) => 0.8 * Math.max(0, ...l.map((x) => env(t, x - 0.15, x + 0.35)));
  const landS = S_SIG.map((l) => l.filter((s) => !s.back).map((s) => s.at + (s.d ?? 0.5)));
  const landR = [...S_SIG.flat().filter((s) => s.back), ...R_SIG.filter((s) => !s.back)].map((s) => s.at + (s.d ?? 0.5));
  const landB = R_SIG.filter((s) => s.back && s.c !== RED).map((s) => s.at + (s.d ?? 0.5));
  Object.assign(BR, max2([[env(t, T.look, T.look + 0.6), BLUE], [flash(landB), SAND], [env(t, T.final + 0.5, T.recq + 0.9), SAND], [env(t, T.old + 0.2, T.out), RED], [env(t, T.hasAddr, T.now), GREEN]]));
  Object.assign(NC, max2([[env(t, T.api, T.api + 1.2), BLUE], [env(t, T.cant, T.needs), RED], [env(t, T.become, T.become + 1.1), SAND], [env(t, T.final + 0.3, T.recq + 0.6), SAND], [env(t, T.hasAddr - 0.1, T.now), GREEN], [flash([T.conn - 0.1]), BLUE]]));
  Object.assign(S1, max2([[env(t, T.needs, T.so - 0.2), SAND], [env(t, T.grew + 0.3, T.copy + 0.8), RED], [env(t, T.single + 0.6, T.single + 1.1), BLUE], [env(t, T.own, T.next + 0.2), SAND], [flash(landS[1]), BLUE], [env(t, T.exKnows, T.shop + 0.2), SAND]]));
  Object.assign(S0, max2([[env(t, T.single, T.single + 0.5), BLUE], [env(t, T.look + 1.2, T.once - 0.5), BLUE], [env(t, T.own - 0.1, T.next), SAND], [flash(landS[0]), BLUE], [env(t, T.rootKnows, T.ex1 + 0.2), SAND]]));
  Object.assign(S2, max2([[env(t, T.single + 1.2, T.single + 1.7), BLUE], [env(t, T.own + 0.1, T.next + 0.4), SAND], [flash(landS[2]), BLUE], [env(t, T.answer - 0.1, T.real + 0.9), GREEN], [env(t, T.says, T.n300 + 0.6), SAND], [env(t, T.newA - 0.1, T.some), GREEN], [env(t, T.well + 0.7, T.well + 1.5), SAND], [env(t, T.lower - 0.4, T.lower + 1.2), SAND]]));
  Object.assign(RS, max2([[env(t, T.look + 0.6, T.look + 1.2), BLUE], [flash(landR), SAND], [env(t, T.legwork, T.legwork + 0.9), BLUE], [env(t, T.ptr + 0.3, T.iter + 1.1), BLUE]]));
  const quiet = env(t, T.stops - 0.2, T.stale - 0.3, 0.6, 0.6), early = env(t, T.ownCache - 0.8, T.leaves + 0.5, 0.5, 0.6);

  /* ── wires ── */
  const br = BR.x + BR.w / 2, nl = NC.x - NC.w / 2, nr = NC.x + NC.w / 2, rl = RS.x - RS.w / 2, rr = RS.x + RS.w / 2;
  const FL = 90 * t;
  const w1 = X([[T.api + 0.1, 0], [T.api + 0.5, 1]]) * (1 - X([[T.early - 0.4, 0], [T.early - 0.1, 1]]));
  const w2 = X([[T.net + 0.1, 0], [T.net + 0.5, 1]]) * (1 - X([[T.early - 0.4, 0], [T.early - 0.1, 1]]));
  const wF = X([[T.early + 0.8, 0], [T.early + 1.2, 1]]) * (1 - X([[T.today, 0], [T.today + 0.3, 1]]));
  const wR = X([[T.leaves + 0.2, 0], [T.goes + 0.2, 1]]) * (1 - X([[T.has + 0.2, 0], [T.has + 0.55, 1]]));
  const wS = [T.asks, T.exS - 0.9, T.that - 0.9].map((x, i) => X([[x - 0.1, 0], [x + 0.35, 1]]) * (1 - X([[T.has - 0.5 + i * 0.05, 0], [T.has - 0.2 + i * 0.05, 1]])));
  const wP = [T.next - 0.2, T.next + 0.15].map((x) => X([[x, 0], [x + 0.35, 1]]) * (1 - X([[T.has - 0.6, 0], [T.has - 0.3, 1]])));
  const e1 = X([[T.has + 1.1, 0], [T.has + 1.5, 1]]), e2 = X([[T.now + 0.5, 0], [T.now + 0.85, 1]]);

  /* ── labels ── */
  const bStat: Steps = [[0, 'POST /orders'], [T.cant + 0.3, 'No address'], [T.leaves + 0.3, 'Waiting'], [T.final + 0.5, 'Has the address'], [T.nobody + 0.3, 'Waiting'], [fill[0], 'Has the address'], [T.stops, 'Found in cache'], [T.old + 0.2, 'Old address'], [T.well, 'Nothing cached'], [T.one + 0.1, 'Waiting'], [T.hasAddr, 'Has the address'], [T.conn - 0.1, 'Connecting']];
  const rStat: Steps = [[0, 'Checking'], [askS[0], 'Asking root'], [askS[1], 'Asking .example'], [askS[2], 'Asking shop.example'], [T.answer + 0.7, 'Has the address'], [T.three, 'Asking root'], [T.ptr - 0.1, 'Asking .example'], [T.ptr + 1.0, 'Asking shop.example'], [T.iter + 0.4, 'Has the address'], [T.out + 0.7, 'Nothing cached'], [T.caches + 0.9, 'Checking'], [T.r2, 'Asking root'], [T.ex2, 'Asking .example'], [T.auth2 + 0.2, 'Asking shop.example'], [T.auth2 + 1.2, 'Has the address']];
  const good = (s: string) => (['Has the address', 'Found in cache'].includes(s) ? GREEN : ['No address', 'Old address'].includes(s) ? RED : SAND);
  const cSteps = (i: number, q: number, e: number): Steps => [[0, '?'], [e, 'Empty'], [fill[i], ADDR], [bye[i], 'Empty'], [last[i], ADDR]].filter(([x]) => (x as number) === 0 || (x as number) > q) as Steps;
  const ask = (i: number) => env(t, [T.ownCache, T.os, T.checks][i], [T.os - 0.4, T.both + 0.9, T.nothing + 0.9][i]);
  /* time left in each copy: full when stored, drains during the TTL part */
  const sweep = (i: number) => 50 - 50 * Math.cos((t - [T.ownCache, T.os, T.checks][i]) * 3.2);
  const left = (i: number) => (t < bye[i] + 0.1 ? X([[T.ttl, 1], [T.stale, 0.55], [T.old, 0.4], [bye[i], 0]]) : 1);
  const has = (i: number) => k(fill[i], 0.3) * (1 - k(bye[i], 0.2)) * k(T.ttl - 0.3, 0.4);
  const secs = Math.round(X([[T.until, 300], [T.stale, 165], [T.old, 120], [bye[2], 0]]));

  const Cell: React.FC<{p: number; label: string; steps: Steps; i: number; hot: [number, string][]}> = ({p, label, steps, i, hot}) => {
    const h = max2(hot);
    return <div style={{height: 112 * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
      <div style={{position: 'relative', width: 340, height: 98, boxSizing: 'border-box', padding: '0 20px', borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, overflow: 'hidden',
        border: `1.5px solid color-mix(in srgb, ${h.hc} ${Math.round(100 * h.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${h.hc} ${Math.round(20 * h.hot)}%, ${G.g5})`}}>
        <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 24, lineHeight: 1, color: G.g2}}>{label}</span>
        <Roll size={32} steps={steps} />
        <div style={{position: 'absolute', left: 0, bottom: 0, height: 5, width: `${100 * left(i) * has(i)}%`, background: left(i) < 0.42 ? RED : SAND}} />
        <div style={{position: 'absolute', left: `${0.75 * sweep(i)}%`, bottom: 0, height: 5, width: '25%', background: BLUE, opacity: ask(i)}} />
      </div></div>;
  };
  const cHot = (i: number): [number, string][] => [[ask(i), BLUE], [env(t, fill[i], fill[i] + 0.9), SAND], [i === 0 ? env(t, T.first - 0.3, T.stale - 0.2) : 0, GREEN], [env(t, T.old - 0.2 + i * 0.1, bye[i]), RED], [env(t, T.caches + 0.15 * i, T.caches + 0.7 + 0.15 * i), BLUE], [env(t, last[i], last[i] + 0.7), GREEN]];

  const sLab: Steps[] = [[[0, 'Server'], [T.root, 'Root']],
    [[0, 'Network'], [T.needs + 0.2, 'Needs an address'], [T.file - 0.2, 'One shared file'], [T.today + 0.3, 'Server'], [T.ex1, '.example']],
    [[0, 'Server'], [T.shop, 'shop.example'], [T.auth + 0.2, 'Authoritative']]];
  const sIcon: [number, Icon][][] = [[[0, Server]], [[0, Cloud], [T.file - 0.2, FileText], [T.today + 0.3, Server]], [[0, Server], [T.auth + 0.2, ShieldCheck]]];
  const sAns: Steps[] = [[[0, 'No address'], [T.ex1 - 0.25, 'Ask .example']], [[0, 'No address'], [T.shop - 0.25, 'Ask shop.example']], [[0, ADDR], [T.newA - 0.1, MOVED], [T.well, ADDR]]];
  const caption: Steps = [[T.once, 'One question'], [T.recq, 'Recursive'], [T.three, 'Three questions'], [T.iter, 'Iterative']];
  const capX = mix(630, 930, X([[T.three - 0.4, 0], [T.three + 0.3, 1]])), capIn = k(T.once, 0.35), capOut = k(T.nobody - 0.1, 0.35);
  const ttlIn = k(T.ttl, 0.4), ttlOut = k(T.one - 0.1, 0.35);
  const ttlText: Steps = t < T.well ? [[T.ttl, 'TTL'], [T.n300, 'TTL 300 s']] : [[0, 'TTL 0 s'], [T.well + 0.15, 'TTL 300 s'], [T.lower, 'TTL 30 s']];
  const counting = t > T.until && t < T.well;

  const server = (o: Obj, i: number) => (o.o ?? 0) > 0 && <Box key={`S${i}`} s={o} name={`S${i}`} dim={Math.max(quiet, early)}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - k(T.has - 0.2 + i * 0.08, 0.3)}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 18}}><Ic steps={sIcon[i]} s={32} /><Roll size={36} steps={sLab[i]} /></div>
      {i === 1 && t < T.today + 1.2 && FILE.map(([n, ip], r) => <div key={n} style={{height: 54 * rows[r], opacity: Math.max(0, (rows[r] - 0.8) / 0.2) * rowsO, overflow: 'hidden', width: 460, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontFamily: MONO, fontSize: 26, color: G.g1}}>
        <span>{n}</span><span style={{color: G.g2}}>{ip}</span></div>)}
      <div style={{height: 72 * ans[i], opacity: Math.max(0, (ans[i] - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
        <div style={{width: 360, height: 58, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid ${G.g4}`, background: G.g5, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <Roll size={30} steps={sAns[i]} color={cur(t, sAns[i]) === 'No address' ? G.g2 : D.text} /></div></div>
    </div></Box>;

  return (<AbsoluteFill>
    {/* wires */}
    <Line p0={[br, BR.y]} p1={[nl, NC.y]} draw={t < T.early ? w1 : 0} flow={FL} sigs={[{at: T.api + 0.9, c: BLUE}, {at: T.cant - 0.3, c: BLUE}]} />
    <Line p0={[nr, NC.y]} p1={[S1.x - S1.w / 2, S1.y]} draw={t < T.early ? w2 : 0} flow={FL} sigs={[{at: T.cant + 0.3, d: 0.6, c: RED, stop: 0.55}]} />
    <Line p0={[br, BR.y]} p1={[S1.x - S1.w / 2, S1.y]} draw={wF} flow={-FL} sigs={[{at: T.early + 1.3, d: 0.7, c: SAND, back: true}, {at: T.file + 0.6, d: 0.7, c: SAND, back: true}, {at: T.copy - 0.3, d: 0.9, c: RED, back: true, stop: 0.5}]} />
    <Line p0={[br, BR.y]} p1={[t < T.goes + 0.3 ? 730 : rl, RS.y]} draw={wR} flow={FL} sigs={R_SIG} dim={quiet} />
    {SV3.map((s, i) => <Line key={i} p0={[rr, CY + (i - 1) * 70]} p1={[s.x - s.w / 2, s.y]} draw={wS[i]} flow={FL} sigs={S_SIG[i]} dim={quiet} />)}
    {[0, 1].map((i) => <Line key={`p${i}`} p0={[SV3[i].x, SV3[i].y + SV3[i].h / 2]} p1={[SV3[i + 1].x, SV3[i + 1].y - SV3[i + 1].h / 2]} draw={wP[i]} dim={Math.max(quiet, early)} sigs={[...[0, 1.5, 3, 4.5].map((x) => ({at: T.next + 0.5 + x + i * 0.5, d: 0.5, c: SAND})), {at: T.ptr + 0.3 + i * 0.9, d: 0.4, c: SAND}]} />)}
    <Line p0={[br, BR.y]} p1={[nl, NC.y]} draw={e1} flow={FL} sigs={[{at: T.conn - 0.6, c: BLUE}]} />
    <Line p0={[nr, NC.y]} p1={[SV.x - SV.w / 2, SV.y]} draw={e2} flow={FL} sigs={[{at: T.conn, c: BLUE}]} />

    {/* servers: the outer two slide out from under the file */}
    {server(S0, 0)}{server(S2, 2)}{server(S1, 1)}

    {/* resolver */}
    {(RS.o ?? 0) > 0 && <Box s={RS} name="RS" dim={quiet}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: rIn}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><Search size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text="Resolver" at={T.rr - 0.1} size={40} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Glyphs text="Recursive" at={T.rr} size={28} color={G.g2} weight={500} /></div>
      <div style={{height: 88, display: 'flex', alignItems: 'center', gap: 14, opacity: k(T.goes + 0.4, 0.3)}}><Ring c={good(cur(t, rStat))} /><Roll size={28} steps={rStat} color={G.g1} /></div>
      <Cell p={rc} label="Resolver cache" steps={cSteps(2, T.checks, T.nothing)} i={2} hot={cHot(2)} />
    </div></Box>}

    {/* API server slides out from under the address */}
    {(SV.o ?? 0) > 0 && <Box s={SV} name="SV"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (api - 0.75) / 0.25)}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><Server size={36} color={G.g1} strokeWidth={1.7} /><Glyphs text="API server" at={0} size={40} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Glyphs text="London" at={0} size={28} color={G.g2} weight={500} /></div>
    </div></Box>}

    {/* name card slides out from under the browser */}
    {(NC.o ?? 0) > 0 && <Box s={NC} name="NC"><div style={{display: 'flex', alignItems: 'center', gap: 18}}><Ic steps={[[0, Hash], [T.hasAddr - 0.1, MapPin]]} s={32} /><Roll size={34} steps={NAME} /></div></Box>}

    {/* browser and the caches of its machine */}
    <Box s={BR} name="BR"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><Globe size={36} color={G.g1} strokeWidth={1.7} /><Glyphs text="Browser" at={T.browser + 0.1} size={40} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Glyphs text="New York" at={T.browser + 0.3} size={28} color={G.g2} weight={500} /></div>
      <div style={{height: 88, display: 'flex', alignItems: 'center', gap: 14, opacity: k(T.browser + 0.4, 0.4)}}><Ring c={good(cur(t, bStat))} /><Roll size={30} steps={bStat} color={G.g1} /></div>
      <Cell p={cell[0]} label="Browser cache" steps={cSteps(0, T.ownCache, T.both - 0.1)} i={0} hot={cHot(0)} />
      <Cell p={cell[1]} label="System cache" steps={cSteps(1, T.os, T.both + 0.1)} i={1} hot={cHot(1)} />
    </div></Box>

    {/* title over the pair that is talking */}
    {t > T.once - 0.1 && capOut < 1 && <div style={{position: 'absolute', left: capX - 400, width: 800, top: 236, textAlign: 'center', opacity: capIn * (1 - capOut), transform: `translateY(${(1 - capIn) * 14 - capOut * 18}px)`, filter: `blur(${(1 - capIn) * 6 + capOut * 6}px)`}}><Roll size={48} steps={caption} /></div>}
    {t > T.ttl - 0.1 && ttlOut < 1 && <div style={{position: 'absolute', left: 230, width: 800, top: 236, textAlign: 'center', opacity: ttlIn * (1 - ttlOut), transform: `translateY(${(1 - ttlIn) * 14 - ttlOut * 18}px)`, filter: `blur(${(1 - ttlIn) * 6 + ttlOut * 6}px)`}}>
      <Roll size={48} steps={counting ? [[0, `TTL ${secs} s`]] : ttlText} colorAt={t > T.lower ? [T.lower, SAND] : undefined} /></div>}
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'DNS resolution', 'How a name becomes an address');
