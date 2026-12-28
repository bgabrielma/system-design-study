/**
 * HA vocabulary (narrator am_michael, ~2:44). One continuous scene:
 *   Browser → name card → one server in London, which loses power
 *   The name card becomes the name server, then two of them; they fold away and a backup server slides out of London
 *   Room around both servers → grows into the table of nines → shrinks into the 100% square (1% × 1%)
 *   → becomes the "DNS" box → becomes the resolver, and the other pieces slide out from under it → back to two servers
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Building2, CircleHelp, Clock, Gauge, Globe, Hash, MapPin, Search, Server, Users} from 'lucide-react';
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
/** phrase inside one line of the script */
const inl = (id: string, p: string) => at(p, a[id] - 0.05);

const T = {
  browser: at('browser'), order: at('an order'), api: at('API dot'), one: at('one server'), london: at('London.'),
  now: a.a3, power: inl('a3', 'loses power'), addr: inl('a4', 'the address'), nothing: at('But nothing'), offline: at('offline.'), stopped: inl('a5', 'stopped,'), every: at('everything stopped'), spof: at('a single point'),
  find: a.b1, each: at('each piece'), this1: at('if this one'), lon: at('The London server'), yes1: inl('b2', 'yes.'), ns: at('The name server'), holds: at('holds the address'), yes2: inl('b2', 'yes, if'), newl: at('New lookups'), noans: at('no answer.'), dnsStd: at('the DNS standard'), two: at('at least two'),
  fix: a.c1, second: at('a second copy'), same: at('the same job'), red: at('redundancy.'), backup: at('a backup server'), frank: at('Frankfurt, running'), sameApi: at('the same API'),
  power2: inl('c3', 'loses power'), still: at('Frankfurt is still'), has: at('still has a'), some: a.c4, send: at('to send it'), orders: inl('c4', 'the orders'), next: at('the next lesson'),
  sep: a.c5, room: at('the same room'), cut: at('one power cut'), both: at('takes both'),
  d1: a.d1, count: at('count nines'), n99: inl('d2', '99 percent'), two9: at('two nines.'), allows: at('That still allows'), days: at('days offline'), n999: inl('d3', 'Three nines'), hours: at('almost nine'), n9999: inl('d3', 'Four nines'), mins: at('about 53'), extra: at('Each extra'), ten: at('by ten'),
  d5: a.d5, up: at('London is up'), ofTime: at('of the time'), down1: at("it's down one"), fra: at('Frankfurt is the same'), stops: at('The shop stops'), bothd: at('both are down'), once: at('once: one'), oneof: at('one percent of one'), of1: at('one percent.', at('one percent of one') + 0.6),
  plus: a.d7, four9: inl('d7', 'four nines'), best: at('the best case'), they: at('They fail'), move: at('the orders move'),
  e1: a.e1, load: at("The shop doesn't"), someone: at('someone says'), dns: at('DNS is down'), ask: at('Ask which'), cache: at('the local cache'), old: at('an old address'), only: at('only this machine'),
  res: at('the resolver.'), cant: at("can't look"), names: at('new names'), other: at('Other people'), reach: at('reach the shop'),
  nss: at('the name servers'), fail: at('new lookups fail'), web: at('the web server'), did: at('DNS did'), mach: at('the machine behind'), isdown: inl('e5', 'is down'), fourp: at('Four pieces'), fixes: at('different fixes'), name: at('name the piece'),
  f1: a.f1, findp: a.f2, nocopy: at('no copy'), add: at('add one'), fsep: inl('f2', 'fails separately'), nines: at('count the nines'),
};

/* ── local pieces ── */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
type Pt = [number, number];
/** Wire with quiet grey traffic and signals (fill → drain into the destination, or stop halfway). */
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
const BAD = ['No power', 'Stopped', 'No answer', 'Offline', 'Down 1%', 'Not loading', 'Down', 'Down?', 'No copy'];
const OK = ['Running', 'Has the address', 'Up 99%', 'Order received'];
const tone = (s: string) => (BAD.includes(s) ? RED : OK.includes(s) ? GREEN : SAND);
/** repeated signals from x0 to x1 */
const many = (x0: number, x1: number, every: number, g: Omit<LSig, 'at'>): LSig[] => { const o: LSig[] = []; for (let x = x0; x < x1; x += every) o.push({at: x, ...g}); return o; };

const IP1 = '203.0.113.10', IP2 = '198.51.100.20';
const ROWS: {p: string; n: string; time: string; len: number}[] = [
  {p: '99%', n: 'Two nines', time: '3.65 days', len: 800}, {p: '99.9%', n: 'Three nines', time: '8.76 hours', len: 80}, {p: '99.99%', n: 'Four nines', time: '52.6 minutes', len: 8}];
const SQ = 560;                                                              // the 100% square

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const S = (x: number, d = 0.75) => X([[x, 0], [x + d, 1]]);
  const CY = 570;

  /* ── phases ── */
  const toRow3 = S(T.one - 0.65), toB = S(T.find - 0.1, 0.9);
  const top = t > T.d1 + 0.68 && t < T.f1 - 0.1;                               // the room is in front only while nothing overlaps at the switch
  const grow = S(T.d1 + 0.72, 0.7), sq = S(T.d5 - 0.1, 0.8), dnsB = S(T.dns - 0.75, 0.65), toR = S(a.e3 + 0.05, 0.8);
  const F = S(T.f1 - 0.05, 0.8), left = S(T.other - 0.75, 0.75);

  /* ── browser ── */
  const inBR = k(T.browser - 0.1, 0.6), early = t < T.d5;
  const cell = S(T.cache - 0.35, 0.6) * (1 - F), tall = S(a.e3 - 0.1, 0.6) * (1 - F);
  const BR: Obj = {
    x: early ? mix(mix(mix(960, 600, S(T.api - 0.7)), 360, toRow3), 720, grow) : mix(mix(1060, 630, S(T.load - 0.4, 0.85)), 360, left),
    y: early ? mix(540, CY, toB) : mix(580, CY, S(T.load - 0.4, 0.85)),
    w: 420 * mix(0.7, 1, inBR), h: (236 + 112 * cell + 92 * tall) * mix(0.7, 1, inBR), o: early ? (grow < 0.99 ? inBR : 0) : t > T.load - 0.45 ? 1 : 0};

  /* ── room → table of nines → 100% square → DNS → resolver ── */
  const inRoom = k(T.room - 0.3, 0.6);
  const RM: Obj = {
    x: mix(mix(mix(mix(mix(1500, 960, grow), 1060, sq), 1250, dnsB), 1250, toR) - 300 * left, BR.x, F), y: mix(mix(mix(mix(mix(555, 580, grow), 580, sq), CY, dnsB), 400, toR), BR.y, F),
    w: mix(mix(mix(mix(540, 1480, grow), SQ, sq), 420, dnsB), 400, F) * mix(0.86, 1, inRoom), h: mix(mix(mix(mix(650, 640, grow), SQ, sq), 236, dnsB), 216, F) * mix(0.86, 1, inRoom), o: F < 0.995 ? inRoom : 0};

  /* ── main server ── */
  const inL = k(T.one - 0.1, 0.6), close = S(T.room - 0.5), tuck = S(T.d1 - 0.05, 0.7);
  const outL = S(T.d5 - 0.05, 0.9), backL = S(T.e1 - 0.05, 0.75), web = S(T.other + 0.25, 0.85);
  const L0 = {x: mix(mix(mix(1560, 1500, toB), 1500, close), BR.x, tuck), y: mix(mix(mix(540, 340, toB), 435, close), BR.y, tuck)};
  const L1 = {x: mix(mix(900, 420, outL), RM.x, backL), y: mix(mix(580, 380, outL), RM.y, backL)};
  const L2 = {x: mix(mix(RM.x, 1540, web), 1500, S(T.f1 + 0.75)), y: mix(mix(RM.y, 740, web), 340, S(T.f1 + 0.75))};
  const lp = t < T.d5 - 0.05 ? L0 : t < T.other ? L1 : L2;
  const LON: Obj = {...lp, w: mix(0.7, 1, inL) * (430 - 20 * (t < T.d5 ? tuck : 0) - 30 * (t > T.d5 && t < T.other ? Math.max(1 - outL, backL) : 1 - (t > T.other ? web : 1))), h: 230 * mix(0.7, 1, inL),
    o: t < T.d5 - 0.05 ? (tuck < 0.995 ? inL : 0) : t < T.other ? (backL < 0.995 ? 1 : 0) : web > 0.01 ? 1 : 0};

  /* ── backup server ── */
  const born = S(T.second - 0.2, 0.85), outF = S(T.fra - 0.15, 0.85), endF = S(T.add - 0.1, 0.85);
  const fp = t < T.d5 ? {x: mix(1500, BR.x, tuck), y: mix(mix(mix(340, 800, born), 735, close), BR.y, tuck)}
    : t < T.f1 ? {x: mix(mix(1000, 420, outF), RM.x, backL), y: mix(mix(600, 780, outF), RM.y, backL)}
      : {x: LON.x, y: mix(LON.y, 800, endF)};
  const FRA: Obj = {...fp, w: mix(410, 430, t < T.d5 ? born * (1 - tuck) : t < T.f1 ? outF * (1 - backL) : endF), h: 226 + 4 * (t < T.d5 ? born : t < T.f1 ? outF : endF),
    o: t < T.d5 ? (born > 0.01 && tuck < 0.995 ? 1 : 0) : t < T.f1 ? (outF > 0.01 && backL < 0.995 ? 1 : 0) : endF > 0.01 ? 1 : 0};
  const fSub = X([[T.frank - 0.45, 0], [T.frank, 1]]);

  /* ── name card → name server(s) ── */
  const NAME: Steps = [[0, 'api.shop.example'], [T.addr, IP1], [T.find + 0.2, 'api.shop.example'], [T.ns + 0.05, 'Name server'], [T.res, 'Name servers']];
  const bornN = S(T.api - 0.55, 0.65), toNS = S(T.ns - 0.55, 0.85), split = S(T.two - 0.1, 0.8), foldN = [S(T.fix - 0.2, 0.75), S(T.fix - 0.1, 0.75)];
  const outN = S(T.nss - 0.45, 0.85);
  const nsObj = (i: 0 | 1): Obj => {
    if (t > T.d5) return i ? {x: 0, y: 0, w: 0, h: 0, o: 0} : {x: mix(mix(RM.x, 1540, outN), BR.x, F), y: mix(mix(RM.y, 400, outN), BR.y, F), w: 380, h: 190, o: outN > 0.01 && F < 0.995 ? 1 : 0};
    const f = foldN[i];
    const x = mix(mix(mix(mix(BR.x, 1240, bornN), 950, toRow3), 1500, toNS), BR.x, f);
    const y = mix(mix(mix(BR.y, 740, toNS), i ? 865 : 620, split), BR.y, f);
    return {x, y, w: mix(2 * 44 + 32 + 18 + labelW(t, NAME, 34), 400, toNS) - (i ? 8 * (1 - split) : 0), h: mix(92, 170, toNS) - (i ? 6 * (1 - split) : 0), o: (i ? split > 0.01 : bornN > 0.02) && f < 0.995 ? 1 : 0};
  };
  const N1 = nsObj(0), N2 = nsObj(1);
  const rvIn = S(T.ns - 0.1, 0.7) * (1 - S(T.fix - 0.2, 0.7));
  const RV: Obj = {x: mix(BR.x, 935, rvIn), y: mix(BR.y, 740, rvIn), w: 270, h: 92, o: rvIn > 0.01 && t < T.d5 ? 1 : 0};

  /* ── "?" on the way to the backup server, result box, other users ── */
  const qs = S(T.some - 0.1, 0.45) * (1 - S(T.sep - 0.2, 0.45));
  const Q: Obj = {x: 930, y: 685, w: 96 * qs, h: 96 * qs, o: qs > 0.03 ? 1 : 0};
  const outRes = S(T.bothd - 0.3, 0.8), foldRes = S(T.e1 - 0.15, 0.7);
  const RES: Obj = {x: mix(mix(1100, 1600, outRes), 1080, foldRes), y: 580, w: 340, h: 210, o: outRes > 0.01 && foldRes < 0.995 ? 1 : 0};
  const outO = S(T.other - 0.2, 0.75) * (1 - S(a.e4 - 0.15, 0.65));
  const OU: Obj = {x: 950, y: mix(400, 740, outO), w: 370, h: 116, o: outO > 0.01 ? 1 : 0};

  /* ── labels ── */
  const bStat: Steps = [[0, 'Ready'], [T.order - 0.3, 'Sending an order'], [T.addr, 'Has the address'], [T.nothing + 0.2, 'No answer'], [T.find + 0.3, 'Sending an order'], [T.noans, 'No answer'], [T.dnsStd + 1.6, 'Has the address'], [T.fix, 'Sending an order'], [T.power2 + 0.6, 'No answer'], [T.sep, 'Sending an order'], [T.cut + 0.6, 'No answer'], [T.dns - 3, 'Not loading'], [T.f1 + 0.2, 'Sending an order']];
  const lStat: Steps = [[0, 'Running'], [T.power + 0.35, 'No power'], [T.find, 'Running'], [T.yes1 - 0.1, 'Stopped'], [T.ns - 0.1, 'Running'], [T.power2 + 0.3, 'No power'], [T.sep, 'Running'], [T.cut + 0.35, 'No power'], [T.d5 - 0.3, 'Running'], [T.up, 'Up 99%'], [T.down1, 'Down 1%'], [T.plus - 0.1, 'Up 99%'], [T.they, 'Down'], [T.they + 0.8, 'Up 99%'], [T.e1 + 1, 'Running'], [T.mach - 0.1, 'Down'], [T.fourp, 'Running'], [T.nocopy - 0.1, 'No copy'], [T.add, 'Running']];
  const fStat: Steps = [[0, 'Running'], [T.cut + 0.45, 'No power'], [T.d5, 'Up 99%'], [T.fra + 1.2, 'Down 1%'], [T.plus + 0.5, 'Up 99%'], [T.they + 0.9, 'Down'], [T.they + 1.8, 'Up 99%'], [T.f1, 'Running']];
  const nStat: Steps = [[0, 'Running'], [T.yes2 - 0.1, 'Stopped'], [T.dnsStd - 0.4, 'Running'], [T.nss + 0.3, 'No answer'], [a.e5 - 0.1, 'Running']];
  const rStat: Steps = [[0, 'Down?'], [T.res + 0.1, 'No answer'], [a.e4 - 0.1, 'Running']];
  const lLab: Steps = [[0, 'Server'], [T.backup, 'Main server'], [T.e1 + 1, 'Shop'], [T.web, 'Web server'], [T.add, 'Main server']];
  const lSub: Steps = [[0, `London · ${IP1}`]];
  const fLab: Steps = [[0, 'Second copy'], [T.backup, 'Backup server']];
  const fSubL: Steps = [[0, `Frankfurt · ${IP2}`], [T.room, `London · ${IP2}`], [T.d5, `Frankfurt · ${IP2}`]];

  /* ── light ── */
  Object.assign(BR, max2([[env(t, T.nothing, T.offline + 0.8), RED], [env(t, T.addr - 0.1, T.nothing - 0.2), GREEN], [env(t, T.load, T.ask), RED], [env(t, T.only, a.e3 - 0.2), RED]]));
  Object.assign(LON, max2([[env(t, T.one, T.london + 0.5), SAND], [env(t, T.power + 0.2, T.find - 0.3), RED], [env(t, T.this1, T.lon - 0.2), SAND], [env(t, T.yes1 - 0.1, T.ns - 0.2), RED], [env(t, T.power2 + 0.2, T.sep - 0.2), RED], [env(t, T.sep + 0.7, T.sep + 1.9), SAND], [env(t, T.cut + 0.3, T.d1), RED],
    [env(t, T.up, T.down1 - 0.2), GREEN], [env(t, T.down1, T.fra - 0.2), RED], [env(t, T.bothd, T.plus - 0.2), RED], [env(t, T.plus, T.four9), GREEN], [env(t, T.they, T.they + 0.6), RED], [env(t, T.move, T.e1 - 0.4), GREEN], [env(t, T.reach - 0.1, a.e4 - 0.3), GREEN], [env(t, T.mach - 0.1, T.fourp - 0.1), RED], [env(t, T.fourp + 0.9, T.fourp + 1.5), SAND], [env(t, T.name, T.f1 - 0.2), SAND], [env(t, T.nocopy - 0.3, T.add - 0.1), RED], [env(t, T.fsep, T.nines), GREEN]]));
  Object.assign(FRA, max2([[env(t, T.second, T.same + 0.6), SAND], [env(t, T.backup, T.sameApi + 0.6), SAND], [env(t, T.still, T.some - 0.2), GREEN], [env(t, T.sep + 1.0, T.sep + 2.1), SAND], [env(t, T.cut + 0.4, T.d1), RED], [env(t, T.fra + 1.0, T.stops), RED], [env(t, T.bothd, T.plus - 0.2), RED], [env(t, T.plus + 0.7, T.four9 + 0.2), GREEN], [env(t, T.they + 0.9, T.they + 1.5), RED], [env(t, T.move + 0.7, T.e1 - 0.3), GREEN], [env(t, T.add, T.nines), GREEN]]));
  Object.assign(N1, max2([[env(t, T.api, T.api + 1.3), BLUE], [env(t, T.addr - 0.1, T.nothing), SAND], [env(t, T.each, T.this1), SAND], [env(t, T.ns + 0.2, T.yes2 - 0.2), SAND], [env(t, T.yes2 - 0.1, T.noans + 0.9), RED], [env(t, T.two, T.fix - 0.4), GREEN], [env(t, T.nss, a.e5 - 0.3), RED], [env(t, T.fourp + 0.6, T.fourp + 1.2), SAND], [env(t, T.name, T.f1 - 0.2), SAND]]));
  Object.assign(N2, max2([[env(t, T.two + 0.3, T.fix - 0.4), GREEN]]));
  Object.assign(RM, max2([[env(t, T.cut + 0.3, T.d1), RED], [env(t, T.dns, T.ask), RED], [env(t, T.res, a.e4 - 0.3), RED], [env(t, T.fourp + 0.3, T.fourp + 0.9), SAND], [env(t, T.name, T.f1 - 0.2), SAND]]));
  Object.assign(RES, max2([[env(t, T.bothd, T.plus - 0.2), RED], [env(t, T.four9 - 0.1, T.e1 - 0.3), GREEN]]));
  Object.assign(Q, max2([[env(t, T.some, T.sep - 0.4), SAND]]));
  Object.assign(OU, max2([[env(t, T.other, a.e4 - 0.4), GREEN]]));

  /* ── wires ── */
  const FL = 90 * t, br = BR.x + BR.w / 2;
  const L = (o: Obj): Pt => [o.x - o.w / 2, o.y], R = (o: Obj): Pt => [o.x + o.w / 2, o.y];
  const win = (x: number, y: number, d = 0.4, u = 0.3) => S(x, d) * (1 - S(y, u));
  const wN = win(T.api + 0.1, T.ns - 0.6) + win(T.ns + 0.35, T.fix - 0.45);
  const wNL = win(T.one + 0.15, T.ns - 0.75);
  const wBL = win(T.ns + 0.35, T.d1 - 0.25) + win(T.web - 0.1, T.f1 - 0.35) + S(T.findp - 0.3, 0.4);
  const by = t > T.d5 && t < T.f1 + 0.1 ? LON.y : BR.y;
  const deadL = (t > T.power2 && t < T.sep) || (t > T.cut && t < T.d1);
  const sigNL: LSig[] = [{at: T.london + 0.3, c: BLUE}, ...many(T.nothing, T.spof, 1.2, {c: RED, stop: 0.8, d: 0.6}), {at: T.this1 - 1.4, c: BLUE}, {at: T.this1 + 0.6, c: BLUE}, {at: T.this1 + 2.0, c: BLUE}, {at: T.yes1 + 0.1, c: RED, stop: 0.8, d: 0.6}];
  const sigBL: LSig[] = [{at: T.fix + 0.2, c: BLUE}, {at: T.red, c: BLUE}, {at: T.backup + 0.5, c: BLUE}, {at: T.sameApi - 0.2, c: BLUE}, ...many(T.power2 + 0.5, T.some, 1.6, {c: RED, stop: 0.8, d: 0.6}),
    {at: T.sep + 0.3, c: BLUE}, {at: T.mach, c: RED, stop: 0.85, d: 0.6}, {at: T.isdown + 0.1, c: RED, stop: 0.85, d: 0.6}, {at: T.fixes, c: BLUE}, {at: T.findp + 0.5, c: BLUE}, {at: T.fsep, c: BLUE}];

  /* ── title ── */
  const Title: React.FC<{text: string; from: number; to?: number; color?: string}> = ({text, from, to, color}) =>
    t < from - 0.1 || (to && t > to + 1) ? null : <div style={{position: 'absolute', left: 0, width: W, top: 96, textAlign: 'center'}}><Glyphs text={text} at={from} out={to} size={56} color={color} /></div>;

  const server = (o: Obj, lab: Steps, sub: Steps, subIn: number, stat: Steps, name: string) => (o.o ?? 0) > 0 && <Box s={o} name={name}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 18}}><Server size={34} color={G.g1} strokeWidth={1.7} /><Roll size={38} steps={lab} /></div>
      <div style={{height: 42 * subIn, opacity: Math.max(0, (subIn - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}><Roll size={25} steps={sub} color={G.g2} /></div>
      <div style={{height: 66, display: 'flex', alignItems: 'center', gap: 14}}><Ring c={tone(cur(t, stat))} /><Roll size={30} steps={stat} color={G.g1} /></div>
    </div></Box>;
  const nameBox = (o: Obj, i: number) => { const g = t > T.d5 ? 1 : toNS; return (o.o ?? 0) > 0 && <Box key={`N${i}`} s={o} name={`N${i}`}>
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 18}}><Ic steps={[[0, Hash], [T.addr, MapPin], [T.find + 0.2, Hash], [T.ns + 0.05, Server]]} s={32} /><Roll size={34} steps={NAME} /></div>
      <div style={{height: 60 * g, opacity: Math.max(0, (g - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14}}><Ring c={tone(cur(t, i ? [[0, 'Running']] : nStat))} /><Roll size={28} steps={i ? [[0, 'Running']] : nStat} color={G.g1} /></div>
    </div></Box>; };

  /* ── what is inside the room / table / square / DNS box ── */
  const full = grow > 0.985 ? 1 : 0, tblOut = 1 - k(T.d5 - 0.45, 0.3);
  const heads = [T.n99, T.n999, T.n9999], grows: Pt[] = [[T.allows, T.days], [T.hours - 0.3, T.hours + 0.4], [T.mins - 0.3, T.mins + 0.3]], subs = [T.two9, T.n999, T.n9999];
  const gridIn = k(T.d5 + 0.68, 0.3) * (1 - k(T.dns - 1.0, 0.25));
  const colP = S(T.down1, 0.7), rowP = S(T.fra + 1.0, 0.7), cx = 0.42 * SQ, ry = (780 - 300) / SQ * SQ, one = SQ / 100;
  const hit = env(t, T.bothd, T.e1 - 0.3), pulse = 0.5 + 0.5 * Math.sin((t - T.bothd) * 4.5);
  const upG = env(t, T.up, T.down1 + 0.4);
  const room = (RM.o ?? 0) > 0 && <Box key="RM" s={RM} name="RM">
    {t < T.d1 + 0.9 && <div style={{position: 'absolute', left: 0, right: 0, top: 22, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, opacity: k(T.room + 0.1, 0.35) * (1 - k(T.d1 + 0.5, 0.25))}}>
      <Building2 size={28} color={G.g2} strokeWidth={1.7} /><Glyphs text="Same room" at={T.room + 0.1} size={30} color={G.g2} /></div>}
    {full > 0 && t < T.allows + 0.3 && <div style={{position: 'absolute', left: 0, right: 0, top: 230, display: 'flex', justifyContent: 'center', gap: 44}}>
      {[0, 1, 2, 3].map((i) => <Glyphs key={i} text="9" at={T.d1 + 1.35 + i * 0.35} out={i === 0 || i === 3 ? T.n99 - 0.35 : T.allows - 0.45} size={150} mono color={SAND} weight={500} />)}</div>}
    {full > 0 && t > T.n99 - 0.2 && t < T.d5 && <div style={{position: 'absolute', inset: 0, opacity: tblOut}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 34, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, opacity: k(T.allows, 0.3)}}><Clock size={32} color={G.g2} strokeWidth={1.7} /><Glyphs text="Offline per year" at={T.allows} size={38} color={G.g2} /></div>
      {ROWS.map((r, i) => { const g = X([[grows[i][0], 0], [grows[i][1], 1]]), y = 190 + i * 150, hl = env(t, T.ten - 1.6 + i * 0.55, T.ten - 1.0 + i * 0.55);
        return <React.Fragment key={r.p}>
          <div style={{position: 'absolute', left: 90, top: y - 44, height: 50, display: 'flex', alignItems: 'center'}}><Glyphs text={r.p} at={heads[i]} size={46} /></div>
          <div style={{position: 'absolute', left: 90, top: y + 10, height: 36, display: 'flex', alignItems: 'center'}}><Glyphs text={r.n} at={subs[i]} size={27} color={G.g2} weight={500} /></div>
          {g > 0.002 && <div style={{position: 'absolute', left: 370, top: y - 24, width: Math.max(2, r.len * g), height: 48, background: `color-mix(in srgb, #FFFFFF ${Math.round(38 * hl)}%, ${RED})`, borderRadius: 2}} />}
          {t > grows[i][0] && <div style={{position: 'absolute', left: 370 + r.len * g + 30, top: y - 28, height: 56, display: 'flex', alignItems: 'center'}}><Glyphs text={r.time} at={grows[i][0] + 0.2} size={40} /></div>}
        </React.Fragment>; })}
      {[0, 1].map((i) => <div key={i} style={{position: 'absolute', left: 1130, top: 240 + i * 150, height: 50, display: 'flex', alignItems: 'center'}}>{t > T.ten - 1 && <Glyphs text="÷ 10" at={T.ten - 0.2 + i * 0.35} size={40} color={SAND} />}</div>)}
    </div>}
    {t > T.d5 && gridIn > 0.01 && dnsB < 0.05 && sq > 0.985 && <svg width={SQ} height={SQ} style={{position: 'absolute', left: -1.5, top: -1.5, opacity: gridIn}}>
      <rect x={3} y={3} width={SQ - 6} height={SQ - 6} fill={GREEN} opacity={0.05 + 0.1 * upG} />
      {Array.from({length: 9}).map((_, i) => <React.Fragment key={i}><line x1={(i + 1) * SQ / 10} y1={3} x2={(i + 1) * SQ / 10} y2={SQ - 3} stroke={G.g4} strokeWidth={1} /><line x1={3} y1={(i + 1) * SQ / 10} x2={SQ - 3} y2={(i + 1) * SQ / 10} stroke={G.g4} strokeWidth={1} /></React.Fragment>)}
      <rect x={cx} y={3} width={one} height={(SQ - 6) * colP} fill={RED} opacity={0.62} />
      <rect x={3} y={ry} width={(SQ - 6) * rowP} height={one} fill={RED} opacity={0.62} />
      {hit > 0.01 && <><rect x={cx - 1} y={ry - 1} width={one + 2} height={one + 2} fill="#FFD9D5" opacity={hit} /><circle cx={cx + one / 2} cy={ry + one / 2} r={24 + 8 * pulse} fill="none" stroke="#FFD9D5" strokeWidth={3} opacity={hit} /></>}
      {t < T.bothd && <line x1={3 + ((t - T.d5) * 110) % (SQ - 6)} y1={3} x2={3 + ((t - T.d5) * 110) % (SQ - 6)} y2={SQ - 3} stroke={G.g2} strokeWidth={2} opacity={0.35} />}
    </svg>}
    {t > T.dns - 0.2 && <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 18, opacity: k(T.dns - 0.1, 0.3)}}><Search size={36} color={G.g1} strokeWidth={1.7} /><Roll size={42} steps={[[0, 'DNS'], [T.res - 0.1, 'Resolver']]} /></div>
      <div style={{height: 66, display: 'flex', alignItems: 'center', gap: 14, opacity: k(T.dns + 0.3, 0.3)}}><Ring c={tone(cur(t, rStat))} /><Roll size={30} steps={rStat} color={G.g1} /></div>
    </div>}
  </Box>;

  return (<AbsoluteFill>
    {/* wires */}
    <Line p0={[br, BR.y]} p1={t < T.ns - 0.2 ? L(N1) : L(RV)} draw={t < T.d5 ? wN : 0} flow={FL} sigs={[{at: T.api + 0.8, c: BLUE}, {at: T.one - 0.4, c: BLUE}, {at: T.addr - 0.35, c: SAND, back: true}, {at: T.each, c: BLUE}, {at: T.this1 + 0.2, c: BLUE}, {at: T.holds + 0.7, c: SAND, back: true}, {at: T.newl, c: BLUE}, {at: T.dnsStd + 0.2, c: BLUE}, {at: T.dnsStd + 1.15, c: SAND, back: true}]} />
    <Line p0={R(RV)} p1={L(N1)} draw={t < T.d5 ? win(T.ns + 0.55, T.fix - 0.45) : 0} flow={t > T.yes2 && t < T.dnsStd - 0.4 ? undefined : FL} sigs={[{at: T.holds + 0.25, c: SAND, back: true}, {at: T.newl + 0.5, c: RED, stop: 0.8, d: 0.6}, {at: T.noans, c: RED, stop: 0.8, d: 0.6}, {at: T.dnsStd + 0.45, d: 0.35, c: BLUE}, {at: T.dnsStd + 0.8, d: 0.35, c: SAND, back: true}]} />
    <Line p0={R(RV)} p1={L(N2)} draw={t < T.d5 ? win(T.two + 0.5, T.fix - 0.4, 0.3) : 0} flow={FL} sigs={[{at: T.two + 0.85, c: BLUE}]} />
    <Line p0={R(N1)} p1={L(LON)} draw={wNL} flow={t > T.power && t < T.find ? undefined : FL} sigs={sigNL} />
    <Line p0={[br, by]} p1={L(LON)} draw={Math.min(1, wBL)} flow={deadL || (t > T.mach - 0.1 && t < T.fourp) ? undefined : FL} sigs={sigBL} />
    <Line p0={[br, BR.y]} p1={[Q.x - Q.w / 2, Q.y]} draw={win(T.send - 0.3, T.sep - 0.35)} sigs={[...many(T.send + 0.3, T.sep - 0.5, 1.2, {c: BLUE})]} />
    <Line p0={[Q.x + Q.w / 2, Q.y]} p1={L(FRA)} draw={win(T.orders - 0.2, T.sep - 0.35)} flow={FL} />
    <Line p0={[br, BR.y]} p1={L(FRA)} draw={t > T.f1 ? win(T.add + 0.75, END + 5) : 0} flow={FL} sigs={[{at: T.nines - 0.2, c: BLUE}]} />
    <Line p0={R(LON)} p1={[RM.x - RM.w / 2, LON.y]} draw={t > T.d5 && t < T.e1 + 0.3 ? win(T.up - 0.2, T.e1 - 0.35) : 0} flow={FL} sigs={[{at: T.up + 0.3, c: GREEN}, {at: T.down1 - 0.2, c: RED}, {at: T.bothd - 0.4, c: RED}, {at: T.plus, c: GREEN}, {at: T.move, c: GREEN}]} />
    <Line p0={R(FRA)} p1={[RM.x - RM.w / 2, FRA.y]} draw={t > T.d5 && t < T.e1 + 0.3 ? win(T.fra + 0.65, T.e1 - 0.35, 0.3) : 0} flow={FL} sigs={[{at: T.fra + 0.95, c: RED}, {at: T.bothd - 0.4, c: RED}, {at: T.plus + 0.5, c: GREEN}, {at: T.move + 0.7, c: GREEN}]} />
    <Line p0={[RM.x + RM.w / 2, 580]} p1={L(RES)} draw={win(T.bothd + 0.4, T.e1 - 0.4, 0.3)} flow={FL} sigs={[{at: T.oneof, c: RED}, {at: T.four9 - 0.6, c: GREEN}, {at: T.best, c: GREEN}]} />
    <Line p0={[br, RM.y]} p1={L(RM)} draw={win(T.res - 0.15, T.f1 - 0.35)} flow={t > T.res && t < a.e4 ? undefined : FL} sigs={[...many(T.res + 0.4, T.other, 1.3, {c: RED, stop: 0.85, d: 0.6}), {at: T.nss + 0.4, c: BLUE}, {at: T.did - 0.5, c: BLUE}, {at: T.did + 1.0, c: SAND, back: true}, {at: T.fourp, c: BLUE}]} />
    <Line p0={R(RM)} p1={L(N1)} draw={t > T.d5 ? win(T.nss + 0.35, T.f1 - 0.35) : 0} flow={t > T.nss && t < a.e5 ? undefined : FL} sigs={[...many(T.nss + 0.9, a.e5 - 0.3, 1.1, {c: RED, stop: 0.85, d: 0.6}), {at: T.did - 0.1, c: BLUE}, {at: T.did + 0.5, c: SAND, back: true}, {at: T.fourp + 0.4, c: BLUE}]} />
    <Line p0={R(OU)} p1={L(LON)} draw={win(T.other + 0.95, a.e4 - 0.35, 0.25)} flow={FL} sigs={[{at: T.reach + 0.1, c: BLUE}]} />

    {/* boxes: what slides out from under another one is drawn before it */}
    {!top && room}
    {nameBox(N2, 1)}{nameBox(N1, 0)}
    {(RV.o ?? 0) > 0 && <Box s={RV} name="RV"><Search size={28} color={G.g1} strokeWidth={1.7} /><Roll size={32} steps={[[0, 'Resolver']]} /></Box>}
    {server(FRA, fLab, fSubL, t > T.d5 ? 1 : fSub, fStat, 'FRA')}
    {server(LON, lLab, lSub, X([[T.london - 0.4, 0], [T.london, 1]]), lStat, 'LON')}
    {(Q.o ?? 0) > 0 && <Box s={Q} name="Q">{qs > 0.9 && <CircleHelp size={44} color={G.g1} strokeWidth={1.7} />}</Box>}
    {(RES.o ?? 0) > 0 && <Box s={RES} name="RES"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 16}}><Gauge size={32} color={G.g1} strokeWidth={1.7} /><Roll size={34} steps={[[0, 'Both down'], [T.four9, 'Shop is up']]} /></div>
      <div style={{height: 92, display: 'flex', alignItems: 'center'}}><Roll size={56} steps={[[0, '1% × 1%'], [T.of1, '0.01%'], [T.four9, '99.99%']]} color={t > T.four9 ? GREEN : D.text} /></div>
    </div></Box>}
    {(OU.o ?? 0) > 0 && <Box s={OU} name="OU"><Users size={34} color={G.g1} strokeWidth={1.7} /><Roll size={36} steps={[[0, 'Other users']]} /></Box>}
    {(BR.o ?? 0) > 0 && <Box s={BR} name="BR"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><Globe size={36} color={G.g1} strokeWidth={1.7} /><Glyphs text="Browser" at={T.browser} size={40} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Glyphs text="New York" at={T.browser + 0.4} size={28} color={G.g2} weight={500} /></div>
      <div style={{height: 88, display: 'flex', alignItems: 'center', gap: 14, opacity: k(T.browser + 0.4, 0.4)}}><Ring c={tone(cur(t, bStat))} /><Roll size={30} steps={bStat} color={G.g1} /></div>
      <div style={{height: 112 * cell, opacity: Math.max(0, (cell - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
        {(() => { const h = max2([[env(t, T.cache, a.e3 - 0.2), RED], [env(t, T.fourp, T.fourp + 0.6), SAND], [env(t, T.name, T.f1 - 0.2), SAND]]);
          return <div style={{width: 340, height: 98, boxSizing: 'border-box', borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
            border: `1.5px solid color-mix(in srgb, ${h.hc} ${Math.round(100 * h.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${h.hc} ${Math.round(20 * h.hot)}%, ${G.g5})`}}>
            <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 24, lineHeight: 1, color: G.g2}}>Local cache</span>
            <Roll size={32} steps={[[0, 'Checking'], [T.old, 'Old address'], [a.e3, 'Empty']]} /></div>; })()}
      </div>
    </div></Box>}
    {top && room}

    {/* the whole square is 100% of the time */}
    {t > T.d5 && t < T.e1 + 1 && <div style={{position: 'absolute', left: 1060 - 300, width: 600, top: 232, textAlign: 'center'}}><Glyphs text="100% of the time" at={T.ofTime} out={T.e1 - 0.2} size={34} color={G.g2} /></div>}

    <Title text="Single point of failure" from={T.spof} to={T.fix - 0.2} />
    <Title text="Redundancy" from={T.red} to={T.d1 - 0.1} />
    <Title text="Nines" from={T.count + 0.3} to={T.e1 - 0.2} />
    <Title text="Which piece?" from={T.ask + 0.4} to={T.f1 - 0.2} />
    <Title text="99.99%" from={T.nines} color={SAND} />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'HA vocabulary', 'Single points of failure, redundancy and nines');
