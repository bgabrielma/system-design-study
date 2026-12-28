/**
 * HTTP request and response (narrator am_michael). One continuous scene:
 *   Browser and API server sit on the two sides, as in the TCP lesson, and hold what each one knows.
 *   Centre card M1: open connection → request (method, path, headers, body) → the request that is being discussed
 *   Card M2 slides out from under it: response → the four status classes → 401 / 403 → lost answer → second copy of the request
 *   Orders live in a database panel inside the server; with two servers it slides out and sits between them
 *   Methods: M2 grows into the "Idempotent" set, with M1 ("Safe") inside it and POST outside
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ban, Database, Globe, Lock, Package, Pencil, Reply, Search, Server, Trash2, Check, X as XIcon} from 'lucide-react';
import {Cue, D, letterSpacing, makePoster, makeStage, measure, MONO, FONT, Reveal, revealCues, Scene, useFontsReady, useT, W} from '../ds';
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
  london: at('London'), open: at('open,'), enc: at('encrypted'), browser: at('browser can'), post: at('Post,'), slash: at('slash orders'), first: at('first line'), method: at('The method'), path: at('The path'),
  headers: at('the headers'), host: at('The host'), format: at('the format'), token: at('a token'), who: at('who is asking'), body: at('the body, which'), one: at('one keyboard'),
  works: at('server works'), answers: at('and answers'), shape: at('same shape'), status: at('A status'), created: at('created.'), header: at('A header'), lives: at('new order lives'), abody: at('a body.'),
  digit: at('first digit'), act: at('has to act'), two: at('Two:', a.b2), worked: at('it worked'), three: at('Three:'), addr: at('another address'), four: at('Four:'), yours: at('your request.', a.b3), change: at('change it'), five: at('Five:'), failed: at('failed,'), fine: at('looked fine'), later: at('The same one'),
  second: at('One second later'), same: at('Same browser'), asks42: at('It asks for'), forgets: at('forgets the'), srvAns: at('server answers'), n401: at('four oh one'), whoAre: at('Who are you?'), n403: at('Not four oh three'), understood: at('I understood'), still: at('you still'),
  spoke: at('They spoke'), know: at('not know'), because: at('Because every'), alone: at('alone.'), sharing: at('Sharing a'), means: at('it means.'), stateless: at('stateless.'),
  c6: a.c6, stores: at('stores nothing'), o42: at('Order 42 is'), db: at('the database'), proto: at('the protocol'), nothing: at('nothing between'),
  identity: at('So identity'), every: at('every request,', a.c7), cookie: at('a cookie'), tok2: at('a token.', a.c7), both: at('Both are'), buys: at('that buys'), add: at('Add a'), srv2: at('second server'),
  carries: at('request carries'), either: at('either one'), can: at('can answer'), unless: at('Unless'), session: at('your session'), memory: at('own memory'), then2: at('Then the second'), asks2: at('asks again'), who2: at('who are you?', a.c10), store: at('a store'), read: at('both can read'),
  back: at('Now go back'), post2: at('that Post,'), brk: at('break it'), d2: a.d2, creates: at('creates order 42'), sends: at('sends the answer'), conn: at('Then the connection'), drops: at('drops.'),
  reqLost: at('the request get'), ansLost: at('or the answer'), ny: at('From New York'), looks: at('both look'), may: at('order may exist'), mayNot: at('it may not'),
  suppose: at('Suppose'), again: at('sends it again'), told: at("does what it's"), n43: at('order 43'), click: at('One click'), twoK: at('two keyboards'),
  twice: at('So what can'), get: at('Get only'), reads: at('reads.'), noChange: at('Nothing changes'), safe: at('safe.'), put: at('Put says'), like: at('look like this'), once: at('Once or'), fiveT: at('five times'), ends: at('it ends'), idem: at('idempotent.'),
  del: at('Delete,'), ans2: at('The second answer'), diff: at('different,'), gone: at('as gone'), all: at('Everything safe'), also: at('also idempotent'), neither: at('But Post'), nei: at('neither,'), should: at("shouldn't repeat"), own: at('its own.', a.d9),
  fix: at('The fix'), recog: at('recognizable'), picks: at('picks a'), key: at('random key'), sendsKey: at('and sends it'), lost2: at('The answer gets'), lostW: at('lost again'), repeats: at('repeats the'), sameKey: at('same key'),
  seen: at('has seen'), createsN: at('creates nothing'), saved: at('saved answer'), e3o: at('order 42.', a.e3), ik: at('an idempotency key'), wont: at("HTTP won't"), yourSrv: at('Your server'), newClick: at('a new click'), newKey: at('a new key'), other: at('Otherwise'), never: at('would never'),
  f1: a.f1, f2: a.f2, stands: at('stands alone'), any: at('any server', a.f2), only: at('only an idempotent'), rep: at('repeated blindly'),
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
/** One message through a card. `half`: it never gets past the card. */
type Send = {at: number; c: string; back?: boolean; half?: boolean; second?: number; to?: 'A' | 'B'};
const HD = 0.5, t2 = (s: Send) => s.second ?? s.at + HD + 0.1, arr = (s: Send) => t2(s) + HD;
const nearSigs = (ss: Send[]): HSig[] => ss.filter((s) => !(s.back && s.half)).map((s) => (s.back ? {at: t2(s), d: HD, c: s.c, back: true} : {at: s.at, d: HD, c: s.c}));
const farSigs = (ss: Send[]): HSig[] => ss.filter((s) => s.back || !s.half).map((s) => (s.back ? {at: s.at, d: HD, c: s.c, back: true} : {at: t2(s), d: HD, c: s.c}));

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

/* ── the two parts of the first line, and what they say over time ── */
const M1a: Steps = [[0, 'Open'], [T.enc, 'Encrypted'], [T.post, 'POST'], [T.asks42, 'GET'], [T.back + 0.2, 'POST'], [T.get, 'GET'], [T.put, 'PUT'], [T.del, 'DELETE'], [T.all, 'GET'], [T.fix + 0.2, 'POST'], [T.f1, 'GET'], [T.only, 'PUT']];
const M1b: Steps = [[0, '/orders'], [T.asks42 + 0.1, '/orders/42'], [T.back + 0.3, '/orders'], [T.get + 0.1, '/orders/42'], [T.ans2 + 0.2, '204'], [T.all, 'Safe'], [T.fix + 0.3, '/orders'], [T.f1 + 0.1, '/orders/42']];
const I1: [number, Icon][] = [[0, Lock], [T.post, Package], [T.asks42, Search], [T.back + 0.2, Package], [T.get, Search], [T.put, Pencil], [T.del, Trash2], [T.all, Search], [T.fix + 0.2, Package], [T.f1, Search], [T.only, Pencil]];
const M2a: Steps = [[0, '201'], [T.three, '303'], [T.four, '400'], [T.five, '503'], [T.asks42, '401'], [T.n403 + 0.2, '403'], [T.spoke, '401'], [T.identity + 0.3, '200'], [T.back, '201'], [T.twice, 'GET'], [T.put + 0.15, 'PUT'], [T.del + 0.15, 'DELETE'], [T.fix, '201']];
const M2b: Steps = [[0, 'Created'], [T.three + 0.1, 'See Other'], [T.four + 0.1, 'Bad Request'], [T.five + 0.1, 'Unavailable'], [T.asks42 + 0.1, 'Unauthorized'], [T.n403 + 0.3, 'Forbidden'], [T.spoke + 0.1, 'Unauthorized'], [T.identity + 0.4, 'OK'], [T.back + 0.1, 'Created'], [T.twice + 0.1, '/orders/42'], [T.ans2 + 0.4, '404'], [T.fix + 0.1, 'Created']];
const I2: [number, Icon][] = [[0, Reply], [T.four, XIcon], [T.identity + 0.3, Reply], [T.drops, XIcon], [T.click - 0.4, Reply], [T.twice, Search], [T.put + 0.15, Pencil], [T.del + 0.15, Trash2], [T.fix, Reply], [T.lostW, XIcon], [T.saved, Reply]];

/* ── messages: S1 goes through card 1, S2 through card 2 ── */
const S1: Send[] = [
  {at: T.slash + 0.5, c: BLUE}, {at: T.one, c: BLUE},
  {at: T.same, c: BLUE}, {at: T.asks42 + 0.5, c: BLUE}, {at: T.forgets + 0.2, c: BLUE}, {at: T.spoke + 0.2, c: BLUE}, {at: T.sharing, c: BLUE}, {at: T.proto, c: BLUE}, {at: T.every - 0.3, c: BLUE}, {at: T.both, c: BLUE}, {at: T.buys, c: BLUE},
  {at: T.brk - 0.2, c: BLUE},
  {at: T.again, c: BLUE}, {at: T.get + 0.1, c: BLUE}, {at: T.noChange, c: BLUE},
  {at: T.put + 0.4, c: BLUE}, {at: T.once - 0.3, c: BLUE}, {at: T.fiveT, c: BLUE},
  {at: T.del + 0.1, c: BLUE}, {at: T.ans2 + 0.5, c: SAND, back: true},
  {at: T.sendsKey, c: BLUE}, {at: T.repeats, c: BLUE}, {at: T.sameKey + 0.1, c: BLUE}, {at: T.newKey + 0.4, c: BLUE},
];
const S2: Send[] = [
  {at: T.answers, c: SAND, back: true}, {at: T.abody - 0.2, c: SAND, back: true},
  {at: T.act - 0.2, c: SAND, back: true}, {at: T.worked, c: SAND, back: true}, {at: T.three + 0.4, c: SAND, back: true}, {at: T.yours, c: RED, back: true}, {at: T.failed, c: RED, back: true}, {at: T.later + 0.3, c: SAND, back: true},
  {at: T.n401, c: RED, back: true}, {at: T.understood, c: RED, back: true}, {at: T.know - 0.2, c: RED, back: true}, {at: T.sharing + 1.2, c: SAND, back: true}, {at: T.nothing + 0.4, c: SAND, back: true}, {at: T.cookie, c: SAND, back: true},
  {at: T.sends, c: SAND, back: true, half: true}, {at: T.twoK - 0.4, c: SAND, back: true},
  {at: T.reads, c: BLUE}, {at: T.noChange + 0.8, c: BLUE}, {at: T.like + 0.1, c: BLUE}, {at: T.once + 0.3, c: BLUE}, {at: T.fiveT + 0.6, c: BLUE},
  {at: T.del + 0.9, c: BLUE}, {at: T.ans2 + 1.1, c: SAND, back: true},
  {at: T.lost2 - 0.1, c: SAND, back: true, half: true}, {at: T.saved - 0.6, c: SAND, back: true}, {at: T.yourSrv, c: SAND, back: true}, {at: T.never, c: SAND, back: true},
];
/* with two servers: the same card, one server or the other */
const SS: Send[] = [
  {at: T.srv2 - 0.2, c: BLUE, to: 'A'}, {at: T.carries, c: BLUE, to: 'A'}, {at: T.either, c: BLUE, to: 'B'}, {at: T.session - 0.2, c: BLUE, to: 'A'}, {at: T.then2 - 0.1, c: BLUE, to: 'B'}, {at: T.asks2 + 0.4, c: RED, back: true, to: 'B'}, {at: T.read, c: BLUE, to: 'B'},
  {at: T.any - 0.1, c: BLUE, to: 'A'}, {at: T.any + 0.6, c: BLUE, to: 'B'}, {at: T.only + 0.2, c: BLUE, to: 'A'}, {at: T.only + 1.1, c: BLUE, to: 'B'}, {at: T.rep, c: BLUE, to: 'B'},
];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const pres = (iv: [number, number][], u = 0.6, d = 0.5) => Math.max(0, ...iv.map(([t0, t1]) => X([[t0, 0], [t0 + u, 1]]) * (1 - X([[t1, 0], [t1 + d, 1]]))));
  const NEVER = END + 9;
  const max2 = (l: [number, string][]) => { let h = 0, c = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };

  /* ── phases ── */
  const stat = X([[T.works - 0.2, 0], [T.works + 0.5, 1]]);                              // what each side is doing
  const mem = X([[T.created - 0.2, 0], [T.created + 0.6, 1]]);                            // what each side holds
  const sp = pres([[T.add, T.back - 0.1], [T.stands + 0.4, NEVER]], 0.9, 0.9);             // one server → two
  const cls = pres([[T.digit, T.second - 0.4]]);                                         // status classes
  const nest = pres([[T.all, T.fix - 0.3]], 0.65, 0.65);                                   // the sets of methods

  /* ── the two sides ── */
  const PW = 400, inBR = k(0.25, 0.6), inSV = k(0.45, 0.6), CY = 560;
  const H = 150 + 82 * stat + 226 * mem;
  const BR: Obj = {x: 340, y: CY, w: PW * mix(0.7, 1, inBR), h: H * mix(0.7, 1, inBR), o: inBR};
  const SV: Obj = {x: 1580, y: mix(CY, 275, sp), w: PW * mix(0.7, 1, inSV), h: mix(H, 226, sp) * mix(0.7, 1, inSV), o: inSV};
  const SB: Obj = {x: 1580, y: mix(CY, 845, sp), w: mix(PW - 10, PW, sp), h: mix(H - 10, 226, sp), o: sp > 0.004 ? 1 : 0};

  /* ── the orders ── */
  const n1 = pres([[T.lives - 0.1, T.back + 0.2], [T.creates + 0.5, T.del + 1.0], [T.sendsKey + 1.0, NEVER]]);
  const n2 = pres([[T.n43 - 0.1, T.twice - 0.1], [T.store - 0.2, T.back - 0.4], [T.never - 0.2, T.f1]]);
  const dbh = 66 + 64 * (n1 + n2) + 12 * Math.min(1, n1 + n2);
  const DB: Obj = {x: 1580, y: mix(CY + H / 2 - 216 + dbh / 2, CY, sp), w: mix(340, 380, sp), h: dbh * mix(0.6, 1, mem), o: mem > 0.9 ? 1 : 0};
  const row1: Steps = [[0, 'Keyboard'], [T.like + 1.0, 'Mouse'], [T.del + 2.2, 'Key k7']];
  const row2a: Steps = [[0, 'Session'], [T.back + 1, 'Order 43'], [T.f1 + 2, 'Session']], row2b: Steps = [[0, '9f3a'], [T.back + 1, 'Keyboard'], [T.twice + 1, 'Key k8']];

  /* ── rows inside the cards ── */
  const rHost = pres([[T.host, T.works - 0.1], [T.f1 + 0.3, T.only - 0.2]]), rType = pres([[T.format, T.works - 0.1]]);
  const rAuth = pres([[T.token, T.works - 0.1], [T.forgets - 0.5, T.back - 0.1], [T.f1 + 0.4, T.only - 0.1]]);
  const rBody = pres([[T.body - 0.1, T.works - 0.1], [T.like - 0.4, T.del - 0.2]]), rKey = pres([[T.sendsKey - 0.1, T.f1 - 0.1]]);
  const q0 = pres([[T.header, T.second - 0.6]]), q1 = pres([[T.abody - 0.1, T.second - 0.6]]), q2 = pres([[T.digit + 0.1, T.second - 0.7]]), q3 = pres([[T.digit + 0.2, T.second - 0.8]]), qBody = pres([[T.like - 0.2, T.del - 0.2]]);
  const RH = 68, TOP = 108, R1 = rHost + rType + rAuth + rBody + rKey, R2 = q0 + q1 + q2 + q3 + qBody;
  const born = k(T.open - 0.2, 0.5), hasPath = X([[T.slash - 0.2, 0], [T.slash + 0.3, 1]]);
  const SZ = 34, cell = (s: Steps) => 40 + labelW(t, s, SZ);
  const top1 = 88 + 32 + 16 + cell(M1a) + (12 + cell(M1b)) * hasPath, top2 = 88 + 32 + 16 + cell(M2a) + 12 + cell(M2b);
  const h1 = TOP + RH * R1 + 8 * Math.min(1, R1), h2 = TOP + RH * R2 + 8 * Math.min(1, R2);
  const w1 = mix(top1, Math.max(top1, 600), Math.min(1, R1)), w2 = mix(top2, Math.max(top2, 600), Math.min(1, R2));

  /* ── the two cards: one lane each, one tucks under the other ── */
  const P1 = 1 - pres([[T.digit - 0.2, T.second - 0.1]]);
  const P2 = pres([[T.answers - 0.3, T.second + 1.0], [T.srvAns - 0.5, T.add - 0.6], [T.sends - 0.5, T.fix + 0.2], [T.lost2 - 0.5, T.f1 + 0.1]]);
  const q = P1 * P2, GAP = 64;
  const M1: Obj = {x: 960, y: CY - (GAP + h2) / 2 * q, w: mix(Math.min(w1, w2 - 10), w1, P2 < 0.01 ? 1 : Math.min(1, P1 / 0.6)) * mix(0.6, 1, born), h: mix(Math.min(h1, h2 - 10), h1, P2 < 0.01 ? 1 : P1) * mix(0.6, 1, born), o: born > 0.02 && P1 > 0.004 ? 1 : 0};
  const M2: Obj = {x: 960, y: CY + (GAP + h1) / 2 * q, w: mix(Math.min(w2, w1 - 10), w2, Math.min(1, P2 / 0.6)), h: mix(Math.min(h2, h1 - 10), h2, P2), o: P2 > 0.004 ? 1 : 0};
  if (nest > 0) { M1.x = mix(M1.x, 812, nest); M1.y = mix(M1.y, 520, nest); M1.w = mix(M1.w, 256, nest); M1.h = mix(M1.h, 190, nest); M2.y = mix(M2.y, 480, nest); M2.w = mix(M2.w, 620, nest); M2.h = mix(M2.h, 340, nest); }
  const p3 = pres([[T.neither - 0.2, T.fix - 0.7]]);
  const M3: Obj = {x: 960, y: mix(M2.y + M2.h / 2 - 60, 770, p3), w: 88 + 32 + 16 + 40 + measure('POST', SZ), h: TOP, o: p3 > 0.004 ? 1 : 0};
  const in1 = Math.min(1, Math.max(0, (P1 - 0.72) / 0.26)), in2 = Math.min(1, Math.max(0, (P2 - 0.72) / 0.26));
  const flat = Math.max(0, 1 - nest / 0.35), deep = Math.max(0, (nest - 0.75) / 0.25);

  /* ── wires ── */
  const FL = 110 * t, bl = BR.x + BR.w / 2, sl = SV.x - SV.w / 2;
  const dn = (iv: [number, number][]) => pres(iv, 0.4, 0.3);
  const near1 = dn([[0.9, T.digit - 0.3], [T.second + 0.7, T.drops], [T.suppose, T.all - 0.4], [T.fix + 0.8, NEVER]]), far1 = dn([[0.9, T.digit - 0.3], [T.second + 0.7, T.add - 0.3], [T.back + 0.8, T.drops], [T.suppose, T.all - 0.4], [T.fix + 0.8, T.stands]]);
  const near2 = dn([[T.answers - 0.1, T.second + 0.6], [T.srvAns + 0.1, T.add - 0.8], [T.click - 0.3, T.all - 0.4], [T.seen, T.f1 - 0.2]]), far2 = dn([[T.answers - 0.1, T.second + 0.6], [T.srvAns + 0.1, T.add - 0.8], [T.sends - 0.25, T.drops], [T.click - 0.3, T.all - 0.4], [T.lost2 - 0.25, T.f1 - 0.2]]);
  const elbow = dn([[T.add + 0.8, T.back - 0.4], [T.stands + 1.2, NEVER]]);
  const toDB = dn([[T.add + 1.0, T.back - 0.4], [T.stands + 1.3, NEVER]]);
  const ex = (M1.x + M1.w / 2 + sl) / 2, m1r = M1.x + M1.w / 2;

  /* ── lights ── */
  const hit = (l: number[], u = 0.4) => 0.8 * Math.max(0, ...l.map((x) => env(t, x - 0.15, x + u)));
  const landS = [...S1, ...S2].filter((s) => !s.back && !s.half).map(arr), landB = [...S1, ...S2, ...SS].filter((s) => s.back && !s.half).map((s) => [arr(s), s.c] as [number, string]);
  const fromBR = max2([...landB.map(([x, c]) => [hit([x]), c] as [number, string]), [env(t, T.browser, T.post - 0.6), BLUE], [env(t, T.act, T.act + 0.8), SAND], [env(t, T.addr - 0.6, T.addr + 0.8), SAND], [env(t, T.yours, T.change + 1.4), RED], [env(t, T.ny, T.looks + 0.9), RED], [env(t, T.click, T.twoK), BLUE], [env(t, T.recog - 0.4, T.recog + 0.6), SAND], [env(t, T.picks, T.key + 0.8), BLUE], [env(t, T.newClick, T.newKey + 0.5), BLUE], [env(t, T.should, T.own + 0.6), RED]]);
  Object.assign(BR, fromBR);
  Object.assign(SV, max2([[hit(landS), BLUE], [hit(SS.filter((s) => s.to === 'A').map(arr)), BLUE], [env(t, T.works, T.answers), SAND], [env(t, T.act, T.act + 0.8), SAND], [env(t, T.failed, T.fine + 0.9), RED], [env(t, T.whoAre, T.whoAre + 0.9), RED], [env(t, T.session, T.memory + 0.7), SAND], [env(t, T.read, T.read + 0.8), GREEN], [env(t, T.yourSrv, T.yourSrv + 1.1), SAND], [env(t, T.know - 0.3, T.know + 0.5), RED]]));
  Object.assign(SB, max2([[hit(SS.filter((s) => s.to === 'B' && !s.back).map(arr)), BLUE], [env(t, T.asks2, T.who2 + 1.0), RED], [env(t, T.read, T.read + 0.8), GREEN]]));
  Object.assign(DB, max2([[env(t, T.o42, T.db + 0.9), SAND], [env(t, T.store, T.read + 0.8), GREEN], [env(t, T.noChange, T.safe + 0.6), GREEN], [env(t, T.ends, T.idem - 0.3), GREEN], [env(t, T.createsN, T.saved), GREEN], [env(t, T.gone - 0.4, T.gone + 0.6), SAND]]));
  Object.assign(M1, max2([[env(t, T.enc, T.enc + 1.0), GREEN], [env(t, T.first, T.first + 1.0), BLUE], [env(t, T.alone - 0.6, T.alone + 0.6), SAND], [env(t, T.carries, T.either - 0.2), SAND], [env(t, T.reqLost, T.ansLost - 0.2), RED], [env(t, T.told - 0.9, T.n43), BLUE], [env(t, T.safe - 0.3, T.safe + 0.6), GREEN], [env(t, T.all, T.also), GREEN], [env(t, T.stands - 0.4, T.any), SAND], [env(t, T.only, T.rep + 1.4), GREEN], [env(t, T.wont, T.wont + 1.0), RED]]));
  Object.assign(M2, max2([[env(t, T.shape - 0.4, T.shape + 0.5), SAND], [env(t, T.srvAns, T.whoAre + 0.9), RED], [env(t, T.n403, T.still + 0.9), RED], [env(t, T.drops, T.reqLost - 0.2), RED], [env(t, T.ansLost, T.ansLost + 0.9), RED], [env(t, T.lostW, T.repeats + 0.6), RED], [env(t, T.saved - 0.3, T.e3o + 0.9), GREEN], [env(t, T.also - 0.1, T.also + 1.2), GREEN]]));
  Object.assign(M3, max2([[env(t, T.nei - 0.2, T.own + 0.5), RED]]));

  /* ── inner pieces ── */
  const tone = (hot: number, hc: string, bg = 20) => ({border: `1.5px solid color-mix(in srgb, ${hc} ${Math.round(100 * hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${hc} ${Math.round(bg * hot)}%, ${G.g5})`});
  const Cell = (s: Steps, hot = 0, hc = BLUE, p = 1) => <div style={{width: cell(s) * p, height: 60, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', opacity: Math.min(1, p * 3), ...tone(hot, hc)}}>{p > 0.97 && <Roll size={SZ} steps={s} />}</div>;
  /** one line in a card: name on the left, value on the right */
  const Line = (key: string, p: number, l: Steps, v: Steps, hot = 0, hc = BLUE, w = 540, rh = RH) => p > 0.01 && <div key={key} style={{height: rh * p, opacity: Math.max(0, (p - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center'}}>
    <div style={{width: w, height: rh - 10, boxSizing: 'border-box', padding: '0 20px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...tone(hot, hc)}}>
      <Roll size={26} steps={l} color={G.g2} /><MRoll size={26} steps={v} /></div></div>;
  const card = (cells: React.ReactNode, lines: React.ReactNode, o: number) => <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: o}}><div style={{height: 76, display: 'flex', alignItems: 'center', gap: 16}}>{cells}</div>{lines}</div>;

  const authHot = max2([[env(t, T.token, T.who + 1.0), BLUE], [env(t, T.forgets, T.srvAns), RED], [env(t, T.cookie, T.both + 1.6), BLUE], [env(t, T.identity, T.every), BLUE]]);
  const keyHot = max2([[env(t, T.sendsKey, T.sendsKey + 1.4), BLUE], [env(t, T.sameKey - 0.2, T.seen + 1.2), GREEN], [env(t, T.ik, T.ik + 1.4), SAND], [env(t, T.newKey, T.other), BLUE]]);
  const classHot = (x0: number, x1: number, c: string) => [env(t, x0, x1), c] as [number, string];
  const c0 = max2([[env(t, T.header, T.lives + 1.0), SAND], classHot(T.two, T.three - 0.2, GREEN)]), c1 = max2([[env(t, T.abody, T.abody + 0.8), SAND], classHot(T.three, T.four - 0.8, SAND)]), c2 = max2([classHot(T.four, T.five - 0.8, RED)]), c3 = max2([classHot(T.five, T.later + 1.6, RED)]);

  const side = (icon: React.ReactNode, name: React.ReactNode, place: React.ReactNode, st: Steps, sc: string, s: number, extra: React.ReactNode, tall: number) => (
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', paddingTop: mix(27, 24, tall)}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18, flexShrink: 0}}>{icon}{name}</div>
      <div style={{height: 40, display: 'flex', alignItems: 'center', flexShrink: 0}}>{place}</div>
      <div style={{height: 84 * s, opacity: Math.max(0, (s - 0.75) / 0.25), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0}}><Ring c={sc} /><Roll size={32} steps={st} color={G.g1} /></div>
      {extra}
    </div>);
  const Num = (l: Steps, v: Steps, hot: number, hc: string, tick = 0) => (
    <div style={{height: 104, flexShrink: 0, display: 'flex', alignItems: 'center'}}><div style={{width: 340, height: 84, boxSizing: 'border-box', padding: '0 22px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'space-between', ...tone(hot, hc)}}>
      <Roll size={28} steps={l} color={G.g2} /><span style={{display: 'flex', alignItems: 'center', gap: 12}}><Roll size={38} steps={v} /><span style={{width: 28 * tick, height: 28, overflow: 'hidden', transform: `scale(${tick})`}}><Check size={28} color={GREEN} strokeWidth={2.6} style={{display: 'block'}} /></span></span></div></div>);

  const bStat: Steps = [[0, 'Waiting'], [arr(S2[0]), 'Has its order'], [T.two, 'Done'], [T.three, 'One more step'], [T.four, 'Has to change it'], [T.five, 'Can try later'], [T.second, 'Same browser'], [T.n401 + 0.8, 'Not let in'], [T.identity, 'Sends its token'], [T.either, 'Got its answer'], [T.asks2, 'Not let in'], [T.read, 'Got its answer'], [T.back, 'Waiting'], [T.drops, 'No answer'], [T.suppose, 'Trying again'], [T.twoK, 'Two orders'], [T.twice, 'Repeating'], [T.ans2 + 0.9, 'Got its answers'], [T.neither, 'Should not repeat'], [T.fix, 'Ready'], [T.sendsKey, 'Waiting'], [T.lostW, 'No answer'], [T.repeats, 'Trying again'], [T.saved + 0.7, 'One order'], [T.newClick, 'New order'], [T.f1, 'Ready']];
  const sStat: Steps = [[0, 'Working 40 ms'], [T.answers + 0.2, 'Answered'], [T.failed, 'Failed'], [T.second, 'Ready'], [T.whoAre, 'Who are you?'], [T.n403 + 0.2, 'Not allowed'], [T.spoke, 'Who are you?'], [T.proto, 'Remembers nothing'], [T.every + 0.6, 'Knows who asks'], [T.add, 'Ready'], [T.session, 'Holds the session'], [T.store, 'Ready'], [T.creates, 'Order created'], [T.told, 'Working'], [T.n43, 'Order created'], [T.twice, 'Ready'], [T.noChange, 'Nothing changed'], [T.put, 'Ready'], [T.like + 1.0, 'Order changed'], [T.ends, 'Same order'], [T.del, 'Ready'], [T.del + 1.0, 'Order deleted'], [T.fix, 'Ready'], [T.sendsKey + 1.0, 'Order created'], [T.seen, 'Knows this key'], [T.createsN, 'Creates nothing'], [T.newClick, 'Ready'], [T.never - 0.2, 'Order created'], [T.f1, 'Ready']];
  const s2Stat: Steps = [[0, 'Ready'], [T.asks2, 'Who are you?'], [T.store, 'Ready']];
  const cur = (s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
  const bad = ['Not let in', 'No answer', 'Two orders', 'Failed', 'Who are you?', 'Not allowed', 'Has to change it', 'Should not repeat'], good = ['Has its order', 'Done', 'Got its answer', 'Got its answers', 'One order', 'Knows who asks', 'Nothing changed', 'Same order', 'Creates nothing', 'Knows this key'];
  const sc = (s: string) => (bad.includes(s) ? RED : good.includes(s) ? GREEN : SAND);
  const okTick = Math.max(pres([[arr(S2[0]) + 0.2, T.back]], 0.4, 0.3), pres([[T.saved + 0.8, T.newClick]], 0.4, 0.3));

  const title: Steps = [[T.first, 'Request'], [T.answers, 'Response'], [T.digit, 'Who has to act?'], [T.second, 'One second later'], [T.n401, '401: who are you?'], [T.n403 + 0.2, '403: understood, but no'], [T.spoke, '401: who are you?'], [T.stateless + 0.8, 'Stateless'], [T.cookie, 'Identity in a header'], [T.srv2, 'Two servers'], [T.either, 'Any server can answer'], [T.session, 'Session in one memory'], [T.store, 'Shared session store'],
    [T.back + 0.2, 'The same order'], [T.drops, 'Connection lost'], [T.reqLost, 'Lost request?'], [T.ansLost, 'Lost answer?'], [T.may, 'Order 42: yes or no?'], [T.suppose, 'Send it again?'], [T.click, 'One click, two keyboards'], [T.twice, 'What can repeat?'], [T.safe, 'Safe'], [T.put, 'What can repeat?'], [T.idem + 0.9, 'Idempotent'], [T.neither, 'POST is neither'], [T.fix, 'Recognize the repeat'], [T.ik, 'Idempotency key'], [T.newClick, 'New click, new key'], [T.f1 + 0.1, 'Every request'], [T.stands, 'Every request stands alone'], [T.any, 'Any server can take it'], [T.only, 'Repeat only if idempotent']];

  const cardM1 = (M1.o ?? 0) > 0 && <Box key="M1" s={M1} name="M1">
    {flat > 0 && card(<><Ic steps={I1} s={32} />{Cell(M1a, Math.max(env(t, T.method, T.path - 0.2), env(t, T.post, T.post + 0.8)))}{hasPath > 0.01 && Cell(M1b, Math.max(env(t, T.path, T.path + 1.2), env(t, T.ans2 + 0.3, T.gone)), t > T.ans2 - 1 ? SAND : BLUE, hasPath)}</>, <>
      {Line('h', rHost, [[0, 'Host']], [[0, 'api.shop.example']], env(t, T.host, T.format - 0.1))}
      {Line('t', rType, [[0, 'Content-Type']], [[0, 'application/json']], env(t, T.format, T.token - 0.2))}
      {Line('a', rAuth, [[0, 'Authorization'], [T.cookie - 0.1, 'Cookie'], [T.tok2, 'Authorization']], [[0, 'Bearer 9f3a'], [T.works + 1, 'None'], [T.identity, 'Bearer 9f3a'], [T.cookie - 0.1, 'sid=9f3a'], [T.tok2, 'Bearer 9f3a']], authHot.hot, authHot.hc)}
      {Line('b', rBody, [[0, 'Body']], [[0, '{"item": "keyboard"}'], [T.works + 1, '{"item": "mouse"}']], Math.max(env(t, T.body, T.one + 0.9), env(t, T.like, T.once)))}
      {Line('k', rKey, [[0, 'Idempotency-Key']], [[0, 'k7'], [T.newKey, 'k8']], keyHot.hot, keyHot.hc)}
    </>, in1 * flat * Math.min(1, Math.max(0, (born - 0.9) / 0.1)))}
    {deep > 0 && <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, opacity: deep}}><Glyphs text="Safe" at={T.all + 0.45} size={34} /><div style={{display: 'flex', alignItems: 'center', gap: 14}}><Search size={28} color={G.g1} strokeWidth={1.7} />{Cell([[0, 'GET']])}</div></div>}
  </Box>;
  const cardM2 = (M2.o ?? 0) > 0 && <Box key="M2" s={M2} name="M2">
    {flat > 0 && card(<><Ic steps={I2} s={32} />{Cell(M2a, Math.max(env(t, T.status, T.header - 0.2), env(t, T.digit, T.act + 0.7), cls * env(t, T.two, T.later + 1.4) * 0.6), t > T.four && t < T.second ? RED : SAND)}{Cell(M2b, env(t, T.ans2 + 0.5, T.gone + 0.4), SAND)}</>, <>
      {Line('0', q0, [[0, 'Location'], [T.digit, '2xx']], [[0, '/orders/42'], [T.digit, 'It worked']], c0.hot, c0.hc)}
      {Line('1', q1, [[0, 'Body'], [T.digit + 0.1, '3xx']], [[0, '{"id": 42, ...}'], [T.digit + 0.1, 'One more step']], c1.hot, c1.hc)}
      {Line('2', q2, [[0, '4xx']], [[0, 'Problem in the request']], c2.hot, c2.hc)}
      {Line('3', q3, [[0, '5xx']], [[0, 'Server failed']], c3.hot, c3.hc)}
      {Line('b', qBody, [[0, 'Body']], [[0, '{"item": "mouse"}']], env(t, T.like, T.once))}
    </>, in2 * flat)}
    {deep > 0 && <div style={{position: 'absolute', inset: 0, opacity: deep}}>
      <div style={{position: 'absolute', left: 0, right: 0, top: 26, display: 'flex', justifyContent: 'center'}}><Glyphs text="Idempotent" at={T.all + 0.45} size={36} /></div>
      <div style={{position: 'absolute', left: 340, width: 232, top: 115, height: 190, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 16}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Pencil size={28} color={G.g1} strokeWidth={1.7} />{Cell([[0, 'PUT']])}</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Trash2 size={28} color={G.g1} strokeWidth={1.7} />{Cell([[0, 'DELETE']])}</div></div></div>}
  </Box>;
  const m2Top = t > T.digit - 0.3 && t < T.second + 0.9;      // the response stays on top while the request hides under it

  return (<AbsoluteFill>
    {/* wires */}
    <PWire pts={[[bl, M1.y], [M1.x - M1.w / 2, M1.y]]} draw={near1} sigs={nearSigs([...S1, ...SS])} flow={FL} />
    <PWire pts={[[m1r, M1.y], [sl, M1.y]]} draw={far1} sigs={farSigs(S1)} flow={FL} />
    <PWire pts={[[bl, M2.y], [M2.x - M2.w / 2, M2.y]]} draw={near2} fromEnd sigs={nearSigs(S2)} flow={t > T.twice && t < T.all ? FL : -FL} />
    <PWire pts={[[M2.x + M2.w / 2, M2.y], [sl, M2.y]]} draw={far2} fromEnd sigs={farSigs(S2)} flow={t > T.twice && t < T.all ? FL : -FL} />
    {elbow > 0 && (['A', 'B'] as const).map((to) => <PWire key={to} pts={[[m1r, M1.y], [ex, M1.y], [ex, to === 'A' ? SV.y : SB.y], [sl, to === 'A' ? SV.y : SB.y]]} draw={elbow} sigs={farSigs(SS.filter((s) => s.to === to))} flow={FL} />)}
    {toDB > 0 && <><PWire pts={[[DB.x, SV.y + SV.h / 2], [DB.x, DB.y - DB.h / 2]]} draw={toDB} flow={FL} sigs={[{at: T.read, d: 0.4, c: SAND, back: true}]} /><PWire pts={[[DB.x, SB.y - SB.h / 2], [DB.x, DB.y + DB.h / 2]]} draw={toDB} flow={FL} sigs={[{at: T.read + 0.2, d: 0.4, c: SAND, back: true}]} /></>}

    {/* cards */}
    {(M3.o ?? 0) > 0 && <Box s={M3} name="M3"><div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: Math.min(1, Math.max(0, (p3 - 0.7) / 0.3))}}><Ban size={32} color={G.g1} strokeWidth={1.7} />{Cell([[0, 'POST']])}</div></Box>}
    {m2Top ? [cardM1, cardM2] : [cardM2, cardM1]}

    {/* the two sides */}
    <Box s={BR} name="BR">{side(<Globe size={38} color={G.g1} strokeWidth={1.7} />, <Glyphs text="Browser" at={0.4} size={40} />, <Glyphs text="New York" at={0.6} size={28} color={G.g2} weight={500} />, bStat, sc(cur(bStat)), stat,
      mem > 0.05 && <div style={{height: 214 * mem, overflow: 'hidden', opacity: Math.max(0, (mem - 0.75) / 0.25)}}>
        {Num([[0, 'Token'], [T.key - 0.1, 'Key'], [T.f1, 'Token']], [[0, '9f3a'], [T.key - 0.1, 'k7'], [T.newKey, 'k8'], [T.f1, '9f3a']], Math.max(env(t, T.forgets, T.srvAns), env(t, T.identity, T.tok2), env(t, T.key, T.sendsKey + 1), env(t, T.newKey, T.other)), t > T.forgets && t < T.srvAns + 0.6 ? RED : BLUE)}
        {Num([[0, 'Order']], [[0, '42'], [T.back, '?'], [T.twoK - 0.3 + 1.0, '43'], [T.twice, '42'], [T.gone, 'Gone'], [T.fix, '?'], [T.saved + 0.7, '42'], [T.newClick, '?'], [T.never + 1.1, '43'], [T.f1, '42']], Math.max(env(t, T.ny, T.mayNot + 0.6), env(t, T.saved + 0.6, T.e3o + 1.0)), t > T.fix ? GREEN : RED, okTick)}
      </div>, stat)}</Box>
    {(SB.o ?? 0) > 0 && <Box s={SB} name="SB">{side(<Server size={36} color={G.g1} strokeWidth={1.7} />, <Glyphs text="Server B" at={0} size={40} />, <Glyphs text="London" at={0} size={28} color={G.g2} weight={500} />, s2Stat, sc(cur(s2Stat)), 1, null, 1)}</Box>}
    <Box s={SV} name="SV">{side(<Server size={36} color={G.g1} strokeWidth={1.7} />, t < T.enc ? <Glyphs text="API server" at={0.6} size={40} /> : <Roll size={40} steps={[[0, 'API server'], [T.srv2, 'Server A'], [T.back, 'API server'], [T.any, 'Server A']]} />, <Glyphs text="London" at={T.london} size={28} color={G.g2} weight={500} />, sStat, sc(cur(sStat)), stat, null, stat)}</Box>
    {(DB.o ?? 0) > 0 && <Box s={DB} name="DB"><div style={{position: 'absolute', left: 0, right: 0, top: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (mem - 0.93) / 0.07)}}>
      <div style={{height: 62, display: 'flex', alignItems: 'center', gap: 14}}><Database size={26} color={G.g2} strokeWidth={1.7} /><Roll size={28} steps={[[0, 'Database'], [T.store, 'Shared store'], [T.back, 'Database'], [T.any, 'Shared store']]} color={G.g2} /></div>
      {Line('o1', n1, [[0, 'Order 42']], row1, Math.max(env(t, T.creates, T.creates + 1.4), env(t, T.may, T.mayNot + 0.7), env(t, T.click, T.twoK + 1.2), env(t, T.o42, T.db + 0.8), env(t, T.lives, T.lives + 0.9), env(t, T.seen, T.createsN)), t > T.may - 0.2 && t < T.twice ? RED : SAND, 310, 64)}
      {Line('o2', n2, row2a, row2b, Math.max(env(t, T.n43, T.twoK + 1.2), env(t, T.store, T.read + 0.7), env(t, T.never, T.never + 1.4)), t > T.n43 - 0.5 && t < T.twice ? RED : GREEN, 310, 64)}
    </div></Box>}

    {/* title */}
    <div style={{position: 'absolute', left: 0, width: W, top: 100, textAlign: 'center', opacity: k(T.first, 0.3)}}><Roll size={54} steps={title} colorAt={[T.only, SAND]} /></div>

    <Reveal at={T.stateless} dur={1.3} term="Stateless" def="each request makes sense alone" />
    <Reveal at={T.idem} dur={1.3} term="Idempotent" def="once or many times, the same result on the server" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: [...revealCues(T.stateless), ...revealCues(T.idem)] as Cue[]}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'HTTP request and response', 'Why every request stands on its own');
