/**
 * CDN and multi-CDN (narrator am_michael, ~3:40). One continuous scene:
 *   Browser → web server in London, one long wire → the edge comes in between, the server becomes the origin
 *   Second user (slides out from under the first) → moves to Madrid and to its own edge
 *   Both edges fail → they fold into one box, CDN A → CDN B slides out from under it, same origin
 *   Resolver and name server on top decide which CDN the browser gets → TTL bar and max-age bar
 *   CDN B's empty cache fills from the origin → a small part of the traffic keeps it full
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BookOpen, Globe, Image as Img, Network, Search, Server} from 'lucide-react';
import {Cue, D, makePoster, makeStage, MONO, Reveal, revealCues, Scene, useFontsReady, useT, W} from '../ds';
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
  br: at('A browser'), shop: at('opens the'), needs: at('needs a photo'),
  ws: at('The web server'), holds: at('holds the photo'), lon: at('in London', a.a2), every: at('every photo'), user: at('for every user'), same: at('the same photo', a.a3),
  cdn: at('a CDN'), many: at('in many cities'), each: at('Each place'), edge: at('an edge'), origin: at('the origin', a.b2), orig: at('the original'),
  asks: at('The browser asks'), looks: at('looks in its'), nothing: at('Nothing there'), miss: at('a miss.', a.b3), so4: at('the edge asks'), sends: at('London sends'), passes: at('passes it on'), keeps: at('keeps a copy'),
  second: at('a second user'), wants: at('wants the same'), hasIt: at('the edge has'), hit: at('a hit'), comes: at('The photo comes'), none: at('no request'),
  own: at('its own cache'), mad: at('in Madrid'), miss2: at('a miss', a.b7),
  long: at('How long'), dec: at('The origin decides'), head: at('sends a header'), max: at('max age'), hour: at('one hour'), during: at('During that'), fresh: at('is fresh', a.c3), after: at('After it'), stale: at('is stale'), checks: at('checks with'), again: at('uses it again'),
  hasnt: at("hasn't changed"), says: at('London just'), fr2: at('is fresh', a.c3b),
  notEv: at('But not every'), order: at('An order'), post: at('a POST. It'), through: at('Even through'), goes: at('goes to the origin'), evT: at('every time'),
  oneF: at('one edge fails'), other: at('send its users'), whole: at('the whole CDN'), all: at('All its edges'),
  fine: at('London is', a.d2), dns: at('But the DNS'), sendsB: at('sends every browser'), toA: at('to CDN A'), nobody: at('So nobody'), spof: at('a single point'),
  sec: at('a second CDN'), multi: at('multi-CDN'), B: at('CDN B uses'), sameO: at('the same origin', a.e2), ns: at("the shop's name"), both: at('knows both'),
  norm: at('Normally'), ansA: at('it answers', a.e3), hc: at('a health check'), down: at('A is down'), ansB: at('it answers', a.e4), adB: at('address of CDN', a.e4), conn: at('connects to'), sn: at('Same name'), sp: at('same photo', a.e4b),
  delay: at('the same delay'), res: at('a resolver'), old: at('the old address'), runs: at('runs out'), n300: at('300 seconds', a.e5),
  mix: at("Don't mix"), ttl: at('The TTL is'), howA: at('a resolver keeps'), ma: at('Max age is'), howP: at('the edge keeps', a.f3), move: at('To move users'), only: at('only the TTL'),
  prob: at("there's one more"), wait: at('was waiting'), empty: at('is empty'), ev2: at('Every photo is'), those: at('All those'), over: at('overload the'),
  dont: at("don't leave"), small: at('a small part'), ten: at('ten percent'), pop: at('the popular photos'), Afail: at('when A fails'),
  price: at('It has a price'), pay: at('two companies'), set: at('the same settings'), dep: at('both CDNs depend'), bk: at('a backup server'),
  one: at('In one sentence'), h1: at('the edge answers'), h2: at('the origin fills'), h3: at('DNS chooses'), h4: at('gets the users'),
};

/* ── local pieces ── */
type LSig = {at: number; d?: number; c: string; back?: boolean};
type Pt = [number, number];
/** Wire with quiet grey traffic and signals (fill → drain into the destination). */
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number; dim?: number}> = ({p0, p1, draw, sigs = [], flow, dim = 0}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - 0.65 * dim}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {flow !== undefined && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g3} strokeWidth={3} strokeDasharray="30 50" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.5;
      const h = ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= 0.999) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>;
};
/** State ring: turns at constant speed. */
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={30} height={30} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
type Hot = [number, string][];
const max2 = (l: Hot) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
/** Inner cell: a small label, a value, and a bar for the time that is left (or a search sweep). */
const Cell: React.FC<{p: number; label: Steps; steps: Steps; hot?: Hot; bar?: number; barOn?: number; sweep?: number}> = ({p, label, steps, hot = [], bar = 1, barOn = 0, sweep = 0}) => {
  const t = useT(); const h = max2(hot);
  return <div style={{height: 100 * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
    <div style={{position: 'relative', width: 320, height: 92, boxSizing: 'border-box', borderRadius: 4, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 9, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${h.hc} ${Math.round(100 * h.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${h.hc} ${Math.round(20 * h.hot)}%, ${G.g5})`}}>
      <Roll size={24} steps={label} color={G.g2} />
      <Roll size={32} steps={steps} />
      <div style={{position: 'absolute', left: 0, bottom: 0, height: 6, width: `${100 * bar * barOn}%`, background: bar < 0.3 ? RED : SAND}} />
      <div style={{position: 'absolute', left: `${37.5 - 37.5 * Math.cos(t * 3.2)}%`, bottom: 0, height: 6, width: '25%', background: BLUE, opacity: sweep}} />
    </div></div>;
};
const Head: React.FC<{I: Icon; children: React.ReactNode}> = ({I, children}) => <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><I size={34} color={G.g1} strokeWidth={1.7} />{children}</div>;
const Sub: React.FC<{children: React.ReactNode; h?: number}> = ({children, h = 34}) => <div style={{height: h, display: 'flex', alignItems: 'center'}}>{children}</div>;
const col: React.CSSProperties = {display: 'flex', flexDirection: 'column', alignItems: 'center'};

const IPA = '192.0.2.80', IPB = '192.0.2.160', PIC = 'shoe.jpg';
const e5end = T.n300 + 1.0;                                  // the old copy in the resolver runs out
const f4end = T.only + 1.0;

/* ── who talks to whom ── */
const req = (x: number, d?: number): LSig => ({at: x, c: BLUE, d}), ret = (x: number, d?: number): LSig => ({at: x, c: SAND, back: true, d});
const cyc = (from: number, to: number, step: number, f: (x: number, i: number) => LSig) => { const o: LSig[] = []; for (let x = from, i = 0; x < to; x += step, i++) o.push(f(x, i)); return o; };
const S0: LSig[] = [req(T.lon, 0.8), ret(T.every, 0.8), req(T.every + 1.0, 0.7), ret(T.user - 0.2, 0.7), req(T.user + 0.7, 0.7), ret(T.same - 0.2, 0.8), req(T.same + 0.8, 0.6)];
const SUA: LSig[] = [req(T.asks + 0.5), ret(T.passes), req(T.hour - 0.6), ret(T.hour + 0.2), req(T.during + 0.5, 0.45), ret(T.during + 1.05, 0.4), req(T.post - 0.2), req(T.through, 0.45),  req(T.goes - 0.2, 0.4), req(T.evT - 0.1, 0.4), ret(T.evT + 0.9, 0.4), req(T.oneF - 0.9),
  req(T.sendsB + 0.4), req(T.nobody), req(T.spof - 0.3), req(T.sec + 0.6), req(T.sec + 2.2), req(T.ansA + 1.4), ret(T.ansA + 2.0), req(T.down),
  req(T.old - 0.1), req(T.runs - 0.6), req(T.ma + 0.6), ret(T.ma + 1.4), req(T.howP - 1.8), ret(T.howP),
  req(T.small + 0.2), ret(T.small + 0.8), req(T.small + 1.5), ret(T.small + 2.1), req(T.ten + 0.9), ret(T.pop - 0.5), req(T.pay), ret(T.pay + 0.6), req(T.dep), ret(T.dep + 0.6), req(T.h1 - 0.2), ret(T.h1 + 0.4)];
const SAO: LSig[] = [req(T.so4 + 0.4), ret(T.sends), ret(T.head), ret(T.max), req(T.checks), {at: T.says, c: SAND, back: true, d: 0.4}, ret(T.fr2 - 0.5), req(T.through + 0.45, 0.45), req(T.goes + 0.25, 0.4), req(T.evT + 0.35, 0.4), ret(T.evT + 0.6, 0.35), req(T.dep + 0.4), ret(T.h2)];
const SU2E1: LSig[] = [req(T.wants), ret(T.hit - 0.2), ret(T.comes + 0.5)];
const SU2E2: LSig[] = [req(T.mad - 0.3), ret(T.long - 0.6)];
const SE2O: LSig[] = [req(T.miss2 + 0.2, 0.4), ret(T.miss2 + 0.7, 0.4)];
const SUE2: LSig[] = [req(T.other + 0.7), ret(T.other + 1.4)];
const SE2O2 = [...SE2O, req(T.whole + 0.2)];
const SUB: LSig[] = [req(T.conn), ret(T.sn + 0.3), req(T.delay - 2.6), ret(T.delay - 1.4), req(f4end + 1.0, 0.35), ret(f4end + 2.05, 0.35), ...cyc(T.ev2, T.over + 0.8, 0.9, (x) => req(x, 0.4)), req(T.small + 0.6), req(T.ten), ret(T.ten + 0.6), req(T.Afail + 0.5, 0.4), ret(T.Afail + 0.95, 0.4), req(T.pay + 0.3), ret(T.set), req(T.h4 - 0.2), ret(T.h4 + 0.4)];
const SBO: LSig[] = [req(T.sameO - 0.3), ret(T.sameO + 0.4), req(T.conn + 0.45, 0.45), ret(T.conn + 1.0, 0.45), req(f4end + 1.35, 0.3), ret(f4end + 1.7, 0.3), ...cyc(T.ev2 + 0.4, T.over + 1.0, 0.9, (x, i) => ({at: x, d: 0.45, c: x > T.over - 0.5 ? RED : BLUE})), req(T.small + 1.1), ret(T.small + 1.7), req(T.ten + 0.4), ret(T.ten + 0.9), req(T.dep + 0.6), ret(T.h2 + 0.2)];
/* resolver ↔ name server, resolver ↔ browser, name server → CDN A */
const SRN: LSig[] = [req(T.dns + 1.0, 0.35), ret(T.dns + 1.4, 0.35), req(T.ns, 0.4), req(T.norm, 0.4), ret(T.ansA + 0.3), req(T.ansB - 0.4, 0.4), ret(T.ansB + 0.6), req(e5end, 0.3), ret(e5end + 0.35, 0.3), req(f4end - 0.1, 0.35), ret(f4end + 0.3, 0.3), req(T.h3 - 0.4, 0.4), ret(T.h3 + 0.2)];
const SUR: LSig[] = [{at: T.dns + 1.8, d: 0.3, c: SAND, back: true}, {at: T.ansA + 0.85, d: 0.4, c: SAND, back: true}, {at: T.adB + 0.3, d: 0.35, c: SAND, back: true}, {at: T.res + 0.1, d: 0.4, c: BLUE}, {at: T.old - 0.5, d: 0.4, c: RED, back: true}, {at: T.ttl + 0.4, d: 0.4, c: BLUE}, {at: T.ttl + 1.0, d: 0.4, c: SAND, back: true}, {at: T.howA - 1.6, d: 0.4, c: BLUE}, {at: T.howA - 1.0, d: 0.4, c: SAND, back: true}, {at: T.howA, d: 0.4, c: BLUE}, {at: T.howA + 0.6, d: 0.4, c: SAND, back: true}, {at: f4end + 0.65, d: 0.3, c: SAND, back: true}, {at: T.h3 + 0.7, d: 0.35, c: SAND, back: true}];
const SHC: LSig[] = [req(T.hc, 0.35), {at: T.hc + 0.7, d: 0.35, c: RED, back: true}, req(T.down - 0.3, 0.35), {at: T.down + 0.2, d: 0.35, c: RED, back: true}, req(T.pop - 0.8, 0.35), {at: T.Afail - 0.1, d: 0.35, c: RED, back: true}, req(T.price + 0.7, 0.35), ret(T.price + 1.1, 0.35), req(T.h1, 0.35), ret(T.h1 + 0.4, 0.35)];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const P = (x: number, d = 0.7) => X([[x, 0], [x + d, 1]]);

  /* ── phases ── */
  const pair = P(T.ws - 0.6), mid = P(T.cdn - 0.7, 0.8), two = P(T.many - 0.2, 0.7), snd = P(T.second - 0.4), grp = P(T.dns - 0.3, 1.0), spr = P(T.sec - 0.3, 0.8), bkp = P(T.bk - 0.6), bkOut = P(T.one, 0.6);
  const bk = bkp * (1 - bkOut);

  /* ── boxes: one object, one element ── */
  const cU = P(T.looks - 0.4, 0.5), cE2 = P(T.own - 0.5, 0.5), cO = P(T.every - 0.6, 0.5), cB = P(T.wait + 0.3, 0.5), cR = P(T.res - 0.3, 0.5);
  const inU = k(T.br, 0.6), inO = k(T.ws - 0.1, 0.6), inE = k(T.cdn - 0.1, 0.6);
  const topY = mix(540, 400, two);
  const U1: Obj = {x: mix(mix(960, 430, pair), 330, mid), y: mix(topY, 700, grp), w: 400 * mix(0.7, 1, inU), h: 202 * mix(0.7, 1, inU), o: inU};
  const U2: Obj = {x: 330, y: mix(mix(U1.y, 780, snd), U1.y, grp), w: 392, h: 194, o: snd > 0.02 && grp < 0.995 ? 1 : 0};
  const eh = (c: number) => 128 + 100 * c;
  const E1: Obj = {x: 960, y: mix(mix(topY, 700, grp), 553, spr), w: 400 * mix(0.7, 1, inE), h: eh(cU) * mix(0.7, 1, inE), o: inE};
  const E2: Obj = {x: 960, y: mix(mix(E1.y, 780, two), E1.y, grp), w: 392, h: mix(eh(cE2), eh(cU) - 8, grp), o: two > 0.02 && grp < 0.995 ? 1 : 0};
  const CB: Obj = {x: 960, y: mix(E1.y, 845, spr), w: 392 + 8 * spr, h: mix(eh(cU) - 8, eh(cB), spr), o: spr > 0.02 ? 1 : 0};
  const OR: Obj = {x: mix(1450, 1590, mid), y: mix(mix(mix(540, 590, two), 700, grp), 580, bk), w: 420 * mix(0.7, 1, inO), h: (184 + 100 * cO) * mix(0.7, 1, inO), o: inO};
  const BK: Obj = {x: 1590, y: mix(OR.y, 870, bk), w: 410, h: 124, o: bk > 0.02 ? 1 : 0};
  const inN = k(T.dns + 0.4, 0.6), rB = P(T.both - 0.3, 0.45);
  const NS: Obj = {x: 960, y: 245, w: 500 * mix(0.7, 1, inN), h: (186 + 62 * rB) * mix(0.7, 1, inN), o: inN};
  const inR = k(T.dns + 0.2, 0.6);
  const RS: Obj = {x: 330, y: 245, w: 400 * mix(0.7, 1, inR), h: (100 + 96 * cR) * mix(0.7, 1, inR), o: inR};

  /* ── states ── */
  const downs: [number, number][] = [[T.oneF + 0.3, T.norm - 0.2], [T.hc + 0.8, T.mix - 0.3], [T.move, T.dont - 0.2], [T.Afail, T.price + 1.2]];   // edge New York / CDN A does not answer
  const isDown = Math.max(...downs.map(([x, y]) => env(t, x, y, 0.35, 0.35)));
  const e1Val: Steps = [[0, '?'], [T.nothing, 'Empty'], [T.keeps, PIC], ...downs.flatMap(([x, y]) => [[x, 'No answer'], [y, PIC]] as Steps)];
  const e1Lab: Steps = [[0, 'Cache'], [T.fresh, 'Fresh'], [T.stale, 'Stale'], [T.fr2, 'Fresh'], [T.notEv, 'Cache'], [T.ma, 'max-age 3600 s'], [T.move, 'Cache'], [T.set, 'max-age 3600 s'], [T.dep, 'Cache']];
  const e2Val: Steps = [[0, 'Empty'], [T.miss2 + 1.1, PIC], [T.all, 'No answer']];
  const bVal: Steps = [[0, 'Empty'], [T.small + 2.0, PIC]];
  const bLab: Steps = [[0, 'Cache'], [T.set, 'max-age 3600 s'], [T.dep, 'Cache']];
  const rVal: Steps = [[0, IPA], [e5end + 0.6, IPB], [T.mix, IPA], [f4end + 0.5, IPB], [T.dont, IPA], [T.h3 + 0.6, IPB]];
  const reqs: Steps = [[0, '0'], [T.every, '1'], [T.every + 1.7, '2'], [T.user + 1.4, '3'], [T.same + 1.4, '4'], [T.cdn - 0.4, '0'], [T.so4 + 0.9, '1'], [T.miss2 + 0.6, '2'], [T.checks + 0.5, '3'], [T.through + 0.9, '4'], [T.goes + 0.65, '5'], [T.evT + 0.75, '6'], [T.sameO + 0.2, '7'], [T.conn + 0.9, '8'], [f4end + 1.65, '9'],
    ...[20, 90, 240, 480, 800, 1200, 1600, 1900].map((n, i) => [T.ev2 + 0.9 + i * 0.95, String(n)] as [number, string]).filter(([x]) => x < T.over + 1.4), [T.dont + 0.2, '1'], [T.small + 1.6, '2'], [T.ten + 0.8, '3']];
  const stat: Steps = [[0, 'Opens the shop'], [T.needs, 'Needs shoe.jpg'], [T.every + 0.8, 'Has shoe.jpg'], [T.asks, 'Needs shoe.jpg'], [T.passes + 0.5, 'Has shoe.jpg'], [T.order, 'POST /orders'], [T.oneF - 0.9, 'Needs shoe.jpg'], [T.other + 1.8, 'Has shoe.jpg'], [T.whole + 0.4, 'Needs shoe.jpg'], [T.nobody + 0.3, 'No photo'],
    [T.norm, 'Needs shoe.jpg'], [T.ansA + 2.4, 'Has shoe.jpg'], [T.down, 'No photo'], [T.conn, 'Needs shoe.jpg'], [T.sn + 0.9, 'Has shoe.jpg'], [T.old + 0.3, 'No photo'], [T.mix, 'Needs shoe.jpg'], [T.howP + 0.5, 'Has shoe.jpg'], [T.move, 'No photo'], [f4end + 2.4, 'Has shoe.jpg'], [T.wait + 0.3, 'Needs shoe.jpg'], [T.small + 1.2, 'Has shoe.jpg'], [T.Afail + 0.1, 'Needs shoe.jpg'], [T.Afail + 1.3, 'Has shoe.jpg'], [T.one, 'Needs shoe.jpg'], [T.h1 + 0.8, 'Has shoe.jpg']];
  const stat2: Steps = [[0, 'Needs shoe.jpg'], [T.hit + 0.3, 'Has shoe.jpg'], [T.own, 'Needs shoe.jpg'], [T.long - 0.1, 'Has shoe.jpg'], [T.all, 'No photo']];
  const good = (s: string) => (s.startsWith('Has') ? GREEN : s === 'No photo' ? RED : BLUE);

  /* ── bars ── */
  const maxOn = Math.max(env(t, T.max, T.notEv, 0.3, 0.3), env(t, T.ma, T.move - 0.2, 0.3, 0.3)), maxLeft = X([[T.during, 1], [T.after, 0.12], [T.stale, 0], [T.says + 0.6, 0], [T.fr2, 1], [T.ma, 1], [T.move, 0.85]]);
  const ttlOn = k(T.res + 0.2, 0.3), ttlLeft = X([[T.res + 0.4, 1], [T.runs, 0.25], [e5end, 0], [e5end + 0.6, 0], [e5end + 0.9, 1], [T.ttl, 1], [T.move, 0.6], [f4end, 0], [f4end + 0.4, 0], [f4end + 0.7, 1]]);

  /* ── light ── */
  const land = (l: LSig[], back: boolean) => l.filter((s) => !!s.back === back).map((s) => s.at + (s.d ?? 0.5));
  const flash = (l: number[]) => 0.8 * Math.max(0, ...l.map((x) => env(t, x - 0.15, x + 0.35)));
  Object.assign(U1, max2([[flash([...land(S0, true), ...land(SUA, true), ...land(SUB, true), ...land(SUE2, true)]), SAND], [env(t, T.needs, T.needs + 1.0), BLUE], [env(t, T.nobody + 0.3, T.spof - 0.2), RED]]));
  Object.assign(U2, max2([[flash([...land(SU2E1, true), ...land(SU2E2, true)]), SAND], [env(t, T.mad, T.mad + 0.8), BLUE]]));
  Object.assign(E1, max2([[isDown, RED], [flash(land(SUA, false)), BLUE], [env(t, T.edge, T.edge + 0.9), SAND], [env(t, T.comes, T.none + 0.4), GREEN], [flash(land(SAO, true)), SAND], [env(t, T.pay - 0.2, T.pay + 1.0), SAND]]));
  Object.assign(E2, max2([[env(t, T.all, T.dns + 1, 0.35, 0.3), RED], [flash([...land(SU2E2, false), ...land(SUE2, false)]), BLUE], [env(t, T.edge + 0.1, T.edge + 1), SAND]]));
  Object.assign(CB, max2([[flash(land(SUB, false)), BLUE], [env(t, T.B, T.B + 0.9), SAND], [env(t, T.pop, T.Afail + 1.4), GREEN], [env(t, T.pay, T.pay + 1.2), SAND], [env(t, T.wait - 0.5, T.empty + 0.6), RED]]));
  Object.assign(OR, max2([[flash([...land(S0, false), ...land(SAO, false), ...land(SE2O, false)]), BLUE], [env(t, T.origin, T.orig + 0.9), SAND], [env(t, T.dec, T.head + 0.6), SAND], [env(t, T.fine, T.dns), GREEN], [env(t, T.sameO, T.ns), SAND], [env(t, T.over - 0.5, T.dont - 0.2), RED], [flash(land(SBO, false)), BLUE], [env(t, T.dep, T.bk), SAND], [env(t, T.h2, T.h3 - 0.2), SAND]]));
  Object.assign(RS, max2([[flash(land(SRN, true)), SAND], [flash([T.res + 0.5, T.howA + 0.4]), BLUE], [env(t, T.ttl, T.howA + 0.9), SAND]]));
  Object.assign(NS, max2([[flash(land(SRN, false)), BLUE], [env(t, T.ns, T.both + 1), SAND], [env(t, T.h3, T.h4), SAND]]));
  const rowA = Math.max(env(t, T.sendsB, T.spof), env(t, T.ansA, T.hc), env(t, T.ten, T.Afail)), rowBh = Math.max(env(t, T.both, T.norm - 0.2), env(t, T.adB - 0.2, T.delay), env(t, f4end + 0.1, T.prob), env(t, T.ten + 0.2, T.price), env(t, T.h4 - 0.2, T.h4 + 1));
  const dimMad = env(t, T.long, T.oneF, 0.5, 0.5), dimNY = env(t, T.own + 0.4, T.long - 0.2, 0.5, 0.5);
  const dimTop = Math.max(env(t, T.prob, T.dont, 0.5, 0.5), env(t, T.dep, T.one - 0.2, 0.5, 0.5));
  const dimR = env(t, T.prob, T.h3 - 0.7, 0.5, 0.5);              // the resolver is not the subject here
  const dimF = env(t, T.mix, T.move - 0.2, 0.5, 0.5);             // two times: only resolver and edge stay bright

  /* ── wires ── */
  const L = (o: Obj): Pt => [o.x - o.w / 2, o.y], R = (o: Obj): Pt => [o.x + o.w / 2, o.y];
  const on = (x: number, d = 0.45) => P(x, d), FL = 90 * t;
  const w0 = on(T.holds, 0.6) * (1 - on(T.cdn - 1.0, 0.35));
  const wUA = on(T.cdn + 0.7, 0.45) * (1 - on(T.other, 0.35)) + on(T.dns + 0.9, 0.45);
  const wAO = on(T.cdn + 1.0, 0.45);
  const wU2E1 = on(T.second + 0.4, 0.4) * (1 - on(T.own - 0.6, 0.35));
  const wU2E2 = on(T.own + 0.1, 0.45) * (1 - on(T.dns - 0.6, 0.3));
  const wE2O = on(T.many + 0.7, 0.45) * (1 - on(T.dns - 0.6, 0.3));
  const wUE2 = on(T.other + 0.2, 0.45) * (1 - on(T.dns - 0.6, 0.3));
  const wUB = on(T.conn - 0.45, 0.4), wBO = on(T.sameO - 0.8, 0.45), wHC = on(T.hc - 0.45, 0.4), wRN = on(T.dns + 0.6, 0.35), wUR = on(T.dns + 1.1, 0.35);

  /* ── captions over the edge that is talking ── */
  const cap: Steps = [[T.miss, 'Miss'], [T.hit, 'Hit'], [T.miss2, 'Miss'], [T.max, 'max-age 3600 s']];
  const capShow = Math.max(k(T.miss, 0.35) * (1 - k(T.own - 0.3, 0.3)), t > T.own ? k(T.miss2, 0.35) * (1 - k(T.long + 0.6, 0.3)) : 0, t > T.long + 1 ? k(T.max, 0.35) * (1 - k(T.notEv, 0.3)) : 0);
  const capY = t > T.own + 0.05 && t < T.long + 1 ? 560 : 200;
  const fadeIn = (p: number) => Math.max(0, (p - 0.75) / 0.25);

  return (<AbsoluteFill>
    {/* wires */}
    <Line p0={R(U1)} p1={L(OR)} draw={w0} flow={FL} sigs={S0} />
    <Line p0={R(U1)} p1={L(E1)} draw={wUA} flow={FL} sigs={SUA} dim={Math.max(dimNY, dimF * 0.6)} />
    <Line p0={R(E1)} p1={L(OR)} draw={wAO} flow={FL} sigs={SAO} dim={Math.max(dimNY, dimF)} />
    <Line p0={R(U2)} p1={L(E1)} draw={wU2E1} flow={FL} sigs={SU2E1} />
    <Line p0={R(U2)} p1={L(E2)} draw={wU2E2} flow={FL} sigs={SU2E2} dim={dimMad} />
    <Line p0={R(E2)} p1={L(OR)} draw={wE2O} flow={FL} sigs={SE2O2} dim={dimMad} />
    <Line p0={R(U1)} p1={L(E2)} draw={wUE2} flow={FL} sigs={SUE2} />
    <Line p0={R(U1)} p1={L(CB)} draw={wUB} flow={FL} sigs={SUB} dim={dimF} />
    <Line p0={R(CB)} p1={L(OR)} draw={wBO} flow={FL} sigs={SBO} dim={dimF} />
    <Line p0={R(RS)} p1={L(NS)} draw={wRN} flow={FL} sigs={SRN} dim={Math.max(dimR, dimF)} />
    <Line p0={[330, U1.y - U1.h / 2]} p1={[330, RS.y + RS.h / 2]} draw={wUR} flow={FL} sigs={SUR} dim={dimR} />
    <Line p0={[960, NS.y + NS.h / 2]} p1={[960, E1.y - E1.h / 2]} draw={wHC} flow={FL} sigs={SHC} dim={Math.max(dimTop, dimF)} />

    {/* second user, slides out from under the first */}
    {(U2.o ?? 0) > 0 && <Box s={U2} name="U2" dim={dimMad}><div style={{...col, opacity: fadeIn(snd) * (1 - k(T.dns - 0.3, 0.3))}}>
      <Head I={Globe}><Glyphs text="Browser" at={0} size={38} /></Head>
      <Sub><Roll size={28} color={G.g2} steps={[[0, 'New York'], [T.mad - 0.5, 'Madrid']]} /></Sub>
      <div style={{height: 72, display: 'flex', alignItems: 'center', gap: 14}}><Ring c={good(cur(t, stat2))} /><Roll size={30} steps={stat2} color={G.g1} /></div>
    </div></Box>}

    {/* the browser */}
    <Box s={U1} name="U1" dim={Math.max(dimNY, dimF * 0.6)}><div style={col}>
      <Head I={Globe}><Glyphs text="Browser" at={T.br + 0.1} size={38} /></Head>
      <Sub><Glyphs text="New York" at={T.br + 0.4} size={28} color={G.g2} weight={500} /></Sub>
      <div style={{height: 72, display: 'flex', alignItems: 'center', gap: 14, opacity: k(T.br + 0.5, 0.4)}}><Ring c={good(cur(t, stat))} /><Roll size={30} steps={stat} color={G.g1} /></div>
    </div></Box>

    {/* backup server slides out from under the origin */}
    {(BK.o ?? 0) > 0 && <Box s={BK} name="BK"><div style={{...col, opacity: fadeIn(bk)}}>
      <Head I={Server}><Glyphs text="Backup server" at={0} size={36} /></Head><Sub><Glyphs text="Frankfurt" at={0} size={28} color={G.g2} weight={500} /></Sub></div></Box>}

    {/* web server → origin */}
    {(OR.o ?? 0) > 0 && <Box s={OR} name="OR" dim={dimF}><div style={col}>
      <Head I={Server}><Roll size={38} steps={[[0, 'Web server'], [T.origin, 'Origin']]} /></Head>
      <Sub><Glyphs text="London" at={T.ws + 0.2} size={28} color={G.g2} weight={500} /></Sub>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 14}}><div style={{opacity: k(T.holds, 0.4)}}><Img size={30} color={SAND} strokeWidth={1.7} style={{display: 'block'}} /></div><Glyphs text={PIC} at={T.holds} size={30} mono weight={500} /></div>
      <Cell p={cO} label={[[0, 'Requests']]} steps={reqs} hot={[[env(t, T.none - 0.2, T.none + 1.1), GREEN], [env(t, T.over - 0.6, T.dont - 0.2), RED]]} />
    </div></Box>}

    {/* CDN B slides out from under CDN A */}
    {(CB.o ?? 0) > 0 && <Box s={CB} name="CB" dim={dimF}><div style={{...col, opacity: fadeIn(spr)}}>
      <Head I={Network}><Roll size={38} steps={[[0, 'CDN'], [T.B, 'CDN B']]} /></Head>
      <Sub><Glyphs text={IPB} at={T.B + 0.4} size={28} color={G.g2} mono weight={500} /></Sub>
      <Cell p={cB} label={bLab} steps={bVal} hot={[[env(t, T.empty, T.those), RED], [env(t, T.pop, T.Afail + 1.4), GREEN], [env(t, T.set, T.set + 1.1), SAND]]} />
    </div></Box>}

    {/* edge in Madrid */}
    {(E2.o ?? 0) > 0 && <Box s={E2} name="E2" dim={dimMad}><div style={{...col, opacity: fadeIn(two) * (1 - k(T.dns - 0.3, 0.3))}}>
      <Head I={Network}><Roll size={38} steps={[[0, 'CDN'], [T.edge + 0.1, 'Edge']]} /></Head>
      <Sub><Glyphs text="Madrid" at={T.many + 0.4} size={28} color={G.g2} weight={500} /></Sub>
      <Cell p={cE2} label={[[0, 'Cache']]} steps={e2Val} hot={[[env(t, T.miss2 - 0.2, T.miss2 + 0.7), RED], [env(t, T.miss2 + 1.1, T.long), SAND]]} />
    </div></Box>}

    {/* edge in New York → CDN A */}
    {(E1.o ?? 0) > 0 && <Box s={E1} name="E1" dim={dimNY}><div style={col}>
      <Head I={Network}><div style={{opacity: k(T.cdn, 0.3)}}><Roll size={38} steps={[[0, 'CDN'], [T.edge, 'Edge'], [T.toA, 'CDN A']]} /></div></Head>
      <Sub><div style={{opacity: k(T.many + 0.2, 0.4)}}><Roll size={28} color={G.g2} steps={[[0, 'New York'], [T.toA + 0.2, IPA]]} /></div></Sub>
      <Cell p={cU} label={e1Lab} steps={e1Val} bar={maxLeft} barOn={maxOn} sweep={Math.max(env(t, T.looks, T.nothing - 0.2, 0.3, 0.2), env(t, T.checks, T.says, 0.3, 0.2))}
        hot={[[isDown, RED], [env(t, T.miss - 0.3, T.so4), RED], [env(t, T.keeps, T.keeps + 1), SAND], [env(t, T.hasIt, T.none), GREEN], [env(t, T.fresh, T.after), GREEN], [env(t, T.stale, T.fr2 - 0.1), RED], [env(t, T.fr2, T.notEv), GREEN], [env(t, T.ma, T.move - 0.2), SAND], [env(t, T.set, T.set + 1.1), SAND], [env(t, T.h1, T.h2), GREEN]]} />
    </div></Box>}

    {/* resolver */}
    {(RS.o ?? 0) > 0 && <Box s={RS} name="RS" dim={dimR}><div style={col}>
      <Head I={Search}><Glyphs text="Resolver" at={T.dns + 0.4} size={38} /></Head>
      <Cell p={cR} label={[[0, 'TTL 300 s']]} steps={rVal} bar={ttlLeft} barOn={ttlOn} hot={[[env(t, T.old - 0.2, e5end), RED], [env(t, e5end + 0.6, T.mix), GREEN], [env(t, T.ttl, T.howA + 1), SAND], [env(t, T.only, f4end), RED], [env(t, f4end + 0.5, T.prob), GREEN]]} />
    </div></Box>}

    {/* name server and its records */}
    {(NS.o ?? 0) > 0 && <Box s={NS} name="NS" dim={Math.max(dimTop, dimF)}><div style={col}>
      <Head I={BookOpen}><Glyphs text="Name server" at={T.dns + 0.6} size={38} /></Head>
      <Sub h={40}><Glyphs text="img.shop.example" at={T.dns + 0.8} size={28} color={G.g2} mono weight={500} step={0.015} /></Sub>
      {[0, 1].map((i) => { const h = i ? rowBh : rowA, p = i ? rB : 1; return <div key={i} style={{height: 62 * p, opacity: i ? fadeIn(p) : k(T.dns + 1.0, 0.4), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
        <div style={{width: 430, height: 52, boxSizing: 'border-box', borderRadius: 4, padding: '0 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: `1.5px solid color-mix(in srgb, ${i ? GREEN : SAND} ${Math.round(100 * h)}%, ${G.g4})`, background: `color-mix(in srgb, ${i ? GREEN : SAND} ${Math.round(18 * h)}%, ${G.g5})`}}>
          <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 28, color: G.g1}}>{i ? 'CDN B' : 'CDN A'}</span>
          <Roll size={28} color={G.g1} steps={i ? [[0, IPB], [T.ten + 0.1, '10%']] : [[0, IPA], [T.ten, '90%']]} /></div></div>; })}
    </div></Box>}

    {/* what just happened at the edge */}
    <div style={{position: 'absolute', left: 560, width: 800, top: capY, textAlign: 'center', opacity: capShow, transform: `translateY(${(1 - capShow) * 12}px)`, filter: `blur(${(1 - capShow) * 6}px)`}}>
      <Roll size={48} steps={t > T.long + 1 ? [[0, 'max-age 3600 s']] : cap.slice(0, 3)} color={cur(t, cap) === 'Miss' ? RED : cur(t, cap) === 'Hit' ? GREEN : SAND} /></div>

    <Reveal at={T.multi} dur={1.4} term="Multi-CDN" def="Two CDNs behind the same name" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: [...revealCues(T.multi)] as Cue[]}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'CDN and multi-CDN', 'A second CDN behind the same name');
