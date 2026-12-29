/**
 * Idempotency and outbox (narrator am_michael). One continuous drawing in four columns:
 *   Orders over its database (with the outbox) → broker over the relay → payments over its database → card provider over Ana's card
 *   Right half ("Receiving"): the message comes twice, the key, inventory's one transaction, payments' three steps
 *   Left half ("Sending"): commit then publish, publish then commit, the outbox, the relay, the relay's crash
 *   Then both halves: order of messages, retries, dead letter queue, the complete purchase
 *   Payments turns into inventory (and back) in place. A red X sits on the wire at the exact step that the crash prevents.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Archive, Ban, Check, CreditCard, Database, Inbox, KeyRound, Landmark, Layers, Mail, Package, RefreshCw, ScrollText, Send, ShoppingCart, SquareTerminal, Ticket, User, X as XIcon} from 'lucide-react';
import {D, makePoster, makeStage, measure, MONO, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Win = [number, number];
type Hot = [number, string][];
/** time of a phrase inside one line of the script */
const p = (line: string, phrase: string) => at(phrase, a[line] - 0.12);

/* ── local pieces ── */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
type Pt = [number, number];
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number; dim?: number}> = ({p0, p1, draw, sigs = [], flow, dim = 0}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: 1 - 0.65 * dim}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {flow !== undefined && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g2} strokeOpacity={0.55} strokeWidth={3} strokeDasharray="30 50" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.5, lim = g.stop ?? 1;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={5} strokeLinecap="round" />;
    })}
  </svg>;
};
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={26} height={26} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
/** strongest highlight of a list; it breathes slowly while it is on */
const max2 = (l: Hot, t: number) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h * (0.88 + 0.12 * Math.sin(t * 3)), hc: c}; };
const RH = 58;
/** Small framed row inside a box: grows with `o`, content only when it is almost open. */
const Row: React.FC<{o: number; w: number; hot?: Hot; bare?: boolean; children: React.ReactNode}> = ({o, w, hot = [], bare, children}) => {
  const t = useT(); if (o < 0.02) return null; const x = max2(hot, t);
  return <div style={{height: RH * o, opacity: Math.max(0, (o - 0.6) / 0.4), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
    <div style={{marginTop: 4, flexShrink: 0, width: w, height: RH - 8, boxSizing: 'border-box', padding: '0 14px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: bare ? 'center' : 'space-between', gap: 12, overflow: 'hidden',
      border: bare ? 'none' : `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: bare ? 'none' : `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}</div></div>;
};
const Lab: React.FC<{I: any; children: React.ReactNode; c?: string}> = ({I, children, c = G.g1}) => <div style={{display: 'flex', alignItems: 'center', gap: 12}}><I size={24} color={c} strokeWidth={1.8} style={{flexShrink: 0}} />{children}</div>;
/** Text in the code font that changes without moving its box. */
const Mono: React.FC<{steps: Steps}> = ({steps}) => { const t = useT(); const k = useK(); let j = 0; steps.forEach(([x], i) => { if (t >= x) j = i; });
  return <span style={{fontFamily: MONO, fontSize: 24, fontWeight: 500, color: G.g1, whiteSpace: 'pre'}}>{[...steps[j][1]].map((c, i) => { const q = j === 0 ? 1 : k(steps[j][0] + i * 0.02, 0.3); return <span key={i} style={{display: 'inline-block', transform: `translateY(${(1 - q) * 12}px)`, opacity: q}}>{c}</span>; })}</span>; };
const Cross: React.FC<{x: number; y: number; v: number}> = ({x, y, v}) => v < 0.02 ? null : <div style={{position: 'absolute', left: x - 23, top: y - 23, width: 46, height: 46, borderRadius: 6, background: '#000', border: `2px solid ${RED}`, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `scale(${v})`}}><XIcon size={28} color={RED} strokeWidth={2.6} /></div>;

const ask = (x: number, c: string = BLUE): LSig => ({at: x, d: 0.45, c});
const ans = (x: number, c: string = SAND): LSig => ({at: x, d: 0.45, c, back: true});
const lost = (x: number, back = false): LSig => ({at: x, d: 0.55, c: RED, stop: 0.42, back});

/* ── when each thing is said ── */
const T = {
  shop: p('a2', 'Three services'), own: p('a2', 'its own'), saga: p('a3', 'a saga'), comp: p('a3', 'with compensations'),
  create: p('a4', 'creates order'), send: p('a4', 'sends payments'), broker: p('a5', 'the broker'), queue: p('a5', 'waits in'), until: p('a5', 'until payments'),
  prov: p('a6', 'the card'), au: p('a6', 'to authorize'), resv: p('a6', 'reserved'), twice: p('a7', 'arrive twice'), never: p('a7', 'never be'),
  ack: p('b1', 'an acknowledgement'), done: p('b1', "don't deliver"), au1: p('b2', 'authorizes'), cr1: p('b2', 'crashes'), del2: p('b3', 'delivers'), re1: p('b4', 'restarts'), au2: p('b4', 'authorizes another'), e160: p('b4', '160'),
  slow: p('b5', 'slow'), thirty: p('b5', '30'), del3: p('b5', 'deliver'), alo: p('b6', 'at-least-once'), ackF: p('b7', 'acknowledge first'), amo: p('b7', 'at-most-once'), cr2: p('b7', 'Crash'), gone: p('b7', 'gone'),
  exact: p('b9', 'exactly once'), outside: p('b9', 'outside'), delA: p('b9', 'deliver at'), harmless: p('b9', 'harmless'),
  idem: p('c1', 'idempotent'), conf: p('c2', 'confirmed'), not: p('c2', 'Authorize'), each: p('c2', 'Each time'), ikey: a.c3 + 0.1, same: p('c3', 'the same'), key: p('c4', 'authorize'), cap: p('c6', 'capture'), ownk: p('c6', 'its own'),
  inv: p('d1', 'inventory'), arr: p('d2', 'arrives'), res1: p('d2', 'reserves ticket'), late: p('d2', 'late'), again: p('d2', 'sends the'), taken: p('d3', 'already'), fail: p('d3', 'replies'), cancels: p('d3', 'cancels'),
  inbox: p('d4', 'processed'), uniq: p('d4', 'unique'), one: p('d5', 'one local'), sk: p('d5', 'saves the'), rt: p('d5', 'reserves the'), sr: p('d5', 'saves its'), com: p('d5', 'It commits'), ack2: p('d5', 'Then it'),
  copy: p('d6', 'the copy'), refuse: p('d6', 'refuses'), roll: p('d6', 'rolls'), saved: p('d6', 'sends the'),
  why: a.d7, alone: p('d7', 'Save the'), cA: p('d7', 'crash'), first: p('d7', 'Reserve first'), missing: p('d7', 'missing'), runs: p('d7', 'the copy'),
  two: p('d8', 'two copies'), waits: p('d8', 'waits'), ifc: p('d8', 'commits'), ref2: p('d8', 'refused'), ifr: p('d8', 'rolls'), work2: p('d8', 'does the'),
  hard: p('e1', 'Payments'), prov2: p('e1', 'The card'), rb: p('e1', 'A rollback'), three: p('e2', 'three steps'), open: p('e2', 'keep a'),
  s1: p('e3', 'a short'), s2: p('e3', 'calls'), s2k: p('e3', 'the same'), s3: p('e3', 'changes'), cr3: p('e4', 'crash'), msg3: p('e4', 'The message'), st: p('e4', 'started'),
  skip: p('e5', "don't skip"), done2: p('e5', "doesn't mean"), call2: p('e6', 'calls'), rec: p('e6', 'recognizes'), ret: p('e6', 'returns'), noSec: p('e6', 'No second'), del: p('e9', 'delete'), look: p('e9', 'look up'),
  never2: p('f1', 'never sent'), w1: p('f1', 'goes to its'), w2: p('f1', 'the command goes'), f2c: p('f2', 'commits'), cr4: p('f2', 'crashes'), hears: p('f3', 'payments never'), cantR: p('f3', "can't repeat"),
  pubF: p('f4', 'publish first'), goesOut: p('f4', 'goes out'), cFail: p('f4', 'the commit'), res3: p('f4', 'reserves'), dual: p('f5', 'dual-write'), twoS: p('f5', 'two systems'), inB: p('f5', 'a crash'),
  outb: p('g1', 'transactional'), tab: p('g2', 'called outbox'), addO: p('g3', 'adds order'), addC: p('g3', 'adds the command'), both: p('g3', 'Both are'), relay: p('g4', 'the relay'), reads: p('g4', 'reads'), pubs: p('g4', 'publishes'), cfm: p('g4', 'confirms'), marks: p('g4', 'marks'),
  g5c: p('g5', 'commits'), cr5: p('g5', 'crashes'), safe: p('g5', 'safe'), pub5: p('g5', 'publishes'), rb5: p('g5', 'rolls'), noO: p('g5', 'No order'),
  poll: p('h1', 'polling'), asks: p('h1', 'asks'), costP: p('h1', 'The cost'), wal: p('h3', 'write-ahead'), cdc: p('h3', 'change data'), deb: p('h3', 'Debezium'), dep: p('h4', 'depends'), startP: p('h4', 'start with'),
  pub6: p('i1', 'publishes'), cr6: p('i1', 'crashes'), after: p('i2', 'After'), uns: p('i2', 'unsent'), pub7: p('i2', 'publishes'), halves: p('i3', 'both halves'), hOut: p('i3', 'The outbox'), hCon: p('i3', 'an idempotent'), rep: p('i3', 'a repeat'),
  ord: p('j1', 'the order'), apF: p('j1', 'authorize'), apW: p('j1', 'waits'), can: p('j2', 'cancel'), noth: p('j2', 'finds nothing'), retr: p('j2', 'the retry'), grp: p('j3', 'inside a'), sav: p('j3', 'let payments'), lateA: p('j3', 'late authorize'),
  down: p('k1', 'down'), r1: p('k1', 'one second'), r2: p('k1', 'then two'), r4: p('k1', 'then four'), rnd: p('k1', 'random'), back: p('k1', 'backoff'), rcv: p('k1', 'recover'), every: p('k2', 'fail every'), noAm: p('k2', 'no amount'),
  moves: p('k3', 'moves'), dlq: p('k3', 'a dead'), fixes: p('k3', 'fixes'), resend: p('k3', 'sends it'), mk: p('k3', 'The key'), dele: p('k5', 'Delete'), keep: p('k5', 'keep a'),
  l2k: p('l2', 'saves'), l2t: p('l2', 'reserves'), l2r: p('l2', 'writes its'), l2p: p('l2', 'Payments writes'), l4b: p('l4', 'Crash before'), l4m: p('l4', 'the message'), l4a: p('l4', 'Crash after'), l4n: p('l4', 'the next'), pays: p('l4', 'Ana pays'),
  m2k: p('m2', 'saves a'), m2s: p('m2', 'send a'), m3o: p('m3', 'through an'), m3c: p('m3', "can't commit"), m4d: p('m4', 'a small'), m4t: p('m4', 'two more'), m4r: p('m4', 'a relay'), m4o: p('m4', 'one database'),
  ownDb: p('b7', 'Order 501'), brk: p('b9', 'Some brokers'), five: p('c1', 'doing it five'), sameR: p('c1', 'the same'), thats: p('c2', "that's"), ik: p('c3', 'key') - 0.6, side: p('c4', 'The side'), before: p('c4', 'before the'),
  soP: p('e2', 'So payments'), when: p('e5', 'when the'), either: p('f5', 'In either'), eachR: p('g2', 'Each row'), recs: p('h3', 'records every'), fast: p('h4', 'faster'), more: p('h4', 'one more'), fails: p('j1', 'fails'), five5: p('k3', 'five tries'),
  way: p('l4', 'Either way'), cons: p('m2', 'every consumer'), sameT: p('m2', 'in the same'), noNeed: p('m4', "don't need"),
  n2o: p('n2', 'the outbox'), n2k: p('n2', 'the key'), n2r: p('n2', 'a repeat'),
};

/* ── who sends what to whom ── */
const OB: LSig[] = [ask(T.queue - 0.5), lost(T.never + 0.1), ask(T.delA), ask(T.before), ans(T.fail + 1.0, RED), ask(T.arr - 1.0), ask(T.again), ask(a.d5 - 0.7), ask(a.d6 - 0.7), ask(T.w2 + 0.3), lost(T.cr4 + 0.7), ask(T.goesOut), ask(T.twoS), lost(T.inB)];
const BP: LSig[] = [ask(T.until), ask(T.twice), ask(T.twice + 0.6), ...[0, 1, 2, 3, 4].map((i) => ask(T.five + i * 0.6)), ask(T.cap), ask(T.five5), ask(T.five5 + 1.1), ask(a.b1 + 0.2), ans(T.ack), ask(T.au1 - 0.6), lost(T.cr1 + 0.7, true), ask(T.del2), ask(T.del3), ask(T.alo + 1.2), ask(T.ackF - 0.6), ans(T.ackF + 0.2), ask(T.delA + 0.7), ask(T.harmless), ask(T.same), ask(T.same + 0.9), ask(T.key),
  ask(T.arr), ans(T.res1 + 0.8), ask(T.again + 0.7), ans(T.fail + 0.3, RED), ask(a.d5), ans(T.ack2), ask(T.copy), ans(T.saved), ask(T.alone - 0.6), ask(T.runs), ask(T.two), ask(T.two + 0.55), ans(T.ifc + 0.4), ask(T.ifr + 1.0),
  ask(a.e3 - 0.5), ask(T.msg3), ans(T.noSec + 0.3), ask(T.goesOut + 0.9), ask(T.hCon), ask(T.rep), ask(T.apF), ask(T.can + 0.1), ans(T.noth + 0.6), ask(T.retr), ask(T.grp), ask(T.grp + 0.7), ask(T.lateA),
  ask(a.k2), ask(a.k2 + 0.9), ask(T.noAm), ask(T.resend + 0.7), ask(a.l2 + 0.3), ans(T.l2r + 0.9), ask(T.l4m), ans(T.l4n + 0.4), ask(a.m2 + 0.4), ask(T.n2r)];
/** deliveries of the second message in the queue: they light its row, not the first one */
const SECOND = [T.two + 0.55, T.rep, T.can + 0.1, T.grp + 0.7, T.n2r];
const LOGS = [T.wal, T.cdc, T.deb, T.fast];
const PC: LSig[] = [ask(T.au), ans(T.resv + 0.2), ask(T.au1), ask(T.au2), ask(T.each), ask(T.each + 1.0), ask(T.cap + 0.6), ask(T.outside), ask(T.prov2 + 0.4), ask(T.s2), ans(T.s2k + 0.7), ask(T.cr3 - 0.8), ask(T.call2), ans(T.ret), ask(T.look), ans(T.look + 1.0), ask(T.res3), ask(T.retr + 0.6),
  lost(T.down - 0.5), lost(T.r1 + 0.8), lost(T.r2 + 0.9), lost(T.r4 + 0.5), ask(T.rcv), ask(T.hCon + 1.0), ask(T.mk), ans(T.mk + 0.6), ask(T.l2p + 0.4), ans(T.l2p + 0.9), ask(T.m2s), ans(T.m2s + 0.9)];
const CA: LSig[] = [ask(T.resv - 0.3, SAND), ask(T.au1 + 0.5, SAND), ask(T.au2 + 0.5, SAND), ask(T.each + 0.5, SAND), ask(T.each + 1.5, SAND), ask(T.s2k, SAND), ask(T.res3 + 0.5, SAND), ask(T.retr + 1.1, SAND), ask(T.hCon + 1.5, SAND), ask(T.mk + 0.4, SAND), ask(T.pays, SAND)];
const PP: LSig[] = [ask(T.res1 - 0.3), ask(T.sk - 0.4), ask(T.rt - 0.3), ask(T.sr - 0.3), ask(T.refuse - 0.5), ans(T.saved - 0.6), ask(T.alone + 0.1), lost(T.cA + 0.3), ask(T.first), lost(T.first + 1.2), ask(T.waits - 0.7), ask(T.work2 - 0.3), ask(T.s1), ask(T.s3 - 0.2), lost(T.cr3 + 0.7), ans(T.st - 0.8), ask(T.noSec - 0.3), ask(T.hCon + 0.6), ask(T.hCon + 2.0), ans(T.rep + 0.6), ask(T.sav), ans(T.lateA + 0.6), ask(T.mk + 1.1), ask(T.l2k - 0.4), ask(T.l2t - 0.3), ask(T.l2r - 0.3), ask(T.l2p + 1.2), lost(T.l4b + 0.4), ask(T.l4a - 0.75), ask(T.m2k)];
const OO: LSig[] = [ask(T.create - 0.3), ask(T.conf - 0.3), ask(T.thats), ask(T.w1 - 0.1), ask(T.f2c - 0.2), lost(T.cFail + 0.2), ask(T.twoS + 0.5), ask(T.either), ask(T.recs), ask(T.addO - 0.3), ask(T.addC - 0.3), ask(T.g5c - 0.2), ask(T.m3c)];
const OR: LSig[] = [ask(T.reads), ans(T.marks), ask(T.pub5 - 0.6), ans(T.pub5 + 0.8), ...[0, 1, 2, 3, 4].map((i) => ask(T.poll + 0.3 + i * 1.1)), ask(T.wal), ask(T.cdc), ask(T.deb), ask(T.fast), ask(T.startP), ask(T.startP + 1.0), ask(T.pub6 - 0.6), lost(T.cr6 + 0.8, true), ask(T.uns), ans(T.pub7 + 0.9), ask(T.hOut), ask(T.can - 1.1), ask(T.m4d), ask(T.m3o), ask(T.n2o)];
const RB: LSig[] = [ask(T.pubs), ans(T.cfm), ask(T.pub5), ask(T.poll + 5.4), ask(T.cdc + 0.6), ask(T.fast + 0.6), ask(T.can - 0.6), ask(T.pub6), ask(T.pub7), ask(T.hOut + 0.6), ask(T.m3o + 0.6), ask(T.n2o + 0.6)];

const X4 = {o: 330, b: 800, p: 1245, c: 1665}, Y1 = 410, Y2 = 780;

/* ── the command on screen: a small panel that opens on its word and closes before anything needs its place ── */
type CodeS = {on: number; off: number; lines: [string, number?][]; res?: [number, string][]};
const CodePanel: React.FC<{x: number; y: number; size: number; codes: CodeS[]}> = ({x, y, size, codes}) => {
  const t = useT(), LH = Math.round(size * 1.55);
  const P = codes.map((c) => kf(t, [[c.on - 0.45, 0], [c.on, 1]]) * (1 - kf(t, [[c.off, 0], [c.off + 0.45, 1]])));
  const sum = P.reduce((s, v) => s + v, 0), q = Math.min(1, sum); if (q < 0.03) return null;
  const w = (c: CodeS) => Math.max(...[...c.lines.map((l) => l[0]), ...(c.res ?? []).map((r) => r[1])].map((s) => measure(s, size, 600, MONO))) + size * 3.2, h = (c: CodeS) => (c.lines.length + (c.res ? 1 : 0)) * LH + 40;
  const W2 = P.reduce((s, v, i) => s + v * w(codes[i]), 0) / sum, H2 = P.reduce((s, v, i) => s + v * h(codes[i]), 0) / sum;
  const hot = Math.max(...codes.map((c) => env(t, c.on, c.on + 1.8)));
  return <Box name="CODE" s={{x, y, w: W2, h: Math.max(8, H2 * q), o: 1, hot: 0.8 * hot, hc: SAND}}><div style={{position: 'relative', width: '100%', height: '100%'}}>
    {q > 0.9 && <div style={{position: 'absolute', left: size * 0.7, top: 0, bottom: 0, display: 'flex', alignItems: 'center', opacity: (q - 0.9) / 0.1}}><SquareTerminal size={Math.round(size * 1.15)} color={SAND} strokeWidth={1.7} /></div>}
    {codes.map((c, i) => { const v = P[i] < 0.9 ? 0 : Math.min((P[i] - 0.9) / 0.1, 1 - kf(t, [[c.off - 0.3, 0], [c.off - 0.03, 1]])); if (v < 0.02) return null;
      const r = (c.res ?? []).filter((z) => t >= z[0]).pop();
      return <div key={i} style={{position: 'absolute', left: size * 2.3, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: v}}>
        {c.lines.map(([l, z], j) => <div key={j} style={{height: LH, display: 'flex', alignItems: 'center'}}><Glyphs text={l} at={z ?? c.on + j * 0.2} size={size} mono step={0.012} color={G.g1} /></div>)}
        {c.res && <div style={{height: LH, display: 'flex', alignItems: 'center'}}>{r && <Glyphs key={r[1]} text={r[1]} at={r[0]} size={size} mono step={0.012} color={/ERROR/.test(r[1]) ? RED : GREEN} />}</div>}
      </div>; })}
  </div></Box>;
};

const CODES: CodeS[] = [
  {on: T.uniq, off: T.sk - 0.6, lines: [['CREATE TABLE inbox ('], ['  key   text UNIQUE,'], ['  reply text'], [');']]},
  {on: T.sk, off: T.why - 0.1, lines: [['INSERT INTO inbox (key)'], ["VALUES ('reserve:501');"]], res: [[T.com, '1 row added'], [T.copy, ' '], [T.refuse, 'ERROR: duplicate key']]},
  {on: T.addO, off: T.relay - 0.7, lines: [['BEGIN;'], ['INSERT INTO orders ...;'], ['INSERT INTO outbox ...;', T.addC], ['COMMIT;', T.both]]},
];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const go = (x: number, d = 0.5) => kf(t, [[x - d * 0.5, 0], [x + d * 0.5, 1]]);
  const show = (l: Win[], d = 0.45) => Math.max(0, ...l.map(([x, y]) => go(x, d) * (1 - go(y, d))));
  const on = (...l: Win[]) => Math.max(0, ...l.map(([x, y]) => env(t, x, y)));
  const flash = (l: LSig[], back: boolean, len = 0.4) => 0.85 * Math.max(0, ...l.filter((s) => !!s.back === back && !s.stop).map((s) => env(t, s.at + 0.3, s.at + 0.45 + len)));

  /* ── phases ── */
  const spread = go(a.a5 + 0.25, 0.9), inS = [0, 1, 2].map((i) => k(T.shop + 0.3 + i * 0.55, 0.5)), inD = [0, 1, 2].map((i) => go(T.own + i * 0.15, 0.7));
  const relayIn = go(T.relay, 0.8), provIn = k(T.prov, 0.5), brIn = k(T.broker, 0.5);

  /* ── rows ── */
  const oRow = show([[T.create, a.f1 - 0.1], [T.w1 + 0.5, a.f4], [T.cFail - 0.3, T.cFail + 1.5], [T.either + 0.3, a.g1 - 0.3], [T.addO + 0.2, T.rb5], [a.h1 - 0.2, END + 9]]);
  const outH = show([[T.tab, END + 9]]);
  const outR = show([[T.eachR, a.g3 + 0.5], [T.addC + 0.2, T.rb5], [a.h1 - 0.1, T.dele + 0.6], [T.m3o + 0.4, END + 9]]);
  const logR = show([[T.wal, T.startP - 0.2]]);
  const s1 = show([[T.queue, T.never - 0.2], [a.b1 - 0.1, T.ackF + 0.6], [T.delA + 0.45, T.inv - 0.1], [T.arr - 0.7, T.res1 + 1.4], [T.again + 0.5, T.fail + 0.6], [a.d5 - 0.3, T.ack2 + 0.5], [a.d6 - 0.3, T.saved + 0.4], [T.why + 0.2, T.ref2 + 0.8], [T.ifr, a.e1 - 0.2], [a.e2, T.noSec + 0.8], [T.goesOut + 0.5, T.dual - 0.3],
    [T.pubs + 0.5, a.g5 - 0.1], [T.pub5 + 0.5, T.rb5 - 0.3], [T.poll + 5.9, a.h3 + 0.2], [T.cdc + 1.1, T.startP], [T.pub6 + 0.5, T.ord], [T.ord + 0.6, T.retr + 0.7], [T.grp - 0.2, T.lateA + 1.0], [a.k1 - 0.1, T.moves + 0.3], [T.resend + 0.5, a.l2 - 0.6], [a.l2 - 0.1, T.l4n + 0.9], [a.m2 - 0.1, END + 9]]);
  const s2 = show([[T.two, T.ref2 + 0.4], [T.pub7 + 0.5, T.rep + 0.7], [T.can - 0.1, T.noth + 0.8], [T.grp + 0.2, T.sav], [T.n2r - 0.3, END + 9]]);
  const kr = Math.min(s1, show([[T.ik, T.cap], [T.ownk - 0.1, a.f1 - 0.3], [T.noAm - 0.1, T.moves + 0.3]]));
  const dH = show([[T.dlq - 0.1, a.k5 - 0.1]]), dR = show([[T.moves + 0.4, T.resend + 0.2]]);
  const keyR = show([[T.uniq - 0.4, a.d5 - 0.1], [T.sk, T.why + 0.1], [T.alone + 0.3, T.first - 0.2], [T.waits - 0.4, T.ifr + 0.4], [T.work2, a.e1], [T.s1 + 0.4, a.f1 + 0.1], [T.hCon + 2.3, T.ord], [T.mk + 1.4, a.l2 - 0.3], [T.l2k, END + 9]]);
  const tkR = show([[T.inv + 0.4, a.e1], [a.l2, T.l2p - 0.1]]);
  const reR = show([[T.sr, T.why + 0.1], [T.l2r, T.l2p - 0.1], [T.l2p + 1.5, a.l4 - 0.1], [T.l4a - 0.4, END + 9]]);
  const caR = show([[T.sav + 0.6, a.k1]]);
  const pkR = show([[T.s2 + 0.5, T.del + 0.8], [T.mk + 0.4, END + 9]]);

  /* ── boxes ── */
  const HEAD = 76, PAD = 20;
  const OS: Obj = {x: X4.o, y: Y1, w: 360 * mix(0.7, 1, inS[0]), h: 170 * mix(0.7, 1, inS[0]), o: inS[0]};
  const PS: Obj = {x: mix(795, X4.p, spread), y: Y1, w: 350 * mix(0.7, 1, inS[1]), h: 170 * mix(0.7, 1, inS[1]), o: inS[1]};
  const IS: Obj = {x: mix(1257, X4.p, spread), y: Y1, w: 346 * mix(0.7, 1, inS[2]), h: 166 * mix(0.7, 1, inS[2]), o: inS[2] * (spread < 0.999 ? 1 : 0)};
  const dbY = (i: number) => mix(Y1, Y2, inD[i]);
  const OD: Obj = {x: X4.o, y: dbY(0), w: mix(340, 400, inD[0]) + 20 * go(T.create - 0.4, 0.3), h: HEAD + PAD * Math.min(1, oRow + outH) + RH * (oRow + outH + outR + logR) + 14, o: inD[0] > 0.02 ? 1 : 0};
  const PD: Obj = {x: PS.x, y: dbY(1), w: mix(330, 400, inD[1]) + 20 * spread, h: HEAD + PAD * Math.min(1, keyR + tkR + caR) + RH * (keyR + tkR + reR + caR) + 14, o: inD[1] > 0.02 ? 1 : 0};
  const ID: Obj = {x: IS.x, y: dbY(2), w: mix(326, 400, inD[2]), h: HEAD + 10, o: inD[2] > 0.02 && spread < 0.999 ? 1 : 0};
  const BK: Obj = {x: X4.b, y: Y1, w: 350 * mix(0.7, 1, brIn), h: (HEAD + 34 + RH * (Math.max(1, s1 + s2 + kr + dH + dR))) * mix(0.7, 1, brIn), o: brIn};
  const RL: Obj = {x: X4.b, y: Y2, w: 290 * mix(0.6, 1, relayIn), h: 160 * mix(0.6, 1, relayIn), o: relayIn > 0.05 ? 1 : 0};
  const CP: Obj = {x: X4.c, y: Y1, w: 290 * mix(0.7, 1, provIn), h: (150 + RH * pkR) * mix(0.7, 1, provIn), o: provIn};
  const anaIn = k(0.15, 0.6), toR = go(T.shop, 0.9), toB = go(T.prov - 0.2, 0.8);
  const AN: Obj = {x: mix(960, X4.c, toR), y: mix(540, mix(595, Y2, toB), toR), w: mix(400, 290, toR) * mix(0.7, 1, anaIn), h: 170 * mix(0.7, 1, anaIn), o: anaIn};

  /* ── which half is explained ── */
  const right = on([T.twice, T.never - 0.2], [a.b1, a.f1 - 0.3], [T.halves, T.hOut], [T.hCon, a.m1], [a.m2, a.m3 - 0.3], [T.n2k, END + 9]);
  const left = on([T.never, a.b1 - 0.3], [a.f1, T.hCon - 0.3], [a.k5, a.m1], [a.m3, T.m4o], [T.n2o, T.n2k - 0.2]);
  const dimL = 0.75 * on([a.b1, T.ownDb - 0.3], [a.b9, T.conf - 0.8], [T.not, T.side - 0.2], [a.c6, T.late], [T.inbox - 0.6, a.f1 - 0.3], [a.k1, a.k5], [a.l2, T.way], [a.m2 + 0.2, a.m3 - 0.3]);
  const dimR = 0.75 * on([a.f1 + 0.2, T.hears - 0.6], [T.dual, T.halves - 0.4], [a.m3 + 0.1, T.m4t - 0.4]);
  const dimC = Math.max(dimR, 0.75 * on([T.inv, T.fail], [T.inbox - 0.6, a.e1], [a.l2, T.l2p - 0.2]));

  /* ── crashes: who is red, and the step that never happens ── */
  const crP = on([T.cr1, T.re1], [T.cr2, a.b9 - 0.3], [T.cA, T.first - 0.3], [T.first + 1.0, T.missing + 0.6], [T.cr3, T.msg3 + 0.2], [T.l4b, T.l4m], [T.l4a, T.l4n + 0.3]);
  const crO = on([T.cr4, a.f4 - 0.2], [T.inB, a.g1 - 0.4], [T.cr5, T.rb5 - 1.2]);
  const crR = on([T.cr6, T.after + 0.5]);
  const downC = on([T.down - 0.1, T.rcv]);

  /* ── labels ── */
  const oStat: Steps = [[0, 'Order 501'], [T.send, 'Sends a command'], [T.never, 'Never sends it'], [a.b1, 'Order 501 pending'], [T.conf, 'Sets a status'], [T.not, 'Order 501 pending'], [T.side, 'Creates the key'], [a.c6, 'Order 501 pending'], [T.late, 'No reply yet'], [T.again, 'Sends it again'], [T.cancels, 'Cancels the order'], [T.inbox - 0.6, 'Waits for a reply'], [a.f1, 'Two writes'], [T.f2c, 'Commits'], [T.cr4, 'Crashed'], [a.f4, 'Publishes first'], [T.cFail, 'Commit fails'], [T.dual, 'Two writes'], [T.inB, 'Crashed'], [a.g1 - 0.2, 'Two writes'], [T.outb, 'One write'], [T.addO - 0.6, 'One transaction'], [T.g5c, 'Commits'], [T.cr5, 'Crashed'], [T.rb5 - 0.3, 'Rolls back'], [a.h1, 'Order 501 pending'], [T.can - 0.4, 'Cancels the order'], [a.k1, 'Order 501 pending'], [T.pays, 'Order confirmed']];
  const pStat: Steps = [[0, 'Order payments'], [a.a5, 'Waits for work'], [T.until + 0.4, 'Has a message'], [T.au, 'Authorizes 80 €'], [a.b1, 'Works'], [T.ack, 'Acknowledges'], [T.au1 - 0.6, 'Authorizes 80 €'], [T.cr1, 'Crashed'], [T.re1, 'Restarts'], [T.au2, 'Authorizes again'], [T.slow, 'Still working'], [T.thirty, 'Working for 30 s'], [T.alo, 'May get a repeat'], [T.ackF, 'Acknowledges first'], [T.cr2, 'Crashed'], [a.b9, 'Waits for work'], [T.harmless, 'Handles the repeat'], [T.not, 'Authorizes 80 €'], [T.ikey, 'Waits for work'], [T.ik, 'Reads the key'], [T.cap, 'Captures 80 €'],
    [T.inv, 'Reserves tickets'], [T.res1, 'Reserves ticket 42'], [T.taken, 'Ticket is taken'], [T.fail, 'Reservation failed'], [T.inbox - 0.6, 'Checks the key'], [T.one, 'One transaction'], [T.com, 'Commits'], [T.ack2, 'Acknowledges'], [T.copy, 'Gets the copy'], [T.refuse, 'Rolls back'], [T.saved, 'Sends saved reply'], [T.why, 'One transaction?'], [T.alone, 'Saves the key'], [T.cA, 'Crashed'], [T.first, 'Reserves ticket 42'], [T.first + 1.0, 'Crashed'], [T.runs, 'Runs again'], [T.two, 'Two copies'], [T.waits, 'Second one waits'], [T.ifc, 'First commits'], [T.ifr, 'First rolls back'], [T.work2, 'Second one works'],
    [T.hard, 'Calls the provider'], [T.rb, "Can't undo this"], [T.open, 'Waits too long'], [T.three, 'Three steps'], [T.s1, '1. Save the key'], [T.s2 - 0.7, '2. Call provider'], [T.s3 - 0.9, '3. Save the result'], [T.cr3, 'Crashed'], [T.msg3, 'Gets it again'], [T.skip, 'Not done yet'], [T.call2, 'Calls again'], [T.noSec, 'Saves the result'], [T.del, 'Key is gone'], [T.look, 'Looks it up'], [a.f1, 'Waits for work'], [T.res3 - 0.5, 'Authorizes 80 €'], [T.dual, 'Waits for work'], [T.hCon, 'Checks the key'], [T.rep, 'Already done'], [T.ord, 'Waits for work'], [T.fails, 'First try fails'], [T.can + 0.3, 'Nothing to cancel'], [T.retr, 'Authorizes 80 €'], [a.j3, 'Waits for work'], [T.sav, 'Saves the cancel'], [T.lateA + 0.3, 'Does nothing'],
    [a.k1, 'Calls the provider'], [T.r1, 'Waits 1 s'], [T.r2, 'Waits 2 s'], [T.r4, 'Waits 4 s'], [T.rnd, 'Plus a random part'], [T.rcv, 'Calls again'], [T.every, 'Fails every time'], [T.five5, 'Five tries'], [T.moves, 'Waits for work'], [T.resend + 0.8, 'Authorizes 80 €'], [a.l2, 'One transaction'], [T.l2p, '3. Save the result'], [T.l4b, 'Crashed'], [T.l4m, 'Gets it again'], [T.l4a, 'Crashed'], [T.l4n + 0.3, 'Reply is saved'], [a.m1, 'Waits for work'], [T.m2k, 'Saves the key'], [T.m2s, 'Calls the provider'], [a.m3, 'Waits for work'], [T.n2k, 'Checks the key']];
  const pName: Steps = [[0, 'Payments'], [T.inv, 'Inventory'], [T.hard - 0.1, 'Payments'], [a.l2 + 0.1, 'Inventory'], [T.l2p, 'Payments']];
  const isInv = (t >= T.inv && t < T.hard - 0.1) || (t >= a.l2 + 0.1 && t < T.l2p);
  const money: Steps = [[0, 'Buys ticket 42'], [T.prov, '0 € reserved'], [T.resv, '80 € reserved'], [a.b1, '0 € reserved'], [T.au1 + 0.8, '80 € reserved'], [T.au2 + 0.9, '160 € reserved'], [a.b7, '0 € reserved'], [T.harmless, '80 € reserved'], [a.c2, '0 € reserved'], [T.each + 0.9, '80 € reserved'], [T.each + 1.9, '160 € reserved'], [T.ikey, '80 € reserved'], [T.cap + 1.1, '80 € taken'], [T.inv, '80 € reserved'], [T.cancels, '0 € reserved'], [T.inbox - 0.6, '80 € reserved'], [a.e2, '0 € reserved'], [T.s2k + 0.4, '80 € reserved'], [a.f1, '0 € reserved'], [T.res3 + 0.9, '80 € reserved'], [T.dual - 0.2, '0 € reserved'], [T.hCon + 1.9, '80 € reserved'], [T.ord, '0 € reserved'], [T.retr + 1.5, '80 € reserved'], [a.j3, '0 € reserved'], [T.mk + 0.8, '80 € reserved'], [T.pays, '80 € paid']];
  const moneyBad = on([T.au2 + 0.9, a.b7 - 0.2], [T.each + 1.9, T.ikey - 0.1], [T.res3 + 0.9, T.dual - 0.3], [T.retr + 1.5, a.j3 - 0.1]);
  const m1: Steps = [[0, 'Authorize payment'], [T.cap, 'Capture payment'], [T.inv + 0.6, 'Reserve ticket'], [a.e1 - 0.1, 'Authorize payment'], [a.l2 - 0.2, 'Reserve ticket'], [T.l2p, 'Authorize payment']];
  const m2: Steps = [[0, 'Reserve ticket'], [a.e1, 'Authorize payment'], [T.ord, 'Cancel authorization'], [a.k1 + 1, 'Authorize payment']];
  const mk: Steps = [[0, 'key: one ID'], [T.key, 'authorize:501'], [T.cap + 0.8, 'capture:501'], [T.inv + 0.6, 'reserve:501'], [a.e1 - 0.1, 'authorize:501'], [T.noAm - 0.3, 'amount: none']];
  const keyT: Steps = [[0, 'reserve:501'], [a.e1 + 0.1, 'authorize:501'], [a.l2 - 0.2, 'reserve:501'], [T.l2p, 'authorize:501']];
  const keyS: Steps = [[0, 'Unique'], [T.sk - 0.2, 'Saved'], [T.refuse, 'Refused'], [T.why + 0.4, 'Saved'], [T.waits - 0.4, 'Waiting'], [T.ref2, 'Refused'], [T.ifr + 0.6, 'Saved'], [a.e1 + 0.3, 'Started'], [T.s3 + 0.3, 'Authorized'], [a.e4, 'Started'], [T.noSec, 'Authorized'], [a.l2 - 0.2, 'Saved'], [T.l2p, 'Started'], [T.l2p + 1.4, 'Authorized'], [a.l4 - 0.1, 'Started'], [T.l4a - 0.3, 'Authorized']];
  const tkS: Steps = [[0, 'Free'], [T.res1, 'Reserved'], [T.inbox - 0.6, 'Free'], [T.rt, 'Reserved'], [T.why + 0.2, 'Free'], [T.first + 0.4, 'Reserved'], [T.two - 0.2, 'Free'], [T.ifc + 0.1, 'Reserved'], [T.ifr, 'Free'], [T.work2 + 0.1, 'Reserved'], [a.e1 + 0.5, 'Free'], [T.l2t, 'Reserved']];
  const oS: Steps = [[0, 'Pending'], [T.conf, 'Confirmed'], [T.not, 'Pending'], [T.cancels, 'Cancelled'], [T.inbox - 0.6, 'Pending'], [T.can, 'Cancelled'], [a.k1, 'Pending'], [T.pays, 'Confirmed']];
  const outS: Steps = [[0, 'Unsent'], [T.marks + 0.4, 'Sent'], [a.g5 + 0.2, 'Unsent'], [T.pub5 + 1.2, 'Sent'], [a.h1 - 0.3, 'Unsent'], [T.poll + 6.2, 'Sent'], [a.h3 + 0.2, 'Unsent'], [T.wal, 'Logged'], [T.startP - 0.2, 'Unsent'], [a.i1 - 0.1, 'Unsent'], [T.pub7 + 1.3, 'Sent'], [T.dele + 1.2, 'Unsent'], [T.m3o + 1.4, 'Sent']];
  const rName: Steps = [[0, 'Relay'], [T.deb, 'Debezium'], [T.startP - 0.4, 'Relay']];
  const rStat: Steps = [[0, 'Reads the outbox'], [T.pubs, 'Publishes'], [T.marks, 'Marks as sent'], [a.g5, 'Reads the outbox'], [T.pub5, 'Publishes'], [T.rb5, 'Nothing to send'], [a.h1, 'Reads the outbox'], [T.poll, 'Polls the table'], [T.wal - 0.3, 'Reads the log'], [T.startP, 'Polls the table'], [T.pub6, 'Publishes'], [T.cr6, 'Crashed'], [T.after + 0.4, 'Restarts'], [T.pub7, 'Publishes again'], [a.i3, 'Reads the outbox'], [T.m3o + 0.6, 'Publishes'], [a.m4, 'Reads the outbox'], [T.n2o + 0.6, 'Publishes']];
  const title: Steps = [[0, 'Saga'], [T.twice - 0.4, 'Two problems'], [a.b1, 'The message comes twice'], [T.alo, 'At-least-once delivery'], [T.amo, 'At-most-once delivery'], [T.exact, 'Exactly once?'], [T.harmless, 'At least once, harmless repeat'], [T.idem, 'Idempotent'], [T.ik, 'Idempotency key'], [T.inbox, 'Processed messages'], [T.why, 'Why one transaction?'], [T.two, 'Two copies at once'], [T.hard, 'Outside your transaction'], [T.three, 'Three steps'], [T.done2, 'Seen is not done'], [T.call2, 'Same key, saved answer'], [T.del - 0.5, 'Keys expire'], [a.f1 + 0.3, 'The message is never sent'], [T.dual, 'The dual-write problem'], [T.outb, 'Transactional outbox'], [T.poll, 'Polling'], [T.cdc, 'Change data capture'], [T.startP, 'Polling'], [a.i1, 'The relay can crash'], [T.halves, 'Both halves'], [T.ord, 'Order of messages'], [a.k1 + 0.1, 'The provider is down'], [T.back, 'Backoff'], [T.every, 'Some always fail'], [T.dlq, 'Dead letter queue'], [a.k5 + 0.3, 'Cleanup'], [a.l2 + 0.2, 'Both halves'], [a.m1 + 0.4, 'Interview answer'], [T.n2o, 'Every message is sent'], [T.n2k, 'A repeat changes nothing']];
  const tIn = k(T.saga, 0.4);
  const bad = ['Crashed', 'Commit fails', 'Ticket is taken', 'Reservation failed', 'Rolls back', 'Refused', 'Key is gone', 'Waits too long', 'Never sends it', 'Five tries', 'Fails every time', 'First try fails', 'Cancelled', 'Authorizes again', "Can't undo this"];
  const good = ['Order confirmed', 'Sends saved reply', 'Already done', 'Does nothing', 'Authorized', 'Sent', 'Confirmed', 'Reserved', 'Saved', 'Reply is saved', '80 € paid'];
  const tone = (s: string) => bad.includes(s) ? RED : good.includes(s) ? GREEN : SAND;
  const Tag: React.FC<{steps: Steps}> = ({steps}) => <Roll size={22} steps={steps} color={tone(cur(t, steps)) === SAND ? G.g2 : tone(cur(t, steps))} />;

  /* ── highlights ── */
  Object.assign(OS, max2([[crO, RED], [on([T.cFail, a.f5]), RED], [flash(OB, false), BLUE], [flash(OB, true), RED], [on([T.side, T.before + 0.6]), SAND], [on([T.shop + 0.4, T.shop + 1.2], [T.create, T.create + 1]), SAND], [on([T.pays, a.m1]), GREEN]], t));
  Object.assign(OD, max2([[on([a.a3 + 1.6, a.a3 + 2.4]), SAND], [on([T.comp + 1.2, T.comp + 1.8]), RED], [on([T.both, a.g4 - 0.2]), GREEN], [on([T.safe, T.pub5]), GREEN], [flash(OO, false), BLUE], [on([T.m4o, a.n1 - 0.2]), GREEN], [on([T.m3o, T.m3c], [a.k5 + 0.2, T.dele - 0.1], [T.dep, T.more - 0.1]), SAND]], t));
  Object.assign(PS, max2([[crP, RED], [on([T.fail, T.inbox - 0.8]), RED], [flash(BP, false), BLUE], [flash(PC, true), SAND], [on([T.hCon, T.rep], [T.cons, T.m2k - 0.2]), SAND]], t));
  Object.assign(PD, max2([[on([a.a3 + 2.4, a.a3 + 3.2]), SAND], [on([T.comp + 0.6, T.comp + 1.2]), RED], [on([T.com, T.ack2 + 0.5]), GREEN], [on([T.one, T.com - 0.3], [a.l2 + 0.6, T.l2p]), SAND], [on([T.open, T.soP]), RED], [on([T.keep, a.l2 - 0.8], [T.inbox, T.uniq - 0.2], [a.k5 + 0.2, T.dele - 0.1], [T.sameT, a.m2 + 9.4]), SAND]], t));
  Object.assign(ID, max2([[on([a.a3 + 3.2, a.a3 + 4.0]), SAND], [on([T.comp, T.comp + 0.6]), RED]], t));
  Object.assign(BK, max2([[flash(OB, false), BLUE], [flash(RB, false), BLUE], [flash(BP, true), SAND], [on([T.cantR, a.f4 - 0.4]), RED], [on([T.dlq, T.dlq + 1.8]), RED], [on([T.brk, T.outside - 0.9]), SAND]], t));
  Object.assign(RL, max2([[crR, RED], [flash(OR, false), BLUE], [flash(RB, true), SAND], [on([T.relay, T.relay + 1], [T.more, T.startP - 0.5]), SAND], [on([T.m4r, T.m4o - 0.5]), SAND]], t));
  Object.assign(CP, max2([[downC, RED], [flash(PC, false), BLUE], [on([T.outside, T.delA]), SAND], [on([T.prov2, T.rb]), SAND]], t));
  Object.assign(AN, max2([[moneyBad, RED], [flash(CA, false), SAND], [on([T.sameR, a.c2 - 0.1]), GREEN], [on([1.5, T.shop - 0.4]), SAND], [on([T.pays, a.m1]), GREEN]], t));

  /* ── wires ── */
  const FL = 90 * t;
  const cut = (x: number, d = 0.4) => 1 - go(x, d);
  const wOB = go(a.a5 + 1.2, 0.4) * cut(T.outb - 0.1), wOP = go(a.a4 + 0.2, 0.4) * cut(a.a5 - 0.2, 0.3);
  const wBP = go(T.queue - 0.2, 0.4), wPC = go(T.prov + 0.5, 0.4), wCA = go(T.prov + 0.8, 0.4);
  const wDB = [0, 1, 2].map((i) => go(T.own + 0.6 + i * 0.15, 0.4));
  const wOR = go(T.relay + 0.6, 0.4), wRB = go(T.relay + 0.8, 0.4);
  const bx = BK.x - BK.w / 2, br = BK.x + BK.w / 2;
  const half = (x0: number, x1: number, v: number, dir: number, I: any, text: string, inAt: number) => { const q = k(inAt, 0.5); if (q < 0.02) return null; const c = v > 0.4 ? SAND : G.g3;
    return <div style={{position: 'absolute', left: x0, width: x1 - x0, top: 192, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12}}>
      <div style={{height: 34, display: 'flex', alignItems: 'center', gap: 14}}><I size={26} color={c} strokeWidth={1.9} /><Glyphs text={text} at={inAt} size={30} color={c} /></div>
      <div style={{width: `${100 * q}%`, height: 2 + 2 * v, background: `color-mix(in srgb, ${SAND} ${Math.round(100 * v)}%, ${G.g4})`, transformOrigin: dir > 0 ? 'left' : 'right'}} /></div>; };

  const head = (I: any, name: React.ReactNode, h = 56) => <div style={{height: h, display: 'flex', alignItems: 'center', gap: 14}}><I size={30} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />{name}</div>;
  const stat = (s: Steps) => <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 12}}>{cur(t, s) === 'Crashed' ? <XIcon size={26} color={RED} strokeWidth={2.4} /> : <Ring c={tone(cur(t, s))} />}<Roll size={26} steps={s} color={G.g1} /></div>;
  const col: React.CSSProperties = {display: 'flex', flexDirection: 'column', alignItems: 'center'};
  const dbIn = (i: number) => Math.max(0, (inD[i] - 0.75) / 0.25);

  return (<AbsoluteFill>
    <CodePanel x={787} y={708} size={24} codes={CODES} />
    {/* title */}
    {tIn > 0.01 && <div style={{position: 'absolute', left: 0, width: W, top: 96, textAlign: 'center', opacity: tIn, filter: `blur(${(1 - tIn) * 6}px)`}}><Roll size={52} steps={title} colorAt={[T.n2o, SAND]} /></div>}
    {half(120, 975, left, 1, Send, 'Sending', T.never)}
    {half(1035, 1810, right, -1, Inbox, 'Receiving', T.twice)}

    {/* wires */}
    <Line p0={[OS.x, OS.y + OS.h / 2]} p1={[OD.x, OD.y - OD.h / 2]} draw={wDB[0]} flow={crO > 0.5 ? undefined : FL} sigs={OO} dim={dimL} />
    <Line p0={[PS.x, PS.y + PS.h / 2]} p1={[PD.x, PD.y - PD.h / 2]} draw={wDB[1]} flow={crP > 0.5 ? undefined : FL} sigs={PP} dim={dimR} />
    {spread < 0.05 && <Line p0={[IS.x, IS.y + IS.h / 2]} p1={[ID.x, ID.y - ID.h / 2]} draw={wDB[2]} flow={FL} />}
    <Line p0={[OS.x + OS.w / 2, Y1]} p1={[PS.x - PS.w / 2, Y1]} draw={wOP} flow={FL} sigs={[ask(T.send)]} />
    <Line p0={[OS.x + OS.w / 2, Y1]} p1={[bx, Y1]} draw={wOB} flow={crO > 0.5 ? undefined : FL} sigs={OB} dim={dimL} />
    <Line p0={[br, Y1]} p1={[PS.x - PS.w / 2, Y1]} draw={wBP} flow={crP > 0.5 ? undefined : FL} sigs={BP} dim={dimR} />
    <Line p0={[PS.x + PS.w / 2, Y1]} p1={[CP.x - CP.w / 2, Y1]} draw={wPC} flow={downC > 0.5 ? undefined : FL} sigs={PC} dim={dimC} />
    <Line p0={[CP.x, CP.y + CP.h / 2]} p1={[AN.x, AN.y - AN.h / 2]} draw={wCA} flow={FL} sigs={CA} dim={dimC} />
    <Line p0={[OD.x + OD.w / 2, Y2]} p1={[RL.x - RL.w / 2, Y2]} draw={wOR} flow={crR > 0.5 ? undefined : FL} sigs={OR} dim={dimL} />
    <Line p0={[RL.x, RL.y - RL.h / 2]} p1={[BK.x, BK.y + BK.h / 2]} draw={wRB} flow={crR > 0.5 ? undefined : FL} sigs={RB} dim={dimL} />

    {/* databases slide out from under their services */}
    {(ID.o ?? 0) > 0 && <Box s={ID} name="ID"><div style={{opacity: dbIn(2)}}>{head(Database, <Glyphs text="Inventory database" at={0} size={28} />)}</div></Box>}
    {(OD.o ?? 0) > 0 && <Box s={OD} name="OD" dim={dimL}><div style={{...col, opacity: dbIn(0)}}>
      {head(Database, <Glyphs text="Orders database" at={0} size={28} />)}
      <Row o={oRow} w={400} hot={[[on([T.cFail, T.cFail + 1.5]), RED], [on([T.conf, T.not]), GREEN], [on([T.create, T.create + 1.5], [T.w1 + 0.5, T.w1 + 1.5], [T.addO, a.g4 - 0.2]), SAND], [on([T.hears - 1.2, T.hears + 0.6], [T.ownDb, a.b9 - 0.3], [T.inB, a.g1 - 0.4]), RED], [on([T.can, a.k1 - 0.2]), RED]]}><Lab I={ShoppingCart}><Glyphs text="Order 501" at={0} size={24} /></Lab><Tag steps={oS} /></Row>
      <Row o={outH} w={400} bare><Lab I={Send} c={G.g2}><Glyphs text="Outbox" at={0} size={26} color={G.g2} /></Lab></Row>
      <Row o={outR} w={400} hot={[[on([T.addC, a.g4 - 0.2]), SAND], [on([T.safe, T.pub5 + 0.4]), GREEN], [on([T.uns - 0.3, T.pub7], [T.noNeed, a.n1 - 0.1]), RED], [on([T.m4t, T.m4r]), SAND], [flash(OR.filter((s) => !LOGS.includes(s.at)), false), BLUE], [on([T.dele, T.dele + 0.8]), RED]]}><Lab I={Mail}><Roll size={24} steps={[[0, 'One message'], [a.g3 + 1.2, 'Authorize payment']]} /></Lab><Tag steps={outS} /></Row>
      <Row o={logR} w={400} hot={[[on([T.wal, T.cdc]), SAND], [flash(OR.filter((s) => LOGS.includes(s.at)), false), BLUE]]} ><Lab I={ScrollText}><Glyphs text="Write-ahead log" at={0} size={24} /></Lab></Row>
    </div></Box>}
    {(PD.o ?? 0) > 0 && <Box s={PD} name="PD" dim={dimR}><div style={{...col, opacity: dbIn(1)}}>
      {head(Database, <Roll size={28} steps={pName.map(([x, n]) => [x, `${n} database`] as [number, string])} />)}
      <Row o={keyR} w={400} hot={[[on([T.refuse, T.saved], [T.ref2, T.ifr]), RED], [on([T.uniq, a.d5 - 0.2], [T.sk, T.rt], [T.s1, T.s2 - 0.4], [T.st, T.skip + 1.5], [T.when, a.e6 - 0.3], [T.keep, a.l2 - 0.8], [T.l2k, T.l2t], [T.m2k, T.sameT + 0.6], [T.m4t, T.m4r]), SAND], [on([T.s3, a.e4 - 0.2], [T.noSec, a.e9], [T.hCon + 2.4, T.ord - 0.2], [T.n2k, END + 9]), GREEN]]}><Lab I={KeyRound}><Mono steps={keyT} /></Lab><Tag steps={keyS} /></Row>
      <Row o={tkR} w={400} hot={[[on([T.taken, T.inbox - 0.8]), RED], [on([T.res1, T.late], [T.rt, T.sr], [T.l2t, T.l2r], [T.first + 0.3, T.missing]), SAND]]}><Lab I={Ticket}><Glyphs text="Ticket 42" at={0} size={24} /></Lab><Tag steps={tkS} /></Row>
      <Row o={reR} w={400} hot={[[on([T.sr, T.com], [T.l2r, T.l2p]), SAND], [on([T.saved - 0.6, T.saved + 1.4], [T.l4n, a.m1 - 0.2]), GREEN]]}><Lab I={Mail}><Roll size={22} steps={[[0, 'Ticket reserved'], [T.l2p + 0.6, 'Payment authorized']]} /></Lab><Roll size={22} steps={[[0, 'Reply'], [a.l2 - 0.3, 'Outbox']]} color={G.g2} /></Row>
      <Row o={caR} w={400} hot={[[on([T.sav, T.lateA]), SAND], [on([T.lateA + 0.3, a.k1 - 0.2]), GREEN]]}><Lab I={Ban}><Glyphs text="Order 501" at={0} size={24} /></Lab><Roll size={22} steps={[[0, 'Cancelled']]} color={RED} /></Row>
    </div></Box>}

    {/* relay */}
    {(RL.o ?? 0) > 0 && <Box s={RL} name="RL" dim={dimL}><div style={{...col, opacity: Math.max(0, (relayIn - 0.75) / 0.25)}}>
      {head(RefreshCw, <Roll size={32} steps={rName} />)}
      <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 12}}>{crR > 0.5 ? <XIcon size={24} color={RED} strokeWidth={2.4} /> : <Ring c={tone(cur(t, rStat))} />}<Roll size={24} steps={rStat} color={G.g1} /></div>
    </div></Box>}

    {/* broker, with its queue */}
    {(BK.o ?? 0) > 0.01 && <Box s={BK} name="BK"><div style={{...col, alignSelf: 'flex-start', marginTop: 12}}>
      {head(Layers, <Glyphs text="Broker" at={T.broker + 0.15} size={34} />, 64)}
      <Row o={s1} w={332} hot={[[on([T.every, T.moves], [T.fails, a.j2 - 0.1]), RED], [flash(BP.filter((s) => !SECOND.includes(s.at)), false), BLUE], [on([T.queue, T.until], [T.grp, T.sav - 0.2]), SAND]]}><Lab I={Mail}><Roll size={24} steps={m1} /></Lab></Row>
      <Row o={kr} w={332} hot={[[on([T.noAm, T.moves]), RED], [on([T.ik, T.ik + 2], [T.key, T.key + 1.6], [T.ownk, T.inv - 0.3]), SAND]]}><Lab I={t > T.noAm - 0.4 ? CreditCard : KeyRound}><Mono steps={mk} /></Lab></Row>
      <Row o={s2} w={332} hot={[[flash(BP.filter((s) => SECOND.includes(s.at)), false), BLUE], [on([T.pub7 + 0.6, T.halves], [T.n2r, END + 9]), SAND], [on([T.can, T.noth + 0.4], [T.grp + 0.3, T.sav - 0.2]), SAND]]}><Lab I={Mail}><Roll size={24} steps={m2} /></Lab></Row>
      <Row o={dH} w={332} bare><Lab I={Archive} c={RED}><Glyphs text="Dead letter queue" at={T.dlq} size={26} color={G.g1} /></Lab></Row>
      <Row o={dR} w={332} hot={[[on([T.moves, T.fixes + 0.2]), RED], [on([T.fixes + 0.4, T.resend]), GREEN]]}><Lab I={Mail}><Roll size={24} steps={[[0, 'Authorize payment']]} /></Lab></Row>
    </div></Box>}

    {/* services */}
    {(IS.o ?? 0) > 0.01 && <Box s={IS} name="IS"><div style={col}>{head(Package, <Glyphs text="Inventory" at={T.shop + 1.5} size={34} />)}
      <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 12, opacity: inS[2]}}><Ring c={SAND} /><Glyphs text="Holds the tickets" at={T.shop + 1.6} size={26} color={G.g1} /></div></div></Box>}
    {(PS.o ?? 0) > 0.01 && <Box s={PS} name="PS" dim={dimR}><div style={col}>{head(isInv ? Package : CreditCard, t < T.inv - 1 ? <Glyphs text="Payments" at={T.shop + 0.9} size={34} /> : <Roll size={34} steps={pName} />)}
      <div style={{opacity: inS[1]}}>{stat(pStat)}</div></div></Box>}
    {(OS.o ?? 0) > 0.01 && <Box s={OS} name="OS" dim={dimL}><div style={col}>{head(ShoppingCart, <Glyphs text="Orders" at={T.shop + 0.35} size={34} />)}
      <div style={{opacity: inS[0]}}>{stat([[0, 'Takes the order'], ...oStat.slice(1)] as Steps)}</div></div></Box>}

    {/* card provider and Ana */}
    {(CP.o ?? 0) > 0.01 && <Box s={CP} name="CP" dim={dimC}><div style={col}>{head(Landmark, <Glyphs text="Card provider" at={T.prov + 0.1} size={29} />)}
      <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 12, opacity: provIn}}>{downC > 0.5 ? <XIcon size={24} color={RED} strokeWidth={2.4} /> : <Ring c={SAND} />}<Roll size={24} color={G.g1} steps={[[0, 'Ready'], [T.down, 'Down'], [T.rcv, 'Recovered'], [a.k2, 'Ready']]} /></div>
      <Row o={pkR} w={262} hot={[[on([T.rec, T.noSec + 0.6]), GREEN], [on([T.del, T.del + 1]), RED], [on([T.s2k, T.s3 - 0.4], [T.m2s + 0.4, a.m3 - 0.2]), SAND]]}><Lab I={KeyRound}><Mono steps={[[0, 'authorize:501']]} /></Lab></Row>
    </div></Box>}
    <Box s={AN} name="AN" dim={dimC}><div style={col}>{head(User, <Glyphs text="Ana" at={0.3} size={34} />)}
      <div style={{height: 46, display: 'flex', alignItems: 'center', gap: 12, opacity: k(0.8, 0.4)}}>{t < T.prov ? <Ring c={BLUE} /> : <CreditCard size={24} color={moneyBad > 0.5 ? RED : G.g2} strokeWidth={1.8} />}<Roll size={26} steps={money} color={G.g1} /></div></div></Box>

    {/* the step that the crash prevents */}
    <Cross x={mix(PS.x - PS.w / 2, br, 0.45)} y={Y1} v={on([T.cr1 + 0.9, T.del2 - 0.2])} />
    <Cross x={mix(PS.x + PS.w / 2, CP.x - CP.w / 2, 0.5)} y={Y1} v={on([T.cr2 + 0.2, a.b9 - 0.3])} />
    <Cross x={PS.x} y={(PS.y + PS.h / 2 + PD.y - PD.h / 2) / 2} v={on([T.cA + 0.4, T.first - 0.3], [T.first + 1.3, T.runs - 0.1], [T.cr3 + 0.8, T.msg3], [T.l4b + 0.5, T.l4m])} />
    <Cross x={mix(OS.x + OS.w / 2, bx, 0.5)} y={Y1} v={on([T.never + 0.3, a.b1 - 0.1], [T.cr4 + 0.9, a.f4 - 0.3], [T.inB + 0.2, a.g1 - 0.5])} />
    <Cross x={OS.x} y={(OS.y + OS.h / 2 + OD.y - OD.h / 2) / 2} v={on([T.cFail + 0.5, a.f5 - 0.2], [T.rb5, a.h1 - 0.4])} />
    <Cross x={mix(OD.x + OD.w / 2, RL.x - RL.w / 2, 0.55)} y={Y2} v={on([T.cr6 + 0.9, T.after + 0.4])} />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Idempotency and outbox', 'No message lost, no message counted twice');
