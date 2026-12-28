/**
 * Health checks and failover (narrator am_michael, ~5 min). One continuous scene:
 *   Shop API → main server → the backup slides out from under it → DNS record (later: name server) on the left
 *   → browser and resolver join → health check joins above the main server, everything glides into the final layout
 *   DNS lane on top (resolver, name server, health check), traffic lane below (browser → main or backup server)
 *   Centre: captions, and the detect + TTL bar. Region frames grow from under the servers.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Activity, Check, Clock, Globe, HeartPulse, Minus, Search, Server, X as XIcon} from 'lucide-react';
import {D, makePoster, makeStage, measure, MONO, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const find = makeAt(WORDS as any);
/** phrase inside one line of the script */
const at = (id: string, phrase: string) => find(phrase, a[id] - 0.05);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Num = [number, number][];
type Icon = React.FC<any>;
const LON_IP = '203.0.113.10', FRA_IP = '198.51.100.20';

/* every time comes from speech */
const T = {
  api: at('a1', "The shop's"), main: at('a1', 'main server'), london: at('a1', 'London'),
  backup: at('a2', 'backup server'), frankfurt: at('a2', 'Frankfurt'), own: at('a2', 'its own address'),
  rec: at('a3', 'DNS record'), name: at('a3', 'API dot'), holds: at('a3', "London's address"), ttl0: at('a3', 'TTL is'),
  stops: at('a4', 'stops answering'), ready: at('a4', 'The backup is'),
  br: at('a5', 'browser asks'), rs: at('a5', 'resolver'), still: at('a5', 'still gets'),
  notice: at('a6', 'notice the'), change: at('a6', 'change the'),
  hc: at('b1', 'a health check'), prov: at('b2', 'DNS provider'), sends: at('b2', 'sends a'), e30: at('b2', 'every 30'),
  replies: at('b3', 'replies'), healthy: at('b3', 'Healthy'),
  noReply: at('b4', 'gets no'), one: at('b4', 'one failure'), pass: at('b4b', 'next check'), zero: at('b4b', 'back to zero'),
  again: at('b5', 'next one'), two: at('b5', 'two'), three: at('b5', 'three in'), marked: at('b5', 'marked unhealthy'),
  sum3: at('b6', 'Three checks'), n90: at('b6', 'about 90'), detects: at('b7', 'It detects'), noMove: at('b7', "It doesn't move"),
  nsProv: at('c1', "provider's"), ns: at('c1', 'name server'), sameName: at('c2', 'same name'), prim: at('c2', 'London is'), sec: at('c2', 'Frankfurt is'),
  whileH: at('c3', 'While London'), ansL: at('c3', 'answers with'), unh: at('c4', 'unhealthy now'), ansF: at('c4', 'answers with'), failover: at('c5', 'called failover'),
  noCopy: at('c5b', 'no copy'), asks: at('c5b', 'asks now'), getsF: at('c5b', "gets Frankfurt's"), conn: at('c5b', 'browser connects'), order: at('c5b', 'the order goes'),
  passes: at('c5c', 'passes its'), back: at('c5c', 'goes back'),
  w1: at('c6', 'health check'), w1b: at('c6', 'detects'), w2: at('c6', 'name server'), w2b: at('c6', 'changes the'), w3: at('c6', 'The browser connects'),
  some: at('d1', 'some users'), error: at('d1', 'an error'), asked: at('d2', 'asked just'), sw: at('d2', 'the switch'), keeps: at('d2', 'keeps a copy'), t300: at('d2', '300 seconds'),
  noAsk: at('d3', "it doesn't ask"), noKnow: at('d3', "it doesn't know"),
  a90: at('d4', 'About 90'), p300: at('d4', 'plus 300'), n390: at('d5', 'about 390'), six: at('d5', 'Six and'),
  left100: at('d5b', '100 seconds left'), after100: at('d5b', 'asks again'),
  to60: at('d6', 'to 60'), still90: at('d6', 'Detection still'), n150: at('d6', 'about 150'),
  e10: at('d6b', 'every 10'), n30: at('d6b', 'about 30'), n90b: at('d6b', 'about 90'),
  moreQ: at('d7', 'more queries'), moreR: at('d7', 'more requests'),
  both: at('e2', 'both servers'), region: at('e2', 'whole region'), fails: at('e2', 'region fails'), sees: at('e3', 'sees it'), failed: at('e3', 'backup failed'), noSrv: at('e3', 'no working'),
  put: at('e4', 'Frankfurt'), another: at('e4', 'another region'), there: at('e4', 'still there'), addr: at('e4b', 'an address'), code: at('e4b', 'the same code'), data: at('e4b', 'copy of the data'), multi: at('e5', 'multi-region'),
  web: at('f1', 'web server'), fine: at('f1', 'is fine'), nsDown: at('f1', 'the name servers'),
  u1: at('f2', 'This user'), cached: at('f2', 'the address'), go: at('f2', 'connects to'), works: at('f2', 'the site works'),
  u2: at('f3', 'This one'), empty: at('f3', 'no copy'), noNs: at('f3', 'No name server'), noAddr: at('f3', 'no address'),
  hcOk: at('f3b', 'health check'), never: at('f3b', 'The web server'),
  u1b: at('f4', "first user's"), exp: at('f4', 'expires'), stuck: at('f4', 'normally stuck'),
  l300: at('f4b', 'TTL of 300'), five: at('f4b', 'five minutes'), l60: at('f4b', 'With 60'), oneM: at('f4b', 'one minute'), less: at('f4b', 'less time'),
  p1: at('f5', 'the local cache'), p2: at('f5', 'the resolver'), p3: at('f5', 'the name servers'), p4: at('f5', 'the web server'),
  z1: at('g2', 'health check'), z2: at('g2', 'the name server'), z2b: at('g2', 'answers with'), z3: at('g2', 'the TTL'), z4: at('g2', 'how long'), z5: at('g2', 'users wait'),
};

/* ── state over time ── */
const cur = <V,>(t: number, s: [number, V][]) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
/** a value that glides to each new step */
const glide = (t: number, s: Num, d = 0.4) => kf(t, s.flatMap(([x, v], i) => (i === 0 ? [[x, v]] : [[x, s[i - 1][1]], [x + d, v]])) as Num);
const LON_UP: Num = [[0, 1], [T.stops, 0], [a.b1 - 0.6, 1], [T.noReply, 0], [T.pass, 1], [T.again, 0], [T.whileH, 1], [T.unh, 0], [T.passes, 1], [a.c6 + 0.1, 0], [a.e1, 1], [T.fails, 0], [a.f1, 1], [a.g1 + 0.2, 0]];
const FRA_UP: Num = [[0, 1], [T.fails + 0.1, 0], [T.put - 0.1, 1]];
const NS_UP: Num = [[0, 1], [T.nsDown + 0.3, 0], [a.g1, 1]];
const COUNT: Num = [[0, 0], [T.one, 1], [T.zero, 0], [T.again + 0.3, 1], [T.two, 2], [T.three, 3], [T.whileH, 0], [T.unh, 3], [T.passes + 0.4, 0], [T.w1b, 3], [a.e1, 0], [T.sees, 3], [a.f1, 0], [T.z1 + 0.5, 3]];
/** which record the name server answers with: 0 London, 1 Frankfurt */
const REC: Num = [[0, 0], [T.ansF, 1], [T.back, 0], [T.w2b, 1], [a.d2, 0], [T.sw, 1], [a.e1, 0], [T.there - 0.3, 1], [a.f1, 0], [T.z2b, 1]];
/** where the browser sends its request: 0 nowhere, 1 London, 2 Frankfurt */
const GO: Num = [[0, 0], [T.still + 0.7, 1], [T.asks, 0], [T.conn, 2], [T.back + 1.0, 1], [T.w3, 2], [T.some, 1], [T.after100 + 0.4, 0], [T.after100 + 1.2, 2], [a.d6 - 0.3, 1], [T.there, 2], [a.f1, 1], [T.empty, 0], [T.u1b, 1], [T.exp + 0.4, 0], [a.f4b, 1], [T.z5, 2]];

/* ── local pieces ── */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
type Pt = [number, number];
/** Wire between two points, with quiet grey traffic and signals (fill → drain into the destination). */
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
const Ic: React.FC<{steps: [number, Icon, string?][]; s: number}> = ({steps, s}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const p = j > 0 && steps[j][1] !== steps[j - 1][1] ? k(steps[j][0], 0.4) : 1; const q = p < 0.5 ? steps[j - 1] : steps[j]; const I = q[1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${Math.abs(1 - 2 * p)})`}}><I size={s} color={q[2] ?? G.g1} strokeWidth={q[2] ? 2.4 : 1.7} style={{display: 'block'}} /></div>;
};
/** State ring: turns at constant speed. */
const Ring: React.FC<{c: string; s?: number}> = ({c, s = 28}) => { const t = useT(); return <svg width={s} height={s} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
/** Activity of a running server: bars that keep moving. */
const Load: React.FC = () => { const t = useT(); return <svg width={44} height={26} viewBox="0 0 44 26" style={{flexShrink: 0, display: 'block'}}>
  {[0, 1, 2, 3, 4].map((i) => { const h = 7 + 17 * (0.5 + 0.5 * Math.sin(t * 5 + i * 1.7)); return <rect key={i} x={i * 9} y={25 - h} width={6} height={h} rx={1} fill={GREEN} />; })}</svg>; };
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
const Row: React.FC<{h: number; gap?: number; o?: number; children: React.ReactNode}> = ({h, gap = 16, o = 1, children}) =>
  <div style={{height: h, display: 'flex', alignItems: 'center', justifyContent: 'center', gap, opacity: o}}>{children}</div>;
const Col: React.FC<{o?: number; children: React.ReactNode}> = ({o = 1, children}) => <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o}}>{children}</div>;
/** Caption in the middle: enters and leaves as text, rolls between steps. */
const Cap: React.FC<{from: number; out: number; y: number; x?: number; steps: Steps; size?: number}> = ({from, out, y, x = 900, steps, size = 48}) => {
  const t = useT(); const k = useK();
  if (t < from - 0.05 || t > out + 0.4) return null;
  const i = k(from, 0.4), o = k(out, 0.35);
  return <div style={{position: 'absolute', left: x - 450, width: 900, top: y - size / 2, textAlign: 'center', opacity: i * (1 - o), transform: `translateY(${(1 - i) * 14 - o * 18}px)`, filter: `blur(${(1 - i) * 6 + o * 6}px)`}}><Roll size={size} steps={steps} /></div>;
};

/* ── signals ── */
const fail = (x: number, back = false): LSig => ({at: x, c: RED, back, stop: 0.9});
/** checks: down blue, back sand only while London answers */
const CHECKS: number[] = [T.sends, T.noReply - 0.7, T.pass, T.again - 0.3, T.three - 0.7, T.sum3, T.sum3 + 0.6, T.sum3 + 1.2, T.detects - 0.6];
for (let x = a.c1 + 0.4; x < T.e10; x += 2.4) CHECKS.push(x);
for (let x = T.e10; x < T.moreR; x += 1.2) CHECKS.push(x);
for (let x = T.moreR; x < a.e1 - 0.4; x += 0.75) CHECKS.push(x);
for (let x = a.e1 + 0.5; x < END - 0.5; x += 2.4) CHECKS.push(x);
CHECKS.push(T.hcOk);
const HC_SIG: LSig[] = CHECKS.flatMap((x) => {
  const up = cur(x + 0.45, LON_UP) === 1; const r = x === T.sends ? T.replies : x + 0.5;
  return up ? [{at: x, d: 0.4, c: BLUE}, {at: r, d: 0.4, c: SAND, back: true}] : [{at: x, d: 0.4, c: BLUE}];
});
/** requests from the browser */
const L_SIG: LSig[] = [], F_SIG: LSig[] = [];
GO.forEach(([x0, g], i) => {
  const x1 = GO[i + 1]?.[0] ?? END;
  if (g) for (let x = x0 + 0.45; x < x1 - 0.5; x += 2.2) {
    const up = cur(x + 0.4, g === 1 ? LON_UP : FRA_UP) === 1; const l = g === 1 ? L_SIG : F_SIG;
    if (up) { l.push({at: x, c: BLUE}); if (x + 1.2 < x1) l.push({at: x + 0.6, c: SAND, back: true}); } else l.push(fail(x));
  }
});
/** DNS questions: [start, reaches the name server?, answered?] */
const asks: [number, boolean, boolean][] = [[T.br + 0.3, true, true], [T.asks - 0.1, true, true], [T.back + 0.1, true, true], [T.w2b + 0.4, true, true], [T.asked - 0.2, true, true], [T.after100, true, true], [T.there - 0.7, true, true], [T.noNs - 0.9, true, false], [T.stuck - 0.9, true, false], [T.z5 - 0.7, true, true]];
const Q_SIG: LSig[] = [], N_SIG: LSig[] = [];
asks.forEach(([x, , ok]) => {
  Q_SIG.push({at: x, d: 0.35, c: BLUE}); N_SIG.push(ok ? {at: x + 0.3, d: 0.35, c: BLUE} : {at: x + 0.3, d: 0.4, c: RED, stop: 0.9});
  if (ok) { N_SIG.push({at: x + 0.65, d: 0.35, c: SAND, back: true}); Q_SIG.push({at: x + 0.95, d: 0.35, c: SAND, back: true}); } else Q_SIG.push({at: x + 0.75, d: 0.35, c: RED, back: true});
});
for (let i = 0; i < 4; i++) N_SIG.push({at: T.moreQ - 0.2 + i * 0.7, d: 0.32, c: BLUE}, {at: T.moreQ + 0.15 + i * 0.7, d: 0.32, c: SAND, back: true});
const got = asks.filter(([, , ok]) => ok).map(([x]) => x + 0.95);
/** health check tells the name server */
const H_SIG: LSig[] = [{at: T.nsProv, c: SAND}, {at: T.whileH + 0.3, c: SAND}, {at: T.unh + 0.2, c: RED}, {at: T.passes + 0.6, c: SAND}, {at: T.w1b + 0.4, c: RED}, {at: T.w2, c: RED}, {at: T.sees + 0.4, c: RED}, {at: T.there - 0.9, c: RED}, {at: T.z1 + 0.9, c: RED}, {at: T.a90 + 0.8, c: RED}];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: Num) => kf(t, f);
  const go = (x: number, d = 0.9) => X([[x, 0], [x + d, 1]]);

  /* ── layout phases ── */
  const p1 = go(T.backup - 0.5, 0.8), p2 = go(a.a3 - 0.3), p3 = go(a.a5 - 0.75), p4 = go(a.b1 - 0.6);
  const pos = (l: Pt[]): Pt => { const m = [p1, p2, p3, p4]; let v = l[0]; m.forEach((p, i) => { v = [mix(v[0], l[i + 1][0], p), mix(v[1], l[i + 1][1], p)]; }); return v; };
  const place = (l: Pt[]) => { const [x, y] = pos(l); return {x, y}; };

  /* ── servers ── */
  const lonUp = cur(t, LON_UP) === 1, fraUp = cur(t, FRA_UP) === 1, nsUp = cur(t, NS_UP) === 1;
  const lonDead = 1 - glide(t, LON_UP, 0.3), fraDead = 1 - glide(t, FRA_UP, 0.3), nsDead = 1 - glide(t, NS_UP, 0.3);
  const inL = k(T.api, 0.6), SH = 164, SW = 440;
  const rowsOf = (sub: number, st: number) => [go(sub - 0.4, 0.45), go(st - 0.4, 0.45)];
  const lr = rowsOf(T.london, T.london + 0.6), fr2 = rowsOf(T.frankfurt, T.own + 0.6);
  const srvH = ([p, q]: number[]) => SH - 38 * (1 - p) - 44 * (1 - q) + 12 * (1 - p);
  const LON: Obj = {...place([[960, 540], [960, 420], [1330, 420], [1560, 400], [1560, 600]]), w: SW * mix(0.7, 1, inL), h: srvH(lr) * mix(0.7, 1, inL), o: inL};
  const FRA: Obj = {...place([[960, 540], [960, 660], [1330, 660], [1560, 730], [1560, 860]]), w: SW - 6 * (1 - p1), h: srvH(fr2) - 6 * (1 - p1), o: p1 > 0.01 ? 1 : 0};
  /* ── DNS lane ── */
  const grow = (p: number) => mix(0.7, 1, p);
  const row1 = X([[T.holds - 0.35, 0], [T.holds + 0.1, 1]]), row2 = X([[T.sec - 0.4, 0], [T.sec + 0.05, 1]]);
  const inN = k(T.rec - 0.1, 0.6), inR = k(T.rs - 0.1, 0.6), inB = k(T.br - 0.1, 0.6), inH = k(T.hc, 0.6);
  const NS: Obj = {...place([[590, 540], [590, 540], [590, 540], [900, 330], [900, 250]]), w: 480 * grow(inN), h: (124 + 56 * (row1 + row2)) * grow(inN), o: inN};
  const RS: Obj = {...place([[310, 330], [310, 330], [310, 330], [310, 330], [310, 250]]), w: 380 * grow(inR), h: 224 * grow(inR), o: inR};
  const hr = [go(T.prov - 0.4, 0.45), go(T.e30 - 0.4, 0.45)];
  const HC: Obj = {x: 1560, y: 250, w: SW * grow(inH), h: (224 - 36 * (1 - hr[0]) - 46 * (1 - hr[1])) * grow(inH), o: inH};
  /* ── browser, with its own cache in the last part ── */
  const cellB = X([[T.cached - 0.5, 0], [T.cached, 1], [a.g1, 1], [a.g1 + 0.5, 0]]);
  const BR: Obj = {...place([[310, 740], [310, 740], [310, 740], [310, 740], [310, 730]]), w: 380 * grow(inB), h: (180 + 112 * cellB) * grow(inB), o: inB};

  /* ── light ── */
  const flash = (l: number[]) => 0.7 * Math.max(0, ...l.map((x) => env(t, x - 0.1, x + 0.3)));
  const hits = (l: LSig[], back = false) => l.filter((s) => !!s.back === back && s.c !== RED).map((s) => s.at + (s.d ?? 0.5));
  const lonOk = hits(L_SIG), fraOk = hits(F_SIG);
  Object.assign(LON, max2([[0.6 * lonDead, RED], [env(t, T.stops, T.ready), RED], [env(t, T.notice, T.change - 0.3), RED], [flash([...lonOk, ...hits(HC_SIG).filter((x) => cur(x, LON_UP) === 1)]), BLUE], [env(t, T.prim, T.sec - 0.2), SAND], [env(t, T.fine - 0.3, T.nsDown), GREEN], [env(t, T.never, a.f4 - 0.4), GREEN], [env(t, T.p4, a.g1 - 0.5), SAND]]));
  Object.assign(FRA, max2([[0.6 * fraDead, RED], [env(t, T.ready, a.a5 - 0.7), SAND], [flash(fraOk), GREEN], [env(t, T.sec, a.c3 - 0.2), SAND], [env(t, T.failed, T.noSrv), RED], [env(t, T.there - 0.2, a.e4b), GREEN], [env(t, T.code, a.e5), SAND], [env(t, T.z5 + 0.3, END), GREEN]]));
  Object.assign(NS, max2([[0.65 * nsDead, RED], [env(t, T.rec, T.holds), SAND], [env(t, T.change, a.b1 - 0.6), SAND], [env(t, T.ns, a.c2 - 0.2), BLUE], [env(t, T.failover, a.c5b - 0.2), SAND], [flash(hits(N_SIG)), BLUE], [env(t, T.w2, T.w3 - 0.3), SAND], [env(t, T.p3, T.p4 - 0.1), RED], [env(t, T.z2, T.z3 - 0.2), SAND]]));
  Object.assign(HC, max2([[env(t, T.hc, a.b2 - 0.2), BLUE], [flash(hits(HC_SIG, true)), SAND], [env(t, T.marked, a.b6 - 0.2), RED], [env(t, T.detects, T.noMove), RED], [env(t, T.w1, T.w2 - 0.3), SAND], [env(t, T.sees, T.failed), RED], [env(t, T.a90, T.p300 - 0.1), BLUE], [env(t, T.hcOk, T.never), GREEN], [env(t, T.z1, T.z2 - 0.2), SAND]]));
  Object.assign(RS, max2([[flash([...hits(Q_SIG), ...hits(N_SIG, true)]), SAND], [env(t, T.keeps, T.t300 + 0.6), RED], [env(t, T.noAsk, a.d4 - 0.3), RED], [env(t, T.p2, T.p3 - 0.1), SAND], [env(t, T.z3, T.z5), SAND]]));
  Object.assign(BR, max2([[flash([...got, ...hits(L_SIG, true), ...hits(F_SIG, true)]), SAND], [env(t, T.error - 0.3, a.d2 - 0.2), RED], [env(t, T.noSrv, a.e4 - 0.2), RED], [env(t, T.w3, a.d1 - 0.6), SAND], [env(t, T.works - 0.2, a.f3 - 0.3), GREEN], [env(t, T.noAddr, a.f3b - 0.2), RED], [env(t, T.stuck, a.f4b - 0.5), RED], [env(t, T.z5 + 0.6, END), GREEN]]));
  /* what the sentence is not about steps back */
  const dimF = env(t, a.f2, a.g1 - 0.2, 0.5, 0.5), dimHC = Math.max(env(t, a.f2, T.hcOk - 0.5, 0.5, 0.4), env(t, a.f4, a.g1 - 0.2, 0.5, 0.5));
  const dimD = env(t, a.d4, a.e1 - 0.3, 0.5, 0.5);

  /* ── wires ── */
  const FL = 90 * t;
  const wBR = go(T.rs + 0.35, 0.4), wRN = go(T.rs + 0.45, 0.4), wHL = go(T.prov - 0.2, 0.5), wHN = go(a.c1 - 0.2, 0.5);
  const wL = glide(t, GO.map(([x, g]) => [x, g === 1 ? 1 : 0]) as Num, 0.4), wF = glide(t, GO.map(([x, g]) => [x, g === 2 ? 1 : 0]) as Num, 0.4);
  const top = (o: Obj): Pt => [o.x, o.y - o.h / 2], bot = (o: Obj): Pt => [o.x, o.y + o.h / 2], lf = (o: Obj): Pt => [o.x - o.w / 2, o.y], rt = (o: Obj): Pt => [o.x + o.w / 2, o.y];

  /* ── labels ── */
  const srvStat = (l: Num, idle: string, extra: Steps = []): Steps => ([...l.map(([x, v]) => [x, v ? idle : 'No answer'] as [number, string]), ...extra] as Steps).sort((p, q) => p[0] - q[0]);
  const lonS = srvStat(LON_UP, 'Running'), fraS = srvStat(FRA_UP, 'Ready', [[T.conn + 0.8, 'Serving users'], [T.back + 1.2, 'Ready'], [T.w3 + 0.8, 'Serving users'], [a.e1, 'Ready'], [T.there + 0.5, 'Serving users'], [T.code, 'Same code'], [T.data, 'Code and data'], [a.f1, 'Ready'], [T.z5 + 0.8, 'Serving users']]);
  const lonTitle: Steps = [[0, 'Shop API'], [T.main, 'Main server'], [T.web, 'Web server'], [a.g1, 'Main server']];
  const lonSub: Steps = [[0, 'London'], [T.own, `London · ${LON_IP}`]];
  const fraSub: Steps = [[0, 'Frankfurt'], [T.own, `Frankfurt · ${FRA_IP}`], [T.both, `London · ${FRA_IP}`], [T.put, `Frankfurt · ${FRA_IP}`]];
  const nsTitle: Steps = [[0, 'DNS record'], [T.ns, 'Name server']];
  const nsSub: Steps = [[0, 'api.shop.example'], [T.nsProv, 'DNS provider'], [T.sameName, 'api.shop.example'], [T.w2, 'DNS provider'], [T.nsDown + 0.3, 'No answer'], [a.g1, 'DNS provider']];
  const hcStat: Steps = [[0, 'Every 30 s'], [T.healthy, 'Healthy'], [T.one, '1 failure'], [T.zero, 'Healthy'], [T.again + 0.3, '1 failure'], [T.two, '2 failures'], [T.three, '3 failures'], [T.marked, 'Unhealthy'], [T.whileH, 'Healthy'], [T.unh, 'Unhealthy'], [T.passes + 0.4, 'Healthy'], [T.w1b, 'Unhealthy'], [T.e10, 'Every 10 s'], [a.e1, 'Healthy'], [T.sees, 'Unhealthy'], [a.f1, 'Healthy'], [T.z1 + 0.5, 'Unhealthy']];
  const brSub: Steps = [[0, 'New York'], [T.some, 'Another user'], [a.e1, 'New York'], [T.u1, 'User 1'], [T.u2, 'User 2'], [T.u1b - 0.2, 'User 1'], [a.g1, 'New York']];
  const brStat: Steps = [[0, 'Asking'], [T.still + 1.2, 'Error'], [a.b1 - 0.3, 'Connected'], [T.noReply + 0.5, 'Error'], [T.pass + 0.4, 'Connected'], [T.again + 0.5, 'Error'], [T.whileH + 0.4, 'Connected'], [T.unh + 0.5, 'Error'], [T.asks - 0.1, 'Asking'], [T.conn + 0.8, 'Connected'], [a.c6 + 0.5, 'Error'], [T.w3 + 0.8, 'Connected'], [T.error - 0.2, 'Error'], [T.after100, 'Asking'], [T.after100 + 1.7, 'Connected'], [a.d6, 'Error'], [a.e1 + 0.3, 'Connected'], [T.fails + 0.5, 'Error'], [T.there + 0.7, 'Connected'], [T.empty + 0.2, 'Asking'], [T.noAddr, 'No address'], [T.u1b, 'Connected'], [T.exp + 0.6, 'Asking'], [T.stuck + 0.1, 'No address'], [a.f4b, 'Connected'], [a.g1 + 0.7, 'Error'], [T.z5 + 0.8, 'Connected']];
  const statC = (s: string) => (s === 'Connected' ? GREEN : s === 'Asking' ? SAND : RED);
  const rsAddr: Steps = [[0, 'Empty'], [T.br + 1.25, LON_IP], [T.noCopy, 'Empty'], [T.asks + 0.85, FRA_IP], [T.back + 1.05, LON_IP], [T.w2b + 1.3, FRA_IP], [T.some, LON_IP], [a.d2, 'Empty'], [T.asked + 0.75, LON_IP], [T.after100 + 0.8, FRA_IP], [a.d6 - 0.3, LON_IP], [T.there + 0.2, FRA_IP], [a.f1, 'Empty'], [a.g1 + 0.2, LON_IP], [T.z5 + 0.2, FRA_IP]];
  const rsLab: Steps = [[0, 'Cache'], [T.t300, 'Cache · TTL 300 s'], [T.left100, 'Cache · 100 s left'], [T.after100 + 0.8, 'Cache · TTL 300 s'], [T.to60, 'Cache · TTL 60 s'], [a.e1, 'Cache'], [T.z3, 'Cache · TTL']];
  const rsBar = t < a.e1 ? X([[T.t300, 1], [T.p300, 0.62], [T.p300 + 0.4, 1], [T.left100, 1], [T.left100 + 0.5, 0.33], [T.after100, 0.05], [T.after100 + 0.8, 0.05], [T.after100 + 1.2, 1], [T.to60, 1], [T.to60 + 0.5, 0.2]]) : X([[T.z3 + 0.3, 1], [T.z5 + 0.1, 0]]);
  const rsBarO = Math.max(k(T.t300, 0.3) * (1 - k(a.e1 - 0.3, 0.3)), k(T.z3, 0.3) * (1 - k(T.z5 + 0.1, 0.2)));
  const brAddr: Steps = [[0, LON_IP], [T.empty, 'Empty'], [T.u1b, LON_IP], [T.exp + 0.3, 'Empty'], [a.f4b, LON_IP]];
  const brBar = X([[T.cached, 1], [T.empty, 0.8], [T.u1b, 0.6], [T.exp + 0.2, 0], [a.f4b, 0], [T.l300, 1], [T.l60, 0.9], [T.l60 + 0.5, 0.2], [T.less, 0.2], [T.less + 1.2, 0.05]]);
  const brBarO = 1 - env(t, T.empty, T.u1b - 0.4, 0.2, 0.2);

  const cell = (label: Steps, steps: Steps, bar: number, barO: number, hot: [number, string][], h = 100) => {
    const c = max2(hot); const v = cur(t, steps);
    return <div style={{position: 'relative', width: 336, height: h, boxSizing: 'border-box', borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${c.hc} ${Math.round(100 * c.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${c.hc} ${Math.round(20 * c.hot)}%, ${G.g5})`}}>
      <Roll size={24} steps={label} color={G.g2} /><Roll size={32} steps={steps} color={v === 'Empty' ? G.g2 : D.text} />
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${100 * bar}%`, background: bar < 0.35 ? RED : SAND, opacity: barO}} />
    </div>;
  };

  /* ── region frames: born behind the servers ── */
  const fr = X([[T.both - 0.1, 0], [T.both + 0.7, 1]]), sp = X([[T.another - 0.2, 0], [T.another + 0.6, 1]]), off = X([[a.f1 - 0.5, 0], [a.f1 + 0.1, 1]]);
  const PAD = 18;
  const y0 = LON.y - SH / 2, y1 = LON.y + SH / 2, z0 = FRA.y - SH / 2, z1 = FRA.y + SH / 2;
  const fA = {x: LON.x - SW / 2 - PAD * fr * (1 - off), w: SW + 2 * PAD * fr * (1 - off), y: y0 - PAD * fr * (1 - off), b: mix(mix(y1, z1 + PAD, fr), mix(y1 + PAD, y1, off), sp)};
  const fB = {x: FRA.x - SW / 2 - PAD * sp * (1 - off), w: SW + 2 * PAD * sp * (1 - off), y: z0 - PAD * sp * (1 - off), b: z1 + PAD * sp * (1 - off)};
  const frame = (f: typeof fA, c: number) => <div style={{position: 'absolute', left: f.x, top: f.y, width: f.w, height: f.b - f.y, boxSizing: 'border-box', borderRadius: 8, border: `2px solid color-mix(in srgb, ${RED} ${Math.round(100 * c)}%, ${G.g3})`}} />;

  /* ── detect + TTL bar ── */
  const S = 2.3, dSec = X([[T.n30 - 0.1, 90], [T.n30 + 0.6, 30]]), tSec = X([[T.left100 - 0.1, 300], [T.left100 + 0.6, 100], [a.d6 - 0.7, 100], [a.d6 - 0.1, 300], [T.to60 - 0.1, 300], [T.to60 + 0.6, 60]]);
  const bOut = X([[a.e1 - 0.6, 0], [a.e1, 1]]);
  const bd = X([[T.a90 - 0.4, 0], [T.a90 + 0.1, 1]]) * (1 - bOut), bt = X([[T.p300 - 0.3, 0], [T.p300 + 0.3, 1]]) * (1 - bOut);
  const dw = S * dSec * bd, tw = S * tSec * bt, x0 = 850 - (dw + tw) / 2;
  const DB: Obj = {x: x0 + dw / 2, y: 494, w: dw, h: 60, r: 4, hot: Math.max(0.45, env(t, T.still90, T.n150)), hc: BLUE};
  const TB: Obj = {x: x0 + dw + tw / 2, y: 494, w: tw, h: 60, r: 4, hot: 0.45, hc: SAND};
  const dLab: Steps = [[0, 'Detect 90 s'], [T.n30 - 0.3, '30 s']], tLab: Steps = [[0, 'TTL 300 s'], [T.left100 - 0.2, '100 s left'], [a.d6 - 0.5, 'TTL 300 s'], [T.to60 - 0.2, 'TTL 60 s']];
  const seg = (o: Obj, lab: Steps, I: Icon, p: number, name: string) => { const lw = measure(cur(t, lab), 24); const room = Math.min(1, Math.max(0, (o.w - lw - 60) / 20));
    return o.w > 8 && <Box s={o} name={name}>{p > 0.98 && <div style={{display: 'flex', alignItems: 'center', gap: 10 * room}}><div style={{width: 24 * room, overflow: 'hidden', opacity: room}}><I size={24} color={G.g1} strokeWidth={1.8} style={{display: 'block'}} /></div><Roll size={24} steps={lab} /></div>}</Box>; };

  const full = (p: number) => Math.max(0, (p - 0.75) / 0.25);
  const n = cur(t, COUNT), rec = glide(t, REC, 0.35);
  const server = (o: Obj, title: React.ReactNode, sub: Steps, stat: Steps, l: Num, name: string, rows: number[], dim = 0) => <Box s={o} name={name} dim={dim}><Col>
    <Row h={50}><Server size={32} color={G.g1} strokeWidth={1.7} />{title}</Row>
    <Row h={38 * rows[0]} o={full(rows[0])}><Roll size={25} steps={sub} color={G.g2} /></Row>
    <Row h={44 * rows[1]} gap={14} o={full(rows[1])}>{cur(t, l) ? <Load /> : <XIcon size={26} color={RED} strokeWidth={2.6} />}<Roll size={27} steps={stat} color={cur(t, l) ? G.g1 : RED} /></Row>
  </Col></Box>;

  return (<AbsoluteFill>
    {/* region frames */}
    {fr > 0.01 && off < 0.99 && frame(fA, glide(t, [[0, 0], [T.region, 1]], 0.4))}
    {sp > 0.01 && off < 0.99 && frame(fB, 0)}

    {/* wires */}
    <Line p0={top(BR)} p1={bot(RS)} draw={wBR} flow={FL} sigs={Q_SIG} />
    <Line p0={rt(RS)} p1={lf(NS)} draw={wRN} flow={nsUp ? FL : undefined} sigs={N_SIG} dim={0.5 * dimF} />
    <Line p0={bot(HC)} p1={top(LON)} draw={wHL} flow={FL} sigs={HC_SIG} dim={dimHC} />
    <Line p0={lf(HC)} p1={rt(NS)} draw={wHN} flow={FL} sigs={H_SIG} dim={dimF} />
    <Line p0={rt(BR)} p1={lf(LON)} draw={wL} flow={lonUp ? FL : undefined} sigs={L_SIG} />
    <Line p0={rt(BR)} p1={lf(FRA)} draw={wF} flow={fraUp ? FL : undefined} sigs={F_SIG} />

    {/* backup slides out from under the main server */}
    {(FRA.o ?? 0) > 0 && server(FRA, <Glyphs text="Backup server" at={T.backup} size={36} />, fraSub, fraS, FRA_UP, 'FRA', fr2, dimF)}
    {server(LON, <Roll size={36} steps={lonTitle} />, lonSub, lonS, LON_UP, 'LON', lr)}

    {/* DNS record → name server */}
    {inN > 0.01 && <Box s={NS} name="NS"><Col>
      <Row h={50}><Ic s={32} steps={[[0, Search], [0.01, Server]]} /><Roll size={36} steps={nsTitle} /></Row>
      <Row h={38} o={k(T.name, 0.35)}><Roll size={25} steps={nsSub} color={G.g2} colorAt={nsUp ? undefined : [T.nsDown, RED]} /></Row>
      {[['London', LON_IP], ['Frankfurt', FRA_IP]].map(([l, ip], i) => {
        const g = i ? row2 : row1; const on = Math.max(0, 1 - Math.abs(rec - i)) * k(T.ansL, 0.4) * (1 - nsDead);
        const say = i ? env(t, T.sec, a.c3 - 0.2) : Math.max(env(t, T.holds, T.ttl0 + 1), env(t, T.prim, T.sec - 0.2));
        const h = Math.max(on, say);
        return <div key={l} style={{height: 56 * g, opacity: Math.max(0, (g - 0.8) / 0.2), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
          <div style={{width: 432, height: 48, boxSizing: 'border-box', borderRadius: 4, padding: '0 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: 1 - 0.5 * nsDead,
            border: `1.5px solid color-mix(in srgb, ${SAND} ${Math.round(100 * h)}%, ${G.g4})`, background: `color-mix(in srgb, ${SAND} ${Math.round(22 * h)}%, ${G.g5})`}}>
            <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 25, color: G.g1}}>{l}</span><span style={{fontFamily: MONO, fontSize: 25, color: h > 0.5 ? D.text : G.g2}}>{ip}</span></div></div>;
      })}
    </Col></Box>}

    {/* resolver */}
    {inR > 0.01 && <Box s={RS} name="RS" dim={0.6 * env(t, a.f2, T.empty - 0.2, 0.5, 0.4)}><Col>
      <Row h={62}><Search size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Resolver" at={T.rs} size={36} /></Row>
      <div style={{height: 116, display: 'flex', alignItems: 'center', opacity: k(T.rs + 0.3, 0.3)}}>{cell(rsLab, rsAddr, rsBar, rsBarO, [[env(t, T.keeps, a.d4 - 0.3), RED], [env(t, T.asks + 0.85, T.conn), GREEN]])}</div>
    </Col></Box>}

    {/* health check */}
    {inH > 0.01 && <Box s={HC} name="HC" dim={dimHC}><Col>
      <Row h={52}><HeartPulse size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Health check" at={T.hc + 0.1} size={36} /></Row>
      <Row h={36 * hr[0]} o={full(hr[0])}><Glyphs text="DNS provider" at={T.prov} size={25} color={G.g2} weight={500} /></Row>
      <Row h={60} gap={14} o={k(T.hc + 0.4, 0.4)}>{[0, 1, 2].map((i) => { const red = i < n, ok = t > T.healthy; const c = red ? RED : ok ? GREEN : G.g3;
        return <div key={i} style={{width: 72, height: 44, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', border: `1.5px solid ${red ? RED : G.g4}`, background: red ? `color-mix(in srgb, ${RED} 22%, ${G.g5})` : G.g5}}>
          {red ? <XIcon size={24} color={c} strokeWidth={2.6} /> : ok ? <Check size={24} color={c} strokeWidth={2.4} /> : <Minus size={24} color={c} strokeWidth={2.4} />}</div>; })}</Row>
      <Row h={46 * hr[1]} gap={12} o={full(hr[1])}><Ring c={n >= 3 ? RED : n > 0 ? SAND : GREEN} s={26} /><Roll size={27} steps={hcStat} color={G.g1} /></Row>
    </Col></Box>}

    {/* browser */}
    {inB > 0.01 && <Box s={BR} name="BR"><Col>
      <Row h={52}><Globe size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Browser" at={T.br} size={36} /></Row>
      <Row h={38} o={k(T.br + 0.2, 0.35)}><Roll size={25} steps={brSub} color={G.g2} /></Row>
      <Row h={56} gap={12} o={k(T.br + 0.3, 0.35)}><Ring c={statC(cur(t, brStat))} /><Roll size={29} steps={brStat} color={statC(cur(t, brStat)) === RED ? RED : G.g1} /></Row>
      <div style={{height: 112 * cellB, opacity: Math.max(0, (cellB - 0.8) / 0.2), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>{cell([[0, 'Local cache']], brAddr, brBar, brBarO, [[env(t, T.cached, T.go), GREEN], [env(t, T.empty, T.noNs), RED], [env(t, T.exp, T.stuck), RED], [env(t, T.less, a.f5 - 0.3), RED], [env(t, T.p1, T.p2 - 0.1), SAND]], 96)}</div>
    </Col></Box>}

    {/* detect + TTL bar */}
    {seg(DB, dLab, Activity, bd, 'DB')}{seg(TB, tLab, Clock, bt, 'TB')}

    {/* captions */}
    <Cap from={T.ttl0} out={a.a5 - 0.9} x={590} y={720} size={44} steps={[[T.ttl0, 'TTL 300 s']]} />
    <Cap from={T.sum3} out={a.b7 - 0.3} y={470} steps={[[T.sum3, '3 checks × 30 s'], [T.n90, 'About 90 s']]} />
    <Cap from={T.failover} out={a.c5b - 0.3} y={470} steps={[[T.failover, 'Failover']]} />
    <Cap from={T.w1} out={a.d1 - 0.4} y={470} steps={[[T.w1, '1. Detect'], [T.w2, '2. Change the answer'], [T.w3, '3. Connect']]} />
    <Cap from={T.n390} out={a.e1 - 0.6} x={850} y={424} size={44} steps={[[T.n390, 'About 390 s'], [T.six, '6.5 minutes'], [T.left100, 'Waits 100 s'], [a.d6 - 0.4, 'About 390 s'], [T.to60 + 0.2, 'Lower TTL'], [T.n150, 'About 150 s'], [T.e10, 'Faster checks'], [T.n90b, 'About 90 s'], [T.moreQ, 'More queries'], [T.moreR, 'More requests']]} />
    <Cap from={T.multi} out={a.f1 - 0.3} y={470} steps={[[T.multi, 'Multi-region']]} />
    <Cap from={T.l300} out={a.f5 - 0.3} y={470} steps={[[T.l300, 'TTL 300 s'], [T.five, '5 minutes at most'], [T.l60, 'TTL 60 s'], [T.oneM, '1 minute at most']]} />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Health checks and failover', 'How users reach the backup, and why it takes minutes');
