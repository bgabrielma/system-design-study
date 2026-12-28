/**
 * The TLS handshake (narrator am_michael, ~5:11). One continuous scene:
 *   Browser and API server sit on the two sides the whole video and hold what each one keeps: secret, keys, checks, private key.
 *   One centre card: TCP → order → Wi-Fi / provider / router → attacker, whose rows are what the attacker can see or do → lane 1 → TCP bar → attacker
 *   Paint: base + secret = mix; mixes cross in the open; mix + own secret = the same colour on both sides
 *   Certificate slides out of the server, its chain grows above it, then folds into the attacker (a copy); the signature slides out of the server
 *   The five messages in order, one lane each → latency bars (208 ms / 96 ms) → the attack again → fresh key, certificate, signature
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AtSign, Building2, Calendar, Check, Clock, Cpu, Eye, FileBadge, Globe, Hash, KeyRound, Link2, Lock, LockOpen, Mail, Package, Palette, PenLine, Router, Server, ShieldCheck, Wifi, X as XIcon, Zap} from 'lucide-react';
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

/* paint: the colours of one connection, then of the next one */
const BASE = '#E6D27A';
const P1 = {b: '#5B8DEF', s: '#E07BB0', mb: '#79B77F', ms: '#E8985A', key: '#A57BD6'};
const P2 = {b: '#45BDB0', s: '#B58CF0', mb: '#B4D56C', ms: '#DB9C98', key: '#5CC0DE'};
const EVIL = '#B23A3A';

/* every time comes from speech */
const T = {
  browser: at('browser is in'), ny: at('New York'), api: at('The API is'), london: at('London'), conn: at('And the TCP'), open: at('open.', a.a1),
  tcp: at('TCP made'), priv: at("didn't make it"), order: at('The order still'), wifi: at("coffee shop's"), prov: at('a provider'), rout: at('a router'),
  atk: at('An attacker on'), read: at('read the order', a.a4), change: at('change it.', a.a5), hundred: at('a hundred'), first: at('answer first', a.a6), pretend: at('pretend to be', a.a6), three: at('Three problems'), fix: at("Let's fix"),
  reading: at('Start with reading'), lock: at('Just lock'), withKey: at('with a key', a.b1), both: at('both sides need'), met: at('never met'), sends: at('sends the key'), crosses: at('crosses the same'), copies: at('simply copies'), agree: at('agree on a key', a.b4), without: at('without ever sending'),
  paint: at('Think of mixing'), picks: at('picks a secret'), secB: at('secret color'), secS: at('picks its own'), base: at('base color'), pub: at('is public', a.c4), stirs: at('stirs its secret'), mix: at('sends only the'),
  sees: at('sees both mixes'), unmix: at("But paint doesn't"), adds: at('adds its own'), received: at('it received'), ingr: at('Same three'), final: at('Same final'), never: at('was never sent'),
  dh: at('Diffie-Hellman'), shared: at('a shared secret'), turn: at('turn it into'), next: at('The next connection'), news: at('new secrets'), newk: at('new keys'), eph: at('ephemeral'),
  locked: at('travels locked'), noise: at('only noise'), byte: at('change a single'), notices: at('server notices'), closes: at('closes the'), two: at('Two problems'), whom: at('But the browser shares'), whom2: at('whom'),
  too: at('can mix paint'), own: at('with a mix of'), enc: at('perfectly encrypted'), straight: at('goes straight'),
  prove: at('So the server has'), shows: at('it shows a'), cert: at('A certificate ties'), name: at('a name', a.e2), pk: at('a public key', a.e2), partner: at('has a partner'), sk: at('the private key', a.e3), why: at('Why believe'), ca: at('an authority signed'), root: at('a root signed'),
  ends: at('The root is'), trusts: at('already trusts'), checks: at('checks three things'), nameQ: at('The name:'), asked: at('I asked'), dates: at('The dates:'), today: at('today?'), chain: at('the chain:'), lead: at('lead up'), rootQ: at('a root I'),
  pass: at('All three pass'), notYet: at('Not yet'), pubCert: at('A certificate is public'), copy: at('an exact copy'), rName: at('Right name'), rDates: at('Right dates'), rChain: at('Right chain'), wrong: at('Wrong server'),
  whose: at('whose key it is'), who: at('who is talking'), missing: at('is missing one'), skMiss: at('the private key', a.f5), signs: at('signs the whole'), mixesInc: at('both mixes included'), withSk: at('with that private'),
  checksSig: at('checks the signature'), withPk: at('with the public key'), match: at('If it matches'), holds: at('holds the private key', a.f8), cant: at("can't make"), oldOne: at('an old one'), different: at('different mixes'),
  tls: at('the TLS handshake'), inOrder: at('Here it is in order'), v13: at('version 1.3.'), at56: at('At 56'), ch: at('a Client Hello'), chMix: at('its mix', a.g3), answers: at('The server answers'), sh: at('a Server Hello'), here: at('From here on'), every: at('everything is encrypted'),
  even: at('Even the certificate'), behind: at('It comes right'), already: at('already locked'), sig: at('with the signature.', a.g5), at112: at('At 112'), them: at('checks them'), fin: at('sends Finished'), goes: at('The order goes'), rbehind: at('right behind it', a.g6),
  mistake: at('a classic'), skNot: at('The private key does'), theOrder: at('the order', a.g7), only: at('It only signs'), lockedK: at('is locked with'), fresh: at('the fresh keys'), leaks: at('leaks next'), stays: at("today's traffic"),
  price: at('The price is'), trip: at('one more round'), tcp56: at('56 milliseconds for'), tls56: at('56 more'), then: at('Then the order'), usual: at('its usual'), bytes: at('The first bytes'), n208: at('208'), openC: at('On an open'), n96: at('96.', a.h3), pay: at('You pay'), once: at('once.', a.h3),
  replay: at('Now replay'), rRead: at('Read the order?', a.i2), rNoise: at('Noise.', a.i2), rChange: at('Change it?', a.i2), rNoticed: at('Noticed.'), rPret: at('Pretend to be', a.i2), rNoSig: at('No signature,'), walks: at('walks away'),
  one: at('In one sentence'), fFresh: at('a fresh key'), fOpen: at('in the open'), fCert: at('check the certificate'), fProve: at('make the server'), fSk: at('the private key', a.j2),
};

/* ── local pieces ── */
/** Horizontal wire with signals of any duration (fill → drain into the destination). */
type HSig = {at: number; d: number; c: string; back?: boolean};
const HWire: React.FC<{x0: number; x1: number; y: number; draw: number; fromRight?: boolean; sigs?: HSig[]; flow?: number}> = ({x0, x1, y, draw, fromRight, sigs = [], flow}) => {
  const t = useT();
  if (draw < 0.005 || x1 - x0 < 2) return null;
  const P = (f: number) => mix(x0, x1, f);
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={fromRight ? P(1 - draw) : x0} y1={y} x2={fromRight ? x1 : P(draw)} y2={y} stroke={G.g4} strokeWidth={2} />
    {flow !== undefined && draw > 0.98 && <line x1={x0} y1={y} x2={x1} y2={y} stroke={G.g3} strokeWidth={3} strokeDasharray="46 74" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const h = ease(Math.min(1, Math.max(0, (t - g.at) / g.d))), tl = ease(Math.min(1, Math.max(0, (t - g.at - g.d * 0.65) / (g.d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= 0.999) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h];
      return <line key={i} x1={P(f0)} y1={y} x2={P(f1)} y2={y} stroke={g.c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>;
};
/** Short vertical wire, with one kind of signal: up = checking, down = signing. */
const VWire: React.FC<{x: number; y0: number; y1: number; draw: number; sigs: {at: number; c: string; up?: boolean}[]}> = ({x, y0, y1, draw, sigs}) => {
  const t = useT();
  if (draw < 0.005 || y1 - y0 < 2) return null;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={x} y1={y1} x2={x} y2={mix(y1, y0, draw)} stroke={G.g4} strokeWidth={2} />
    {draw > 0.98 && <line x1={x} y1={y0} x2={x} y2={y1} stroke={G.g3} strokeWidth={3} strokeDasharray="14 22" strokeDashoffset={-36 * t} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const h = ease(Math.min(1, Math.max(0, (t - g.at) / 0.4))), tl = ease(Math.min(1, Math.max(0, (t - g.at - 0.3) / 0.4)));
      if (h <= 0.001 || tl >= 0.999) return null;
      const [f0, f1] = g.up ? [1 - h, 1 - tl] : [tl, h];
      return <line key={i} x1={x} y1={mix(y0, y1, f0)} x2={x} y2={mix(y0, y1, f1)} stroke={g.c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>;
};
/** One message through the centre card: first wire, the card, second wire. */
type Send = {at: number; c: string; c2?: string; back?: boolean; d1?: number; d2?: number; hold?: number; half?: boolean; second?: number};
const d1 = (s: Send) => s.d1 ?? 0.5, t2 = (s: Send) => s.second ?? s.at + d1(s) + (s.hold ?? 0.1), arr = (s: Send) => t2(s) + (s.d2 ?? 0.5);
const leftSigs = (ss: Send[]): HSig[] => ss.filter((s) => !(s.back && s.half)).map((s) => (s.back ? {at: t2(s), d: s.d2 ?? 0.5, c: s.c2 ?? s.c, back: true} : {at: s.at, d: d1(s), c: s.c}));
const rightSigs = (ss: Send[]): HSig[] => ss.filter((s) => s.back || !s.half).map((s) => (s.back ? {at: s.at, d: d1(s), c: s.c, back: true} : {at: t2(s), d: s.d2 ?? 0.5, c: s.c2 ?? s.c}));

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
const blend = (c1: string, c2: string, p: number) => (p <= 0.001 ? c1 : p >= 0.999 ? c2 : `color-mix(in srgb, ${c2} ${Math.round(100 * p)}%, ${c1})`);
/** Drops of paint in one slot: each has a place, a colour and a size. */
type Drop = {x: number; c: string; s?: number};
const Drops: React.FC<{d: Drop[]; w?: number}> = ({d, w = 132}) => <span style={{position: 'relative', width: w, height: 40, flexShrink: 0}}>
  {d.map((q, i) => (q.s ?? 1) > 0.02 && <span key={i} style={{position: 'absolute', left: w / 2 + q.x - 18, top: 2, width: 36, height: 36, borderRadius: 18, background: q.c, transform: `scale(${q.s ?? 1})`}} />)}</span>;
/** Ring while it is being checked, then a tick (or a cross). */
const Mark: React.FC<{ok: number; bad?: number}> = ({ok, bad = 0}) => { const v = Math.max(ok, bad); return <span style={{position: 'relative', width: 32, height: 32, flexShrink: 0}}>
  <span style={{position: 'absolute', inset: 0, transform: `scale(${1 - v})`}}><Ring c={SAND} /></span>
  <span style={{position: 'absolute', inset: 0, transform: `scale(${v})`}}>{bad > ok ? <XIcon size={32} color={RED} strokeWidth={2.4} style={{display: 'block'}} /> : <Check size={32} color={GREEN} strokeWidth={2.4} style={{display: 'block'}} />}</span></span>; };

/** Width of a card whose label rolls: always fits the old and the new text, widens before the roll, narrows after. */
const labelW = (t: number, steps: Steps, size: number) => {
  let w = 0;
  steps.forEach(([ti, s], i) => {
    const next = steps[i + 1]?.[0] ?? 1e9;
    const up = i === 0 ? 1 : ease(Math.min(1, Math.max(0, (t - ti + 0.35) / 0.35)));
    const down = ease(Math.min(1, Math.max(0, (t - next - 0.4 - s.length * 0.03) / 0.35)));
    w = Math.max(w, mix(60, measure(s, size), up * (1 - down)));
  });
  return w;
};

/* ── labels ── */
const L0: Steps = [[0, 'TCP'], [T.order, 'Order 42'], [T.wifi, 'Wi-Fi'], [T.prov, 'Provider'], [T.rout, 'Router'], [T.atk, 'Attacker'], [T.at56 - 0.3, 'TCP'], [T.ch - 0.1, 'Client Hello'], [T.price + 0.5, 'TCP'], [T.replay + 0.7, 'Attacker'], [a.j2, 'Fresh key']];
const I0: [number, Icon][] = [[0, Hash], [T.order, Package], [T.wifi, Wifi], [T.prov, Building2], [T.rout, Router], [T.atk, Eye], [T.at56 - 0.3, Hash], [T.ch - 0.1, Mail], [T.price + 0.5, Hash], [T.replay + 0.7, Eye], [a.j2, KeyRound]];
const LL: Steps[] = [
  [[0, 'Server Hello'], [T.price + 0.5, 'TLS'], [T.replay + 1.5, 'Certificate']],
  [[0, 'Certificate · Signature'], [T.price + 1.2, 'Request'], [T.replay + 1.5, 'Signature']],
  [[0, 'Finished'], [T.price + 1.2, 'Work']],
  [[0, 'POST /orders'], [T.price + 1.2, 'Response']],
];
const LI: [number, Icon][][] = [
  [[0, Mail], [T.price + 0.5, Lock], [T.replay + 1.5, FileBadge]],
  [[0, Lock], [T.price + 1.2, Package], [T.replay + 1.5, PenLine]],
  [[0, Lock], [T.price + 1.2, Cpu]],
  [[0, Lock], [T.price + 1.2, Zap]],
];

/* ── messages ── */
const S0: Send[] = [
  {at: T.tcp + 0.6, c: BLUE}, {at: T.priv, c: SAND, back: true},
  {at: T.order + 0.3, c: BLUE}, {at: T.wifi + 0.2, c: BLUE}, {at: T.prov + 0.1, c: BLUE}, {at: T.rout + 0.2, c: BLUE},
  {at: T.read - 0.4, c: BLUE}, {at: T.change - 0.1, c: BLUE, c2: RED, second: T.hundred}, {at: T.first - 0.5, c: BLUE, half: true},
  {at: T.lock + 0.2, c: BLUE}, {at: T.sends, c: BLUE, second: T.crosses},
  {at: T.mix - 0.1, c: P1.mb, second: T.sees}, {at: T.mix + 0.1, c: P1.ms, back: true, second: T.sees + 0.2},
  {at: T.locked - 0.3, c: BLUE}, {at: T.noise - 0.2, c: BLUE}, {at: T.byte - 0.2, c: BLUE, c2: RED, hold: 0.3},
  {at: T.enc - 0.2, c: BLUE, half: true}, {at: T.straight, c: BLUE, half: true},
  {at: T.inOrder + 0.8, c: BLUE}, {at: T.v13 + 0.2, c: SAND, back: true}, {at: T.at56 + 0.3, c: BLUE},
  {at: T.dh, c: P1.mb}, {at: T.dh + 0.5, c: P1.ms, back: true}, {at: T.news + 0.6, c: P2.mb}, {at: T.news + 1.0, c: P2.ms, back: true},
  {at: T.ch + 0.1, c: BLUE, d1: 0.8, d2: 1.0},
  {at: T.rRead, c: BLUE}, {at: T.rChange - 0.1, c: BLUE, c2: RED},
  {at: T.fFresh, c: P2.mb}, {at: T.fFresh + 0.5, c: P2.ms, back: true},
];
/* what the attacker sends to the browser by itself */
const OUT: HSig[] = [{at: T.pretend, d: 0.6, c: RED, back: true}, {at: T.own - 0.1, d: 0.7, c: RED, back: true}, {at: T.copy, d: 0.8, c: RED, back: true}, {at: T.wrong, d: 0.6, c: RED, back: true}, {at: T.who, d: 0.6, c: RED, back: true}, {at: T.missing + 0.3, d: 0.6, c: RED, back: true}, {at: T.cant, d: 0.6, c: RED, back: true}, {at: T.rPret + 0.2, d: 0.7, c: RED, back: true}];
const S1: Send[] = [{at: T.sh - 0.1, c: SAND, back: true, d1: 0.6, d2: 0.8}, {at: T.fCert + 0.1, c: SAND, back: true}];
const S2: Send[] = [{at: T.behind, c: SAND, back: true, d1: 0.6, second: T.already, d2: 1.2}, {at: T.sig + 0.2, c: SAND, back: true}, {at: T.fProve + 0.2, c: SAND, back: true}];
const S3: Send[] = [{at: T.fin + 0.1, c: BLUE}];
const S4: Send[] = [{at: T.goes + 0.3, c: BLUE}, {at: T.lockedK, c: P2.key}, {at: T.stays, c: P2.key}];
const CERTS: Send[] = [{at: T.shows + 0.6, c: SAND, back: true}, {at: T.pk + 0.3, c: SAND, back: true}, {at: T.nameQ - 0.1, c: SAND, back: true}, {at: T.dates - 0.1, c: SAND, back: true}, {at: T.lead, c: SAND, back: true}];
const SIGS: Send[] = [{at: T.withSk, c: SAND, back: true, second: T.checksSig - 0.2}, {at: T.withPk, c: SAND, back: true}, {at: T.match + 0.8, c: SAND, back: true}];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  /** presence over intervals: slides out at t0, slides back at t1 */
  const pres = (iv: [number, number][], up = 0.55, down = 0.45) => Math.max(0, ...iv.map(([t0, t1]) => X([[t0, 0], [t0 + up, 1]]) * (1 - X([[t1, 0], [t1 + down, 1]]))));
  const wired = (iv: [number, number][]) => pres(iv, 0.4, 0.3);
  const max2 = (l: [number, string][]) => { let h = 0, c = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
  const cur = (s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
  const E = END + 9;

  /* ── lanes and bars ── */
  const sg = X([[T.price, 0], [T.price + 1.0, 1], [T.replay + 0.2, 1], [T.replay + 1.1, 0]]);
  const PL = [1, pres([[T.answers - 0.1, T.price + 1.2], [T.fCert - 0.5, E]]), pres([[T.even, T.price - 0.1], [T.fProve - 0.5, E]]), pres([[T.fin - 0.5, T.price - 0.25]]), pres([[T.goes - 0.1, T.price - 0.4]])];
  const tot = PL.reduce((s, x) => s + x, 0), SP = 138, CH = 78;
  const cum = PL.map((_, i) => PL.slice(0, i + 1).reduce((s, x) => s + x, 0));
  const laneY = cum.map((c) => 555 + SP * (c - 1 - (tot - 1) / 2));
  const MS = 6.5, seg = [56, 56, 28, 40, 28].map((x) => x * MS);
  const q1 = X([[T.replay - 0.2, 1], [T.replay + 0.25, 0]]), q2 = X([[T.then, 0], [T.then + 0.6, 1], [T.replay - 0.3, 1], [T.replay + 0.15, 0]]), q3 = X([[T.usual - 0.2, 0], [T.usual + 0.4, 1], [T.replay - 0.4, 1], [T.replay + 0.05, 0]]), q4 = X([[T.bytes - 0.1, 0], [T.bytes + 0.5, 1], [T.replay - 0.5, 1], [T.replay - 0.05, 0]]);
  const Q = [1, q1, q2, q3, q4];
  const barW = seg.reduce((s, w, i) => s + w * Q[i], 0), bx0 = 960 - barW / 2;
  const right = seg.map((_, i) => bx0 + seg.slice(0, i + 1).reduce((s, w, j) => s + w * Q[j], 0));
  const r2 = X([[T.openC, 0], [T.openC + 0.9, 1], [T.replay - 1.0, 1], [T.replay - 0.4, 0]]);
  const rowY = [668 - 85 * r2, 668 + 85 * r2];

  /* ── what each row is worth: presence of every row in the three panels ── */
  const RH = 82;
  const kOld = pres([[T.withKey - 0.4, T.agree + 0.3]]), kOldS = pres([[T.both - 0.1, T.agree + 0.4]]);
  const secB = pres([[T.picks - 0.1, T.locked - 0.5]]), secS = pres([[T.secS - 0.1, T.locked - 0.5]]), mixR = pres([[T.base - 0.2, T.locked - 0.6]]), keyB = pres([[T.adds - 0.4, T.tls - 0.15], [T.here, T.price - 0.3], [T.replay + 0.9, E]]), keyS = pres([[T.adds - 0.4, T.tls - 0.15], [T.answers + 0.3, T.price - 0.3], [T.replay + 0.9, E]]);
  const rootR = pres([[T.trusts - 0.1, T.pass - 0.2]]), nameR = pres([[T.nameQ - 0.4, T.tls - 0.1]]), dateR = pres([[T.dates - 0.4, T.tls - 0.2]]), chainR = pres([[T.chain - 0.4, T.tls - 0.3]]);
  const sigR = pres([[T.checksSig - 0.5, T.tls - 0.35], [T.at112 - 0.1, T.price - 0.2], [T.fProve - 0.4, E]]), certR = pres([[T.at112 - 0.2, T.price - 0.25], [T.fCert - 0.4, E]]);
  const sCert = pres([[T.shows, T.tls]]), skR = pres([[T.sk - 0.5, T.price - 0.2], [T.fProve, E]]);
  const mOrder = pres([[T.read - 0.5, T.paint - 0.3], [T.locked - 0.3, T.prove - 0.2]]), mRead = pres([[T.read, T.withKey - 0.5], [T.locked, T.too - 0.3], [T.replay + 1.1, T.one]]), mChange = pres([[T.change - 0.2, T.withKey - 0.6], [T.byte - 0.3, T.too - 0.2], [T.replay + 1.2, T.one + 0.05]]), mPret = pres([[T.pretend - 0.4, T.withKey - 0.7], [T.whom - 0.2, T.too - 0.1], [T.replay + 1.3, T.one + 0.1]]);
  const mKeyOld = pres([[T.crosses, T.agree + 0.5]]), mBase = pres([[T.pub - 0.4, T.locked - 0.7]]), mMb = pres([[T.mix + 0.1, T.locked - 0.65]]), mMs = pres([[T.mix + 0.3, T.locked - 0.6]]);
  const mMix = pres([[T.too - 0.12, T.prove - 0.3]]), mKey = pres([[T.own + 0.9, T.prove - 0.4]]);
  const mCert = pres([[T.pubCert + 0.7, T.tls - 0.1]]), mSk = pres([[T.missing - 0.2, T.tls - 0.2]]), mSig = pres([[T.cant - 0.4, T.tls - 0.3]]);

  /* ── the two sides ── */
  const PW = 400, PY = mix(555, 304, sg), inBR = k(T.browser, 0.6), inSV = k(T.api, 0.6);
  const stat = pres([[T.conn - 0.3, T.price - 0.3], [T.replay + 0.9, E]], 0.7, 0.5);
  const lanesH = ((tot - 1) * SP + CH + 36 * Math.min(1, tot - 1)) * (1 - sg);
  const side = (rows: number, inn: number) => Math.max(148 + 56 * stat + RH * rows, lanesH) * mix(0.7, 1, inn);
  const bRows = kOld + secB + mixR + keyB + rootR + nameR + dateR + chainR + certR + sigR, sRows = kOldS + secS + mixR + keyS + sCert + skR;
  const BR: Obj = {x: mix(960, 340, X([[T.api - 0.6, 0], [T.api + 0.1, 1]])), y: PY, w: PW * mix(0.7, 1, inBR), h: side(bRows, inBR), o: inBR};
  const SV: Obj = {x: 1580, y: PY, w: PW * mix(0.7, 1, inSV), h: side(sRows, inSV), o: inSV};
  const bl = BR.x + BR.w / 2, sl = SV.x - SV.w / 2;

  /* ── centre card ── */
  const SZ = 34, pad = 2 * 40 + 32 + 18, DOT = 52;
  const dot0 = pres([[T.chMix - 0.6, T.price], [T.fFresh + 0.2, E]]), dot1 = pres([[T.sh + 0.9, T.price]]);
  const born = X([[T.tcp - 0.2, 0], [T.tcp + 0.4, 1]]);
  const mRows = mOrder + mRead + mChange + mPret + mKeyOld + mBase + mMb + mMs + mMix + mKey + mCert + mSk + mSig;
  const down = X([[T.prove - 0.1, 0], [T.prove + 0.7, 1], [T.pubCert, 1], [T.pubCert + 0.9, 0]]);                  // parked under the certificate
  const low = X([[T.signs - 0.9, 0], [T.signs - 0.1, 1], [T.tls - 0.1, 1], [T.tls + 0.8, 0]]);                      // makes room for the signature
  const lab = [L0, ...LL].map((l, i) => pad + labelW(t, l, SZ) + DOT * (i === 0 ? dot0 : i === 1 ? dot1 : 0));
  const wide = Math.min(1, mRows), PM = 470;
  const M0: Obj = {x: mix(960, right[0] - seg[0] / 2, sg), y: mix(laneY[0] + 345 * down + 170 * low, rowY[0], sg), w: mix(mix(lab[0], PM, wide) * born, seg[0] - 8, sg), h: (CH + RH * mRows + 14 * wide) * mix(0.6, 1, born), o: born > 0.02 ? 1 : 0};

  /* ── the other lanes: lane geometry → bar geometry, always the same element ── */
  const card = (i: number): Obj => {
    const parent = Math.min(...[0, 1, 2, 3].filter((j) => j < i && (j === 0 || PL[j] > 0.5)).map((j) => (j === 0 ? M0.w : lab[j]))) - 8;
    const lw = mix(Math.min(parent, lab[i]), lab[i], Math.min(1, PL[i] / 0.65)), vis = sg < 0.5 ? PL[i] : Q[i];
    return {x: mix(960, right[i] - seg[i] / 2, sg), y: mix(laneY[i], rowY[0], sg), w: mix(lw, seg[i] - 8, sg), h: CH - 4 * (1 - (sg < 0.5 ? PL[i] : Q[i])), o: vis > 0.004 ? 1 : 0};
  };
  const MM = [M0, card(1), card(2), card(3), card(4)];
  const inner = (i: number) => { const p = sg < 0.5 ? PL[i] : Q[i]; return Math.min(1, Math.max(0, (p - 0.72) / 0.26)); };

  /* ── certificate and its chain ── */
  const cx = X([[T.shows - 0.5, 0], [T.shows + 0.4, 1]]), cBack = X([[T.pubCert + 0.2, 0], [T.pubCert + 1.0, 1]]);
  const cName = pres([[T.name - 0.2, T.pubCert - 0.1]]), cKey = pres([[T.pk - 0.2, T.pubCert - 0.05]]), cDate = pres([[T.dates - 0.5, T.pubCert]]);
  const cRows = cName + cKey + cDate, up = X([[T.why, 0], [T.why + 0.8, 1]]);
  const CE: Obj = {x: mix(1580, 960, cx), y: mix(mix(555, 615, up), M0.y, cBack), w: mix(380, PM, Math.min(1, cRows)) * mix(1, 0.9, cBack), h: CH + 6 + RH * cRows + 14 * Math.min(1, cRows) - 12 * cBack, o: cx > 0.01 && cBack < 0.999 ? 1 : 0};
  const pCA = pres([[T.ca - 0.4, T.notYet]], 0.6, 0.5), pRO = pres([[T.root - 0.4, T.notYet - 0.35]], 0.6, 0.5);
  const CA: Obj = {x: 960, y: mix(CE.y, 330, pCA), w: pad + measure('Authority', SZ), h: CH, o: pCA > 0.01 ? 1 : 0};
  const RO: Obj = {x: 960, y: mix(CA.y, 186, pRO), w: pad + measure('Root', SZ), h: CH - 2, o: pRO > 0.01 ? 1 : 0};
  Object.assign(CE, max2([[env(t, T.shows + 0.2, T.cert - 0.2), SAND], [env(t, T.why, T.ca), SAND], [env(t, T.ca + 0.3, T.root - 0.2), GREEN]]));
  Object.assign(CA, max2([[env(t, T.ca, T.root - 0.1), SAND], [env(t, T.root + 0.6, T.ends), GREEN], [env(t, T.lead + 0.2, T.rootQ), SAND]]));
  Object.assign(RO, max2([[env(t, T.root, T.trusts + 1.8), SAND], [env(t, T.rootQ, T.pass + 0.4), GREEN]]));

  /* ── signature ── */
  const gx = X([[T.signs, 0], [T.signs + 0.8, 1]]), gBack = X([[T.tls, 0], [T.tls + 0.7, 1]]), gRow = pres([[T.mixesInc - 0.6, T.tls - 0.2]]);
  const SG: Obj = {x: mix(1580, 960, gx), y: mix(mix(500, 360, gx), M0.y, gBack), w: mix(330, 440, gRow), h: CH + RH * gRow + 14 * gRow, o: gx > 0.01 && gBack < 0.999 ? 1 : 0};
  const old = X([[T.oldOne - 0.1, 0], [T.oldOne + 0.5, 1]]);
  Object.assign(SG, max2([[env(t, T.signs + 0.4, T.mixesInc), SAND], [env(t, T.withSk, T.checksSig), SAND], [env(t, T.match, T.holds + 1.4), GREEN], [env(t, T.oldOne, T.tls - 0.2), RED]]));

  /* ── colours of the paint ── */
  const nx = X([[T.news, 0], [T.news + 0.7, 1]]), nk = X([[T.newk, 0], [T.newk + 0.7, 1]]);
  const cB = blend(P1.b, P2.b, nx), cS = blend(P1.s, P2.s, nx), cMb = blend(P1.mb, P2.mb, nx), cMs = blend(P1.ms, P2.ms, nx);
  const fooled = Math.max(pres([[T.own + 0.5, T.prove]]), pres([[T.copy + 0.8, T.signs - 0.9]]));
  const KEYC = blend(P1.key, P2.key, nk), KEYB = fooled > 0.001 ? blend(P2.key, EVIL, fooled) : KEYC;
  const inBase = X([[T.base, 0], [T.base + 0.4, 1]]), inSec = X([[T.stirs, 0], [T.stirs + 0.4, 1]]), mg = X([[T.stirs + 0.5, 0], [T.stirs + 1.3, 1]]);
  const mixDrops = (sec: string, res: string): Drop[] => [{x: mix(4, 48, mg), c: blend(BASE, res, mg), s: inBase}, {x: 48, c: blend(sec, res, mg), s: inSec}];
  const g1 = X([[T.adds, 0], [T.adds + 0.5, 1]]), g0 = X([[T.adds - 0.1, 0], [T.adds + 0.3, 1]]), sp3 = X([[T.ingr, 0], [T.ingr + 0.6, 1]]), fin = X([[T.final, 0], [T.final + 0.8, 1]]);
  const keyDrops = (theirs: string, their2: string, mine: string, res: string): Drop[] => [
    {x: mix(mix(4, -40, sp3), 48, fin), c: blend(blend(theirs, BASE, sp3), res, fin), s: g0}, {x: mix(4, 48, fin), c: blend(blend(theirs, their2, sp3), res, fin), s: g0}, {x: 48, c: blend(mine, res, fin), s: g1}];
  const shake = env(t, T.unmix + 0.2, T.unmix + 1.7) * Math.abs(Math.sin((t - T.unmix) * 5)) * 13;                  // tries to come apart, and can't
  const stuck = (c: string): Drop[] => [{x: 13 - 2 * shake, c}, {x: 13, c}];

  /* ── lights ── */
  const flash = (l: number[]) => 0.8 * Math.max(0, ...l.map((x) => env(t, x - 0.15, x + 0.35)));
  const RT = [T.trip, T.trip + 2.3, T.tcp56 + 1.6, T.tls56 + 0.9, T.then + 0.9, T.bytes, T.n208 + 0.3, T.openC + 0.6, T.n96 + 0.2, T.once - 0.2];
  const topWire = X([[T.price + 0.9, 0], [T.price + 1.4, 1], [T.replay + 0.1, 1], [T.replay + 0.4, 0]]);
  const topSigs: HSig[] = RT.flatMap((r) => [{at: r, d: 0.8, c: BLUE}, {at: r + 1.0, d: 0.8, c: SAND, back: true}]);
  const toS = [...S0.filter((s) => !s.back && !s.half && !s.c2), ...S3, ...S4].map(arr), toB = [...S0, ...S1, ...S2, ...CERTS, ...SIGS].filter((s) => s.back).map(arr);
  Object.assign(BR, max2([[flash(toB), SAND], [flash(RT.map((r) => r + 1.8)) * topWire, SAND], [Math.max(env(t, T.straight, T.prove - 0.4), env(t, T.wrong, T.whose)), RED], [env(t, T.holds, T.holds + 1.4), GREEN], [env(t, T.never - 0.4, T.never + 0.8), KEYC], [env(t, T.whom, T.whom2 + 0.5), RED], [env(t, T.rNoSig, T.walks + 1.2), GREEN], [env(t, T.fSk, END - 0.6), GREEN]]));
  Object.assign(SV, max2([[flash(toS), BLUE], [flash(RT.map((r) => r + 0.9)) * topWire, BLUE], [flash([arr(S0[7])]), RED], [env(t, T.notices, T.closes + 0.8), RED], [env(t, T.never - 0.4, T.never + 0.8), KEYC], [env(t, T.prove + 0.2, T.shows - 0.2), SAND], [env(t, T.fSk, END - 0.6), GREEN]]));
  const svDim = Math.max(env(t, T.first, T.three - 0.2), env(t, T.own, T.prove - 0.2), env(t, T.copy, T.signs - 0.6), env(t, T.oldOne, T.tls - 0.4), env(t, T.rPret + 0.2, T.one - 0.2));
  const evil = Math.max(env(t, T.atk + 0.1, T.three + 0.8), env(t, T.copies - 0.2, T.agree), env(t, T.own - 0.3, T.prove - 0.4), env(t, T.wrong - 0.1, T.whose - 0.2), env(t, T.who, T.skMiss - 0.2), env(t, T.rPret, T.walks + 0.4));
  Object.assign(M0, max2([[evil, RED], [env(t, T.tcp + 0.2, T.priv + 0.8) * 0.7, BLUE], [env(t, T.ch, T.chMix + 0.6), BLUE], [env(t, T.trip, T.tcp56 + 1.4) * (t > T.tcp56 - 0.3 ? 1 : 0), RED], [env(t, T.pay + 0.2, T.once + 0.5), RED], [env(t, T.fFresh, T.fOpen + 0.7), P2.key]]));
  Object.assign(MM[1], max2([[env(t, T.sh, T.here), SAND], [env(t, T.trip, T.trip + 1.4), RED], [env(t, T.tls56, T.tls56 + 1.5), RED], [env(t, T.pay + 0.2, T.once + 0.5), RED], [env(t, T.fCert, T.fProve - 0.3), SAND]]));
  Object.assign(MM[2], max2([[env(t, T.already - 0.2, T.sig + 0.8), SAND], [env(t, T.them - 0.1, T.fin), SAND], [env(t, T.only, T.only + 1.3), SAND], [env(t, T.fProve, T.fSk + 1.0), SAND]]));
  Object.assign(MM[3], max2([[env(t, T.fin, T.goes - 0.1), BLUE]]));
  Object.assign(MM[4], max2([[env(t, T.goes, T.rbehind + 0.9), BLUE], [env(t, T.theOrder, T.only - 0.2), RED], [env(t, T.lockedK, T.fresh + 0.8), P2.key], [env(t, T.stays, T.price - 0.6), P2.key], [env(t, T.bytes + 0.3, T.n208 + 1.0), SAND]]));

  /* ── wires ── */
  const FL = 110 * t;
  const dL = [wired([[T.tcp + 0.3, T.prove - 0.5], [T.pubCert + 0.9, T.price - 0.4], [T.replay + 1.2, E]]), wired([[T.answers + 0.5, T.price - 0.4], [T.fCert, E]]), wired([[T.even + 0.6, T.price - 0.45], [T.fProve, E]]), wired([[T.fin, T.price - 0.5]]), wired([[T.goes + 0.4, T.price - 0.6]])];
  const lane = (m: Obj, d: number, L: HSig[], R: HSig[], key: string, back = false) => <React.Fragment key={key}>
    <HWire x0={bl} x1={m.x - m.w / 2} y={m.y} draw={back ? Math.max(0, d * 2 - 1) : Math.min(1, d * 2)} fromRight={back} sigs={L} flow={back ? -FL : FL} />
    <HWire x0={m.x + m.w / 2} x1={sl} y={m.y} draw={back ? Math.min(1, d * 2) : Math.max(0, d * 2 - 1)} fromRight={back} sigs={R} flow={back ? -FL : FL} />
  </React.Fragment>;
  const direct = X([[T.conn - 0.1, 0], [T.open, 1]]) * (t < T.tcp + 0.75 ? 1 : 0) + X([[T.prove + 0.3, 0], [T.prove + 0.9, 1]]) * (t < T.shows + 0.75 ? 1 : 0);   // nothing in between: before TCP is named, and until the certificate is out

  /* ── states and rows ── */
  const bStat: Steps = [[0, 'Connecting'], [T.open, 'Connected'], [T.met - 0.2, 'Never met'], [T.final + 0.4, 'Same color'], [T.turn, 'Same keys'], [T.whom2 - 0.2, 'With whom?'], [T.straight + 0.2, 'Fooled'], [T.prove + 0.2, 'With whom?'], [T.checks, 'Checking'], [T.pass, 'All pass'], [T.wrong, 'Fooled'], [T.signs - 0.5, 'With whom?'], [T.checksSig, 'Checking'], [T.match + 0.6, 'Verified'], [T.oldOne + 0.6, 'Rejected'], [T.inOrder, 'Connected'], [T.ch, 'Handshake'], [T.fin + 0.3, 'Secure'], [T.rNoSig + 0.4, 'Closed'], [T.one + 0.2, 'Handshake'], [T.fSk + 0.6, 'Secure']];
  const sStat: Steps = [[0, 'Listening'], [T.open, 'Connected'], [T.met - 0.2, 'Never met'], [T.final + 0.4, 'Same color'], [T.turn, 'Same keys'], [T.closes, 'Closed'], [T.two + 0.4, 'Same keys'], [T.own, 'Left out'], [T.prove + 0.2, 'Proving'], [T.copy, 'Left out'], [T.signs - 0.5, 'Signing'], [T.checksSig, 'Connected'], [T.sh, 'Handshake'], [T.fin + 1.1, 'Secure'], [T.leaks, 'Key leaked'], [T.stays, 'Still secure'], [T.price + 1, 'Secure'], [T.rPret + 0.3, 'Left out'], [T.one + 0.2, 'Handshake'], [T.fSk + 0.6, 'Secure']];
  const sc = (s: string) => (['Same color', 'Same keys', 'Verified', 'Secure', 'Still secure', 'All pass'].includes(s) ? GREEN : ['No key', 'With whom?', 'Fooled', 'Closed', 'Left out', 'Rejected', 'Never met', 'Key leaked'].includes(s) ? RED : SAND);
  const noise = (seed: number) => { const n = Math.floor(t * 3) + seed; return Array.from({length: 3}, (_, i) => ((((n * 73 + i * 151) * 2654435761) >>> 0) % 256).toString(16).padStart(2, '0')).join(' '); };

  const row = (p: number, w: number, label: React.ReactNode, value: React.ReactNode, hot = 0, hc = SAND, key?: string) => p > 0.004 && (
    <div key={key} style={{height: RH * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center', flexShrink: 0}}>
      <div style={{width: w, height: 70, boxSizing: 'border-box', padding: '0 20px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        border: `1.5px solid color-mix(in srgb, ${hc} ${Math.round(100 * hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${hc} ${Math.round(20 * hot)}%, ${G.g5})`}}>
        <span style={{display: 'flex', alignItems: 'center', gap: 12, fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 28, color: G.g2, whiteSpace: 'pre'}}>{label}</span>{value}
      </div>
    </div>);
  const ic = (I: Icon, text: string) => <><I size={26} color={G.g2} strokeWidth={1.8} style={{display: 'block', flexShrink: 0}} />{text}</>;
  const txt = (s: Steps, c: string = D.text) => <Roll size={30} steps={s} color={c} />;
  const code = (s: string, c: string = D.text) => <span style={{fontFamily: MONO, fontSize: 28, color: c, whiteSpace: 'pre'}}>{s}</span>;
  const SW = 336, MW = PM - 60;
  const kDot = (c: string, s = 1) => <Drops d={[{x: 0, c, s}]} w={36} />;
  const memo = env(t, T.fresh, T.leaks), keysHot = Math.max(memo, env(t, T.turn, T.next), env(t, T.newk, T.eph + 0.6), env(t, T.stays, T.price - 0.6), env(t, T.fOpen, T.fCert - 0.2));
  const keyLabel = <><Ic steps={[[0, Palette], [T.turn, KeyRound]]} s={26} c={G.g2} /><Roll size={28} steps={[[0, 'Result'], [T.turn, 'Keys']]} color={G.g2} /></>;
  const tick = (x: number) => X([[x, 0], [x + 0.35, 1]]);
  const oldBad = env(t, T.oldOne + 0.6, T.tls - 0.1), sigOk = t < T.tls + 0.6 ? tick(T.match) * (1 - oldBad) : t < T.one ? tick(T.them + 0.7) : tick(T.fSk + 0.6);

  const sideBox = (icon: React.ReactNode, name: React.ReactNode, place: React.ReactNode, st: Steps, rows: React.ReactNode) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}>{icon}{name}</div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}>{place}</div>
      <div style={{height: 56 * stat, opacity: Math.max(0, (stat - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14}}><Ring c={sc(cur(st))} s={28} /><Roll size={30} steps={st} color={G.g1} /></div>
      {rows}
    </div>);

  /* ── clock and title ── */
  const ms = Math.round(X([[T.ch + 0.4, 56], [T.answers - 0.1, 84], [T.behind, 84], [T.at112 + 0.1, 112]]));
  const clockIn = k(T.at56, 0.5), clockOut = k(T.mistake, 0.4);
  const title: Steps = [[0, ''], [T.three, 'Three problems'], [T.reading, '1. Nobody reads it'], [T.paint, 'Mixing paint'], [T.unmix, "Paint doesn't unmix"], [T.ingr, 'Same ingredients'], [T.final, 'Same color'], [T.dh, 'Diffie-Hellman'], [T.eph - 0.2, 'Ephemeral'], [T.locked, '1. Nobody reads it'], [T.byte, '2. Nobody changes it'], [T.whom, '3. Who is it?'], [T.prove - 0.3, ''],
    [T.copy, 'A perfect copy'], [T.whose, 'Whose key'], [T.who - 0.1, 'Not who is talking'], [T.skMiss, 'No private key'], [T.signs, 'Sign the handshake'], [T.checksSig, 'CertificateVerify'], [T.tls - 0.2, ''], [T.mistake + 0.3, 'Classic mistake'], [T.only, 'It only signs'], [T.lockedK, 'Fresh keys lock it'], [T.price, 'One more round trip'], [T.bytes, 'First response bytes'], [T.pay, 'Paid once'], [T.replay, 'Replay'], [T.one, 'TLS handshake']];

  /* ── the same order on the open connection: falls out of the first row, without the two handshakes ── */
  const NAME = ['Request', 'Work', 'Response'], NI = [Package, Cpu, Zap];
  const later = [2, 3, 4].map((i) => ({i, o: {x: right[i] - seg[i] / 2 - r2 * (seg[0] + seg[1]) / 2, y: rowY[r2 > 0 ? 1 : 0], w: seg[i] - 8, h: CH - 2, o: r2 > 0.004 ? 1 : 0, hot: i === 4 ? env(t, T.openC + 0.9, T.n96 + 0.8) : 0, hc: SAND} as Obj}));
  const x2 = right[4] - r2 * (seg[0] + seg[1]) / 2;

  const threat = (p: number, I: Icon, label: string, st: Steps, hot: number, hc: string, key: string) => row(p, MW, ic(I, label), txt(st, GREEN), hot, hc, key);

  return (<AbsoluteFill>
    {/* wires */}
    <HWire x0={bl} x1={sl} y={PY} draw={direct} sigs={[{at: T.prove + 1.0, d: 0.7, c: BLUE}]} flow={FL} />
    {lane(MM[1], dL[1], leftSigs(S1), rightSigs(S1), 'l1', true)}
    {lane(MM[2], dL[2], leftSigs(S2), rightSigs(S2), 'l2', true)}
    {lane(MM[3], dL[3], leftSigs(S3), rightSigs(S3), 'l3')}
    {lane(MM[4], dL[4], leftSigs(S4), rightSigs(S4), 'l4')}
    {lane(M0, dL[0], [...leftSigs(S0), ...OUT], rightSigs(S0), 'l0')}
    {lane(CE, wired([[T.shows + 0.3, T.pubCert - 0.2]]), leftSigs(CERTS), rightSigs(CERTS), 'lc', true)}
    {lane(SG, wired([[T.signs + 0.7, T.tls - 0.2]]), leftSigs(SIGS), rightSigs(SIGS), 'lg', true)}
    <HWire x0={bl} x1={sl} y={PY} draw={topWire} sigs={topSigs} flow={FL} />
    <VWire x={960} y0={CA.y + CH / 2} y1={CE.y - CE.h / 2} draw={wired([[T.ca, T.notYet - 0.1]])} sigs={[{at: T.ca + 0.4, c: SAND}, {at: T.lead - 0.3, c: SAND, up: true}]} />
    <VWire x={960} y0={RO.y + CH / 2} y1={CA.y - CH / 2} draw={wired([[T.root, T.notYet - 0.4]])} sigs={[{at: T.root + 0.4, c: SAND}, {at: T.lead + 0.4, c: SAND, up: true}]} />

    {/* the second row of bars, under the first */}
    {[...later].reverse().map(({o, i}) => { const I = NI[i - 2]; return (o.o ?? 0) > 0 && <Box key={i} s={o} name={`open-${i}`}>
      <div style={{display: 'flex', alignItems: 'center', gap: 10, opacity: Math.min(1, Math.max(0, (r2 - 0.6) / 0.35))}}><I size={22} color={G.g1} strokeWidth={1.7} /><Glyphs text={NAME[i - 2]} at={0} size={26} /></div></Box>; })}

    {/* chain, certificate, signature: each slides under the one it belongs to */}
    {(RO.o ?? 0) > 0 && <Box s={RO} name="RO"><div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, Math.max(0, (pRO - 0.6) / 0.3))}}><ShieldCheck size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Root" at={T.root - 0.1} size={SZ} /></div></Box>}
    {(CA.o ?? 0) > 0 && <Box s={CA} name="CA"><div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: Math.min(1, Math.max(0, (pCA - 0.6) / 0.3))}}><Building2 size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Authority" at={T.ca - 0.1} size={SZ} /></div></Box>}
    {(CE.o ?? 0) > 0 && <Box s={CE} name="CE"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><FileBadge size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Certificate" at={T.shows - 0.4} size={SZ} /></div>
      {row(cName, MW, ic(AtSign, 'Name'), code('api.shop.example'), Math.max(env(t, T.name, T.pk), env(t, T.nameQ, T.asked + 1.0)))}
      {row(cKey, MW, ic(LockOpen, 'Public key'), code('9c 41 e7'), env(t, T.pk, T.partner + 0.6))}
      {row(cDate, MW, ic(Calendar, 'Dates'), code('Dec 1 – Mar 1'), env(t, T.dates, T.today + 0.9))}
    </div></Box>}
    {(SG.o ?? 0) > 0 && <Box s={SG} name="SG"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: 1 - X([[T.tls, 0], [T.tls + 0.4, 1]])}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><PenLine size={32} color={G.g1} strokeWidth={1.7} /><Roll size={SZ} steps={[[0, 'Signature'], [T.oldOne, 'Old signature']]} /></div>
      {row(gRow, 380, 'Covers', <Drops d={[{x: 4, c: blend(P2.mb, P1.mb, old)}, {x: 48, c: blend(P2.ms, P1.ms, old)}]} />, Math.max(env(t, T.mixesInc, T.withSk), env(t, T.different - 0.3, T.tls - 0.3)), t > T.oldOne ? RED : SAND)}
    </div></Box>}

    {/* messages: a later one slides out from under the earlier one */}
    {[4, 3, 2, 1].map((i) => (MM[i].o ?? 0) > 0 && <Box key={i} s={MM[i]} name={`M${i}`}>
      <div style={{display: 'flex', alignItems: 'center', gap: mix(18, 10, sg), opacity: inner(i)}}><Ic steps={LI[i - 1]} s={mix(32, 22, sg)} /><Roll size={mix(SZ, 26, sg)} steps={LL[i - 1]} />
        {i === 1 && <span style={{width: Math.max(0, DOT * dot1 - 18), marginLeft: -18 * (1 - dot1), height: 36, transform: `scale(${dot1})`}}>{kDot(P2.ms)}</span>}</div></Box>)}
    {(M0.o ?? 0) > 0 && <Box s={M0} name="M0" dim={Math.max(0.6 * env(t, T.prove + 0.6, T.pubCert - 0.3), env(t, T.signs - 0.3, T.cant - 0.6))}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.min(1, Math.max(0, (born - 0.9) / 0.1))}}>
      <div style={{display: 'flex', alignItems: 'center', gap: mix(18, 10, sg), height: 52}}><Ic steps={I0} s={mix(32, 22, sg)} c={cur(L0) === 'Attacker' ? RED : G.g1} /><Roll size={mix(SZ, 26, sg)} steps={L0} />
        <span style={{width: Math.max(0, DOT * dot0 - 18), marginLeft: -18 * (1 - dot0), height: 36, transform: `scale(${dot0})`}}>{kDot(t > T.one ? P2.key : P2.mb)}</span></div>
      {row(mOrder, MW, ic(Package, 'Order 42'), t > T.locked - 0.2 && t < T.enc + 0.4 ? code(noise(3), G.g2) : txt([[0, '1 item'], [T.hundred, '100 items'], [T.fix, '1 item']], cur([[0, 'n'], [T.hundred, 'r'], [T.fix, 'n'], [T.enc, 'r']]) === 'r' ? RED : D.text), Math.max(env(t, T.read, T.change - 0.4), env(t, T.hundred, T.first), env(t, T.noise, T.byte - 0.3) * 0.6, env(t, T.straight, T.prove - 0.4)), t > T.locked && t < T.enc ? GREEN : RED, 'o')}
      {threat(mRead, Eye, 'Read', [[0, ''], [T.noise, 'Noise'], [T.replay, ''], [T.rNoise, 'Noise']], Math.max(env(t, T.read, T.change - 0.4), env(t, T.reading, T.withKey), env(t, T.noise, T.byte), env(t, T.rRead, T.rChange - 0.3)), (t > T.noise && t < T.replay) || t > T.rNoise ? GREEN : RED, 'r')}
      {threat(mChange, PenLine, 'Change', [[0, ''], [T.notices, 'Noticed'], [T.replay, ''], [T.rNoticed, 'Noticed']], Math.max(env(t, T.change, T.first), env(t, T.byte, T.two + 0.5), env(t, T.rChange, T.rPret - 0.3)), (t > T.notices && t < T.replay) || t > T.rNoticed ? GREEN : RED, 'c')}
      {threat(mPret, Server, 'Pretend', [[0, ''], [T.rNoSig, 'No signature']], Math.max(env(t, T.pretend, T.three + 0.4), env(t, T.whom, T.too - 0.3), env(t, T.rPret, T.one - 0.4)), t > T.rNoSig ? GREEN : RED, 'p')}
      {row(mKeyOld, MW, ic(KeyRound, 'Key'), kDot(SAND), env(t, T.copies, T.agree + 0.4), RED, 'ko')}
      {row(mBase, MW, ic(Palette, 'Base'), kDot(BASE), env(t, T.pub, T.stirs - 0.2), SAND, 'b')}
      {row(mMb, MW, ic(Palette, "Browser's mix"), <Drops d={stuck(cMb)} w={62} />, Math.max(env(t, T.sees, T.unmix), env(t, T.unmix + 0.1, T.adds - 0.6)), t > T.unmix ? RED : BLUE, 'mb')}
      {row(mMs, MW, ic(Palette, "Server's mix"), <Drops d={stuck(cMs)} w={62} />, Math.max(env(t, T.sees + 0.3, T.unmix), env(t, T.unmix + 0.1, T.adds - 0.6)), t > T.unmix ? RED : SAND, 'ms')}
      {row(mMix, MW, ic(Palette, "Attacker's mix"), kDot(RED), env(t, T.too + 0.1, T.enc - 0.4), RED, 'am')}
      {row(mKey, MW, ic(KeyRound, 'Keys'), kDot(EVIL), env(t, T.own + 1.2, T.prove - 0.5), RED, 'ak')}
      {row(mCert, MW, ic(FileBadge, 'Certificate'), txt([[0, 'Public'], [T.copy, 'Copy']]), Math.max(env(t, T.copy, T.rName - 0.2), env(t, T.rName, T.wrong)), t > T.rName - 0.2 ? GREEN : RED, 'ce')}
      {row(mSk, MW, ic(KeyRound, 'Private key'), <XIcon size={32} color={RED} strokeWidth={2.4} />, env(t, T.skMiss, T.signs - 0.4), RED, 'sk')}
      {row(mSig, MW, ic(PenLine, 'Signature'), <XIcon size={32} color={RED} strokeWidth={2.4} />, env(t, T.cant, T.oldOne + 0.2), RED, 'sg')}
    </div></Box>}

    {/* the two sides */}
    <Box s={BR} name="BR">{sideBox(<Globe size={38} color={G.g1} strokeWidth={1.7} />, <Glyphs text="Browser" at={T.browser + 0.1} size={40} />, <Glyphs text="New York" at={T.ny} size={28} color={G.g2} weight={500} />, bStat, <>
      {row(kOld, SW, ic(KeyRound, 'Key'), kDot(SAND), Math.max(env(t, T.withKey, T.both), env(t, T.sends, T.crosses)), SAND, 'ko')}
      {row(secB, SW, ic(Lock, 'Secret'), <Drops d={[{x: 0, c: cB, s: tick(T.secB)}]} w={36} />, Math.max(env(t, T.secB, T.secS - 0.4), env(t, T.stirs, T.mix), env(t, T.adds, T.received), env(t, T.news, T.newk)), BLUE, 's')}
      {row(mixR, SW, ic(Palette, 'Mix'), <Drops d={mixDrops(cB, cMb)} />, Math.max(env(t, T.base, T.pub), env(t, T.mix, T.sees)), SAND, 'm')}
      {row(keyB, SW, keyLabel, t < T.locked ? <Drops d={keyDrops(cMs, P1.s, cB, KEYC)} /> : kDot(KEYB), Math.max(keysHot, env(t, T.adds, T.never + 0.8), env(t, T.own + 0.6, T.prove - 0.3)), fooled > 0.3 ? RED : t < T.final ? SAND : KEYC, 'k')}
      {row(rootR, SW, ic(ShieldCheck, 'Trusted root'), <Mark ok={tick(T.trusts + 0.3)} />, Math.max(env(t, T.trusts, T.checks - 0.3), env(t, T.rootQ, T.pass - 0.4)), GREEN, 'r')}
      {row(nameR, SW, ic(AtSign, 'Name'), <Mark ok={tick(T.asked + 0.4)} />, Math.max(env(t, T.nameQ, T.dates - 0.4), env(t, T.pass, T.notYet), env(t, T.rName, T.rDates - 0.1)), GREEN, 'n')}
      {row(dateR, SW, ic(Calendar, 'Dates'), <Mark ok={tick(T.today + 0.3)} />, Math.max(env(t, T.dates, T.chain - 0.4), env(t, T.pass + 0.1, T.notYet), env(t, T.rDates, T.rChain - 0.1)), GREEN, 'd')}
      {row(chainR, SW, ic(Link2, 'Chain'), <Mark ok={tick(T.rootQ + 0.5)} />, Math.max(env(t, T.chain, T.pass - 0.4), env(t, T.pass + 0.2, T.notYet), env(t, T.rChain, T.wrong - 0.1)), GREEN, 'c')}
      {row(certR, SW, ic(FileBadge, 'Certificate'), <Mark ok={t < T.one ? tick(T.them + 0.3) : tick(T.fCert + 0.8)} />, Math.max(env(t, T.them, T.goes - 0.4), env(t, T.fCert, T.fProve - 0.3)), GREEN, 'ce')}
      {row(sigR, SW, ic(PenLine, 'Signature'), <Mark ok={sigOk} bad={oldBad} />, Math.max(env(t, T.checksSig, T.match - 0.1), env(t, T.match, T.holds + 1.2), oldBad, env(t, T.them + 0.3, T.goes - 0.4), env(t, T.fSk, END - 0.6)), oldBad > 0.05 ? RED : t < T.match ? SAND : GREEN, 'si')}
    </>)}</Box>
    <Box s={SV} name="SV" dim={svDim}>{sideBox(<Server size={36} color={G.g1} strokeWidth={1.7} />, <Glyphs text="API server" at={T.api + 0.1} size={40} />, <Glyphs text="London" at={T.london} size={28} color={G.g2} weight={500} />, sStat, <>
      {row(kOldS, SW, ic(KeyRound, 'Key'), t < T.crosses + 0.6 ? txt([[0, '?']]) : kDot(SAND, tick(T.crosses + 0.6)), Math.max(env(t, T.both, T.met + 0.6), env(t, T.crosses + 0.6, T.copies)), t < T.sends ? RED : SAND, 'ko')}
      {row(secS, SW, ic(Lock, 'Secret'), <Drops d={[{x: 0, c: cS, s: tick(T.secS + 0.3)}]} w={36} />, Math.max(env(t, T.secS, T.base - 0.8), env(t, T.stirs, T.mix), env(t, T.adds, T.received), env(t, T.news, T.newk)), SAND, 's')}
      {row(mixR, SW, ic(Palette, 'Mix'), <Drops d={mixDrops(cS, cMs)} />, Math.max(env(t, T.base, T.pub), env(t, T.mix, T.sees)), SAND, 'm')}
      {row(keyS, SW, keyLabel, t < T.locked ? <Drops d={keyDrops(cMb, P1.b, cS, KEYC)} /> : kDot(KEYC), Math.max(keysHot, env(t, T.adds, T.never + 0.8)), t < T.final ? SAND : KEYC, 'k')}
      {row(sCert, SW, ic(FileBadge, 'Certificate'), <Check size={32} color={GREEN} strokeWidth={2.4} />, env(t, T.shows + 0.1, T.cert), SAND, 'ce')}
      {row(skR, SW, ic(KeyRound, 'Private key'), <Ic steps={[[0, Lock], [T.leaks, LockOpen], [T.replay, Lock]]} s={28} c={t > T.leaks + 0.2 && t < T.replay ? RED : SAND} />, Math.max(env(t, T.sk, T.why - 0.2), env(t, T.skMiss, T.signs), env(t, T.withSk, T.checksSig), env(t, T.holds, T.cant - 0.4), env(t, T.skNot, T.lockedK - 0.3), env(t, T.leaks, T.price - 0.6), env(t, T.fSk, END - 0.6)), t > T.leaks - 0.1 && t < T.one ? RED : SAND, 'sk')}
    </>)}</Box>

    {/* row names, totals, and how long each part takes */}
    {[0, 1].map((r) => { const inn = [T.n208 - 0.9, T.openC + 0.6][r], out = T.replay - 0.8; if (t < inn - 0.1 || t > out + 1) return null; const gone = k(out, 0.4);
      return <React.Fragment key={r}>
        <div style={{position: 'absolute', left: bx0 - 105 - 60, width: 120, top: rowY[r] - 20, textAlign: 'center', transform: `translateY(${-18 * gone}px)`, filter: `blur(${6 * gone}px)`, opacity: k(inn, 0.4) * (1 - gone)}}><Roll size={36} steps={[[0, ['New', 'Open'][r]]]} color={G.g2} /></div>
        <div style={{position: 'absolute', left: (r === 0 ? right[4] : x2) + 20, width: 170, top: rowY[r] - 28, textAlign: 'center'}}><Glyphs text={['208 ms', '96 ms'][r]} at={[T.n208, T.n96][r] - 0.1} out={out} size={40} color={r === 0 ? D.text : SAND} /></div>
      </React.Fragment>; })}
    {[{i: 0, n: '56 ms', x: T.tcp56}, {i: 1, n: '56 ms', x: T.tls56}, {i: 2, n: '28 ms', x: T.then + 0.7}, {i: 3, n: '40 ms', x: T.usual + 0.5}, {i: 4, n: '28 ms', x: T.bytes + 0.5}].map(({i, n, x}) => t > x - 0.1 && t < T.replay + 0.6 &&
      <div key={i} style={{position: 'absolute', left: right[i] - seg[i] / 2 - 80, width: 160, top: rowY[0] - CH / 2 - 46, textAlign: 'center'}}><Glyphs text={n} at={x} out={T.replay - 0.7 + i * 0.05} size={30} mono weight={500} color={G.g2} /></div>)}

    {/* clock of the exchange, and the title */}
    {t > T.at56 && clockOut < 1 && <div style={{position: 'absolute', left: 0, width: W, top: 96, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 18, opacity: clockIn * (1 - clockOut), transform: `translateY(${(1 - clockIn) * 14 - clockOut * 18}px)`, filter: `blur(${(1 - clockIn) * 6 + clockOut * 6}px)`}}>
      <Clock size={44} color={SAND} strokeWidth={1.7} /><span style={{fontFamily: MONO, fontSize: 60, lineHeight: 1, color: D.text, whiteSpace: 'pre'}}>{`${String(ms).padStart(3, ' ')} ms`}</span></div>}
    <div style={{position: 'absolute', left: 0, width: W, top: 100, textAlign: 'center'}}><Roll size={54} steps={title} colorAt={[T.one, SAND]} /></div>

    <Reveal at={T.tls} dur={1.7} term="TLS handshake" def="agree on a fresh key, and prove who is on the other end" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: [...revealCues(T.tls)] as Cue[]}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'The TLS handshake', 'A private line, to the right server');
