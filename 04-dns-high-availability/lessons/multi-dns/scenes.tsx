/**
 * Multi-DNS (narrator am_michael, ~3:31). One continuous scene in three columns:
 *   Left: browser over the web server. Middle: resolver over the .example server. Right: the DNS providers.
 *   Provider A fails → the list arrives in one reply → any server can answer → one dead server is covered
 *   Provider A turns into Route 53 (four names, one provider) and back → provider B slides out from under it
 *   Same outage, B answers → one record is stale → B copies it → the web server fails → closing pass
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Building2, Check, FileText, Globe, ListTree, Search, Server, X as XIcon} from 'lucide-react';
import {D, makePoster, makeStage, measure, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Win = [number, number];

/* every time comes from speech */
const T = {
  browser: at('A customer'), needs: at('browser needs'), api: at('API dot'),
  srv: at('web server in London'), healthy: at('healthy'), wrong: at('Nothing is wrong'),
  company: at('the company'), outage: at('outage.'), provA: at('provider A.', a.a3),
  res: at('resolver asks', a.a4), askA: at('for the address,'), nobody: at('nobody answers'), noCopy: at('no copy'), lookup: at('lookup fails'), fails: at('fails.'),
  up: at('up,', a.a5), nsDown: at('name servers are down'), cant: at("can't reach"),
  fix: at('fix that'), howR: at('the resolver finds'), tld: at('a dot example'), who: at('who runs'), one: at('One question'), reply: at('one reply,'), whole: at('whole list'), here: at('two name servers,'),
  path: at('The resolver', a.b4), second: at('to reach the second'), picks: at('It picks'), asksIt: at('asks it directly'), every: at('Every server'), holds: at('holds the same'), any: at('any one of'), give: at('can give'),
  silent: at('stays silent'), picked: at('it picked', a.b6), waits: at('waits for'), then: at('Then it asks another'), dead1: at('one dead'),
  both: at('But both'), its: at('Its outage'), down: at('takes them down'), more: at('Would more'), amazon: at('Amazon Route'), four: at('four name servers'),
  com: at('dot com'), net: at('dot net'), org: at('dot org'), uk: at('dot co'), names4: at('Four names'), still: at('still one provider'), count: at("don't count"), comp: at('Count the companies'), thatCo: at('that company'), spof: at('a single point'),
  fix2: at('The fix is'), second2: at('second provider'), multi: at('multi-DNS'), puts: at('puts the same'), recB: at('records at provider B'), provB: at('provider B.', a.d2), adds: at('adds'), bs: at("B's name"), toList: at('to the list'),
  now4: at('Now one reply'), all4: at('all four'), twoA: at('two servers from A'), twoB: at('two from B'),
  spare: at('B is not'), bothAns: at('Both providers answer'), pick2: at('may pick'),
  again: at('Now repeat'), goesSilent: at('goes silent'), first: at('asks the first'), to1: at('Timeout.', a.d6), sec: at('asks the second'), to2: at('Timeout.', at('asks the second')), third: at('asks the third'), bAns: at('B answers', a.d6),
  reaches: at('customer reaches'), slower: at('The lookup was'), nobody2: at('nobody had'),
  cond: at('one condition'), must: at('must hold'), move: at('move the web'), newA: at('a new address,'), upd: at('update only'), onlyA: at('provider A.', a.e2),
  askA2: at('Ask A,'), get1: at('get the new'), askB2: at('Ask B,'), get2: at('get the old'), same2: at('The same question'), two: at('two answers'), dep: at('It depends'),
  every2: at('every change'), copyB: at('provider B can'), copy: at('copy the records'),
  protects: at('the name servers.', a.f1), notWeb: at('Not the web'), dies: at('dies,'), prov2: at('two providers alone'), out: at('give out'), dead: at('dead address'),
  sum: at('In one sentence'), list: at('one list,'), twoP: at('two providers,', a.f4), same3: at('the same records on'), answer: at('an answer even'), when: at('one provider is down'),
};

/* ── local pieces ── */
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
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={30} height={30} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
/** Small framed row inside a box: grows with `p`, content only when it is almost open. */
const Row: React.FC<{p: number; h: number; w: number; hot: [number, string][]; children: React.ReactNode}> = ({p, h, w, hot, children}) => {
  if (p < 0.02) return null; const x = max2(hot), th = h > 100 ? 0.78 : h > 60 ? 0.62 : 0.52;
  return <div style={{height: h * p, opacity: Math.max(0, (p - th) / (1 - th)), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
    <div style={{marginTop: 5, flexShrink: 0, width: w, height: h - 10, boxSizing: 'border-box', padding: '0 16px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}</div></div>;
};

const OLD = '203.0.113.10', NEW = '203.0.113.20';
const LIST = ['ns1.dns-a.example', 'ns2.dns-a.example', 'ns1.dns-b.example', 'ns2.dns-b.example'];
const AWS = ['ns-2048.awsdns-64.com', 'ns-2049.awsdns-65.net', 'ns-2050.awsdns-66.org', 'ns-2051.awsdns-67.co.uk'];

/* ── who is down, and when ── */
const DEAD_A: Win[] = [[T.outage, T.fix], [T.down, T.amazon - 0.3], [T.thatCo + 0.1, T.fix2], [T.goesSilent, T.cond - 0.6], [T.when, END + 9]];
const DEAD_1: Win[] = [[T.picked, T.dead1 + 2.4]];
const DEAD_S: Win[] = [[T.dies, T.sum - 0.2]];
const inside = (t: number, l: Win[]) => l.some(([x, y]) => t >= x && t < y);

/* ── who talks to whom ── */
const ask = (x: number): LSig => ({at: x, d: 0.45, c: BLUE}), ans = (x: number, c: string = SAND): LSig => ({at: x, d: 0.45, c, back: true}), lost = (x: number): LSig => ({at: x, d: 0.6, c: RED, stop: 0.62});
const N_SIG: LSig[][] = [
  [lost(T.askA), lost(T.noCopy), ask(T.path + 0.1), ans(T.path + 0.7), ask(T.any), ans(T.any + 0.6), lost(T.picked - 0.2), lost(T.cant + 0.9), lost(T.its), ask(T.bothAns + 0.9), ans(T.bothAns + 1.5), lost(T.first + 0.3), ask(T.askA2 - 0.1), ans(T.askA2 + 0.5), ask(T.two + 0.2), ans(T.two + 0.8), ans(T.out - 0.1), ask(T.answer - 1.0), ans(T.answer - 0.3)],
  [lost(T.nobody), lost(T.noCopy + 0.9), lost(T.cant - 1.6), ask(T.second), ans(T.second + 0.6), ask(T.asksIt), ans(T.asksIt + 0.7), ask(T.any + 0.4), ans(T.give + 0.5), ask(T.then + 0.4), ans(T.dead1 - 0.9), lost(T.down), ask(T.pick2 - 0.1), ans(T.pick2 + 0.5), lost(T.sec + 0.3)],
  [ask(T.bothAns), ans(T.bothAns + 0.6), ask(T.pick2 + 0.8), ans(T.pick2 + 1.4), ask(T.third + 0.4), ans(T.bAns + 0.1), ask(T.askB2 - 0.05), ans(T.askB2 + 0.55, RED), ask(T.dep + 0.3), ans(T.dep + 0.9, RED), ask(T.copy + 1.2), ans(T.copy + 1.8), ans(T.out + 0.3), ask(T.when + 0.2), ans(T.when + 0.8)],
  [ask(T.pick2 - 1.2), ans(T.pick2 - 0.6)],
];
const R_SIG: LSig[] = [ask(T.res + 0.3), {...ans(T.lookup, RED)}, ask(T.cant + 0.3), ask(T.fix + 0.6), ans(T.give + 1.1), ask(T.picked - 0.9), ans(T.dead1 - 0.4), ask(T.both + 0.8), ans(T.down + 0.8, RED), ask(T.bothAns - 0.6), ans(T.bothAns + 2.0), ask(T.first - 0.3), ans(T.bAns + 0.6), ask(T.askA2 - 0.6), ans(T.askA2 + 1.0), ask(T.askB2 - 0.6), ans(T.askB2 + 1.05, RED), ask(T.every2 + 1.0), ans(T.copy + 2.3), ask(T.prov2 + 0.1), ans(T.out + 0.8), ask(T.sum + 1.0), ans(T.when + 1.3)];
const L_SIG: LSig[] = [ask(T.who), ans(T.reply), ask(T.now4 - 0.1), ans(T.now4 + 0.6), ans(T.list + 0.1)];
const W_SIG: LSig[] = [ask(T.reaches + 0.3), ans(T.reaches + 0.9), ask(T.slower + 0.6), ans(T.slower + 1.2), ask(T.nobody2), ans(T.nobody2 + 0.6), lost(T.dies + 0.4), lost(T.dead + 0.4), lost(T.dead + 1.7)];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const go = (x: number, d = 0.6) => X([[x - d * 0.5, 0], [x + d * 0.5, 1]]);

  /* ── phases ── */
  const pair = go(T.srv - 0.1, 0.8), three = go(T.company - 0.1, 0.8), wide = go(T.res - 0.4, 0.9);
  const tld = go(T.tld, 0.8), aws = go(T.amazon, 0.6) * (1 - go(T.fix2, 0.6)), two = go(T.second2 - 0.1, 0.9);
  const focus = env(t, T.amazon - 0.2, T.fix2 + 0.2, 0.6, 0.6);

  /* ── left column: browser over the web server ── */
  const inB = k(T.browser, 0.6), cell = go(T.api, 0.5);
  const lx = mix(mix(960, 600, three), 320, wide);
  const BR: Obj = {x: lx, y: mix(540, 330, pair), w: 360 * mix(0.7, 1, inB), h: (204 + 108 * cell) * mix(0.7, 1, inB), o: inB};
  const sIn = go(T.srv, 0.7);
  const SV: Obj = {x: lx, y: mix(BR.y, 800, sIn), w: 350, h: 208, o: sIn > 0.02 ? 1 : 0};

  /* ── middle column: resolver over .example ── */
  const lrow = [T.whole, T.whole + 0.12, T.all4, T.all4 + 0.12].map((x) => go(x, 0.5));
  const trow = [T.reply - 0.5, T.reply - 0.38, T.bs + 0.3, T.toList].map((x) => go(x, 0.5));
  const sum = (l: number[]) => l.reduce((s, x) => s + x, 0);
  const RH = 172 + 52 * sum(lrow), TH = 92 + 52 * sum(trow), GAP = 100;
  const top = 540 - (RH + (GAP + TH) * tld) / 2;
  const inR = k(T.res - 0.1, 0.6);
  const RS: Obj = {x: 860, y: top + RH / 2, w: 440 * mix(0.7, 1, inR), h: RH * mix(0.7, 1, inR), o: inR};
  const TL: Obj = {x: 860, y: mix(RS.y, top + RH + GAP + TH / 2, tld), w: 430, h: TH, o: tld > 0.02 ? 1 : 0};

  /* ── right column: the providers ── */
  const inA = k(T.company, 0.6);
  const aRow = [1, 1, aws * go(T.four, 0.5), aws * go(T.four + 0.12, 0.5)], bRow = [T.bs, T.bs + 0.12].map((x) => go(x, 0.5));
  const recA = go(T.holds, 0.5) * (1 - aws), recB = go(T.recB, 0.5);
  const px = mix(1360, 1510, wide), PW = 500, RHP = 70, HEAD = 104;
  const PA: Obj = {x: px, y: mix(540, 346, two), w: PW * mix(0.7, 1, inA), h: (HEAD + RHP * (sum(aRow) + recA)) * mix(0.7, 1, inA), o: inA};
  const PB: Obj = {x: px, y: mix(PA.y, 762, two), w: PW - 6 * (1 - two), h: mix(PA.h - 10, HEAD + RHP * (sum(bRow) + recB), two), o: two > 0.02 ? 1 : 0};
  const rowY = (i: number) => (i < 2 ? PA.y - PA.h / 2 + 84 + RHP * (i + 0.5) : PB.y - PB.h / 2 + 84 + RHP * (i - 1.5));

  /* ── state ── */
  const deadA = inside(t, DEAD_A), dead1 = inside(t, DEAD_1), deadS = inside(t, DEAD_S);
  const down = (l: Win[]) => Math.max(0, ...l.map(([x, y]) => env(t, x, y - 0.3, 0.35, 0.4)));
  const redA = down(DEAD_A), red1 = down(DEAD_1), redS = down(DEAD_S);
  const nDead = [redA, redA, 0, 0].map((r, i) => (i === 0 ? Math.max(r, red1) : r));
  const flash = (l: number[], len = 0.35) => 0.85 * Math.max(0, ...l.map((x) => env(t, x - 0.15, x + len)));
  const land = (l: LSig[], back: boolean, c?: string) => l.filter((s) => !!s.back === back && !s.stop && (!c || s.c === c)).map((s) => s.at + (s.d ?? 0.5));
  const good = [[T.path + 1.2], [T.dead1, T.asksIt + 1.2], [T.bAns + 0.5, T.when + 1.2], []];
  const pickHot = N_SIG.map((l) => Math.max(0, ...l.filter((s) => !s.back).map((s) => env(t, s.at - 0.1, s.at + 0.6))));

  Object.assign(BR, max2([[flash(land(R_SIG, true, SAND), 0.8), GREEN], [flash(land(R_SIG, true, RED), 0.8), RED], [env(t, T.cant - 0.1, T.fix - 0.3), RED], [env(t, T.browser + 1.5, T.browser + 2.3), SAND], [env(t, T.needs, T.api), BLUE], [env(t, T.dies + 0.8, T.sum - 0.4), RED]]));
  Object.assign(SV, max2([[redS, RED], [env(t, T.healthy - 0.1, T.wrong - 0.4), GREEN], [env(t, T.wrong + 0.3, T.company - 0.4), GREEN], [env(t, T.up - 0.1, T.up + 1.0), GREEN], [env(t, T.reaches + 0.7, T.nobody2 + 1.0), GREEN], [env(t, T.newA, T.newA + 1.0), SAND], [env(t, T.notWeb, T.dies - 0.6), SAND]]));
  Object.assign(RS, max2([[flash(land(L_SIG, true)), SAND], [flash(N_SIG.flatMap((l) => land(l, true))), SAND], [flash(land(R_SIG, false)), BLUE], [env(t, T.nobody, T.lookup), RED], [env(t, T.howR, T.howR + 1.2), BLUE], [env(t, T.list, T.twoP - 0.2), SAND]]));
  Object.assign(TL, max2([[flash(land(L_SIG, false)), BLUE], [env(t, T.one, T.reply + 0.4), SAND], [env(t, T.adds, T.toList + 1.4), SAND], [env(t, T.list, T.twoP - 0.2), SAND]]));
  Object.assign(PA, max2([[redA, RED], [env(t, T.company, T.outage - 0.5), SAND], [env(t, T.here, T.here + 1.8), SAND], [env(t, T.both, T.its - 0.3), SAND], [env(t, T.still, T.count), SAND], [env(t, T.comp, T.comp + 1.6), SAND], [env(t, T.thatCo - 1.1, T.thatCo - 0.1), SAND], [env(t, T.twoA, T.twoB - 0.2), SAND], [env(t, T.bothAns, T.again - 0.4), GREEN], [env(t, T.protects, T.notWeb), SAND], [env(t, T.twoP, T.twoP + 1.0), SAND]]));
  Object.assign(PB, max2([[env(t, T.second2, T.multi + 0.6), SAND], [env(t, T.twoB, T.spare - 0.3), SAND], [env(t, T.spare, T.again - 0.4), GREEN], [env(t, T.bAns, T.reaches), GREEN], [env(t, T.protects + 0.1, T.notWeb), SAND], [env(t, T.twoP + 0.1, T.twoP + 1.0), SAND], [env(t, T.when + 0.6, END + 5), GREEN]]));

  /* ── labels ── */
  const bStat: Steps = [[0, 'Opening the shop'], [T.needs, 'Needs an address'], [T.res + 0.5, 'Waiting'], [T.fails, 'No address'], [T.fix + 0.5, 'Waiting'], [T.give + 1.5, 'Has the address'], [T.picked - 0.8, 'Waiting'], [T.dead1, 'Has the address'], [T.both + 0.9, 'Waiting'], [T.down + 1.2, 'No address'], [T.fix2 + 0.3, 'Waiting'], [T.bothAns + 2.4, 'Has the address'], [T.again + 0.3, 'Waiting'], [T.bAns + 1.0, 'Has the address'], [T.reaches + 1.4, 'Shop is open'], [T.cond, 'Waiting'], [T.askA2 + 1.4, 'New address'], [T.askB2 + 0.4, 'Waiting'], [T.askB2 + 1.5, 'Old address'], [T.every2 + 1.0, 'Waiting'], [T.copy + 2.7, 'New address'], [T.dies + 0.9, 'No reply'], [T.sum + 1.0, 'Waiting'], [T.when + 1.7, 'Has the address']];
  const bAddr: Steps = [[0, '?'], [T.give + 1.5, OLD], [T.picked - 0.8, '?'], [T.dead1, OLD], [T.both + 0.9, '?'], [T.bothAns + 2.4, OLD], [T.again + 0.3, '?'], [T.bAns + 1.0, OLD], [T.cond, '?'], [T.askA2 + 1.4, NEW], [T.askB2 + 0.4, '?'], [T.askB2 + 1.5, OLD], [T.every2 + 1.0, '?'], [T.copy + 2.7, NEW], [T.sum + 1.0, '?'], [T.when + 1.7, NEW]];
  const rStat: Steps = [[0, 'Asking provider A'], [T.nobody + 0.5, 'No answer'], [T.fix + 0.9, 'Needs a name server'], [T.who - 0.3, 'Asking .example'], [T.whole, 'Has the list'], [T.path, 'Asking one server'], [T.path + 1.3, 'Has the address'], [T.second - 0.1, 'Asking one server'], [T.second + 1.1, 'Has the address'], [T.asksIt - 0.1, 'Asking one server'], [T.asksIt + 1.2, 'Has the address'], [T.picked - 0.3, 'Asking ns1'], [T.waits - 0.2, 'Timeout'], [T.then + 0.3, 'Asking ns2'], [T.dead1 - 0.4, 'Has the address'], [T.its - 0.1, 'Asking provider A'], [T.down + 0.7, 'No answer'],
    [T.fix2 + 0.3, 'Waiting'], [T.now4 - 0.1, 'Asking .example'], [T.all4, 'Has the list'], [T.bothAns - 0.1, 'Asking one server'], [T.bothAns + 2.0, 'Has the address'], [T.again + 0.3, 'Waiting'], [T.first + 0.2, 'Asking the first'], [T.to1 - 0.2, 'Timeout'], [T.sec + 0.2, 'Asking the second'], [T.to2 - 0.2, 'Timeout'], [T.third + 0.2, 'Asking the third'], [T.bAns + 0.5, 'Has the address'], [T.cond, 'Waiting'], [T.askA2 - 0.1, 'Asking provider A'], [T.askA2 + 1.0, 'New address'], [T.askB2 - 0.1, 'Asking provider B'], [T.askB2 + 1.05, 'Old address'], [T.two + 0.1, 'Asking provider A'], [T.two + 1.2, 'New address'], [T.dep + 0.2, 'Asking provider B'], [T.dep + 1.3, 'Old address'],
    [T.every2 + 1.3, 'Waiting'], [T.copy + 1.1, 'Asking provider B'], [T.copy + 2.2, 'New address'], [T.sum + 1.3, 'Waiting'], [T.answer - 1.0, 'Asking provider A'], [T.answer + 0.1, 'Has the address'], [T.when + 0.1, 'Asking provider B'], [T.when + 1.2, 'Has the address']];
  const tone = (s: string) => (['Has the address', 'Has the list', 'Shop is open', 'New address'].includes(s) ? GREEN : ['No address', 'No answer', 'Timeout', 'Old address', 'No reply'].includes(s) ? RED : SAND);
  /* how much of the timeout is left */
  const waitsAt: Win[] = [[T.waits, T.then], [T.to1 - 0.1, T.sec - 0.1], [T.to2 - 0.1, T.third - 0.1]];
  const bar = waitsAt.reduce((v, [x, y]) => (t >= x && t < y + 0.1 ? 1 - Math.min(1, (t - x) / (y - x)) : v), 0);

  const headA: Steps = [[0, 'Provider A'], [T.amazon, 'Amazon Route 53'], [T.fix2, 'Provider A']];
  const headB: Steps = [[0, 'Second provider'], [T.provB, 'Provider B']];
  const endAt = [T.com, T.net, T.org, T.uk];
  const aLab = (i: number): Steps => [...(i < 2 ? [[0, LIST[i]], [T.four, 'Name server']] : [[0, 'Name server']]) as Steps, [endAt[i], AWS[i]], ...(i < 2 ? [[T.fix2 + 0.1, LIST[i]]] : []) as Steps];
  const recSteps = (b: boolean): Steps => [[0, `api = ${OLD}`], [b ? T.copy + 0.7 : T.onlyA, `api = ${NEW}`]];
  const recHot = (b: boolean): [number, string][] => [[env(t, T.holds, T.any), SAND], [env(t, T.puts, T.provB + 0.6), SAND], [env(t, T.must, T.move - 0.6), SAND], [b ? 0 : env(t, T.onlyA - 0.1, T.dep), GREEN], [b ? env(t, T.get2 - 0.2, T.copy + 0.6) : 0, RED], [b ? env(t, T.copy + 0.8, T.protects - 1.0) : 0, GREEN], [env(t, T.out, T.sum - 0.4), RED], [env(t, T.same3, T.answer - 0.5), SAND]];
  const nsRow = (i: number, name: Steps, p: number) => <Row key={i} p={p} h={RHP} w={452} hot={[[i < 4 ? nDead[i] ?? 0 : 0, RED], [pickHot[i] * (1 - (nDead[i] ?? 0)), BLUE], [flash(good[i] ?? [], 0.9), GREEN]]}>
    {(nDead[i] ?? 0) > 0.5 ? <XIcon size={26} color={RED} strokeWidth={2.2} style={{flexShrink: 0}} /> : <Server size={26} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />}
    <Roll size={26} steps={name} /></Row>;
  const awsRow = (i: number) => <Row key={i} p={aRow[i]} h={RHP} w={452} hot={[[t > T.amazon - 0.3 && t < T.fix2 ? redA : nDead[i], RED], [env(t, endAt[i], endAt[i] + 0.7), BLUE], [env(t, T.four + 0.7 + i * 0.4, T.four + 1.2 + i * 0.4), SAND], [env(t, T.names4 + i * 0.3, T.still - 0.2), BLUE], [env(t, T.count + 0.2 + i * 0.25, T.count + 0.6 + i * 0.25), BLUE], [env(t, T.comp + 0.7 + i * 0.3, T.comp + 1.1 + i * 0.3), SAND], [aws < 0.5 ? pickHot[i] * (1 - nDead[i]) : 0, BLUE], [flash(good[i], 0.9), GREEN]]}>
    {(aws > 0.5 ? redA : nDead[i]) > 0.5 ? <XIcon size={26} color={RED} strokeWidth={2.2} style={{flexShrink: 0}} /> : <Server size={26} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />}
    <Roll size={26} steps={aLab(i)} /></Row>;
  /* marks on the resolver's list: silent or answered */
  const silent = [env(t, T.waits, T.dead1 + 2.0) + env(t, T.to1, T.cond - 0.5), env(t, T.to2, T.cond - 0.5), 0, 0], replied = [0, env(t, T.dead1 - 0.4, T.dead1 + 2.0), env(t, T.bAns + 0.5, T.cond - 0.5), 0];

  /* ── wires ── */
  const FL = 90 * t, rl = RS.x - RS.w / 2, rr = RS.x + RS.w / 2;
  const wR = X([[T.res + 0.1, 0], [T.res + 0.5, 1]]);
  const wA = Math.max(X([[T.res + 0.4, 0], [T.res + 0.8, 1]]) * (1 - X([[T.amazon - 0.4, 0], [T.amazon - 0.1, 1]])), X([[T.multi, 0], [T.multi + 0.4, 1]]));
  const wB = [0, 1].map((i) => X([[T.all4 + 0.2 + i * 0.12, 0], [T.all4 + 0.6 + i * 0.12, 1]]));
  const wS = X([[T.srv + 0.5, 0], [T.srv + 0.9, 1]]), wT = X([[T.tld + 0.5, 0], [T.tld + 0.9, 1]]);
  const wC = X([[T.copyB, 0], [T.copyB + 0.4, 1]]) * (1 - X([[T.protects - 0.8, 0], [T.protects - 0.5, 1]]));

  const capIn = k(T.spof, 0.4) * (1 - k(T.fix2 - 0.1, 0.3)) + k(T.multi, 0.4) * (1 - k(T.again, 0.3));
  const Mark: React.FC<{i: number}> = ({i}) => silent[i] > 0.5 ? <XIcon size={22} color={RED} strokeWidth={2.4} /> : replied[i] > 0.5 ? <Check size={22} color={GREEN} strokeWidth={2.4} /> : <Server size={20} color={G.g3} strokeWidth={1.8} />;

  return (<AbsoluteFill>
    {/* wires */}
    <Line p0={[BR.x, BR.y + BR.h / 2]} p1={[SV.x, SV.y - SV.h / 2]} draw={wS} flow={deadS ? undefined : FL} sigs={W_SIG} dim={focus} />
    <Line p0={[BR.x + BR.w / 2, BR.y]} p1={[rl, RS.y]} draw={wR} flow={FL} sigs={R_SIG} dim={focus} />
    <Line p0={[RS.x, RS.y + RS.h / 2]} p1={[TL.x, TL.y - TL.h / 2]} draw={wT} flow={FL} sigs={L_SIG} dim={focus} />
    {[0, 1, 2, 3].map((i) => <Line key={i} p0={[rr, RS.y + (i - 1.5) * 26]} p1={[px - PW / 2, rowY(i)]} draw={i < 2 ? wA : wB[i - 2]} flow={(i < 2 && deadA) || (i === 0 && dead1) ? undefined : FL} sigs={N_SIG[i]} />)}
    <Line p0={[PA.x, PA.y + PA.h / 2]} p1={[PB.x, PB.y - PB.h / 2]} draw={wC} flow={FL} sigs={[{at: T.copy, d: 0.7, c: SAND}, {at: T.copy + 1.3, d: 0.7, c: SAND}]} />

    {/* provider B slides out from under provider A */}
    {(PB.o ?? 0) > 0 && <Box s={PB} name="PB"><div style={{alignSelf: 'flex-start', marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (two - 0.7) / 0.3)}}>
      <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 18}}><Building2 size={32} color={G.g1} strokeWidth={1.7} /><Roll size={36} steps={headB} /></div>
      {[2, 3].map((i) => nsRow(i, [[0, LIST[i]]], bRow[i - 2]))}
      <Row p={recB} h={RHP} w={452} hot={recHot(true)}><FileText size={26} color={G.g2} strokeWidth={1.7} /><Roll size={28} steps={recSteps(true)} /></Row>
    </div></Box>}
    <Box s={PA} name="PA"><div style={{alignSelf: 'flex-start', marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k(T.company + 0.2, 0.4)}}>
      <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 18}}><Building2 size={32} color={G.g1} strokeWidth={1.7} /><Roll size={36} steps={t < T.amazon - 1 ? [[0, 'DNS provider'], [T.provA, 'Provider A']] : headA} /></div>
      {[0, 1, 2, 3].map(awsRow)}
      <Row p={recA} h={RHP} w={452} hot={recHot(false)}><FileText size={26} color={G.g2} strokeWidth={1.7} /><Roll size={28} steps={recSteps(false)} /></Row>
    </div></Box>

    {/* .example slides out from under the resolver */}
    {(TL.o ?? 0) > 0 && <Box s={TL} name="TL" dim={focus}><div style={{alignSelf: 'flex-start', marginTop: 18, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (tld - 0.75) / 0.25)}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 18}}><ListTree size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text=".example" at={0} size={36} /></div>
      {LIST.map((n, i) => <Row key={n} p={trow[i]} h={52} w={370} hot={[[i > 1 ? env(t, T.bs + 0.3, T.toList + 1.2) : 0, SAND]]}><Server size={20} color={G.g3} strokeWidth={1.8} /><Roll size={26} steps={[[0, n]]} /></Row>)}
    </div></Box>}

    {/* resolver */}
    {(RS.o ?? 0) > 0 && <Box s={RS} name="RS" dim={focus}><div style={{alignSelf: 'flex-start', marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 18}}><Search size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text="Resolver" at={T.res} size={38} /></div>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 14, opacity: k(T.res + 0.3, 0.3)}}><Ring c={tone(cur(t, rStat))} /><Roll size={28} steps={rStat} color={G.g1} /></div>
      <div style={{height: 16, width: 370, display: 'flex', alignItems: 'center'}}><div style={{height: 6, width: `${100 * bar}%`, background: RED}} /></div>
      {LIST.map((n, i) => <Row key={n} p={lrow[i]} h={52} w={370} hot={[[silent[i], RED], [replied[i], GREEN], [pickHot[i], BLUE], [i < 2 ? env(t, T.path - 2.0 + i * 0.7, T.path - 1.4 + i * 0.7) : 0, SAND], [env(t, i < 2 ? T.here : T.all4, i < 2 ? T.here + 1.6 : T.all4 + 1.0), SAND]]}><Mark i={i} /><Roll size={26} steps={[[0, n]]} /></Row>)}
    </div></Box>}

    {/* web server slides out from under the browser */}
    {(SV.o ?? 0) > 0 && <Box s={SV} name="SV" dim={focus}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (sIn - 0.75) / 0.25)}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}>{redS > 0.5 ? <XIcon size={34} color={RED} strokeWidth={2.2} /> : <Server size={34} color={G.g1} strokeWidth={1.7} />}<Glyphs text="Web server" at={0} size={36} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Glyphs text="London" at={0} size={28} color={G.g2} weight={500} /></div>
      <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 14}}><Ring c={deadS ? RED : GREEN} /><Roll size={30} steps={[[0, OLD], [T.newA, NEW]]} color={G.g1} /></div>
    </div></Box>}

    {/* browser */}
    <Box s={BR} name="BR" dim={focus}><div style={{alignSelf: 'flex-start', marginTop: 18, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 18}}><Globe size={36} color={G.g1} strokeWidth={1.7} /><Glyphs text="Browser" at={T.browser + 0.1} size={38} /></div>
      <div style={{height: 40, display: 'flex', alignItems: 'center'}}><Glyphs text="New York" at={T.browser + 0.3} size={28} color={G.g2} weight={500} /></div>
      <div style={{height: 76, display: 'flex', alignItems: 'center', gap: 14, opacity: k(T.browser + 0.4, 0.4)}}><Ring c={tone(cur(t, bStat))} /><Roll size={28} steps={bStat} color={G.g1} /></div>
      <Row p={cell} h={108} w={310} hot={[[env(t, T.api, T.api + 1.4), BLUE]]}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
        <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 24, lineHeight: 1, color: G.g2}}>api.shop.example</span><Roll size={30} steps={bAddr} /></div></Row>
    </div></Box>

    {/* title over the providers */}
    {capIn > 0.01 && <div style={{position: 'absolute', left: px - 400, width: 800, top: t < T.fix2 + 0.5 ? PA.y - PA.h / 2 - 84 : 112, textAlign: 'center', opacity: capIn, transform: `translateY(${(1 - capIn) * 12}px)`, filter: `blur(${(1 - capIn) * 6}px)`}}>
      <Roll size={48} steps={[[0, 'Single point of failure'], [T.fix2 + 0.6, 'Multi-DNS']]} colorAt={[T.fix2 + 0.6, SAND]} color={RED} /></div>}
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Multi-DNS', 'Two DNS providers, one list');
