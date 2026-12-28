/**
 * L4 vs L7 load balancers (narrator am_michael, ~4 min). One continuous scene, read left to right:
 *   Client → balancer → three servers, on one row the whole video.
 *   The balancer is born as the address from the DNS lesson, grows a "what it reads" list, and that list decides everything:
 *   addresses and ports only (layer 4) → 900 requests on one server → the message opens (layer 7) → 300 each, reports apart
 *   → how it chooses (m1–m14): the list becomes one cell per server, holding the value the algorithm looks at → a hash → a ring → both in a chain
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cookie, Database, Divide, Eye, FileText, Globe, Hash, Lock, LockOpen, MapPin, Scale, Server, ShieldCheck, Shuffle, Tag, User, Users} from 'lucide-react';
import {D, makePoster, makeStage, measure, Scene, useFontsReady, useT, W} from '../ds';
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
  order: at('order reaches'), addr: at('the address DNS'), isnt: at("isn't an API"), behind: at('Behind it'), three: at('three.', a.a2),
  lb: at('a load balancer'), pick: at('pick one'), how: at('how it picks'), message: at('the message'), read: at('it can read.'),
  least: at('reads the least'), only: at('It only looks'), addrs: at('the addresses,'), ports: at('the ports.'),
  opens: at('a new connection opens'), picks: at('it picks a server'), B: at('server B.'), then: at('From then on'), every: at('every packet'), toB: at('goes to B.', a.b3),
  another: at('Another client'), newC: at('a new choice'), A: at('Maybe A'), many: at('With many clients'), spreads: at('spreads out'),
  has: at('It has to.'), state: at('is state,'), onlyB: at('only B remembers'), C: at('Server C would'), reset: at('a reset.'),
  l4: at('a layer 4 load'), transport: at('transport:'), one4: at('One connection,'), choice4: at('one choice.', a.b6), tls: at('And TLS?'), through: at('passes straight'), enc: at('still encrypted'), cert: at('The certificate stays'),
  now: at('Now watch'), busy: at('A busy client'), conn1: at('opens one'), sends: at('and sends', a.c2), once: at('The balancer chose'), all: at('all 900'), idle: at('A and C sit'),
  second: at("There's a second"), report: at('GET slash report'), heavy: at('is heavy'), own: at('a server of its'), away: at('away from'), path: at('But the path'), inside: at('inside the encrypted'), cant: at("can't see it"),
  open: at('So let the'), msg2: at('open the message'), tcpEnd: at("The client's TCP"), tlsEnd: at('TLS ends here'), holds: at('holds a certificate'),
  canRead: at('It can read the'), method: at('the method,'), path2: at('the path,', a.d3), headers: at('the headers.'), pass: at('Then it passes'), sep: at('a separate connection'), toSrv: at('to the server it'),
  l7: at('a layer 7 load'), app: at('the application:'), one7: at('One request,'), choice7: at('one choice.', a.d5),
  replay: at('Now replay'), same: at('Same single'), same900: at('same 900'), own2: at('But each one'), evenly: at('Spread evenly'), n300: at("that's 300"),
  andRep: at('And the report?'), gives: at('The path gives'), toAB: at('Orders go'), toC: at('The report goes'),
  price: at('Reading has a'), decrypt: at('decrypt and parse'), sees: at('And it sees'), plain: at('in plain text'),
  dsnt: at("The server doesn't"), itSees: at('It sees the'), adds: at('So the balancer adds'), header: at('in a header'),
  speak: at('It also has'), isnt2: at('If it'), noPath: at("there's no path"),
  when: at('when do you pick'), p4: at('Layer 4, when'), nothing: at('or when nothing'), ex4: at('For example, connections'), db: at('database servers'),
  p7: at('Layer 7, when'), ex7: at('For example, reports'), orders: at('orders to another'),
  both: at('Many systems'), front: at('layer 4 at the'), seven: at('layer 7 behind'),
  sum: at('In one sentence'), s4: at('layer 4 chooses'), without: at('without looking'), s7: at('Layer 7 chooses'), because: at('because it reads'), either: at('Either way'), yours: at('your order'), srv1: at('one server.', a.h3), node: at('runs Node'),
};

/* how it chooses: one block of times per line, so one line can change without touching the others */
const M = {
  m1: {t: a.m1, choose: at('how does', a.m1), algo: at('algorithm', a.m1), l4: at('layer 4', a.m1), conns: at('connections', a.m1), l7: at('layer 7', a.m1), reqs: at('requests', a.m1)},
  m2: {t: a.m2, rr: at('round robin', a.m2), A: at('A then B', a.m2), B: at('then B', a.m2), C: at('then C', a.m2), A2: at('then A', a.m2), equal: at('equal', a.m2)},
  m3: {t: a.m3, big: at('twice', a.m3), wrr: at('weighted', a.m3), two: at('weight of', a.m3), four: at('every four', a.m3), A: at('A gets', a.m3), B: at('B gets', a.m3), C: at('C gets', a.m3)},
  m4: {t: a.m4, rr: at('round robin', a.m4), slow: at('slow reports', a.m4), pile: at('pile up', a.m4)},
  m5: {t: a.m5, stat: at('static', a.m5), lc: at('least connections', a.m5), dyn: at('dynamic', a.m5), few: at('fewest', a.m5), A: at('A has', a.m5), B: at('B has', a.m5), C: at('C has', a.m5), next: at('the next', a.m5), toB: at('to B', a.m5)},
  m6: {t: a.m6, slow: at('slow requests', a.m6), long: at('long connections', a.m6), ws: at('websockets', a.m6), l7: at('layer 7', a.m6), prog: at('in progress', a.m6)},
  m7: {t: a.m7, nw: at('new server', a.m7), zero: at('zero', a.m7), all: at('every new', a.m7), upTo: at('catches up', a.m7), ss: at('slow start', a.m7)},
  m8: {t: a.m8, lrt: at('least response', a.m8), fast: at('how fast', a.m8), quick: at('quick', a.m8), broken: at('broken', a.m8), err: at('errors', a.m8), best: at('the best', a.m8), count: at('errors must', a.m8)},
  m9: {t: a.m9, many: at('many balancers', a.m9), own: at('its own', a.m9), same: at('the same server', a.m9), over: at('overload', a.m9), two: at('two servers', a.m9), less: at('less busy', a.m9), p2: at('power of', a.m9)},
  m10: {t: a.m10, client: at('the same client', a.m10), server: at('the same server', a.m10), cache: at('cache', a.m10), hash: at('a hash', a.m10), addr: at('address', a.m10), num: at('a number', a.m10), div: at('divide', a.m10), rem: at('the remainder', a.m10), picks: at('picks', a.m10)},
  m11: {t: a.m11, office: at('office', a.m11), one: at('one address', a.m11), lands: at('one server', a.m11), three: at('three servers', a.m11), four: at('to four', a.m11), move: at('three in four', a.m11)},
  m12: {t: a.m12, ch: at('consistent hashing', a.m12), srv: at('each server', a.m12), many: at('many places', a.m12), ring: at('a ring', a.m12), cli: at('each client', a.m12), next: at('next server', a.m12), add: at('fourth server', a.m12), one: at('one in four', a.m12)},
  b: {t: a.m12b, l4: at('layer 4', a.m12b), hash: at('hash the', a.m12b), proto: at('protocol', a.m12b), addrs: at('addresses', a.m12b), ports: at('ports', a.m12b), one: at('one connection', a.m12b), nw: at('a new one', a.m12b), other: at('to another', a.m12b)},
  c: {t: a.m12c, l7: at('layer 7', a.m12c), cookie: at('cookie', a.m12c), rem: at('remembers', a.m12c), sticky: at('sticky', a.m12c), stop: at('server stops', a.m12c), lost: at('lost', a.m12c), store: at('a shared', a.m12c)},
  m13: {t: a.m13, eq: at('equal servers', a.m13), rr: at('round robin', a.m13), diff: at('different sizes', a.m13), wt: at('weights', a.m13), slow: at('slow or', a.m13), lc: at('least connections', a.m13), same: at('same client', a.m13), hash: at('a hash', a.m13), cookie: at('a cookie', a.m13)},
  m14: {t: a.m14, tests: at('tests', a.m14), again: at('again', a.m14), hc: at('health check', a.m14), chooses: at('chooses', a.m14), pass: at('that pass', a.m14)},
};
const M0 = M.m1.choose - 0.1, M_OUT = T.when - 0.1;                          // the section starts and ends
const RIN = M.m12.srv + 0.1, ROUT = M.b.t - 0.25;                            // the balancer opens into the ring, and closes
const RECAP = M.m13.t - 0.25;

/* ── local pieces ── */
/** Wire between two points, with quiet grey traffic and signals (fill → drain into the destination). */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
type Pt = [number, number];
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number; dim?: number; thick?: number}> = ({p0, p1, draw, sigs = [], flow, dim = 0, thick = 2}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - 0.65 * dim}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={thick} />
    {flow !== undefined && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g3} strokeWidth={Math.max(3, thick)} strokeDasharray="30 50" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.5, lim = g.stop ?? 1;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={Math.max(4, thick)} strokeLinecap="round" />;
    })}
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
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={28} height={28} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
/** evenly spaced times */
const every = (t0: number, t1: number, step: number) => Array.from({length: Math.max(0, Math.floor((t1 - t0) / step) + 1)}, (_, i) => t0 + i * step);

const VIP = '203.0.113.10';

/* ── traffic: one hop is client → balancer (HOP s), then balancer → server ── */
const HOP = 0.55;
type Req = {at: number; from?: 0 | 1 | 2; to: 0 | 1 | 2 | 3; c?: string};
const REQ: Req[] = [
  {at: T.opens + 0.4, to: 1}, ...every(T.then + 0.3, T.toB + 0.4, 0.9).map((x): Req => ({at: x, to: 1})),
  {at: T.newC - 0.1, from: 0, to: 0}, {at: T.many + 0.6, from: 2, to: 2}, {at: T.spreads, from: 0, to: 0}, {at: T.spreads + 0.35, to: 1}, {at: T.spreads + 0.7, from: 2, to: 2},
  {at: T.l4 + 0.2, to: 1}, {at: T.one4 - 0.1, to: 1}, {at: T.through - 0.2, to: 1}, {at: T.through + 0.7, from: 0, to: 0}, {at: T.enc + 0.5, from: 2, to: 2},
  ...every(T.sends, T.idle + 0.2, 0.7).map((x): Req => ({at: x, to: 1})),
  {at: T.report, to: 1, c: SAND}, {at: T.path + 0.4, to: 1, c: SAND},
  {at: T.l7 + 0.2, to: 0}, {at: T.one7 - 0.1, to: 2},
  ...every(T.own2 + 0.1, T.andRep - 1.0, 0.6).map((x, i): Req => ({at: x, to: ([0, 1, 2] as const)[i % 3]})),
  {at: T.toAB - 0.4, to: 0}, {at: T.toAB + 0.3, to: 1}, {at: T.toC - 0.4, to: 2, c: SAND},
  {at: T.decrypt - 0.3, to: 0}, {at: T.plain - 0.2, to: 1}, {at: T.itSees - 0.6, to: 1}, {at: T.header - 0.4, to: 1},
  {at: T.ex4, to: 0}, {at: T.ex4 + 0.8, to: 1}, {at: T.db, to: 2}, {at: T.ex7 + 0.2, to: 2, c: SAND}, {at: T.orders - 0.3, to: 0}, {at: T.orders + 0.5, to: 1},
  {at: T.seven, to: 1}, {at: T.s7 + 0.3, to: 0}, {at: T.s7 + 1.0, to: 1}, {at: T.s7 + 1.7, to: 0}, {at: T.either + 0.2, to: 1},
];
/* the section's own traffic. LAND = from leaving the client to landing on the server */
const LAND = 1.05, PICK = 0.6;                                                // PICK = the balancer has chosen, and counts it
const FROM = [1, 0, 2] as const;
const turn = (times: number[], seq: number[]): Req[] => times.map((x, i) => ({at: x, from: FROM[i % 3], to: seq[i % seq.length] as Req['to']}));
const RR2 = [...turn([M.m2.A, M.m2.B, M.m2.C, M.m2.A2].map((x) => x - 0.95), [0, 1, 2, 0]), ...turn(every(M.m2.A2 - 0.1, M.m3.t - 0.9, 0.75), [1, 2, 0])];
const RR4 = turn([...every(M.m4.slow - 1.0, M.m4.pile + 0.2, 0.4).slice(0, 15), ...[0, 0.8, 1.6].map((d) => M.m5.stat - 0.9 + d)], [0, 1, 2]).map((q, i): Req => (q.to === 0 && i < 9 ? {...q, c: SAND} : q));   // three reports land on A
const BURST = [0, 1, 2, 3, 4, 5].map((n) => M.m7.all - 0.85 + n * Math.max(0.25, (M.m7.upTo - M.m7.all + 0.3) / 5));
/** Slow start, simulated: the new server D gets a rising share, every other request goes to the fewest connections. `n` = count after it. */
const RISE = (() => {
  const n = [10, 6, 7, 0], times = every(M.m7.ss - 0.4, M.m8.t - 0.95, 0.42); let acc = 0;
  return times.map((x, i): Req & {n: number} => {
    acc += 0.2 + 0.5 * i / Math.max(1, times.length - 1);
    const old = Math.min(n[0], n[1], n[2]), toNew = acc >= 1 && n[3] < old; if (toNew) acc -= 1;
    const to = (toNew ? 3 : n.indexOf(old)) as Req['to']; n[to]++;
    return {at: x, from: FROM[i % 3], to, n: n[to]};
  });
})();
const M_REQ: Req[] = [
  {at: M.m1.choose + 0.5, to: 1}, ...turn([0, 0.4, 0.8].map((d) => M.m1.reqs - 0.7 + d), [0, 1, 2]),
  ...RR2,
  ...turn([M.m3.wrr - 0.3, M.m3.wrr + 0.5], [1, 2]),
  ...turn([M.m3.A, M.m3.B, M.m3.C, M.m3.C + 0.5].map((x) => x - 0.95), [0, 1, 2, 2]),
  ...turn([M.m4.rr - 0.4, M.m4.rr + 0.2, M.m4.rr + 0.8], [0, 1, 2]), ...RR4,
  {at: M.m5.lc + 0.4, to: 1}, {at: M.m5.dyn + 0.6, from: 0, to: 2}, {at: M.m5.toB - 0.95, to: 1},
  {at: M.m6.slow - 0.4, to: 1, c: SAND}, {at: M.m6.prog, to: 1},
  ...BURST.map((x, i): Req => ({at: x, from: FROM[i % 3], to: 3})), ...RISE,
  {at: M.m8.quick - 0.6, to: 1}, {at: M.m8.quick + 0.2, from: 0, to: 1},
  {at: M.m8.best - 1.2, from: 0, to: 2}, {at: M.m8.best - 0.7, from: 2, to: 2}, {at: M.m8.best - 0.2, to: 2},
  {at: M.m8.count + 0.2, from: 0, to: 1}, {at: M.m8.count + 1.0, from: 2, to: 1}, {at: M.m8.count + 1.7, to: 1},
  {at: M.m10.client - 0.3, to: 1}, {at: M.m10.server - 0.5, to: 1}, {at: M.m10.server + 1.2, to: 1}, {at: M.m10.cache - 0.7, to: 1}, {at: M.m10.picks + 1.0, to: 1},
  ...every(M.m11.one - 0.6, M.m11.lands + 0.7, 0.45).map((x): Req => ({at: x, to: 1})),
  ...every(M.b.one - 0.9, M.b.nw - 0.7, 0.65).map((x): Req => ({at: x, to: 1})), ...every(M.b.other - 0.95, M.c.t - 0.3, 0.6).map((x, i): Req => ({at: x, to: i % 2 ? 1 : 2})),
  ...every(M.c.rem, M.c.stop - 1.1, 0.7).map((x): Req => ({at: x, to: 1})), {at: M.c.lost - 1.0, to: 0}, {at: M.c.store + 0.3, to: 0}, {at: M.c.store + 1.1, to: 2},
  ...[0, 0.6, 1.2].map((d, i): Req => ({at: M.m13.rr - 0.9 + d, to: i as Req['to']})), ...[0, 0.45, 0.9, 1.35].map((d, i): Req => ({at: M.m13.wt - 0.9 + d, to: Math.min(2, i) as Req['to']})),
  {at: M.m13.lc - 0.4, to: 1}, {at: M.m13.same - 0.5, to: 1}, {at: M.m13.hash - 0.7, to: 1}, {at: M.m13.hash + 0.2, to: 1}, {at: M.m13.cookie - 0.6, to: 1},
  ...every(M.m14.hc + 0.9, M_OUT - 0.5, 0.6).map((x, i): Req => ({at: x, to: (i % 2) as Req['to']})),
];
REQ.push(...M_REQ);
/** arrivals on server i */
const land = (list: Req[], i: number) => list.filter((q) => q.to === i).map((q) => q.at + LAND);
const PILE = land(RR4, 0);                                                    // server A's queue: the reports first, then its other turns
const LOOK = G.g1;                                                             // a measure or a test, not a request
const PROBE = M.m8.fast - 0.4, PROBE2 = M.m8.err - 0.7, BACK = [0.9, 0.3, 0.6, 0.5], MS = BACK.map((d) => PROBE + 0.45 + d);   // answer time per server
const L_SIG: LSig[][] = [0, 1, 2].map((i) => REQ.filter((r) => (r.from ?? 1) === i).map((r) => ({at: r.at, c: r.c ?? BLUE})));
const R_SIG: LSig[][] = [0, 1, 2, 3].map((i) => REQ.filter((r) => r.to === i).map((r) => ({at: r.at + HOP, c: r.c ?? BLUE})));
// the order arrives at the address; the wrong server answers with a reset; one request walks through the open balancer
L_SIG[1].push({at: T.addr + 0.1, d: 0.8, c: BLUE}, {at: T.isnt, c: BLUE}, {at: T.tcpEnd + 0.4, d: 0.8, c: BLUE}, {at: T.tlsEnd - 0.2, d: 0.7, c: SAND, back: true}, {at: T.canRead - 0.4, c: BLUE}, {at: T.s4 + 0.3, c: BLUE});
R_SIG[2].push({at: T.C + 0.1, d: 0.6, c: BLUE}, {at: T.reset - 0.3, d: 0.6, c: RED, back: true});
R_SIG[1].push({at: T.onlyB - 0.2, c: BLUE}, {at: T.pass + 0.4, d: 0.7, c: BLUE}, {at: T.sep + 0.3, d: 0.7, c: BLUE}, {at: T.s4 + 0.9, c: BLUE});

// a WebSocket: one long connection, messages both ways
every(M.m6.long - 0.3, M.m6.l7 + 0.2, 1.3).forEach((x) => { L_SIG[0].push({at: x, c: BLUE}, {at: x + 1.15, c: SAND, back: true}); R_SIG[1].push({at: x + HOP, c: BLUE}, {at: x + 0.9, c: SAND, back: true}); });
// every server answers, each at its own speed; the broken one answers errors, very fast
BACK.forEach((d, i) => R_SIG[i].push({at: PROBE, d: 0.4, c: LOOK}, {at: PROBE + 0.45, d, c: SAND, back: true}, {at: PROBE2, d: 0.4, c: LOOK}, i === 2 ? {at: PROBE2 + 0.45, d: 0.2, c: RED, back: true} : {at: PROBE2 + 0.45, d, c: SAND, back: true}));
[M.m8.best - 1.2, M.m8.best - 0.7, M.m8.best - 0.2].forEach((x) => R_SIG[2].push({at: x + LAND, d: 0.22, c: RED, back: true}));
// many balancers: each one gets its own client's traffic
const CALM = [M.m9.many + 0.6, M.m9.own - 1.35];                               // before that, each one works on its own
const HERD = [0, 0.45, 0.9, 1.35].map((d) => M.m9.same - 0.75 + d);
[0, 1, 2].forEach((i) => { HERD.forEach((x) => L_SIG[i].push({at: x, c: BLUE})); CALM.forEach((x) => L_SIG[i].push({at: x + i * 0.3, c: BLUE})); });
L_SIG[1].push({at: M.m9.two - 0.7, c: BLUE}); L_SIG[0].push({at: M.m9.p2 - 0.6, c: BLUE}); L_SIG[2].push({at: M.m9.p2 - 0.3, c: BLUE});
// the hash: the request waits in the balancer until the remainder picks the server
L_SIG[1].push({at: M.m10.addr - 0.8, c: BLUE}, {at: M.b.hash - 0.3, c: BLUE}); R_SIG[1].push({at: M.m10.picks + 0.1, c: BLUE});
every(M.m11.three - 0.2, ROUT - 1, 1.7).forEach((x, i) => { L_SIG[1].push({at: x, c: BLUE}); R_SIG[[1, 0, 2][i % 3]].push({at: x + HOP, c: BLUE}); });
// the cookie comes back with the first answer
R_SIG[1].push({at: M.c.cookie - 0.7, c: SAND, back: true}); L_SIG[1].push({at: M.c.cookie - 0.15, c: SAND, back: true});
// the shared store: the server asks for the session, and gets it
const STORE_SIG: LSig[][] = [M.c.store + 0.3, M.c.store + 1.1].map((x) => [{at: x + LAND, d: 0.4, c: BLUE}, {at: x + LAND + 0.45, d: 0.4, c: SAND, back: true}]);
const FOUND = [M.c.store + 0.3, M.c.store + 1.1].map((x) => x + LAND + 0.8);
// health checks: every server answers, then C does not
const TEST = [M.m14.tests - 0.1, M.m14.again + 0.25, M.m14.hc - 0.45];
[0, 1, 2].forEach((i) => TEST.forEach((x, n) => R_SIG[i].push({at: x, d: 0.35, c: GREEN}, {at: x + 0.4, d: 0.35, c: i === 2 && n === 2 ? RED : GREEN, back: true})));

// long talk with nothing happening: one quiet request every ~2.4 s, on the path that is valid at that moment
const busyAt = [...L_SIG.flat(), ...R_SIG.flat()].map((x) => x.at);
every(3.8, END - 2.5, 0.4).forEach((x) => {
  if (x > M0 - 1.2 && x < T.when) return;                                    // the section has its own traffic
  if (busyAt.some((b) => Math.abs(b - x) < 1.25)) return;
  busyAt.push(x);
  L_SIG[1].push({at: x, c: BLUE});
  const stops = ([[T.tcpEnd - 0.6, T.pass], [T.replay - 0.5, T.own2], [T.andRep - 0.6, T.price - 0.2], [T.isnt2 - 0.6, T.p4], [T.p7 - 0.6, T.ex7]] as [number, number][]).some(([u, v]) => x > u && x < v);
  if (x > T.then && !stops) R_SIG[1].push({at: x + HOP, c: BLUE});
});

/* ── the ring: 24 places, client and server in turn. Every server has 3. The fourth server takes 3 of 12 clients, one from each ── */
const RCX = 940, RCY = 642, RR = 252;
const MARKS = [3, 0, 1, 2, 3, 1, 2, 0, 3, 2, 0, 1];                           // server of place 2k+1; client k sits on place 2k
const onRing = (deg: number, r = RR): Pt => [RCX + r * Math.sin(deg * Math.PI / 180), RCY - r * Math.cos(deg * Math.PI / 180)];
const arc = (d0: number, d1: number, r: number) => { const [x0, y0] = onRing(d0, r), [x1, y1] = onRing(d1, r); return `M${x0} ${y0} A${r} ${r} 0 ${d1 - d0 > 180 ? 1 : 0} 1 ${x1} ${y1}`; };
/** A signal along the ring, clockwise: fills, then drains into the server. */
const ArcSig: React.FC<{at: number; d0: number; d1: number; c: string; d?: number}> = ({at: t0, d0, d1, c, d = 0.7}) => {
  const t = useT();
  const h = ease(Math.min(1, Math.max(0, (t - t0) / d))), tl = ease(Math.min(1, Math.max(0, (t - t0 - d * 0.8) / (d * 0.65 + 0.12))));
  if (h <= 0.002 || tl >= 0.998 || h - tl < 0.002) return null;
  return <path d={arc(mix(d0, d1, tl), mix(d0, d1, h), RR + 34)} fill="none" stroke={c} strokeWidth={5} strokeLinecap="round" />;
};
/** Small square inside a server's status: one request, or one step of its share. */
const Block: React.FC<{p: number; c: string; full?: number}> = ({p, c, full = 1}) => p < 0.02 ? null :
  <div style={{width: 24 * p, height: 24 * p, marginLeft: 8 * p, boxSizing: 'border-box', borderRadius: 3, border: `1.5px solid ${c}`, background: `color-mix(in srgb, ${c} ${Math.round(75 * full)}%, transparent)`, flexShrink: 0}} />;
/** The balancer's view of the servers: one cell per server, with the value the algorithm looks at. */
const CELL_L = 38, CELL_V = 36;
const Cells: React.FC<{p: number; vp: number; four: number; vals: Steps[]; hot: [number, string][][]; out?: number}> = ({p, vp, four, vals, hot, out = 0}) => p < 0.01 ? null :
  <div style={{height: (CELL_L + CELL_V * vp) * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    {vals.map((v, i) => { const w = i < 3 ? mix(145, 107, four) : 107 * four; if (w < 3) return null; const h = max2(hot[i]);
      return <div key={i} style={{width: w, marginLeft: i === 0 ? 0 : 8 * (i < 3 ? 1 : four), height: CELL_L + CELL_V * vp - 2, boxSizing: 'border-box', borderRadius: 4, overflow: 'hidden', flexShrink: 0, opacity: (i < 3 ? 1 : Math.max(0, (four - 0.75) / 0.25)) * (i === 2 ? 1 - 0.4 * out : 1),
        border: `1.5px solid color-mix(in srgb, ${h.hc} ${Math.round(100 * h.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${h.hc} ${Math.round(24 * h.hot)}%, ${G.g5})`, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <div style={{height: CELL_L - 5, flexShrink: 0, display: 'flex', alignItems: 'center', fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 24, color: vp > 0.5 ? G.g2 : G.g1}}>{'ABCD'[i]}</div>
        <div style={{height: CELL_V * vp, opacity: Math.max(0, (vp - 0.75) / 0.25), display: 'flex', alignItems: 'center', paddingBottom: 6 * vp, boxSizing: 'border-box'}}><Roll size={26} steps={v} /></div>
      </div>; })}
  </div>;

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const CY = 590, SY = [340, 590, 840], SY4 = [290, 490, 690, 890];

  /* ── phases ── */
  const spread = X([[T.behind - 0.2, 0], [T.behind + 0.8, 1]]);              // client + address → client, balancer, servers
  const panel = X([[T.lb - 0.4, 0], [T.lb + 0.4, 1]]);
  const chain = X([[T.front - 0.4, 0], [T.front + 0.6, 1]]);                 // two balancers in a row
  const rowIn = (t0: number, out = 0.5) => (list: [number, number][]) => Math.max(0, ...list.map(([x, y]) => X([[x, 0], [x + t0, 1]]) * (1 - X([[y, 0], [y + out, 1]]))));
  const pr = rowIn(0.5);
  const FOLD = T.both - 0.2;
  const outside = [pr([[T.message - 0.5, M0], [M.b.addrs - 0.5, M.c.t - 0.05], [M_OUT, FOLD]]), pr([[T.message - 0.35, M0 + 0.05], [M.b.addrs - 0.35, M.c.t], [M_OUT + 0.12, FOLD]])];
  const ins = pr([[T.message - 0.2, M0 + 0.1], [M_OUT + 0.24, FOLD]]);
  const fields = [pr([[T.method - 0.4, M0 + 0.15], [T.p7 + 0.3, FOLD]]), pr([[T.path2 - 0.4, M0 + 0.2], [T.p7 + 0.45, FOLD]]), pr([[T.headers - 0.4, M0 + 0.25]])];
  const certR = pr([[T.holds - 0.3, M0 + 0.3], [T.p7 + 0.6, FOLD]]);

  /* ── phases of "how it chooses" ── */
  const up = (x: number, d = 0.7) => [[x, 0], [x + d, 1]] as [number, number][], down = (x: number, d = 0.6) => [[x, 1], [x + d, 0]] as [number, number][];
  const F = X([...up(M.m7.nw - 0.3, 0.9), ...down(M.m10.t - 0.1), ...up(M.m11.four - 0.2, 0.8), ...down(M.m12.ch + 0.3, 0.7), ...up(M.m12.add - 0.2, 0.8), ...down(ROUT + 0.4, 0.7)]);   // a fourth server
  const multi = X([...up(M.m9.many - 0.1, 0.9), ...down(M.m10.t - 0.1)]);     // three balancers
  const big = X([...up(M.m3.big - 0.1), ...down(M.m4.t - 0.1), ...up(M.m13.diff - 0.1), ...down(M.m13.slow - 0.1)]);   // C is twice as big
  const rp = X([...up(RIN, 1.0), ...down(ROUT, 0.9)]);                         // the balancer opens into the ring
  const stop = X([...up(M.c.stop + 0.3, 0.5), ...down(M.m13.t - 0.1, 0.5)]);        // server B stops
  const st = X([...up(M.c.store - 0.3, 0.8), ...down(RECAP, 0.7)]);                // the session store joins on the right
  const wide = X([...up(RECAP, 0.7), ...down(M.m14.t - 0.15)]);
  const cp = pr([[M.m2.rr - 0.3, M.m10.t - 0.1], [M.m14.tests - 0.3, M_OUT]]); // cells: one per server
  const vp = pr([[M.m3.wrr - 0.2, M.m4.t - 0.1], [M.m5.few - 0.2, M.m10.t + 1], [M.m14.t - 1, M_OUT + 1]]);
  const mLayer = [pr([[M.m1.l4 - 0.2, M.m2.t - 0.1]]), pr([[M.m1.l7 - 0.2, M.m2.t]])];
  const mHash = [M.m10.addr, M.m10.num, M.m10.div, M.m10.rem].map((x, i) => pr([[x - 0.3, M.m11.three - 0.7 + i * 0.05]]));
  const mCount = [pr([[M.m11.three - 0.3, RIN - 0.3]]), pr([[M.m11.move - 0.1, M.m12.ch]])];
  const mConn = [pr([[M.b.proto - 0.3, M.c.t - 0.1]]), pr([[M.b.one - 0.3, M.c.t + 0.05]])], mCookie = pr([[M.c.cookie - 0.3, RECAP - 0.3]]);
  const mCase = [M.m13.eq, M.m13.diff, M.m13.slow, M.m13.same].map((x, i) => pr([[x - 0.2, M.m14.t - 0.25 + i * 0.05]]));

  /* ── boxes ── */
  const inBR = k(0.25, 0.6);
  const RH = 56, nRows = outside[0] + outside[1] + ins + fields[0] + fields[1] + fields[2] + certR + [...mLayer, ...mHash, ...mCount, ...mConn, mCookie, ...mCase].reduce((x, y) => x + y, 0), sub = panel * (1 - multi), RINGH = 608;
  const addrW = 2 * 44 + 32 + 18 + measure(VIP, 36);
  const BR: Obj = {x: mix(mix(mix(960, 600, X([[T.addr - 1.3, 0], [T.addr - 0.5, 1]])), 310, spread), 290, Math.max(chain, rp, st)), y: CY, w: mix(380, 340, Math.max(chain, rp, st)) * mix(0.7, 1, inBR), h: 200 * mix(0.7, 1, inBR), o: inBR};
  const inLB = k(T.addr - 0.9, 0.6);
  const LB: Obj = {x: mix(mix(mix(mix(1300, 930, spread), 1140, chain), RCX, rp), 788, st), y: CY, w: mix(mix(mix(mix(mix(addrW, 500, panel), 300, chain), 640, wide), 740, rp), 476, st) * mix(0.7, 1, inLB), h: (mix(96, 132, sub) + nRows * RH + cp * (CELL_L + CELL_V * vp) + 18 * Math.min(1, nRows + cp) + RINGH * rp) * mix(0.7, 1, inLB), o: inLB};
  const LBx = [0, 2].map((i): Obj => ({x: LB.x, y: mix(CY, SY[i], multi), w: LB.w - 12 * (1 - multi), h: LB.h - 12 * (1 - multi), o: multi > 0.01 ? 1 : 0}));
  const L4: Obj = {x: mix(LB.x, 730, chain), y: CY, w: mix(LB.w - 12, 300, chain), h: mix(LB.h - 12, 132, chain), o: chain > 0.01 ? 1 : 0};
  const infoR = X([[T.B - 0.4, 0], [T.B + 0.1, 1]]);
  const cl = pr([[T.another - 0.3, T.now - 0.1], [M.m1.conns - 0.4, M.m11.office - 0.1]]);
  const cl3 = pr([[T.many - 0.3, T.now - 0.1], [M.m1.conns - 0.25, M.m11.office]]);
  const client = (i: 0 | 2, c: number): Obj => ({x: BR.x, y: mix(CY, SY[i], c), w: mix(340, 380, c), h: mix(120, 150, c), o: c > 0.01 ? 1 : 0});
  const C1 = client(0, cl), C3 = client(2, cl3);
  const SW = mix(mix(400, 360, Math.max(chain, rp)), 332, st), sx = mix(mix(1580, 1600, Math.max(chain, rp)), 1282, st);
  const ST: Obj = {x: mix(sx, 1668, st), y: CY, w: 264, h: mix(140, 230, st), o: st > 0.01 ? 1 : 0, ...max2([[env(t, M.c.store, FOUND[1] + 0.4), SAND]])};
  const server = (i: number): Obj => { const p = X([[T.behind - 0.1 + i * 0.12, 0], [T.behind + 0.75 + i * 0.12, 1]]);
    const g = i === 2 ? big : 0;
    return {x: mix(LB.x, sx, p), y: mix(CY, mix(SY[i], SY4[i], F), p), w: mix(addrW - 14, SW, p) + 40 * g, h: mix(80, 100 + 68 * infoR - 28 * F, p) + 58 * g, o: p > 0.01 ? 1 : 0}; };
  const SV = [0, 1, 2].map(server);
  SV.push({x: sx, y: mix(SY[2], SY4[3], F), w: SW - 14 * (1 - F), h: 168 - 28 * F - 14 * (1 - F), o: F > 0.01 ? 1 : 0});   // the fourth server slides out from under C
  const sIn = (i: number) => k(T.behind + 0.6 + i * 0.12, 0.3);

  /* ── light ── */
  const flash = (l: LSig[]) => 0.8 * Math.max(0, ...l.filter((s) => !s.back && s.c !== GREEN && s.c !== LOOK).map((s) => env(t, s.at + (s.d ?? 0.5) - 0.15, s.at + (s.d ?? 0.5) + 0.3)));
  Object.assign(BR, max2([[env(t, M.m6.slow - 0.4, M.m6.slow + 0.5), SAND], [env(t, M.m10.client, M.m10.server + 0.3), BLUE], [env(t, M.m11.office, M.m11.lands + 0.6), SAND], [env(t, M.b.nw, M.b.other), BLUE], [env(t, M.c.cookie + 0.2, M.c.rem + 0.5), SAND], [env(t, M.m13.same, M.m13.hash), BLUE], [env(t, T.busy, T.conn1 + 1.0), SAND], [env(t, T.report - 0.1, T.heavy + 0.7), SAND], [env(t, T.isnt2, T.noPath + 0.8), RED], [env(t, 0.9, T.order + 0.5), BLUE]]));
  Object.assign(C1, max2([[env(t, T.another + 0.1, T.newC + 0.6), BLUE], [env(t, M.m1.conns, M.m1.conns + 0.7), BLUE], [env(t, M.m6.long, M.m6.l7 - 0.2), BLUE]]));
  Object.assign(C3, max2([[env(t, T.many, T.many + 0.9), BLUE], [env(t, M.m1.conns + 0.15, M.m1.conns + 0.85), BLUE]]));
  Object.assign(LB, max2([[Math.max(...L_SIG.map((l, i) => i === 1 || multi < 0.5 ? flash(l) : 0)) * 0.8 * (1 - 0.6 * rp), BLUE], [env(t, M.m1.algo - 0.1, M.m1.l4), SAND], [env(t, M.m5.lc, M.m5.few), SAND], [env(t, M.m10.hash, M.m10.addr), SAND], [env(t, M.b.l4, M.b.proto), SAND], [env(t, M.c.l7, M.c.cookie), SAND], [env(t, M.m14.tests - 0.3, M.m14.tests + 0.6), GREEN], [env(t, T.addr, T.isnt + 0.8), SAND], [env(t, T.lb, T.pick + 0.6), SAND], [env(t, T.l4, T.choice4 + 0.8), SAND], [env(t, T.once, T.all), SAND], [env(t, T.cant - 0.4, T.cant + 1.0), RED],
    [env(t, T.tcpEnd + 0.8, T.holds + 1.0), GREEN], [env(t, T.l7, T.choice7 + 0.8), SAND], [env(t, T.price, T.plain - 0.3), SAND], [env(t, T.plain - 0.2, T.plain + 1.0), RED], [env(t, T.noPath - 0.2, T.noPath + 1.0), RED], [env(t, T.p4, T.p4 + 1.4), SAND], [env(t, T.p7, T.p7 + 1.4), SAND], [env(t, T.seven - 0.2, T.seven + 1.0), SAND], [env(t, T.s7, T.because + 1.0), SAND]]));
  Object.assign(L4, max2([[env(t, T.front, T.front + 1.2), SAND], [env(t, T.s4, T.without + 1.0), SAND], [flash(L_SIG[1]) * 0.8, BLUE]]));
  LBx.forEach((o, i) => Object.assign(o, max2([[flash(L_SIG[i * 2]) * 0.8, BLUE]])));
  const over = env(t, T.all, T.second - 0.2), idle = env(t, T.once + 0.4, T.second - 0.2), lastDim = env(t, T.srv1 - 0.3, END + 9);
  const heavyC = env(t, T.own - 0.1, T.path);
  // "how it chooses": what each server is living through
  const okA = env(t, M.m14.hc + 0.3, T.when - 0.3), okAll = Math.max(env(t, TEST[0] + 0.35, TEST[0] + 0.75, 0.2, 0.3), env(t, TEST[1] + 0.35, TEST[1] + 0.8, 0.2, 0.3)), equal = env(t, M.m2.equal - 0.1, M.m2.equal + 1.0), equal2 = env(t, M.m13.eq, M.m13.eq + 1.2);
  const mHot: [number, string][][] = [
    [[equal, SAND], [equal2, SAND], [env(t, M.m4.pile - 0.8, M.m5.lc - 0.1), RED], [env(t, M.m5.A, M.m5.A + 0.8), SAND], [env(t, M.m9.p2 + 0.75, M.m9.p2 + 1.5), BLUE], [okA, GREEN], [okAll, GREEN]],
    [[equal, SAND], [equal2, SAND], [env(t, M.m5.B, M.m5.B + 0.8), SAND], [env(t, M.m8.quick, M.m8.broken - 0.4), GREEN], [env(t, M.m9.two + 0.1, M.m9.less), SAND], [env(t, M.m9.less + 0.4, M.m9.p2), BLUE], [env(t, M.m10.server, M.m10.server + 0.8), BLUE], [env(t, M.m10.cache, M.m10.cache + 0.8), BLUE], [env(t, M.m10.picks, M.m10.picks + 0.9), BLUE], [env(t, M.m11.lands - 0.3, M.m11.three - 0.6), RED], [env(t, M.c.rem, M.c.stop - 0.1), SAND], [env(t, M.c.stop + 0.1, M.m13.t - 0.3), RED], [okA, GREEN], [okAll, GREEN]],
    [[equal, SAND], [equal2, SAND], [env(t, M.m3.big, M.m3.wrr), SAND], [env(t, M.m5.C, M.m5.C + 0.8), SAND], [env(t, M.m8.broken, M.m9.t - 0.2), RED], [env(t, M.m9.over - 0.4, M.m9.two - 0.2), RED], [env(t, M.m9.p2 + 1.05, M.m9.p2 + 1.8), BLUE], [env(t, M.b.other, M.b.other + 0.9), BLUE], [env(t, M.m13.diff, M.m13.slow - 0.2), SAND], [okAll, GREEN], [env(t, M.m14.hc + 0.3, T.when - 0.3), RED]],
    [[flash(R_SIG[3]), BLUE], [env(t, M.m7.nw, M.m7.zero + 0.4), SAND], [env(t, M.m7.all + 0.5, M.m7.ss - 0.4), RED], [env(t, M.m9.two + 0.25, M.m9.less - 0.1), SAND], [env(t, M.m11.four, M.m11.four + 0.8), SAND], [env(t, M.m12.add, M.m12.one + 0.9), SAND]],
  ];
  Object.assign(SV[3], max2(mHot[3]));
  Object.assign(SV[0], max2([...mHot[0], [flash(R_SIG[0]), BLUE], [env(t, T.toAB, T.toC - 0.2), BLUE], [env(t, T.db, T.db + 1.0), SAND], [env(t, T.orders, T.orders + 1.1), BLUE], [env(t, T.three - 0.1, T.three + 0.6), SAND]]));
  Object.assign(SV[1], max2([...mHot[1], [flash(R_SIG[1]), BLUE], [env(t, T.B, T.then + 0.2), BLUE], [env(t, T.onlyB, T.C), GREEN], [over, RED], [env(t, T.toAB + 0.2, T.toC - 0.2), BLUE], [env(t, T.dsnt, T.adds), RED], [env(t, T.db, T.db + 1.0), SAND], [env(t, T.orders, T.orders + 1.1), BLUE], [env(t, T.srv1 - 0.2, END + 9), GREEN], [env(t, T.three, T.three + 0.7), SAND]]));
  Object.assign(SV[2], max2([...mHot[2], [flash(R_SIG[2]), BLUE], [env(t, T.C + 0.6, T.reset + 0.9), RED], [heavyC, SAND], [env(t, T.toC, T.toC + 1.2), SAND], [env(t, T.db, T.db + 1.0), SAND], [env(t, T.ex7 + 0.4, T.orders - 0.2), SAND], [env(t, T.three + 0.1, T.three + 0.8), SAND]]));
  const failed = X([...up(M.m14.hc + 0.5, 0.5), ...down(T.when - 0.1, 0.5)]);                         // C does not pass its health check
  const sDim = [Math.max(idle, lastDim), 0, Math.max(idle, lastDim, 0.7 * failed), 0];
  sDim[1] = 0.6 * stop;
  const cDim = 0.8 * env(t, M.m10.client - 0.1, M.m11.office - 0.5);

  /* ── wires ── */
  const br = BR.x + BR.w / 2, ll = LB.x - LB.w / 2, lr = LB.x + LB.w / 2, FL = 90 * t;
  const wL = X([[T.addr - 0.4, 0], [T.addr, 1]]);
  const wCL = [X([[T.another + 0.2, 0], [T.another + 0.6, 1]]) * (1 - X([[T.now - 0.4, 0], [T.now - 0.1, 1]])) + X([...up(M.m1.conns, 0.35), ...down(M.m11.office - 0.45, 0.3)]), X([[T.many + 0.2, 0], [T.many + 0.55, 1]]) * (1 - X([[T.now - 0.4, 0], [T.now - 0.1, 1]])) + X([...up(M.m1.conns + 0.15, 0.35), ...down(M.m11.office - 0.4, 0.3)])];
  const wM = X([...down(M.m9.many - 0.4, 0.35), ...up(M.m10.t + 0.45, 0.35)]);   // with many balancers, only the wires in use (W9)
  const wS = [X([[T.A - 0.3, 0], [T.A + 0.1, 1]]) * wM, X([[T.picks - 0.1, 0], [T.picks + 0.3, 1]]) * wM * (1 - stop), X([[T.many + 0.1, 0], [T.many + 0.5, 1]]) * wM * (1 - failed),
    X([...up(M.m7.nw + 0.6, 0.35), ...down(M.m9.many - 0.4, 0.35), ...up(M.m11.four + 0.6, 0.35), ...down(M.m12.ch - 0.05, 0.3), ...up(M.m12.add + 0.6, 0.35), ...down(ROUT, 0.3)])];
  const herd = HERD.map((x) => ({at: x + HOP, c: BLUE}));
  /* [balancer row, server, draw, retract, signals] */
  const W9: [number, number, number, number, LSig[]][] = [
    ...[0, 1, 2].map((q): [number, number, number, number, LSig[]] => [q, [0, 1, 3][q], M.m9.many + 0.75, M.m9.own + 0.35, CALM.map((x) => ({at: x + q * 0.3 + HOP, c: BLUE}))]),
    ...[0, 1, 2].map((q): [number, number, number, number, LSig[]] => [q, 2, M.m9.same - 0.65, M.m9.two - 0.45, herd]),
    [1, 1, M.m9.two, M.m10.t - 0.45, [{at: M.m9.less + 0.1, c: BLUE}]], [1, 3, M.m9.two + 0.15, M.m9.less - 0.1, []],
    [0, 0, M.m9.p2 - 0.1, M.m10.t - 0.45, [{at: M.m9.p2 + 0.35, c: BLUE}]], [2, 2, M.m9.p2 + 0.1, M.m10.t - 0.45, [{at: M.m9.p2 + 0.65, c: BLUE}]]];
  const seenBy = (list: number[]) => list.filter((x) => t >= x).length;
  const thick = 2 + 8 * env(t, T.sends, T.second - 0.4, 0.6, 0.6);

  /* ── labels ── */
  const N = (x: number) => `${Math.round(x)} requests`;
  const n900 = X([[T.sends, 0], [T.all + 0.4, 900]]), n300 = X([[T.own2, 0], [T.n300 + 0.4, 300]]);
  const bName: Steps = [[0, 'Browser'], [T.busy, 'Busy client'], [M.m1.conns - 0.3, 'Client 1'], [M.m11.office, 'Office'], [M.m11.three - 0.5, 'Clients'], [M.b.t, 'Client'], [T.when, 'Client'], [T.db - 0.3, 'API server'], [T.p7 + 0.2, 'Client'], [T.sum, 'Browser']];
  const bSub: Steps = [[0, 'New York'], [T.conn1 + 0.2, 'One connection'], [M.m5.t, 'New connections'], [M.m11.one, 'One address'], [M.m11.three - 0.4, 'One address each'], [M.b.t + 0.1, 'One connection'], [M.b.nw + 0.1, 'Two connections'], [M.c.t, 'One connection'], [M.m13.t, 'New connections'], [T.when, 'One connection'], [T.db - 0.3, 'One connection'], [T.sum, 'New York']];
  const bStat: Steps = [[0, 'POST /orders'], [T.opens, 'Connecting'], [T.then, 'POST /orders'], [T.sends, '900 requests'], [T.report, 'GET /report'], [T.open, 'POST /orders'], [T.same900, '900 requests'], [T.andRep + 0.3, 'GET /report'], [T.toAB - 0.5, 'POST /orders'], [T.toC - 0.5, 'GET /report'], [T.price, 'POST /orders'], [T.isnt2, 'Not HTTP'], [M0, 'POST /orders'], [M.m3.four - 0.2, '4 requests'], [M.m4.t, 'POST /orders'], [M.m4.slow - 0.9, 'GET /report'], [M.m4.pile - 0.8, 'POST /orders'], [M.m6.slow - 0.4, 'Slow request'], [M.m6.l7, 'POST /orders'], [M.m11.one + 0.1, '198.51.100.7'], [M.m11.three - 0.3, '12 clients'], [M.b.t + 0.2, 'TCP'], [M.b.ports, 'Port 52100'], [M.b.nw + 0.2, 'Port 52200'], [M.c.t + 0.1, 'POST /orders'], [M.c.cookie + 0.3, 'Cookie'], [M.m13.t + 0.2, 'POST /orders'], [T.when, 'POST /orders'], [T.p4 + 0.4, 'Not HTTP'], [T.nothing, 'Encrypted'], [T.ex4, 'Not HTTP'], [T.p7 + 0.2, 'HTTP'], [T.ex7 + 0.3, 'GET /report'], [T.orders - 0.2, 'POST /orders']];
  const lName: Steps = [[0, VIP], [T.lb, 'Load balancer'], [T.l4, 'Layer 4'], [T.open, 'Load balancer'], [T.l7, 'Layer 7'], [M0, 'Load balancer'], [M.m6.l7, 'Layer 7'], [M.m7.t, 'Load balancer'], [M.m9.many, 'Balancer 2'], [M.m10.t, 'Load balancer'], [M.b.l4, 'Layer 4'], [M.c.l7, 'Layer 7'], [M.m13.t, 'Load balancer'], [T.p4, 'Layer 4'], [T.p7, 'Layer 7']];
  const lSub: Steps = [[0, VIP], [T.transport, 'Transport: TCP'], [T.open, VIP], [T.app, 'Application: HTTP'], [M0, VIP], [M.m1.algo, 'Algorithm'], [M.m2.rr, 'Next in turn'], [M.m3.two - 0.3, 'Weight'], [M.m4.rr, 'Next in turn'], [M.m5.lc, 'Current load'], [M.m5.few, 'Active connections'], [M.m6.prog - 0.4, 'Requests in progress'], [M.m7.t, 'Active connections'], [M.m8.fast - 0.2, 'Answer time'], [M.m10.t, VIP], [M.m10.hash, 'Hash'], [M.b.hash, 'Hash of the connection'], [M.c.l7 + 0.1, 'Application: HTTP'], [M.m13.t, 'Algorithm'], [M.m14.tests, 'Test of each server'], [T.when, VIP], [T.p4 + 0.2, 'Transport: TCP'], [T.p7 + 0.2, 'Application: HTTP'], [FOLD, 'HTTP'], [T.s7 + 0.4, 'Per request']];
  const lIcon: [number, Icon][] = [[0, MapPin], [T.lb, Shuffle]];
  const from: Steps = [[0, '?'], [T.addrs, '198.51.100.7'], [T.ports, '198.51.100.7:52100'], [M0 + 1, '198.51.100.7'], [M.b.ports, '198.51.100.7:52100'], [M.b.nw + 0.2, '198.51.100.7:52200'], [M.c.t + 1, '198.51.100.7:52100']], to: Steps = [[0, '?'], [T.addrs + 0.15, VIP], [T.ports + 0.15, `${VIP}:443`], [M0 + 1, VIP], [M.b.ports + 0.1, `${VIP}:443`]];
  const inside: Steps = [[0, '?'], [T.only + 0.4, 'Not read'], [T.enc, 'Encrypted'], [T.msg2, 'Open'], [M0 + 0.7, '?'], [T.p4 + 0.2, 'Encrypted'], [T.p7 + 0.2, 'Open']];
  const reqSteps = (o: string, r: string): Steps => [[0, o], [T.andRep + 0.3, r], [T.toAB - 0.5, o], [T.toC - 0.5, r], [T.price, o], [T.isnt2 + 0.3, '?'], [T.when, o], [T.ex7 + 0.3, r], [T.orders - 0.2, o]];
  const headerS: Steps = [[0, 'Host'], [T.header - 0.2, 'X-Forwarded-For'], [T.speak, 'Host'], [T.isnt2 + 0.3, '?'], [T.when, 'Host']];
  const DBN = ['A', 'B', 'C', 'D'];
  const sName = (i: number): Steps => [[0, `Server ${DBN[i]}`], [T.db - 0.2, `Database ${DBN[i]}`], [T.p7, `Server ${DBN[i]}`], ...(i === 1 ? [[T.node, 'Node'] as [number, string]] : [])];
  const conn = (n: number) => `${n} connection${n === 1 ? '' : 's'}`, reqs = (n: number) => `${n} request${n === 1 ? '' : 's'}`;
  const nD = seenBy(BURST.map((x) => x + LAND)), nDc = seenBy(BURST.map((x) => x + PICK)), nH = seenBy(HERD.map((x) => x + LAND)), nC9 = 1 + seenBy(HERD.map((x) => x + PICK)), b5 = M.m5.toB + 0.1, b6 = M.m6.slow - 0.4 + LAND, b6w = M.m6.long + 0.7;
  const ms = ['80 ms', '30 ms', '60 ms', '50 ms'];
  const rr2 = (i: number): Steps => [[M.m2.rr, '0 requests'], ...land(RR2, i).map((x, n): [number, string] => [x, reqs(n + 1)])];
  const held = (d: number): Steps => [[M.m11.three - 0.5, ''], [M.m12.cli + 0.75 + d, '3 places'], [M.m12.next + d, '4 clients'], [M.m12.one + 0.3 + d, '3 clients'], [M.b.t + 0.3, 'Idle']];
  const okS: Steps = [[M.m14.t, 'Idle'], [M.m14.tests + 0.6, 'Healthy']];
  const rise = (i: number, d: number, f = (n: number) => `${n}`): Steps => RISE.filter((q) => q.to === i).map((q): [number, string] => [q.at + d, f(q.n)]);
  /* status of each server during the section */
  const mInfo: Steps[] = [
    [...rr2(0), [M.m3.big, 'Size 1'], [M.m3.four - 0.2, '0 requests'], [M.m3.A + 0.1, '1 request'], [M.m4.t, 'Free'], [PILE[0] - 0.2, ''], [M.m5.lc + 0.6, 'Busy'], [M.m5.few, 'Connections'], [M.m5.A + 0.1, conn(10)], [M.m6.prog - 0.3, '4 in progress'], [M.m7.t, conn(10)], ...rise(0, LAND, conn), [M.m8.lrt, 'Working'], [M.m9.own, conn(20)], [M.m9.p2 + 0.85, conn(21)], [M.m10.t, 'Idle'], [M.m10.rem, 'Remainder 0'], ...held(0), [M.c.lost + 0.05, 'No session'], [FOUND[0], 'Session found'], [M.m13.eq, 'Size 1'], [M.m13.wt - 0.3, 'Weight 1'], [M.m13.slow, conn(10)], [M.m13.same, 'Idle'], ...okS],
    [...rr2(1), [M.m3.big + 0.05, 'Size 1'], [M.m3.four - 0.2, '0 requests'], [M.m3.B + 0.1, '1 request'], [M.m4.t, 'Free'], [M.m5.few, 'Connections'], [M.m5.B + 0.1, conn(3)], [b5, conn(4)], [b6, conn(5)], [b6w, conn(6)], [M.m6.prog - 0.25, '2 in progress'], [M.m6.prog + LAND, '3 in progress'], [M.m7.t, conn(6)], ...rise(1, LAND, conn), [M.m8.lrt, 'Working'], [M.m9.own, conn(20)], [M.m9.less + 0.6, conn(21)], [M.m10.t, 'Idle'], [M.m10.cache, 'Client 1 data'], [M.m10.rem + 0.05, 'Remainder 1'], [M.m11.lands - 0.2, 'Whole office'], ...held(0.05), [M.b.one + 0.1, 'Port 52100'], [M.c.t, 'Idle'], [M.c.rem, 'Same client'], [M.c.stop, 'Stopped'], [M.c.lost, 'Sessions lost'], [M.m13.t - 0.1, 'Idle'], [M.m13.eq + 0.05, 'Size 1'], [M.m13.wt - 0.25, 'Weight 1'], [M.m13.slow, conn(3)], [M.m13.lc - 0.4 + LAND, conn(4)], [M.m13.same - 0.05, 'Idle'], [M.m13.same + 0.55, 'Same client'], ...okS],
    [...rr2(2), [M.m3.big + 0.1, 'Size 2'], [M.m3.four - 0.2, '0 requests'], [M.m3.C + 0.1, '1 request'], [M.m3.C + 0.65, '2 requests'], [M.m4.t, 'Free'], [M.m5.few, 'Connections'], [M.m5.C + 0.1, conn(7)], [M.m6.prog - 0.2, '3 in progress'], [M.m7.t, conn(7)], ...rise(2, LAND, conn), [M.m8.lrt, 'Working'], [M.m8.broken, 'Broken'], [M.m8.err, 'Error 500'], [M.m9.many, 'Working'], [M.m9.own, conn(3)], [HERD[0] + LAND, `${3 * Math.max(1, nH)} new at once`], [M.m9.two - 0.2, conn(15)], [M.m9.p2 + 1.15, conn(16)], [M.m10.t, 'Idle'], [M.m10.rem + 0.1, 'Remainder 2'], ...held(0.1), [M.b.other + 0.1, 'Port 52200'], [M.c.t, 'Idle'], [FOUND[1], 'Session found'], [M.m13.eq + 0.1, 'Size 1'], [M.m13.diff, 'Size 2'], [M.m13.wt - 0.2, 'Weight 2'], [M.m13.slow, conn(7)], [M.m13.same, 'Idle'], ...okS, [M.m14.hc + 0.4, 'Check failed']],
  ];
  /* what the balancer looks at, one cell per server */
  const cell = (i: number, v: Steps, own: string): Steps => [...v, [M.m8.lrt, '?'], [MS[i], ms[i]], ...(i === 2 ? [[M.m8.err + 0.35, '2 ms'], [M.m8.count, 'Errors']] as Steps : []), [M.m9.many, '?'], [M.m9.own, own], ...(i === 1 ? [[M.m9.less + 0.1, '7']] as Steps : []), [M.m13.t, '?'], [M.m14.tests + 0.8, 'OK'], ...(i === 2 ? [[M.m14.hc + 0.4, 'Failed']] as Steps : [])];
  const cells: Steps[] = [
    cell(0, [[0, '1'], [M.m5.few - 0.4, '?'], [M.m5.A, '10'], [M.m6.prog - 0.3, '4'], [M.m7.t, '10'], ...rise(0, PICK)], '7'),
    cell(1, [[0, '1'], [M.m5.few - 0.4, '?'], [M.m5.B, '3'], [M.m5.toB - 0.95 + PICK, '4'], [M.m6.slow - 0.4 + PICK, '5'], [M.m6.long + 0.3, '6'], [M.m6.prog - 0.25, '2'], [M.m6.prog + PICK, '3'], [M.m7.t, '6'], ...rise(1, PICK)], '6'),
    cell(2, [[0, '1'], [M.m3.two, '2'], [M.m5.few - 0.4, '?'], [M.m5.C, '7'], [M.m6.prog - 0.2, '3'], [M.m7.t, '7'], ...rise(2, PICK)], `${nC9}`),
    cell(3, [[0, '?'], [M.m7.zero, `${nDc}`], [M.m7.ss - 0.1, '0'], ...rise(3, PICK)], '8'),
  ];
  const own1: Steps[] = [[[0, '?'], [M.m9.own, '6'], [M.m9.p2 + 0.5, '7']], [[0, '?'], [M.m9.own, '7']], [[0, '?'], [M.m9.own, `${nC9}`]], [[0, '?'], [M.m9.own, '8']]];
  const own3: Steps[] = [[[0, '?'], [M.m9.own, '7']], [[0, '?'], [M.m9.own, '7']], [[0, '?'], [M.m9.own, `${nC9}`], [M.m9.p2 + 0.7, '6']], [[0, '?'], [M.m9.own, '8']]];
  const chosen = (i: number) => Math.max(0, ...M_REQ.filter((q) => q.to === i && q.at > M.m1.reqs + 1).map((q) => env(t, q.at + 0.35, q.at + 0.75, 0.2, 0.3)));
  const all9 = env(t, M.m9.same - 0.4, M.m9.two - 0.5);
  const cellHot: [number, string][][] = [
    [[chosen(0), BLUE], [okA, GREEN], [okAll, GREEN]],
    [[chosen(1), BLUE], [env(t, M.m5.toB - 0.6, M.m5.toB + 1.0), BLUE], [env(t, M.m8.quick, M.m8.broken - 0.3), GREEN], [env(t, M.m9.two, M.m9.less), SAND], [env(t, M.m9.less, M.m9.p2), BLUE], [okA, GREEN], [okAll, GREEN]],
    [[chosen(2), BLUE], [env(t, M.m3.two, M.m3.four), SAND], [env(t, M.m8.best - 0.3, M.m8.count - 0.3), SAND], [env(t, M.m8.count - 0.1, M.m9.t), RED], [all9, SAND], [okAll, GREEN], [env(t, M.m14.hc + 0.3, T.when - 0.3), RED]],
    [[chosen(3), BLUE], [env(t, M.m7.zero, M.m7.all + 0.2), SAND], [env(t, M.m9.two + 0.15, M.m9.less - 0.2), SAND]],
  ];
  const pick2 = env(t, M.m9.p2 - 0.1, M.m9.p2 + 0.5);
  const hot1: [number, string][][] = [[[pick2, SAND], [env(t, M.m9.p2 + 0.5, M.m9.p2 + 1.3), BLUE]], [[0, SAND]], [[all9, SAND]], [[pick2, SAND]]];
  const hot3: [number, string][][] = [[[0, SAND]], [[0, SAND]], [[all9, SAND], [pick2, SAND], [env(t, M.m9.p2 + 0.7, M.m9.p2 + 1.5), BLUE]], [[pick2, SAND]]];
  const info: Steps[] = [
    [[0, 'No connection'], [T.A, 'Connection 2'], [T.cert, 'Certificate'], [T.now, 'Idle'], [T.l7 + 1.2, '1 request'], [T.replay, '0 requests'], [T.own2, N(n300)], [T.toAB + 0.1, 'Orders'], [M0 + 0.2, 'Idle'], ...mInfo[0], [T.when, 'Orders'], [T.p4, 'Connections'], [T.p7, 'Idle'], [T.orders - 0.1, 'Orders']],
    [[0, 'No connection'], [T.B, 'Connection 1'], [T.onlyB, 'Knows this one'], [T.l4, 'Connection 1'], [T.cert + 0.1, 'Certificate'], [T.now, 'Connection 1'], [T.sends, N(n900)], [T.report + 0.4, 'All requests'], [T.open, 'Connection 1'], [T.tcpEnd, 'Idle'], [T.toSrv, '1 request'], [T.replay, '0 requests'], [T.own2 + 0.05, N(n300)], [T.toAB + 0.4, 'Orders'], [T.dsnt, 'Client: ?'], [T.itSees + 0.3, 'From balancer'], [T.header + 0.3, 'Client known'], [T.speak, 'Orders'], [M0 + 0.2, 'Idle'], ...mInfo[1], [T.when, 'Orders'], [T.p4, 'Connections'], [T.p7, 'Idle'], [T.orders + 0.05, 'Orders'], [T.yours, 'Your order']],
    [[0, 'No connection'], [T.many + 0.9, 'Connection 3'], [T.C, 'Not known here'], [T.reset, 'Reset'], [T.l4, 'Connection 3'], [T.cert + 0.2, 'Certificate'], [T.now, 'Idle'], [T.own, 'Reports only?'], [T.path + 0.3, 'Idle'], [T.one7 + 0.9, '1 request'], [T.replay, '0 requests'], [T.own2 + 0.1, N(n300)], [T.toC, 'Reports'], [M0 + 0.2, 'Idle'], ...mInfo[2], [T.when, 'Reports'], [T.p4, 'Connections'], [T.p7, 'Idle'], [T.ex7 + 0.5, 'Reports']],
    [[0, 'New'], [M.m7.zero, conn(nD)], [M.m7.ss, 'Share'], [M.m8.lrt, 'Working'], [M.m9.own, conn(24)], [M.m10.t + 0.8, 'New'], [M.m11.move - 0.2, ''], [M.m12.add - 0.3, 'New'], [M.m12.add + 1.0, '3 places'], [M.m12.one + 0.4, '3 clients']],
  ];
  const title: Steps = [[T.one4, 'One connection, one choice'], [T.tls, 'TLS passes through'], [T.now, 'One busy client'], [T.once, '900 requests, one choice'], [T.second, 'A heavy endpoint'], [T.path, 'The path is hidden'], [T.msg2, 'Open the message'], [T.tcpEnd + 0.3, 'TCP ends here'], [T.tlsEnd, 'TLS ends here'], [T.canRead, 'The whole request'], [T.sep, 'Two connections'], [T.one7, 'One request, one choice'],
    [T.replay, 'Replay'], [T.own2, 'A choice per request'], [T.gives, 'The path decides'], [T.price, 'The price of reading'], [T.dsnt, 'The client is hidden'], [T.adds, 'The balancer passes it on'], [T.speak, 'It must speak the protocol'],
    [M.m1.choose, 'How does it choose?'], [M.m1.algo, 'It follows an algorithm'], [M.m2.rr, 'Round robin'], [M.m3.wrr, 'Weighted round robin'], [M.m4.rr, 'Round robin'], [M.m4.pile, 'Requests pile up'], [M.m5.stat, 'Round robin is static'], [M.m5.lc, 'Least connections'], [M.m5.dyn, 'Least connections is dynamic'], [M.m6.slow, 'Good for slow requests'], [M.m6.long, 'And for long connections'], [M.m6.l7, 'The same idea on layer 7'],
    [M.m7.nw, 'A new server'], [M.m7.all, 'It gets every new connection'], [M.m7.ss, 'Slow start'], [M.m8.lrt, 'Least response time'], [M.m8.broken, 'A broken server'], [M.m8.count, 'Errors count too'], [M.m9.many, 'Many balancers'], [M.m9.same, 'All pick the same server'], [M.m9.two, 'Two servers at random'], [M.m9.p2, 'Power of two choices'],
    [M.m10.client, 'Same client, same server'], [M.m10.hash, 'Hash'], [M.m11.office, 'One address, one server'], [M.m11.four, 'From 3 servers to 4'], [M.m12.ch, 'Consistent hashing'], [M.b.hash, 'Hash of the whole connection'], [M.b.nw, 'New port, new choice'], [M.c.cookie, 'A cookie names the server'], [M.c.sticky, 'Sticky session'], [M.c.stop, 'The server stops'], [M.c.store, 'Shared session store'], [M.m13.t, 'Which one to pick'], [M.m14.tests, 'A test for each server'], [M.m14.again, 'Again and again'], [M.m14.hc, 'Health check'], [T.when, 'When to pick each'], [T.p4 + 0.4, 'Not HTTP'], [T.nothing, 'Or nobody may decrypt'], [T.ex4, 'Example: databases'], [T.p7 + 0.4, 'The request decides'], [T.ex7, 'Example: reports apart'], [T.both, 'Use both'], [T.s4, 'Once per connection'], [T.s7, 'For every request'], [T.either, 'One server'], [T.node, 'Next: inside Node']];

  /* one line of what the balancer reads */
  const Row: React.FC<{p: number; icon: React.ReactNode; label: string; steps: Steps; hot: [number, string][]; size?: number}> = ({p, icon, label, steps, hot, size = 26}) => {
    const h = max2(hot);
    return <div style={{height: RH * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
      <div style={{width: 452, height: 48, boxSizing: 'border-box', padding: '0 16px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        border: `1.5px solid color-mix(in srgb, ${h.hc} ${Math.round(100 * h.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${h.hc} ${Math.round(20 * h.hot)}%, ${G.g5})`}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 24, color: G.g2}}>{icon}{label}</span>
        <span style={{width: 292, display: 'flex', justifyContent: 'center'}}><Roll size={size} steps={steps} /></span>
      </div></div>;
  };
  /* one line of the recap: the case on the left, the algorithm on the right */
  const Case: React.FC<{i: number; label: string; name: string; from: number; until: number; icon: Icon}> = ({i, label, name, from: f0, until, icon: I}) => { const h = env(t, f0, until);
    return <div style={{height: RH * mCase[i], opacity: Math.max(0, (mCase[i] - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
      <div style={{width: 592, height: 48, boxSizing: 'border-box', padding: '0 18px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        border: `1.5px solid color-mix(in srgb, ${SAND} ${Math.round(100 * h)}%, ${G.g4})`, background: `color-mix(in srgb, ${SAND} ${Math.round(20 * h)}%, ${G.g5})`}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 10, fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 24, color: G.g2}}><I size={22} color={G.g2} strokeWidth={1.7} />{label}</span>
        <span style={{width: 250, display: 'flex', justifyContent: 'center'}}>{i === 3 ? <Roll size={26} steps={[[0, ''], [M.m13.hash - 0.05, 'Hash'], [M.m13.cookie - 0.05, name]]} /> : <Glyphs text={name} at={[M.m13.rr, M.m13.wt, M.m13.lc][i] - 0.05} size={26} />}</span>
      </div></div>; };
  const ic = (I: Icon) => <I size={22} color={G.g2} strokeWidth={1.7} />;
  const seen = env(t, T.message, T.read + 0.6);
  const cap = k(T.one4 - 0.1, 0.4);

  const queueP = k(PILE[0] - 0.05, 0.3) * (1 - k(M.m5.lc + 0.5, 0.3));
  const shareAt = (n: number) => mix(M.m7.ss + 0.4, M.m8.t - 0.7, n / 4);      // the share of the new server rises in steps
  /* twelve clients: 9 of 12 change server with a plain hash (remainder of 3 → of 4), 3 of 12 with the ring */
  const chip = (n: number) => {
    const inP = k(M.m11.three - 0.1 + n * 0.05, 0.35), q = X(up(ROUT - 0.2 + n * 0.015, 0.45)), s = inP * (1 - q);
    if (t < M.m11.three - 0.2 || s < 0.02) return null;
    const pill = (i: number, j: number): Pt => [SV[i].x - 105 + 70 * j, SV[i].y + 28];
    const p3 = pill(n % 3, Math.floor(n / 3)), p4 = pill(n % 4, Math.floor(n / 4)), moves = n % 3 !== n % 4;
    const mv = X([...up(M.m11.move - 0.1 + (n - 3) * 0.06, 0.7), ...down(M.m12.ch + 0.15, 0.6)]), rg = X(up(M.m12.cli - 0.1 + n * 0.05, 0.8));
    const [rx, ry] = onRing(n * 30), own = SV[MARKS[n]];
    const x = mix(mix(mix(p3[0], p4[0], mv), rx, rg), own.x, q), y = mix(mix(mix(p3[1], p4[1], mv), ry, rg), own.y, q);
    const w = mix(62, 44, rg), h = max2([[moves ? env(t, M.m11.move - 0.2, M.m12.ch) : 0, SAND], [env(t, M.m12.next - 0.5 + n * 0.03, M.m12.next + 0.7), BLUE], [n % 4 === 0 ? env(t, M.m12.one - 0.3, ROUT - 0.2) : 0, SAND]]);
    return <div key={n} style={{position: 'absolute', left: x - w / 2, top: y - 20, width: w, height: 40, boxSizing: 'border-box', borderRadius: 4, transform: `scale(${s})`, opacity: Math.min(1, s * 1.5), display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: `1.5px solid color-mix(in srgb, ${h.hc} ${Math.round(100 * h.hot)}%, ${G.g3})`, background: `color-mix(in srgb, ${h.hc} ${Math.round(26 * h.hot)}%, ${G.g5})`}}>
      <div style={{width: 22 * (1 - rg), overflow: 'hidden', opacity: 1 - rg}}><User size={18} color={G.g2} strokeWidth={1.9} style={{display: 'block'}} /></div><span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 22, lineHeight: 1, color: G.g1}}>{n}</span></div>;
  };
  /* the places of the servers on the ring: three each, and each one flies out of its server */
  const mark = (n: number) => {
    const i = MARKS[n], t0 = i === 3 ? M.m12.add + 0.55 : M.m12.many - 0.3, p = X([...up(t0 + (n % 12) * 0.05, 0.75), ...down(ROUT - 0.2, 0.45)]);
    if (p < 0.02) return null;
    const [rx, ry] = onRing(n * 30 + 15), x = mix(SV[i].x, rx, p), y = mix(SV[i].y, ry, p);
    const c = i === 3 ? SAND : G.g2;
    return <div key={n} style={{position: 'absolute', left: x - 21, top: y - 21, width: 42, height: 42, boxSizing: 'border-box', borderRadius: 4, transform: `scale(${Math.min(1, p * 1.6)})`, opacity: Math.min(1, p * 2), display: 'flex', alignItems: 'center', justifyContent: 'center',
      border: `1.5px solid ${c}`, background: `color-mix(in srgb, ${c} 78%, #000)`, fontFamily: '"M PLUS 1p"', fontWeight: 700, fontSize: 24, lineHeight: 1, color: '#000'}}>{DBN[i]}</div>;
  };
  const ringDraw = X([...up(M.m12.ring - 0.5, 0.8), ...down(ROUT - 0.35, 0.5)]);
  // each client goes to the next server place; before the fourth server, clients 0, 4 and 8 go one place further
  const arcs: [number, number, number, string][] = [];
  [M.m12.next - 0.3, M.m12.next + 0.9].forEach((x) => MARKS.forEach((m, n) => arcs.push([x + n * 0.04, n * 30, n * 30 + (m === 3 ? 45 : 15), BLUE])));
  every(M.m12.one - 0.2, ROUT - 1.0, 1.3).forEach((x) => MARKS.forEach((m, n) => { if (m === 3) arcs.push([x, n * 30, n * 30 + 15, SAND]); }));

  const srv = (i: number) => (SV[i].o ?? 0) > 0 && <Box key={i} s={SV[i]} name={`S${i}`} dim={sDim[i]}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: i === 3 ? 1 : sIn(i)}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 18}}><Ic steps={[[0, Server], [T.db - 0.2, Database], [T.p7, Server]]} s={32} />{i === 2 && big > 0.02 && <div style={{width: 32 * big, marginLeft: 18 * (big - 1), overflow: 'hidden', transform: `scale(${big})`}}><Server size={32} color={G.g1} strokeWidth={1.7} style={{display: 'block'}} /></div>}<Roll size={36} steps={sName(i)} /></div>
      <div style={{height: 68 * infoR, opacity: Math.max(0, (infoR - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
        <div style={{width: 310, height: 52, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid ${G.g4}`, background: G.g5, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Roll size={28} steps={info[i]} color={G.g1} />
          {i === 0 && queueP > 0.02 && <div style={{width: 28 * queueP, height: 28, display: 'flex', alignItems: 'center', overflow: 'hidden', flexShrink: 0}}><Ring c={SAND} /></div>}
          {i === 0 && PILE.map((x, n) => <Block key={n} p={k(x - 0.05, 0.3) * (1 - k(M.m5.lc + (PILE.length - n) * 0.07, 0.3))} c={n < 3 ? SAND : BLUE} />)}
          {i === 3 && [0, 1, 2, 3, 4].map((n) => <Block key={n} p={k(M.m7.ss + 0.05 + n * 0.05, 0.3) * (1 - k(M.m8.t - 0.1 + (4 - n) * 0.05, 0.3))} c={SAND} full={k(shareAt(n), 0.35)} />)}
        </div></div>
    </div></Box>;
  const smallClient = (o: Obj, n: string, key: string, c: number, steps?: Steps) => (o.o ?? 0) > 0 && <Box key={key} s={o} name={key} dim={cDim}>
    <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: Math.max(0, (c - 0.75) / 0.25)}}><Users size={32} color={G.g1} strokeWidth={1.7} />{steps && t > M0 ? <Roll size={36} steps={steps} /> : <Glyphs text={n} at={0} size={36} />}</div></Box>;

  return (<AbsoluteFill>
    {/* wires */}
    <Line p0={[br, CY]} p1={[ll, CY]} draw={wL} flow={FL} sigs={L_SIG[1]} thick={thick} />
    <Line p0={[C1.x + C1.w / 2, C1.y]} p1={[ll, mix(CY - 80, SY[0], multi)]} dim={cDim} draw={wCL[0]} flow={FL} sigs={L_SIG[0]} />
    <Line p0={[C3.x + C3.w / 2, C3.y]} p1={[ll, mix(CY + 80, SY[2], multi)]} dim={cDim} draw={wCL[1]} flow={FL} sigs={L_SIG[2]} />
    {SV.map((s, i) => <Line key={i} p0={[lr, CY + mix((i - 1) * mix(80, 36, chain), (i - 1.5) * 60, i === 3 ? 1 : F)]} p1={[s.x - s.w / 2, s.y]} draw={wS[i]} flow={sDim[i] > 0.5 ? undefined : FL} sigs={R_SIG[i]} dim={sDim[i]} thick={i === 1 ? thick : 2} />)}

    {multi > 0.98 && W9.map(([q, i, t0, t1, sg], n) => <Line key={`w${n}`} p0={[lr, SY[q]]} p1={[SV[i].x - SV[i].w / 2, SV[i].y]} draw={X([...up(t0, 0.35), ...down(t1, 0.3)])} flow={FL} sigs={sg} />)}

    {/* the session store slides out from under server B */}
    {[0, 2].map((i, n) => <Line key={`st${i}`} p0={[SV[i].x + SV[i].w / 2, SV[i].y]} p1={[ST.x - ST.w / 2, CY + (i - 1) * 60]} draw={X([...up(M.c.store + 0.4, 0.35), ...down(RECAP - 0.35, 0.3)])} flow={FL} sigs={STORE_SIG[n]} />)}
    {(ST.o ?? 0) > 0 && <Box s={ST} name="Store"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: Math.max(0, (st - 0.6) / 0.4)}}>
      <Database size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text="Session store" at={0} size={32} />
      <div style={{width: 224, height: 52, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid ${G.g4}`, background: G.g5, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Roll size={26} steps={[[0, 'All sessions']]} color={G.g1} /></div>
    </div></Box>}

    {/* servers slide out from under the address; the fourth from under C */}
    {srv(3)}{srv(0)}{srv(2)}{srv(1)}

    {/* the second balancer slides out from under the first */}
    {(L4.o ?? 0) > 0 && <Box s={L4} name="L4"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (chain - 0.8) / 0.2)}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 18}}><Shuffle size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text="Layer 4" at={0} size={38} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Roll size={26} steps={[[0, 'TCP'], [T.s4 + 0.4, 'Per connection']]} color={G.g2} /></div>
    </div></Box>}

    {/* the other balancers slide out from under the first */}
    {LBx.map((o, i) => (o.o ?? 0) > 0 && <Box key={`lb${i}`} s={o} name={`LB${i}`}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (multi - 0.6) / 0.4)}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 18}}><Shuffle size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text={i === 0 ? 'Balancer 1' : 'Balancer 3'} at={0} size={38} /></div>
      <div style={{height: 10}} /><Cells p={multi > 0.6 ? 1 : 0} vp={1} four={1} vals={i === 0 ? own1 : own3} hot={i === 0 ? hot1 : hot3} />
    </div></Box>)}

    {/* balancer */}
    <Box s={LB} name="LB"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 18, opacity: k(T.addr - 0.5, 0.3)}}><Ic steps={lIcon} s={34} /><Roll size={mix(36, 38, panel)} steps={lName} /></div>
      <div style={{height: 40 * sub, opacity: Math.max(0, (sub - 0.8) / 0.2), overflow: 'hidden', display: 'flex', alignItems: 'center'}}><Roll size={26} steps={lSub} color={G.g2} /></div>
      <div style={{height: 10 * Math.min(1, nRows + cp)}} />
      <Row p={mConn[0]} icon={ic(Tag)} label="Protocol" steps={[[0, 'TCP']]} hot={[[env(t, M.b.proto, M.b.one - 0.3), BLUE]]} />
      <Row p={outside[0]} icon={ic(MapPin)} label="From" steps={from} hot={[[seen, SAND], [env(t, T.addrs, T.ports + 1.1), BLUE], [env(t, M.b.addrs, M.b.one - 0.2), BLUE], [env(t, M.b.nw, M.b.other + 1.0), SAND], [env(t, T.adds, T.header + 0.9), SAND]]} />
      <Row p={outside[1]} icon={ic(MapPin)} label="To" steps={to} hot={[[seen, SAND], [env(t, T.addrs + 0.15, T.ports + 1.2), BLUE], [env(t, M.b.addrs + 0.1, M.b.one - 0.1), BLUE]]} />
      <Row p={ins} icon={<Ic steps={[[0, Eye], [T.enc, Lock], [T.msg2, LockOpen], [M0 + 0.7, Eye], [T.p4 + 0.2, Lock], [T.p7 + 0.2, LockOpen]]} s={22} c={G.g2} />} label="Inside" steps={inside} hot={[[seen, SAND], [env(t, T.enc, T.cert), SAND], [env(t, T.inside - 0.2, T.cant + 1.0), RED], [env(t, T.msg2, T.tcpEnd), GREEN], [env(t, T.nothing, T.ex4), SAND], [env(t, T.without, T.s7 - 0.2), SAND]]} />
      <Row p={fields[0]} icon={ic(FileText)} label="Method" steps={reqSteps('POST', 'GET')} hot={[[env(t, T.method, T.method + 0.8), BLUE], [env(t, T.noPath, T.noPath + 1.0), RED]]} />
      <Row p={fields[1]} icon={ic(FileText)} label="Path" steps={reqSteps('/orders', '/report')} hot={[[env(t, T.path2, T.path2 + 0.8), BLUE], [env(t, T.gives - 0.1, T.toC + 1.2), SAND], [env(t, T.noPath, T.noPath + 1.0), RED], [env(t, T.ex7 + 0.3, T.orders + 1.0), SAND]]} />
      <Row p={fields[2]} icon={ic(Tag)} label="Header" steps={headerS} hot={[[env(t, T.headers, T.headers + 0.8), BLUE], [env(t, T.header - 0.2, T.header + 1.0), SAND]]} />
      <Row p={certR} icon={ic(ShieldCheck)} label="TLS" steps={[[0, 'Certificate']]} hot={[[env(t, T.holds, T.holds + 1.2), GREEN], [env(t, T.decrypt - 0.2, T.sees), SAND]]} />
      <Row p={mLayer[0]} icon={ic(Shuffle)} label="Layer 4" steps={[[0, ''], [M.m1.conns - 0.1, 'Connections']]} hot={[[env(t, M.m1.l4, M.m1.l7 - 0.2), SAND]]} />
      <Row p={mLayer[1]} icon={ic(Shuffle)} label="Layer 7" steps={[[0, ''], [M.m1.reqs - 0.1, 'Requests']]} hot={[[env(t, M.m1.l7, M.m1.reqs + 0.8), SAND]]} />
      <Cells p={cp} vp={vp} four={F} vals={cells} hot={cellHot} out={failed} />
      <Row p={mHash[0]} icon={ic(MapPin)} label="Address" steps={[[0, '198.51.100.7']]} hot={[[env(t, M.m10.addr, M.m10.num - 0.1), BLUE], [env(t, M.m11.one, M.m11.lands + 0.6), SAND]]} />
      <Row p={mHash[1]} icon={ic(Hash)} label="Number" steps={[[0, '10']]} hot={[[env(t, M.m10.num, M.m10.div - 0.1), BLUE]]} />
      <Row p={mHash[2]} icon={ic(Divide)} label="Divide" steps={[[0, '10 ÷ 3 servers']]} hot={[[env(t, M.m10.div, M.m10.rem - 0.1), BLUE]]} />
      <Row p={mHash[3]} icon={ic(Server)} label="Remainder" steps={[[0, '1'], [M.m10.picks, '1, Server B']]} hot={[[env(t, M.m10.rem, M.m10.picks + 1.0), BLUE], [env(t, M.m11.lands, M.m11.lands + 0.8), RED]]} />
      <Row p={mCount[0]} icon={ic(Server)} label="Servers" steps={[[0, '3'], [M.m11.four, '4'], [M.m12.ch + 0.3, '3']]} hot={[[env(t, M.m11.four, M.m11.four + 1.0), SAND]]} />
      <Row p={mCount[1]} icon={ic(Users)} label="Moved" steps={[[0, '9 of 12 clients']]} hot={[[env(t, M.m11.move, M.m12.ch - 0.1), SAND]]} />
      <Row p={mConn[1]} icon={ic(Server)} label="Server" steps={[[0, 'B'], [M.b.nw + 0.2, '?'], [M.b.other, 'C']]} hot={[[env(t, M.b.one, M.b.nw - 0.3), BLUE], [env(t, M.b.other, M.b.other + 1.0), SAND]]} />
      <Row p={mCookie} icon={ic(Cookie)} label="Cookie" steps={[[0, 'Server B'], [M.c.lost - 0.5, 'Server A'], [M.c.store, 'Session ID']]} hot={[[env(t, M.c.cookie, M.c.sticky + 0.6), SAND], [env(t, M.c.stop, M.c.lost - 0.7), RED]]} />
      <Case i={0} label="Equal servers" name="Round robin" icon={Server} from={M.m13.eq} until={M.m13.diff - 0.3} />
      <Case i={1} label="Different sizes" name="Add weights" icon={Scale} from={M.m13.diff} until={M.m13.slow - 0.3} />
      <Case i={2} label="Slow or uneven" name="Least connections" icon={FileText} from={M.m13.slow} until={M.m13.same - 0.3} />
      <Case i={3} label="Same client" name="Hash or cookie" icon={Users} from={M.m13.same} until={M.m13.cookie + 0.9} />
      <div style={{height: RINGH * rp}} />
    </div></Box>

    {/* the ring, inside the open balancer */}
    {rp > 0.01 && <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
      {ringDraw > 0.005 && <circle cx={RCX} cy={RCY} r={RR} fill="none" stroke={G.g3} strokeWidth={2.5} pathLength={1} strokeDasharray={`${ringDraw} 1`} transform={`rotate(-90 ${RCX} ${RCY})`} />}
      {ringDraw > 0.9 && arcs.map(([x, d0, d1, c], n) => <ArcSig key={n} at={x} d0={d0} d1={d1} c={c} />)}
    </svg>}
    {MARKS.map((_, n) => mark(n))}{MARKS.map((_, n) => chip(n))}
    {rp > 0.98 && <div style={{position: 'absolute', left: RCX - 150, top: RCY - 56, width: 300, height: 112, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6}}>
      <Glyphs text="3 of 12" at={M.m12.one} size={48} color={SAND} out={ROUT - 0.45} /><Glyphs text="Clients moved" at={M.m12.one + 0.2} size={26} color={G.g2} out={ROUT - 0.4} /></div>}

    {/* clients: the other two slide out from under the browser */}
    {smallClient(C1, 'Client 2', 'C1', cl, [[0, 'Client 2'], [M.m6.ws, 'WebSocket'], [M.m7.t, 'Client 2']])}{smallClient(C3, 'Client 3', 'C3', cl3)}
    <Box s={BR} name="BR"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><Ic steps={[[0, Globe], [T.busy, Users], [T.db - 0.3, Server], [T.p7 + 0.2, Users], [T.sum, Globe]]} s={36} />{t < T.busy - 0.5 ? <Glyphs text="Browser" at={0.35} size={40} /> : <Roll size={40} steps={bName} />}</div>
      <div style={{height: 40, display: 'flex', alignItems: 'center', opacity: k(0.6, 0.3)}}><Roll size={28} steps={bSub} color={G.g2} /></div>
      <div style={{height: 72, display: 'flex', alignItems: 'center', gap: 14, opacity: k(0.8, 0.3)}}><Ring c={env(t, T.isnt2, M0) > 0.5 ? RED : SAND} /><Roll size={30} steps={bStat} color={G.g1} /></div>
    </div></Box>

    {/* title */}
    <div style={{position: 'absolute', left: 0, width: W, top: 100, textAlign: 'center', opacity: cap, transform: `translateY(${(1 - cap) * 14}px)`, filter: `blur(${(1 - cap) * 6}px)`}}><Roll size={54} steps={title} colorAt={[T.s4, SAND]} /></div>
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'L4 vs L7 load balancers', 'Choosing a server per connection, or per request');
