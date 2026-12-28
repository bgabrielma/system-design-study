/**
 * The TCP handshake (narrator am_michael, ~3:54). One continuous scene:
 *   Browser and API server sit on the two sides the whole video and hold the state each one remembers.
 *   One centre card: DNS → order → network (lost / late / twice) → TCP numbering → old message 90 → first message (SYN)
 *   Messages slide out from under it, one lane each; at the end they fold back and become the latency bars
 *   Bars: new connection (152 ms) vs open connection (96 ms) → fold back → refused vs timed out → the three messages again
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ban, Check, Clock, Cloud, Copy, Cpu, Globe, Hash, Mail, MapPin, Package, Reply, RotateCcw, Search, Server, X as XIcon, Zap} from 'lucide-react';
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
  browser: at('browser is in'), ny: at('New York'), api: at('API it needs'), london: at('London'),
  dns: at('DNS just'), addr: at('address.'), order: at('order.', a.a2), net: at('network in between'),
  lose: at('lose a packet'), delay: at('delay it'), twice: at('deliver it twice'), tcp: at('TCP turns'), num: at('numbering every'),
  side: at('So each side'), other: at('where the other'), starts: at('starts counting', a.a5),
  suppose: at('Suppose'), old: at('an old attempt'), stuck: at('got stuck'), arrives: at('arrives now'), opens: at('opens a connection'), firstMsg: at('very first message'),
  nobody: at('Nobody is'), end1: at('other end'), noWrong: at('did nothing wrong'), oldMsg: at('An old message'), newOne: at('a new one'), cant: at("can't tell"), ask: at('has to ask'), really: at('did you really'),
  proper: at("let's do it"), zero: at('At zero'), says: at('I start counting'), hundred: at('100.', a.c2), cross: at('28 milliseconds'), ocean: at('ocean'),
  answers: at('The server answers'), x101: at('next I expect 101'), i300: at('I start at 300'), rule: at('An answer always'), nextNum: at('next number'),
  at56: at('At 56 milliseconds'), lands: at('lands'), both: at('both directions'), doesnt: at("server doesn't"), noIdea: at('no idea'), its300: at('300 ever'),
  last: at('one last message'), x301: at('next I expect 301'), behind: at('the order goes'), right: at('right behind'), waiting: at('without waiting'),
  count: at('Count the facts'), announce: at('Two numbers'), confirm: at('two to confirm'), four: at('four.', a.c10), packs: at('packs its two'), three: at('three.', a.c11),
  hs: at('three-way'), syn: at('Syn,'), synack: at('Syn-Ack.'), ack: at('Ack,', at('Syn-Ack.')), wire: at("isn't a wire"), state: at("It's state"), remember: at('remember'),
  replay: at('Now replay'), old90: at('The old message'), again: at('shows up'), asksBack: at('asks back'), x91: at('next I expect 91'), starting: at('is starting at'), b100: at('100.', a.e3), n91: at('91 makes'),
  reset: at('a reset', a.e4), drops: at('drops the attempt'), listening: at('back to listening'), real: at('the real one'), works: at('it works'), askingBack: at('Asking back'),
  price: at('asking has a price'), trip: at('One full round'), here56: at('56 milliseconds.', a.f1), bw: at('More bandwidth'), wont: at("won't help"), distance: at('distance.', a.f2), say: at('Say the server'), n40: at('40 milliseconds'), newC: at('a new connection'), first: at('the first bytes'),
  back152: at('back at 152'), n152: at('152.'), openC: at('On a connection'), already: at('already open'), n96: at('96.'),
  keep: at('keep the connection'), reuse: at('reuse it'), removes: at('removes the handshake'), later: at('every later'), notDist: at('Not the distance'), own: at('its own round'), node: at("Node's built-in"), dflt: at('by default'), v19: at('version 19'),
  fails: at('when the handshake'), port: at('nothing listens'), resetBack: at('a reset comes'), once: at('at once'), refused: at('Connection refused'),
  noAns: at('nobody answers'), retry: at('tries again'), s1: at('one second'), s2: at('two,', a.g3), s4: at('four,', a.g3), timed: at('Timed out'),
  refIs: at('Refused is'), answer: at('an answer', a.g4), timeout: at('A timeout'), silence: at('silence'),
  one: at('In one sentence'), msgs: at('three messages'), rt: at('one round trip', a.h2), know: at('Both sides know'), hear: at('can hear'), where: at('where counting'),
};

/* ── local pieces ── */
/** Horizontal wire with signals of any duration (fill → drain into the destination). */
type HSig = {at: number; d: number; c: string; back?: boolean; stop?: number};
const HWire: React.FC<{x0: number; x1: number; y: number; draw: number; fromRight?: boolean; sigs?: HSig[]; thick?: number; flow?: number}> = ({x0, x1, y, draw, fromRight, sigs = [], thick = 2, flow}) => {
  const t = useT();
  if (draw < 0.005 || x1 - x0 < 2) return null;
  const P = (f: number) => mix(x0, x1, f);
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={fromRight ? P(1 - draw) : x0} y1={y} x2={fromRight ? x1 : P(draw)} y2={y} stroke={G.g4} strokeWidth={thick} />
    {/* quiet traffic: grey, always in the direction of the message */}
    {flow !== undefined && draw > 0.98 && <line x1={x0} y1={y} x2={x1} y2={y} stroke={G.g3} strokeWidth={Math.max(3, thick)} strokeDasharray="46 74" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const lim = g.stop ?? 1;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / g.d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - g.d * 0.65) / (g.d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h];
      return <line key={i} x1={P(f0)} y1={y} x2={P(f1)} y2={y} stroke={g.c} strokeWidth={Math.max(4, thick)} strokeLinecap="round" />;
    })}
  </svg>;
};
/** One message through a card: first wire, the card, second wire. Returns when it leaves, crosses the card, and arrives. */
type Send = {at: number; c: string; back?: boolean; d1?: number; d2?: number; hold?: number; half?: boolean; second?: number};
const d1 = (s: Send) => s.d1 ?? 0.5, t2 = (s: Send) => s.second ?? s.at + d1(s) + (s.hold ?? 0.1), arr = (s: Send) => t2(s) + (s.d2 ?? 0.5);
const leftSigs = (ss: Send[]): HSig[] => ss.filter((s) => !(s.back && s.half)).map((s) => (s.back ? {at: t2(s), d: s.d2 ?? 0.5, c: s.c, back: true} : {at: s.at, d: d1(s), c: s.c}));
const rightSigs = (ss: Send[]): HSig[] => ss.filter((s) => s.back || !s.half).map((s) => (s.back ? {at: s.at, d: d1(s), c: s.c, back: true} : {at: t2(s), d: s.d2 ?? 0.5, c: s.c}));

/** Icon that changes by flipping. */
const Ic: React.FC<{steps: [number, Icon][]; s: number; c?: string}> = ({steps, s, c = G.g1}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const p = j > 0 ? k(steps[j][0], 0.44) : 1; const I = p < 0.5 ? steps[j - 1][1] : steps[j][1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${Math.abs(1 - 2 * p)})`}}><I size={s} color={c} strokeWidth={1.7} style={{display: 'block'}} /></div>;
};
/** State ring: turns at constant speed. */
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={32} height={32} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };

/** Width of a box whose label rolls: always fits the old and the new text, widens before the roll, narrows after. */
const labelW = (t: number, steps: Steps, size: number) => {
  const f = [[0, 1]] as [number, number][]; let w = 0;
  steps.forEach(([ti, s], i) => {
    const next = steps[i + 1]?.[0] ?? 1e9;
    const up = i === 0 ? 1 : ease(Math.min(1, Math.max(0, (t - ti + 0.35) / 0.35)));
    const down = ease(Math.min(1, Math.max(0, (t - next - 0.4 - s.length * 0.03) / 0.35)));
    w = Math.max(w, mix(60, measure(s, size), up * (1 - down)));
  });
  return f.length ? w : 0;
};

/* ── labels ── */
const L1: Steps = [[0, 'DNS'], [T.addr - 0.1, '203.0.113.10'], [T.order - 0.1, 'POST /orders'], [T.net, 'Network'], [T.lose, 'Lost'], [T.delay, 'Late'], [T.twice, 'Twice'], [T.tcp, 'TCP'],
  [T.suppose + 0.2, 'Network'], [T.old, 'Old message 90'], [T.oldMsg - 0.6, 'Message'], [T.says, 'Start at 100'], [T.syn, 'SYN'], [T.old90, 'Old message 90'], [T.real, 'SYN 100'],
  [T.price + 0.6, 'Handshake'], [T.fails + 1.0, 'SYN'], [T.refIs, 'Refused'], [T.one + 0.2, 'SYN']];
const I1: [number, Icon][] = [[0, Search], [T.addr - 0.1, MapPin], [T.order - 0.1, Package], [T.net, Cloud], [T.lose, XIcon], [T.delay, Clock], [T.twice, Copy], [T.tcp, Hash], [T.suppose + 0.2, Cloud], [T.old, Mail],
  [T.price + 0.6, Reply], [T.fails + 1.0, Mail], [T.refIs, Ban], [T.one + 0.2, Mail]];
const L2: Steps = [[0, 'Message'], [T.proper + 0.6, 'Next 101'], [T.i300 - 0.2, 'Next 101 · Start 300'], [T.count + 0.1, 'Next 101'], [T.packs + 0.7, 'Next 101 · Start 300'], [T.synack, 'SYN-ACK'],
  [T.replay + 0.8, 'Next 91'], [T.works, 'SYN-ACK'], [T.price + 0.6, 'Request'], [T.fails + 1.2, 'Reset'], [T.noAns + 0.9, 'Timed out'], [T.one + 0.3, 'SYN-ACK']];
const I2: [number, Icon][] = [[0, Mail], [T.proper + 0.6, Reply], [T.price + 0.6, Package], [T.fails + 1.2, RotateCcw], [T.noAns + 0.9, Clock], [T.one + 0.3, Reply]];
const L3: Steps = [[0, 'Next 301'], [T.ack, 'ACK'], [T.replay + 0.9, 'Reset'], [T.works + 0.5, 'ACK'], [T.price + 0.6, 'Work'], [T.fails + 1.2, 'ACK']];
const I3: [number, Icon][] = [[0, Check], [T.replay + 0.9, RotateCcw], [T.works + 0.5, Check], [T.price + 0.6, Cpu], [T.fails + 1.2, Check]];
const L4: Steps = [[0, 'POST /orders'], [T.count + 1.5, 'Response']];
const I4: [number, Icon][] = [[0, Package], [T.count + 1.5, Zap]];

/* ── messages ── */
const S1: Send[] = [
  {at: T.dns + 0.6, c: SAND, back: true, half: false, d1: 0.001, d2: 0.5},
  {at: T.order + 0.1, c: BLUE},
  {at: T.lose + 0.15, c: RED, half: true},
  {at: T.delay + 0.05, c: BLUE, d1: 0.35, second: T.twice - 0.15},
  {at: T.twice + 0.5, c: BLUE, d1: 0.4}, {at: T.twice + 1.05, c: BLUE, d1: 0.001, half: false},
  {at: T.tcp + 0.7, c: BLUE}, {at: T.tcp + 1.9, c: BLUE}, {at: T.tcp + 3.1, c: BLUE}, {at: T.tcp + 4.3, c: BLUE},
  {at: T.side + 1.7, c: BLUE},
  {at: T.firstMsg, c: BLUE}, {at: T.stuck - 0.5, c: RED, half: true},
  {at: T.really, c: SAND, back: true},
  {at: T.says + 0.6, c: BLUE, d1: 0.7, second: T.cross + 0.3, d2: 1.6},
];
/* messages that only leave the card toward the server (the old message was already inside the network) */
const S1out: HSig[] = [{at: T.arrives, d: 0.7, c: RED}, {at: T.again, d: 0.7, c: RED}, {at: T.oldMsg + 0.3, d: 0.7, c: BLUE}, {at: T.newOne + 0.7, d: 0.7, c: BLUE}];
const S2out: HSig[] = [{at: T.newOne + 0.7, d: 0.7, c: BLUE}];
const S1b: Send[] = [
  {at: T.syn, c: BLUE}, {at: T.real + 0.2, c: BLUE},
  {at: T.port - 0.6, c: BLUE},
  {at: T.noAns - 0.1, c: BLUE}, {at: T.s1 + 0.3, c: BLUE}, {at: T.s4 - 0.35, c: BLUE},   // send, wait 1 s, resend, wait 2 s, resend, wait 4 s
  {at: T.refIs + 0.3, c: RED, back: true},
  {at: T.msgs, c: BLUE}, {at: T.where, c: BLUE},
];
const S2: Send[] = [
  {at: T.really + 0.15, c: SAND, back: true},
  {at: T.answers + 0.7, c: SAND, back: true, d1: 0.7, second: T.at56 + 0.4, d2: 1.6},
  {at: T.synack, c: SAND, back: true}, {at: T.asksBack + 0.7, c: SAND, back: true, second: T.x91 + 1.0},
  {at: T.works + 0.2, c: SAND, back: true}, {at: T.resetBack + 0.1, c: RED, back: true},
  {at: T.timeout + 0.6, c: BLUE},
  {at: T.msgs + 0.65, c: SAND, back: true}, {at: T.where + 0.4, c: SAND, back: true},
];
const S3: Send[] = [{at: T.last + 0.3, c: BLUE, second: T.x301 + 0.3, d2: 0.6}, {at: T.ack, c: BLUE}, {at: T.reset + 0.1, c: RED}, {at: T.works + 1.0, c: BLUE}, {at: T.rt + 0.25, c: BLUE}, {at: T.where + 0.8, c: BLUE}];
const S4: Send[] = [{at: T.right, c: BLUE}];
const hop3 = arr(S3[0]);           // third message lands at the server

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  /** presence over intervals: slides out at t0, slides back under at t1 */
  const pres = (iv: [number, number][]) => Math.max(0, ...iv.map(([t0, t1]) => X([[t0, 0], [t0 + 0.6, 1]]) * (1 - X([[t1, 0], [t1 + 0.5, 1]]))));
  const wired = (iv: [number, number][]) => Math.max(0, ...iv.map(([t0, t1]) => X([[t0, 0], [t0 + 0.4, 1]]) * (1 - X([[t1, 0], [t1 + 0.3, 1]]))));

  /* ── phases ── */
  const sg = X([[T.price, 0], [T.price + 1.0, 1], [T.fails + 0.5, 1], [T.fails + 1.4, 0]]);              // lanes → bars → lanes
  const rows = X([[T.side, 0], [T.side + 1.0, 1], [T.price - 0.3, 1], [T.price + 0.6, 0], [T.one, 0], [T.one + 1.0, 1]]);   // numbers each side remembers
  const stat = X([[T.suppose, 0], [T.suppose + 0.7, 1], [T.price - 0.3, 1], [T.price + 0.6, 0], [T.fails + 1.0, 0], [T.fails + 1.7, 1]]);

  /* ── the two sides ── */
  const PW = 400, inBR = k(T.browser, 0.6), inSV = k(T.api, 0.6);
  const PH = 150 + 190 * stat * (1 - rows) + 250 * rows + 160 * rows * stat;
  const PY = mix(555, 304, sg);
  const joinX = X([[T.browser, 0], [T.api - 0.6, 0], [T.api + 0.1, 1]]);                                    // browser starts alone, centred
  const BR: Obj = {x: mix(960, 340, joinX), y: PY, w: PW * mix(0.7, 1, inBR), h: PH * mix(0.7, 1, inBR), o: inBR};
  const SV: Obj = {x: 1580, y: PY, w: PW * mix(0.7, 1, inSV), h: PH * mix(0.7, 1, inSV), o: inSV};

  /* ── lanes ── */
  const p2 = pres([[T.newOne - 0.5, T.proper], [T.answers, T.replay], [T.asksBack - 0.7, T.price - 0.4], [T.resetBack - 0.6, T.noAns - 0.6], [T.timeout - 0.35, END + 9]]);
  const pX = pres([[T.count + 0.4, T.packs + 0.5]]);
  const p3 = pres([[T.last - 0.4, T.replay - 0.1], [T.reset - 0.7, T.price - 0.5], [T.one + 0.3, END + 9]]);
  const p4 = pres([[T.behind, T.count - 0.3]]);
  const P = [1, p2, pX, p3, p4];
  const tot = P.reduce((s, x) => s + x, 0), SP = 162, CH = 92;
  const cum = P.map((_, i) => P.slice(0, i + 1).reduce((s, x) => s + x, 0));
  const laneY = cum.map((c) => 555 + SP * (c - 1 - (tot - 1) / 2));
  const SZ = 34, pad = 2 * 44 + 32 + 18;
  const lab = [L1, L2, null, L3, L4].map((l) => pad + (l ? labelW(t, l, SZ) : measure('Start 300', SZ)));
  const born = X([[T.dns - 0.2, 0], [T.dns + 0.4, 1]]);
  const cells = X([[T.num - 0.4, 0], [T.num + 0.2, 1], [T.starts + 1.0, 1], [T.starts + 1.7, 0]]);
  const w1 = Math.max(lab[0], mix(0, 540, cells)) * born;

  /* ── bars: 1 ms = 7.4 px ── */
  const MS = 7.4, seg = [56 * MS, 28 * MS, 0, 40 * MS, 28 * MS];
  const q2 = X([[T.say + 0.3, 0], [T.say + 0.9, 1], [T.fails, 1], [T.fails + 0.5, 0]]), q3 = X([[T.n40 - 0.3, 0], [T.n40 + 0.3, 1], [T.fails - 0.1, 1], [T.fails + 0.4, 0]]), q4 = X([[T.first - 0.1, 0], [T.first + 0.5, 1], [T.fails - 0.2, 1], [T.fails + 0.3, 0]]);
  const Q = [1, q2, 0, q3, q4];
  const barW = seg.reduce((s, w, i) => s + w * Q[i], 0);
  const bx0 = 960 - barW / 2;
  const right = seg.map((_, i) => bx0 + seg.slice(0, i + 1).reduce((s, w, j) => s + w * Q[j], 0));
  const r2 = X([[T.openC, 0], [T.openC + 0.9, 1], [T.fails - 0.7, 1], [T.fails - 0.1, 0]]), r3 = X([[T.later - 0.2, 0], [T.later + 0.6, 1], [T.fails - 0.9, 1], [T.fails - 0.3, 0]]);
  const RS = mix(170, 158, r3), rowY = [0, 1, 2].map((i) => 668 + RS * ([0, r2, r2 + r3][i] - (r2 + r3) / 2) + 12 * r3);

  /* ── cards: lane geometry → bar geometry, always the same element ── */
  const card = (i: number): Obj => {
    const parentW = i === 0 ? 0 : Math.min(...[lab[0], ...(i > 1 && P[1] > 0.5 ? [lab[1]] : []), ...(i > 3 && P[3] > 0.5 ? [lab[3]] : [])]) - 8;
    const lw = i === 0 ? w1 : mix(Math.min(parentW, lab[i]), lab[i], Math.min(1, P[i] / 0.65));
    const lh = i === 0 ? mix(CH, 210, cells) * mix(0.6, 1, born) : CH - (1 - P[i]) * 6;
    const vis = sg < 0.5 ? P[i] : Q[i];
    return {x: mix(960, right[i] - seg[i] / 2, sg), y: mix(laneY[i], rowY[0], sg), w: mix(lw, seg[i] - 8, sg), h: lh, o: i === 0 ? (born > 0.02 ? 1 : 0) : vis > 0.004 ? 1 : 0};
  };
  const [M1, M2, MX, M3, M4] = [0, 1, 2, 3, 4].map(card);
  /** card content: comes in once the box is out, leaves before it tucks back */
  const inner = (i: number) => { const p = sg < 0.5 ? P[i] : Q[i]; return Math.min(1, Math.max(0, (p - 0.72) / 0.26)); };

  const ann = env(t, T.announce, T.confirm - 0.1), conf = env(t, T.confirm, T.four + 0.3);
  const trips = env(t, T.notDist + 0.6, T.own + 1.0);
  const max2 = (l: [number, string][]) => { let h = 0, c = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
  Object.assign(M1, max2([[env(t, T.lose, T.delay - 0.2), RED], [env(t, T.old, T.oldMsg - 0.8), RED], [env(t, T.oldMsg, T.ask), SAND], [env(t, T.says + 0.7, T.cross + 0.2), BLUE], [ann, BLUE], [env(t, T.syn, T.syn + 1.2), BLUE],
    [env(t, T.old90, T.real - 0.3), RED], [env(t, T.real, T.works + 0.6), BLUE], [env(t, T.trip, T.here56 + 1.2), RED], [env(t, T.removes, T.later + 0.9), RED], [env(t, T.refIs, T.timeout - 0.2), RED], [env(t, T.msgs, T.msgs + 0.8), BLUE], [env(t, T.num, T.starts + 0.8) * 0.6, BLUE]]));
  Object.assign(M2, max2([[env(t, T.newOne - 0.1, T.ask), SAND], [env(t, T.x101, T.i300 + 0.8), SAND], [env(t, T.rule, T.nextNum + 1.2), SAND], [conf, SAND], [env(t, T.packs + 1.0, T.three + 0.6), SAND], [env(t, T.synack, T.synack + 0.9), SAND],
    [env(t, T.asksBack + 0.5, T.n91 - 0.3), SAND], [env(t, T.n91, T.reset + 0.2), RED], [env(t, T.askingBack, T.askingBack + 2.4), SAND], [trips, BLUE], [env(t, T.resetBack, T.refused + 0.7), RED], [env(t, T.timeout + 0.4, T.silence + 1.0), SAND], [env(t, T.msgs + 0.7, T.rt + 0.2), SAND]]));
  Object.assign(MX, max2([[env(t, T.announce + 0.1, T.confirm - 0.1), BLUE], [env(t, T.packs - 0.2, T.packs + 0.8), SAND]]));
  Object.assign(M3, max2([[env(t, T.last + 0.6, hop3), BLUE], [conf, SAND], [env(t, T.ack, T.ack + 0.9), BLUE], [env(t, T.reset, T.drops + 0.8), RED], [env(t, T.n40, T.n40 + 1.4), SAND], [env(t, T.rt + 0.3, T.rt + 1.1), BLUE]]));
  Object.assign(M4, max2([[env(t, T.right, T.waiting + 0.9), BLUE], [trips, BLUE], [env(t, T.first, T.n152 + 0.8), SAND]]));

  /* ── wires on each lane ── */
  const dL = [wired([[T.dns + 0.3, T.wire], [T.replay + 0.6, T.price - 0.5], [T.fails + 1.4, END + 9]]), wired([[T.newOne + 0.1, T.proper - 0.3], [T.answers + 0.5, T.wire + 0.1], [T.asksBack - 0.1, T.price - 0.6], [T.resetBack - 0.1, T.noAns - 0.8], [T.timeout + 0.15, END + 9]]),
    wired([[T.count + 1.0, T.packs + 0.2]]), wired([[T.last + 0.1, T.wire + 0.2], [T.reset - 0.1, T.price - 0.7], [T.one + 0.9, END + 9]]), wired([[T.behind + 0.6, T.count - 0.6]])];
  const bl = BR.x + BR.w / 2, sl = SV.x - SV.w / 2;
  const FL = 110 * t, F1 = 110 * (Math.min(t, T.refIs) - Math.min(T.one - T.refIs, Math.max(0, t - T.refIs)) + Math.max(0, t - T.one));   // lane 1 turns around while it means "refused"
  const lane = (m: Obj, d: number, L: HSig[], R: HSig[], key: number, rightFirst = false, flow = rightFirst ? -FL : FL) => <React.Fragment key={key}>
    <HWire x0={bl} x1={m.x - m.w / 2} y={m.y} draw={rightFirst ? Math.max(0, d * 2 - 1) : Math.min(1, d * 2)} fromRight={rightFirst} sigs={L} flow={flow} />
    <HWire x0={m.x + m.w / 2} x1={sl} y={m.y} draw={rightFirst ? Math.min(1, d * 2) : Math.max(0, d * 2 - 1)} fromRight={rightFirst} sigs={R} flow={flow} />
  </React.Fragment>;
  const direct = X([[T.api + 0.4, 0], [T.london + 0.2, 1]]) * (t < T.dns + 0.7 ? 1 : 0);                    // before anything sits in between
  const topWire = X([[T.price + 0.9, 0], [T.price + 1.4, 1], [T.fails, 1], [T.fails + 0.4, 0]]);
  const thick = 2 + 12 * env(t, T.bw + 0.2, T.distance + 0.6, 0.6, 0.7);
  const RT = [T.trip + 0.5, T.wont, T.say + 0.5, T.say + 3.0, T.first + 0.2, T.openC + 0.2, T.already + 0.4, T.keep, T.reuse + 0.1, T.later - 0.1, T.own - 0.9, T.own + 1.0, T.node + 1.0, T.v19];
  const topSigs: HSig[] = RT.flatMap((r) => [{at: r, d: 0.8, c: BLUE}, {at: r + 1.0, d: 0.8, c: SAND, back: true}]);

  /* ── what each side remembers ── */
  const all1 = [...S1, ...S1b];
  const landsB = [...all1.filter((s) => s.back), ...S2.filter((s) => s.back)].map(arr), landsS = [...all1.filter((s) => !s.back && !s.half), ...S3, ...S4].map(arr);
  const flash = (l: number[]) => 0.8 * Math.max(0, ...l.map((x) => env(t, x - 0.15, x + 0.35)));
  const memo = Math.max(env(t, T.state, T.remember + 1.6), env(t, T.know, T.hear + 0.6)) * (0.72 + 0.28 * Math.cos(t * 3.4));
  Object.assign(BR, max2([[flash(landsB), SAND], [env(t, T.nobody, T.end1 + 1.0), RED], [env(t, T.both - 0.8, T.both + 1.0), GREEN], [memo, GREEN], [env(t, T.refused, T.refused + 1.0), RED], [env(t, T.timed, T.timed + 1.2), RED], [env(t, T.node, T.v19 + 1.0), SAND], [flash(RT.map((r) => r + 1.8)) * topWire, SAND]]));
  Object.assign(SV, max2([[flash(landsS) * (t > T.noAns - 0.5 && t < T.one ? 0 : 1), BLUE], [env(t, T.arrives + 0.6, T.nobody - 0.3), RED], [env(t, T.noIdea - 0.8, T.last - 0.4), RED], [memo, GREEN], [flash([T.again + 0.8]), RED], [flash(RT.map((r) => r + 0.9)) * topWire, BLUE]]));
  const svDim = Math.max(env(t, T.noAns, T.refIs - 0.4), env(t, T.timeout + 0.2, T.one - 0.2));

  const bStat: Steps = [[0, 'Idle'], [T.nobody, 'Not waiting'], [T.zero, 'Connecting'], [T.both - 0.3, 'Connected'], [T.replay + 0.6, 'Connecting'], [T.works + 1.1, 'Connected'], [T.price + 0.7, 'Connecting'], [T.refused, 'Refused'], [T.noAns + 0.2, 'Connecting'], [T.retry, 'Wait 1 s'], [T.s2, 'Wait 2 s'], [T.s4, 'Wait 4 s'], [T.timed, 'Timed out'], [T.refIs, 'Refused'], [T.timeout, 'Timed out'], [T.one + 0.3, 'Connecting'], [T.know - 0.2, 'Connected']];
  const sStat: Steps = [[0, 'Listening'], [T.opens, 'Open'], [T.cant, 'Not sure'], [T.proper, 'Listening'], [T.doesnt, 'Not sure'], [hop3, 'Connected'], [T.replay + 0.6, 'Listening'], [T.asksBack - 0.1, 'Not sure'], [T.listening - 0.2, 'Listening'], [T.works + 1.9, 'Connected'], [T.price + 0.7, 'Port closed'], [T.noAns, 'No answer'], [T.refIs - 0.3, 'Port closed'], [T.timeout + 0.2, 'No answer'], [T.one + 0.3, 'Listening'], [T.know, 'Connected']];
  const land1 = arr(S1[S1.length - 1]), land2 = arr(S2[1]), sum1 = T.msgs + 1.0, sum2 = T.msgs + 1.65, sum3 = T.rt + 1.25;   // sum*: the three messages land again in the summary
  const bMine: Steps = [[0, '?'], [T.hundred, '100']], bTheirs: Steps = [[0, '?'], [land2 - 0.1, '300'], [T.replay + 0.7, '?'], [T.works + 1.2, '400'], [T.price + 1.0, '?'], [sum2, '300']];
  // each attempt gets its own server number, as in RFC 9293 Figure 8: 300 for the old message, 400 for the real one
  const sMine: Steps = [[0, '?'], [T.i300 + 0.6, '300'], [T.replay + 0.7, '?'], [T.asksBack + 0.4, '300'], [T.drops + 0.4, '?'], [T.works, '400'], [T.price + 1.0, '300']], sTheirs: Steps = [[0, '?'], [T.arrives + 0.7, '90'], [T.proper, '?'], [land1 - 0.1, '100'], [T.replay + 0.7, '?'], [T.again + 0.7, '90'], [T.drops + 0.4, '?'], [T.real + 1.3, '100'], [T.price + 1.0, '?'], [sum1, '100']];
  const cur = (s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
  const sc = (s: string) => (s === 'Connected' ? GREEN : ['Open', 'Not waiting', 'Refused', 'Timed out', 'Port closed', 'No answer', 'Not sure'].includes(s) ? RED : SAND);
  const bTick = Math.max(k(land2, 0.4) * (1 - k(T.replay + 0.6, 0.3)), k(T.works + 1.3, 0.4) * (1 - k(T.price + 0.8, 0.3)), k(sum2 + 0.1, 0.4)), sTick = Math.max(k(hop3, 0.4) * (1 - k(T.replay + 0.6, 0.3)), k(T.works + 2.0, 0.4) * (1 - k(T.price + 0.8, 0.3)), k(sum3, 0.4));

  const Num: React.FC<{label: string; steps: Steps; tick?: number; hot: number; hc: string}> = ({label, steps, tick = 0, hot, hc}) => (
    <div style={{height: 104 * rows, opacity: Math.max(0, (rows - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
      <div style={{width: 320, height: 84, boxSizing: 'border-box', padding: '0 22px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        border: `1.5px solid color-mix(in srgb, ${hc} ${Math.round(100 * hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${hc} ${Math.round(20 * hot)}%, ${G.g5})`}}>
        <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 28, color: G.g2}}>{label}</span>
        <span style={{display: 'flex', alignItems: 'center', gap: 12}}>
          <Roll size={42} steps={steps} />
          <span style={{width: 28 * tick, height: 28, overflow: 'hidden', transform: `scale(${tick})`}}><Check size={28} color={GREEN} strokeWidth={2.6} style={{display: 'block'}} /></span>
        </span>
      </div>
    </div>);
  const side = (icon: React.ReactNode, name: React.ReactNode, place: React.ReactNode, st: Steps, mine: React.ReactNode, theirs: React.ReactNode) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}>{icon}{name}</div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}>{place}</div>
      <div style={{height: mix(96, 82, rows) * stat, opacity: Math.max(0, (stat - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14}}><Ring c={sc(cur(st))} /><Roll size={32} steps={st} color={G.g1} /></div>
      {mine}{theirs}
    </div>);

  /* ── clock and title ── */
  const ms = Math.round(X([[T.cross + 0.3, 0], [T.cross + 1.9, 28], [T.at56 + 0.4, 28], [T.at56 + 2.0, 56]]));
  const clockIn = k(T.zero + 0.1, 0.5), clockOut = k(T.count, 0.4);
  const title: Steps = [[T.announce, 'Two to announce'], [T.confirm, 'Two to confirm'], [T.four, 'Four facts'], [T.three, 'Three messages'], [T.hs + 1.6, 'Three-way handshake'], [T.replay + 0.4, 'Replay'], [T.askingBack, 'Asking back catches it'], [T.trip, 'One round trip'], [T.here56, 'One round trip = 56 ms'],
    [T.distance - 0.6, 'The delay is distance'], [T.first, 'First response bytes'], [T.keep, 'Keep it open'], [T.reuse, 'Reuse it'], [T.dflt, 'Default since Node 19'], [T.fails + 0.4, 'When it fails'], [T.refused, 'ECONNREFUSED'], [T.noAns, 'No answer'], [T.timed, 'ETIMEDOUT'], [T.answer, 'An answer'], [T.silence, 'Silence'], [T.msgs, 'Three messages'], [T.rt, 'Three messages, one round trip']];

  /* ── later requests on the open connection: fall out of the first row, without the handshake ── */
  const later = [r2, r3].flatMap((r, ri) => [1, 3, 4].map((i, j) => {
    const x = right[i] - seg[i] / 2 - (ri === 0 ? r2 : 1) * seg[0];
    const o: Obj = {x, y: ri === 0 ? rowY[1] : mix(rowY[1], rowY[2], r3), w: seg[i] - 8, h: CH, o: r > 0.004 ? 1 : 0};
    Object.assign(o, max2([[i === 3 ? 0 : trips, BLUE], [ri === 0 ? env(t, T.openC + 0.9, T.n96 + 0.8) * (i === 4 ? 1 : 0) : 0, SAND]]));
    return {o, i, j, ri, key: `${ri}-${i}`};
  }));
  const labX = bx0 - 120, totX = bx0 + barW + 110;
  const NAME = ['Request', '', 'Work', 'Response'];

  const cardOf = (m: Obj, i: number, steps: Steps, icons: [number, Icon][], key: string) => (m.o ?? 0) > 0 && <Box key={key} s={m} name={key}>
    <div style={{display: 'flex', alignItems: 'center', gap: mix(18, i === 0 ? 18 : 12, sg), opacity: i === 0 ? 1 : inner(i)}}>
      <Ic steps={icons} s={i === 0 ? 32 : mix(32, 24, sg)} />{sg > 0.5 && i > 0 ? <Glyphs text={NAME[i - 1]} at={0} size={28} /> : <Roll size={SZ} steps={steps} />}
    </div></Box>;

  return (<AbsoluteFill>
    {/* wires */}
    <HWire x0={bl} x1={sl} y={PY} draw={direct} flow={FL} />
    {lane(M1, dL[0], leftSigs([...S1, ...S1b]), [...rightSigs([...S1, ...S1b]), ...S1out], 1, false, F1)}
    {lane(M2, dL[1], leftSigs(S2), [...rightSigs(S2), ...S2out], 2, true, t > T.noAns && t < T.one ? FL : -FL)}
    {lane(MX, dL[2], [], [], 3, true)}
    {lane(M3, dL[3], leftSigs(S3), rightSigs(S3), 4)}
    {lane(M4, dL[4], leftSigs(S4), rightSigs(S4), 5)}
    <HWire x0={bl} x1={sl} y={PY} draw={topWire} sigs={topSigs} thick={thick} flow={FL} />

    {/* later requests, under the first row */}
    {[...later].reverse().map(({o, i, ri, key}) => (o.o ?? 0) > 0 && <Box key={key} s={o} name={key}>
      <div style={{display: 'flex', alignItems: 'center', gap: 12, opacity: Math.min(1, Math.max(0, ((ri === 0 ? r2 : r3) - 0.6) / 0.35))}}>
        {i === 1 ? <Package size={24} color={G.g1} strokeWidth={1.7} /> : i === 3 ? <Cpu size={24} color={G.g1} strokeWidth={1.7} /> : <Zap size={24} color={G.g1} strokeWidth={1.7} />}<Glyphs text={NAME[i - 1]} at={0} size={28} />
      </div></Box>)}

    {/* messages: a later one slides out from under the earlier one */}
    {cardOf(M4, 4, L4, I4, 'M4')}
    {cardOf(M3, 3, L3, I3, 'M3')}
    {(MX.o ?? 0) > 0 && sg < 0.5 && <Box s={MX} name="MX"><div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: inner(2)}}><Hash size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Start 300" at={0} size={SZ} /></div></Box>}
    {cardOf(M2, 1, L2, I2, 'M2')}
    {(M1.o ?? 0) > 0 && <Box s={M1} name="M1"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, Math.max(0, (born - 0.9) / 0.1))}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, height: 50}}><Ic steps={I1} s={32} /><Roll size={SZ} steps={L1} /></div>
      <div style={{height: 96 * cells, opacity: Math.max(0, (cells - 0.8) / 0.2), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 8}}>
        {cells > 0.01 && Array.from({length: 8}, (_, i) => { const on = Math.max(env(t, T.num + 0.2 + i * 0.16, T.num + 0.5 + i * 0.16), i === 0 ? env(t, T.starts, T.starts + 0.8) : 0);
          return <div key={i} style={{width: 50, height: 56, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: MONO, fontSize: 28, color: G.g1,
            border: `1.5px solid color-mix(in srgb, ${BLUE} ${Math.round(100 * on)}%, ${G.g4})`, background: `color-mix(in srgb, ${BLUE} ${Math.round(30 * on)}%, ${G.g5})`}}>{i + 1}</div>; })}
      </div>
    </div></Box>}

    {/* the two sides */}
    <Box s={BR} name="BR">{side(<Ic steps={[[0, Globe], [T.node, Server], [T.fails, Globe]]} s={38} />,
      t < T.node - 0.5 ? <Glyphs text="Browser" at={T.browser + 0.1} size={40} /> : <Roll size={40} steps={[[0, 'Browser'], [T.node, 'Node client'], [T.fails, 'Browser']]} />,
      <Glyphs text="New York" at={T.ny} size={28} color={G.g2} weight={500} />, bStat,
      <Num label="Mine" steps={bMine} tick={bTick} hot={Math.max(env(t, T.hundred, T.hundred + 1.2), env(t, T.starting, T.n91 + 0.4), env(t, T.where, END - 0.6), memo * 0.7)} hc={BLUE} />,
      <Num label="Theirs" steps={bTheirs} hot={Math.max(env(t, T.other, T.starts + 1.0), env(t, land2 - 0.1, land2 + 1.2), env(t, T.where + 0.3, END - 0.6), memo * 0.7)} hc={SAND} />)}</Box>
    <Box s={SV} name="SV" dim={svDim}>{side(<Server size={36} color={G.g1} strokeWidth={1.7} />, <Glyphs text="API server" at={T.api + 0.1} size={40} />,
      <Glyphs text="London" at={T.london} size={28} color={G.g2} weight={500} />, sStat,
      <Num label="Mine" steps={sMine} tick={sTick} hot={Math.max(env(t, T.i300 + 0.6, T.i300 + 1.8), env(t, T.works, T.works + 1.4), env(t, T.its300 - 0.6, T.last), env(t, T.where, END - 0.6), memo * 0.7)} hc={t > T.doesnt && t < T.last + 0.6 ? RED : SAND} />,
      <Num label="Theirs" steps={sTheirs} hot={Math.max(env(t, T.other, T.starts + 1.0), env(t, T.arrives + 0.7, T.end1 + 1.0), env(t, land1 - 0.1, land1 + 1.2), env(t, T.again + 0.7, T.asksBack + 0.6), env(t, T.where + 0.3, END - 0.6), memo * 0.7)} hc={cur(sTheirs) === '90' ? RED : BLUE} />)}</Box>

    {/* row names and totals */}
    {[0, 1, 2].map((r) => { const inn = [T.newC, T.already, T.later + 0.3][r], out = T.fails - 0.8 + (2 - r) * 0.1; if (t < inn - 0.1 || t > out + 1) return null;
      const st: Steps = r === 0 ? [[0, 'New'], [T.reuse, '1st']] : r === 1 ? [[0, 'Open'], [T.reuse + 0.1, '2nd']] : [[0, '3rd']];
      const gone = k(out, 0.4), tIn = [T.n152 - 0.1, T.n96 - 0.1, T.later + 0.7][r];
      return <React.Fragment key={r}>
        <div style={{position: 'absolute', left: labX - 100, width: 200, top: rowY[r] - 20, textAlign: 'center', transform: `translateY(${-18 * gone}px)`, filter: `blur(${6 * gone}px)`, opacity: k(inn, 0.4) * (1 - gone)}}><Roll size={38} steps={st} color={G.g2} /></div>
        <div style={{position: 'absolute', left: (r === 0 ? totX : totX - seg[0]) - 100, width: 200, top: rowY[r] - 28, textAlign: 'center'}}><Glyphs text={r === 0 ? '152 ms' : '96 ms'} at={tIn} out={out} size={42} color={r === 0 ? D.text : SAND} /></div>
      </React.Fragment>; })}
    {/* how long each part takes */}
    {[{i: 0, n: '56 ms', x: T.here56}, {i: 1, n: '28 ms', x: T.say + 0.9}, {i: 3, n: '40 ms', x: T.n40}, {i: 4, n: '28 ms', x: T.first + 0.5}].map(({i, n, x}) => t > x - 0.1 && t < T.fails + 0.6 &&
      <div key={i} style={{position: 'absolute', left: right[i] - seg[i] / 2 - 80, width: 160, top: rowY[0] - CH / 2 - 46, textAlign: 'center'}}><Glyphs text={n} at={x} out={T.fails - 0.6 + i * 0.05} size={30} mono weight={500} color={G.g2} /></div>)}

    {/* clock of the exchange, then the title */}
    {t > T.zero && clockOut < 1 && <div style={{position: 'absolute', left: 0, width: W, top: 96, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: clockIn * (1 - clockOut), transform: `translateY(${(1 - clockIn) * 14 - clockOut * 18}px)`, filter: `blur(${(1 - clockIn) * 6 + clockOut * 6}px)`}}>
      <Clock size={44} color={SAND} strokeWidth={1.7} /><span style={{fontFamily: MONO, fontSize: 60, lineHeight: 1, color: D.text, whiteSpace: 'pre'}}>{`${String(ms).padStart(2, ' ')} ms`}</span></div>}
    <div style={{position: 'absolute', left: 0, width: W, top: 100, textAlign: 'center', opacity: k(T.announce, 0.3)}}><Roll size={54} steps={title} colorAt={[T.rt, SAND]} /></div>

    <Reveal at={T.hs} dur={1.3} term="Three-way handshake" def="both sides agree before any data moves" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: [...revealCues(T.hs)] as Cue[]}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'The TCP handshake', 'Why a connection takes three messages');
