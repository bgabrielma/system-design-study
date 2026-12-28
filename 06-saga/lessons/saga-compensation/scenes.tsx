/**
 * Saga and compensation (narrator am_michael, ~9:30). One continuous scene on three rows:
 *   Top: the coordinator of two-phase commit, which opens into the five steps of the saga.
 *   Middle: the services orders, payments and inventory, each with its own database row.
 *   Bottom: who is outside: Ana's page, the card provider, Ben, and once the person who gets the alert.
 *   One purchase → half committed → two-phase commit → saga → compensation → retry or go back → pivot
 *   → a compensation that fails → no isolation → one database → closing pass
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BellRing, Check, CreditCard, Database, Globe, Hash, HelpCircle, Landmark, Lock, Network, Package, ShoppingCart, Undo2, User, X as XIcon} from 'lucide-react';
import {D, makePoster, makeStage, Reveal, revealCues, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const o = (id: string, phrase: string, after?: string) => at(phrase, after ? at(after, a[id] - 0.05) : a[id] - 0.05);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Tone = [number, string, string?][];   // time, text, colour of the row while this text is on
type Pt = [number, number];

/* ── local pieces ── */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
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
const Ring: React.FC<{c: string; s?: number}> = ({c, s = 28}) => { const t = useT(); return <svg width={s} height={s} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
const now = <X extends [number, ...any[]]>(t: number, l: X[]): X => l.reduce((c, s) => (t >= s[0] ? s : c), l[0]);
const txt = (l: Tone): Steps => l.map(([x, s]) => [x, s]);
/** Heat of a row from its Tone list: rises when the text arrives, stays low while it holds. */
const heat = (t: number, l: Tone): [number, string][] => l.map(([x, , c], i) => {
  const y = i + 1 < l.length ? l[i + 1][0] : END + 9;
  return [c ? Math.max(env(t, x, x + 0.9), 0.55 * env(t, x, y - 0.3, 0.35, 0.3)) : 0, c ?? SAND];
});
/** Small framed row inside a box: grows with `p`, content only when it is almost open. */
const Row: React.FC<{p: number; h: number; w: number; hot: [number, string][]; children: React.ReactNode}> = ({p, h, w, hot, children}) => {
  if (p < 0.02) return null; const x = max2(hot);
  return <div style={{height: h * p, opacity: Math.max(0, (p - 0.6) / 0.4), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
    <div style={{marginTop: 5, flexShrink: 0, width: w, height: h - 10, boxSizing: 'border-box', padding: '0 14px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}</div></div>;
};

const blue = (x: number, d = 0.45): LSig => ({at: x, d, c: BLUE}), sand = (x: number, c: string = SAND): LSig => ({at: x, d: 0.45, c, back: true}), lost = (x: number): LSig => ({at: x, d: 0.6, c: RED, stop: 0.62});

/* ── times that several objects share ── */
const T = {
  orders: o('a2', 'Orders keeps'), pay: o('a2', 'Payments talks'), prov: o('a2', 'card provider,'), inv: o('a2', 'Inventory knows'), own: o('a3', 'own database,'),
  coord: o('c1', 'the coordinator,'), saga: o('d1', 'saga:'), seq: o('d1', 'sequence of'), comp: o('d1', 'a compensation:'),
  s1: o('d2', 'Step one:'), s2: o('d3', 'Step two:'), s3: o('d3', 'Step three:'), s4: o('d4', 'Step four:'), s5: o('d4', 'Step five:'),
  kinds: a.g1, h: a.h1, one: a.j1, merge: o('j1', 'in one database,'), k: a.k1,
};

/* ── text of every row, by time. No colour = quiet ── */
const ORD: Tone = [[0, 'Own database'], [o('a4', 'three databases') + 1.4, 'No order yet'], [o('b3', 'Orders saves'), 'Order: saved', GREEN], [T.coord - 0.5, 'New order'],
  [o('d1', 'The usual'), 'No order yet'], [o('d2', 'status pending') + 0.2, 'Order: pending', SAND], [o('d4', 'to confirmed') + 0.1, 'Order: confirmed', GREEN],
  [a.e1, 'No order yet'], [o('e1', 'The order is'), 'Order: pending', SAND], [o('e2', 'to cancelled') + 0.1, 'Order: cancelled', SAND], [o('e4', 'nothing is kept'), 'No order at all', RED], [o('e4', 'The order is still'), 'Order: cancelled', SAND],
  [a.f1, 'Order: pending', SAND], [o('f2', 'So compensate') + 1.1, 'Order: cancelled', SAND], [a.f3, 'Order: pending', SAND],
  [o('g2', 'Cancel the order'), 'Order: cancelled', SAND], [a.g3, 'Order: pending', SAND], [o('g3', 'undo all three') + 1.0, 'Order: cancelled', SAND], [o('g3', 'If it succeeds'), 'Order: pending', SAND],
  [o('g4', 'orders is down'), 'Down', RED], [o('g4', 'You wait,'), 'Trying again', BLUE], [o('g4', 'up again') + 0.2, 'Order: confirmed', GREEN], [a.g5, 'Order: pending', SAND], [a.g7 - 0.2, 'Order: pending', SAND],
  [o('i3', 'clicks cancel') + 0.9, 'Order: cancelled', SAND], [o('i3', 'write confirmed'), 'Order: confirmed', RED], [a.i4, 'Order: pending', SAND], [o('i6', 'they do') - 0.1, 'Order: confirmed', GREEN], [a.i7, 'Order: pending', SAND], [o('i7', 'confirmed or') - 0.4, 'Order: confirmed', GREEN],
  [a.j1, 'Order'], [T.k, 'No order yet'], [o('k1', 'a pending order') + 0.2, 'Order: pending', SAND], [o('k2', 'I compensate') + 0.7, 'Order: cancelled', SAND], [o('k2', 'After the capture'), 'Order: pending', SAND], [o('k2', 'retry forward') + 1.5, 'Order: confirmed', GREEN], [o('k3', 'others can see'), 'Order: pending', RED], [a.l1, 'No order yet'], [o('l2', 'local transactions'), 'Order: pending', SAND], [o('l2', 'and retries') + 1.3, 'Order: confirmed', GREEN]];
const PAY: Tone = [[0, 'Own database'], [o('a4', 'three databases') + 1.6, 'No payment yet'], [o('b3', 'Payments authorizes') + 0.6, 'Card: authorized', GREEN], [T.coord - 0.4, 'New payment'],
  [o('d1', 'The usual') + 0.1, 'No payment yet'], [o('d3', 'authorizes the card') + 1.1, 'Card: authorized', SAND], [o('d4', 'captures the money') + 1.0, 'Card: captured', GREEN],
  [a.e1, 'No payment yet'], [o('e1', 'The card is') + 0.3, 'Card: authorized', SAND], [o('e2', 'cancels the') + 0.4, 'Card: cancelled', SAND],
  [a.f1, 'Card: authorized', SAND], [o('f2', 'So compensate') + 0.5, 'Card: cancelled', SAND], [a.f3, 'No answer', RED], [o('f3', 'Send the same'), 'Asking again', BLUE], [o('f3', 'Then decide'), 'Card: authorized', GREEN],
  [o('g2', 'Cancel the authorization'), 'Card: cancelled', SAND], [a.g3, 'Card: authorized', SAND], [o('g3', 'refuses it'), 'Capture refused', RED], [o('g3', 'undo all three') + 0.6, 'Card: cancelled', SAND], [o('g3', 'If it succeeds') + 0.5, 'Card: captured', GREEN],
  [a.g5, 'Card: authorized', SAND], [o('g6', 'capture first') + 0.6, 'Card: captured', SAND], [o('g6', 'refund later'), 'Card: refund', SAND], [o('g6', 'Cancelling an') + 0.5, 'Card: cancelled', GREEN], [a.g7 - 0.2, 'Card: authorized', SAND], [o('g8', 'the capture fails') + 0.2, 'Capture failed', RED],
  [a.h1, 'Card: authorized', SAND], [o('h1', 'to cancel') - 0.1, 'Cancelling', BLUE], [o('h2', 'try again,'), 'Trying again', BLUE], [o('h2', 'running it twice') + 0.7, 'Card: cancelled', GREEN], [o('h3', 'still fails') - 0.4, 'Not cancelled', RED],
  [a.i1, 'Card: authorized', SAND], [o('i2', 'is refused') + 0.1, 'Capture refused', RED], [a.i3, 'Card: authorized', SAND], [o('i5', 'then capture') + 0.4, 'Card: captured', GREEN],
  [a.j1, 'Payment'], [T.k, 'No payment yet'], [o('k1', 'authorize the') + 0.8, 'Card: authorized', SAND], [o('k1', 'then capture') + 0.5, 'Card: captured', GREEN], [a.k2, 'Card: authorized', SAND], [o('k2', 'I compensate') + 0.5, 'Card: cancelled', SAND], [o('k2', 'After the capture'), 'Card: captured', GREEN], [o('k3', 'others can see'), 'Card: authorized', SAND], [o('k3', 'keeps failing') - 0.3, 'Not cancelled', RED], [a.l1, 'No payment yet'], [o('l2', 'local transactions') + 0.3, 'Card: authorized', SAND], [o('l2', 'the point of') + 0.5, 'Card: captured', GREEN]];
const INV: Tone = [[0, 'Own database'], [o('a4', 'three databases') + 1.8, 'Tickets'], [o('b3', 'Ben already'), '42: sold to Ben', RED], [T.coord - 0.3, 'Ticket 42'],
  [o('d1', 'The usual') + 0.2, '42: free'], [o('d3', 'reserves ticket') + 0.4, '42: reserved', SAND], [o('d4', 'to confirmed') + 0.5, '42: sold to Ana', GREEN],
  [a.e1, 'Ticket 42'], [o('e1', 'inventory refuses'), '42: sold to Ben', RED], [o('e5', 'Say inventory'), '10 free tickets'], [o('e5', 'to nine.'), '9 free tickets', SAND], [o('e5', 'eight.'), '8 free tickets', BLUE], [o('e5', 'writes ten'), '10 free tickets', RED], [o('e5', 'So it must'), '8 free tickets'], [o('e5', 'add one:') + 0.2, '9 free tickets', GREEN],
  [a.f1, '42: free'], [o('f1', 'is restarting'), 'Restarting', RED], [o('f1', 'until it works') + 0.4, '42: reserved', GREEN], [a.f2, '42: sold to Ben', RED], [a.f3 - 0.1, '42: free'],
  [a.g1, '42: reserved', SAND], [o('g2', 'Release the'), '42: free', SAND], [a.g3, '42: reserved', SAND], [o('g3', 'undo all three') + 0.2, '42: free', SAND], [o('g3', 'If it succeeds') + 0.2, '42: reserved', SAND], [o('g5', 'like reserving'), '42: reserved', BLUE], [a.g6, '42: reserved', SAND],
  [a.i2, 'Tickets'], [o('i2', 'Ticket forty-three'), '43: reserved', SAND], [o('i2', 'free again'), '43: free', RED], [a.i3, '42: reserved', SAND], [o('i5', 'called off'), 'Event called off', RED], [o('i5', 'So check'), '42: reserved?', BLUE], [o('i5', 'only then'), '42: reserved', GREEN], [o('i6', 'they do') + 0.3, '42: sold to Ana', GREEN],
  [a.j1, 'Ticket 42'], [T.k, '42: free'], [o('k1', 'reserve the') + 0.5, '42: reserved', SAND], [o('k2', 'is refused'), '42: sold to Ben', RED], [o('k2', 'After the capture'), '42: reserved', SAND], [a.l1, '42: free'], [o('l2', 'local transactions') + 0.6, '42: reserved', SAND], [o('l2', 'and retries') + 1.6, '42: sold to Ana', GREEN]];

/* ── second row of a service: [open, close, texts] ── */
type Flag = {x: number; y: number; l: Tone; i?: 'lock'};
const FO: Flag[] = [
  {x: o('b1', 'Inside each'), y: o('b2', 'And a card'), l: [[0, 'Transaction'], [o('b1', 'Commit keeps'), 'Commit: kept', GREEN], [o('b1', 'rollback throws'), 'Rollback: gone', RED], [o('b1', 'A transaction inside'), 'Transaction', SAND], [o('b1', 'local transaction'), 'Local transaction', SAND]]},
  {x: o('b3', 'and commits'), y: a.c1, l: [[0, 'Committed', GREEN], [o('b4', 'rollback'), "Can't roll back", RED]]},
  {x: o('c2', 'and promises') - 0.4, y: o('c5', 'Everyone also') + 0.3, l: [[0, 'Can commit', SAND], [o('c2', 'them to commit') + 0.5, 'Committed', GREEN], [o('c2', 'they all roll'), 'Rolled back', RED], [a.c3 + 0.8, 'Locked', SAND], [o('c4', 'the databases') + 0.4, 'Commit or not?', RED], [o('c4', 'keep their locks'), 'Locked', SAND], [o('c4', 'it comes back') + 0.5, 'Committed', GREEN]]},
  {x: o('d5', 'No lock'), y: a.e1 - 0.3, l: [[0, 'No lock held', GREEN]]},
  {x: o('i4', 'a semantic lock:'), y: a.i5, l: [[0, 'Saga at work', SAND]], i: 'lock'},
];
const FP: Flag[] = [
  {x: o('b1', 'Inside each') + 0.2, y: o('b1', 'A transaction inside'), l: [[0, 'Transaction'], [o('b1', 'Commit keeps') + 0.2, 'Commit: kept', GREEN], [o('b1', 'rollback throws') + 0.2, 'Rollback: gone', RED]]},
  {x: o('b3', 'and commits. Then'), y: a.c1, l: [[0, 'Committed', GREEN], [o('b4', 'rollback') + 0.2, "Can't roll back", RED]]},
  {x: o('c2', 'and promises') - 0.2, y: o('c5', 'Everyone also') + 0.4, l: [[0, 'Can commit', SAND], [o('c2', 'them to commit') + 0.6, 'Committed', GREEN], [o('c2', 'they all roll') + 0.1, 'Rolled back', RED], [a.c3 + 0.9, 'Locked', SAND], [o('c4', 'the databases') + 0.5, 'Commit or not?', RED], [o('c4', 'keep their locks') + 0.1, 'Locked', SAND], [o('c4', 'it comes back') + 0.6, 'Committed', GREEN]]},
  {x: o('d5', 'No lock') + 0.15, y: a.e1 - 0.3, l: [[0, 'No lock held', GREEN]]},
  {x: o('f3', 'with the same'), y: a.g1 - 0.3, l: [[0, 'Same key', BLUE]]},
];
const FI: Flag[] = [
  {x: o('b1', 'Inside each') + 0.4, y: o('b1', 'A transaction inside') + 0.2, l: [[0, 'Transaction'], [o('b1', 'Commit keeps') + 0.4, 'Commit: kept', GREEN], [o('b1', 'rollback throws') + 0.4, 'Rollback: gone', RED]]},
  {x: o('b5', 'undo work'), y: a.c1, l: [[0, 'Own transaction', SAND]]},
  {x: o('c2', 'and promises'), y: a.d1, l: [[0, 'Can commit', SAND], [o('c2', 'them to commit') + 0.7, 'Committed', GREEN], [o('c2', 'one said no'), 'No', RED], [o('c2', 'they all roll') + 0.2, 'Rolled back', RED], [a.c3 + 1.0, 'Locked', SAND], [o('c4', 'the databases') + 0.6, 'Commit or not?', RED], [o('c4', 'keep their locks') + 0.2, 'Locked', SAND], [o('c4', 'it comes back') + 0.7, 'Committed', GREEN], [o('c5', 'Everyone also') + 0.4, 'Supported?', SAND], [o('c5', 'Many No'), 'Not supported', RED]]},
  {x: o('d3', 'ten-minute hold'), y: o('d4', 'Step four'), l: [[0, 'Hold: 10 minutes', SAND], [o('d3', 'still valid'), 'Hold: valid', GREEN]]},
  {x: o('d5', 'No lock') + 0.3, y: a.e1 - 0.3, l: [[0, 'No lock held', GREEN]]},
];

/* ── bottom row ── */
const PROV: Tone = [[0, 'Charges cards'], [o('b2', 'Authorize:') + 0.3, 'Money reserved', SAND], [o('b2', 'Capture:') + 0.3, 'Money taken', GREEN], [a.b3, 'No payment yet'], [o('b3', 'authorizes the card') + 0.3, 'Money reserved', SAND], [o('b4', 'money is reserved'), 'Money reserved', RED], [a.c1, 'Charges cards'],
  [o('c5', 'a card provider'), 'Authorize, capture', SAND], [o('c5', 'not a prepare'), 'No prepare', RED], [a.d1, 'No payment yet'], [o('d3', 'authorizes the card') + 0.7, 'Money reserved', SAND], [o('d4', 'captures the money') + 0.6, 'Money taken', GREEN],
  [a.e1, 'No payment yet'], [o('e1', 'The card is') + 0.1, 'Money reserved', SAND], [o('e2', 'the bank releases'), 'Money released', GREEN], [o('e3', 'nothing was captured'), 'Nothing captured', SAND],
  [a.f1, 'Money reserved', SAND], [o('f2', 'So compensate') + 0.8, 'Money released', SAND], [a.f3, 'No answer', RED], [o('f3', 'Maybe the card'), 'Money reserved?', SAND], [o('f3', 'stops it from'), 'Money reserved', GREEN],
  [o('g2', 'Cancel the authorization') + 0.5, 'Money released', SAND], [a.g3, 'Money reserved', SAND], [o('g3', 'refuses it'), 'Refused', RED], [o('g3', 'undo all three') + 0.8, 'Money released', SAND], [o('g3', 'If it succeeds') + 0.3, 'Money taken', GREEN],
  [a.g5, 'Money reserved', SAND], [o('g6', 'capture first') + 0.4, 'Money taken', SAND], [o('g6', 'cost a fee'), 'Refund: a fee', RED], [o('g6', 'it can fail'), 'Refund: failed', RED], [o('g6', 'Cancelling an') + 0.3, 'Money released', GREEN], [a.g7 - 0.2, 'Money reserved', SAND],
  [o('g8', 'an authorization expires'), 'It expires', RED], [o('g8', 'seven days'), '7 days left', SAND], [o('g8', 'After that,'), 'Expired', RED], [a.h1, 'Money reserved', SAND], [o('h1', 'provider is down'), 'Down', RED], [o('h2', 'running it twice') + 0.5, 'Money released', GREEN], [o('h3', 'still fails') - 0.6, 'Down', RED],
  [a.i1, 'Money reserved', SAND], [o('i2', 'is refused'), 'Refused', RED], [a.i3, 'Money reserved', SAND], [o('i5', 'then capture') + 0.2, 'Money taken', GREEN], [a.j1, 'Charges cards'], [o('j2', 'still outside'), 'Outside', SAND],
  [T.k, 'No payment yet'], [o('k1', 'authorize the') + 0.6, 'Money reserved', SAND], [o('k1', 'then capture') + 0.3, 'Money taken', GREEN], [a.k2, 'Money reserved', SAND], [o('k2', 'I compensate') + 0.8, 'Money released', SAND], [o('k2', 'After the capture'), 'Money taken', GREEN], [o('k3', 'others can see') + 0.1, 'Money reserved', SAND], [o('k3', 'keeps failing') - 0.5, 'Down', RED], [a.l1, 'No payment yet'], [o('l2', 'local transactions') + 0.4, 'Money reserved', SAND], [o('l2', 'the point of') + 0.3, 'Money taken', GREEN]];
const PAGE: Tone = [[0, 'Buys ticket 42', BLUE], [a.a2 + 1, 'Buys ticket 42'], [o('b4', "can't get"), 'No ticket', RED], [a.c1, 'Buys ticket 42'], [o('d2', 'not decided'), 'Not decided yet', SAND], [o('d4', 'to confirmed') + 0.6, 'Has ticket 42', GREEN], [a.e1, 'Buys ticket 42'], [o('e2', 'to cancelled') + 0.6, 'Order cancelled', SAND], [a.f1, 'Waiting'], [o('g4', 'up again') + 0.8, 'Has ticket 42', GREEN], [a.g5, 'Waiting'],
  [o('g7', 'like an email'), 'An email', SAND], [o('g7', 'tell Ana'), '"It\'s yours"', RED], [o('g7', 'another email'), '"Sorry"', RED], [o('g7', 'So send it'), 'No email yet', GREEN], [a.g8, 'Waiting'], [o('i3', 'clicks cancel'), 'Cancel', BLUE], [o('i3', 'over her cancellation'), 'Confirmed?', RED], [a.i4, 'Cancel', BLUE], [o('i4', 'try again in') + 0.2, 'Try again soon', SAND], [a.i5, 'Waiting'], [o('i7', "we're processing"), 'Processing', SAND], [o('i7', 'confirmed or') + 0.2, 'Confirmed', GREEN],
  [a.j1, 'Buys ticket 42'], [T.k, 'Processing', SAND], [o('k2', 'retry forward') + 1.9, 'Confirmed', GREEN], [o('k3', 'others can see'), 'Processing', SAND], [o('l2', 'and retries') + 1.7, 'Confirmed', GREEN]];
const BEN: Tone = [[0, 'Has ticket 42', RED], [a.c1 - 0.2, 'Wants a ticket'], [o('c3', 'Nobody else'), 'Has to wait', RED], [a.c4, 'Wants a ticket'], [a.e1, 'Has ticket 42', SAND], [o('e5', 'Then Ben buys'), 'Buys one', BLUE], [o('e5', "Ben's purchase"), 'Not counted', RED], [o('e5', 'So it must'), 'Counted', GREEN], [a.f1, 'Has ticket 42', SAND], [a.i2 - 0.3, 'Wants a ticket', BLUE], [o('i2', 'so he leaves'), 'Leaves', RED], [o('k2', 'step before') - 0.2, 'Has ticket 42', SAND]];
const BEN_IN: Pt[] = [[o('b3', 'Ben already') - 0.2, a.c1 - 0.1], [o('c3', 'Nobody else') - 0.3, a.c4], [o('e1', 'because Ben') - 0.1, a.f1], [a.f2 - 0.1, a.f3], [a.i2, a.i3], [o('k2', 'step before'), o('k2', 'After the capture')]];
const PER_IN: Pt[] = [[o('h3', 'alert a person') - 0.2, a.i1], [o('k3', 'a person must') - 0.2, a.l1]];

/* ── the five steps: idle, run, ok, bad, back ── */
type St = 'idle' | 'run' | 'ok' | 'bad' | 'back';
const S = {
  0: [[0, 'idle'], [T.s1, 'run'], [o('d2', 'status pending') + 0.6, 'ok'], [a.e1, 'idle'], [o('e1', 'The order is'), 'ok'], [o('e2', 'Then orders'), 'back'], [a.f1, 'ok'], [o('f2', 'So compensate') + 1.0, 'back'], [a.f3, 'ok'], [o('g2', 'Cancel the order'), 'back'], [a.g3, 'ok'], [o('g3', 'undo all three') + 0.9, 'back'], [o('g3', 'If it succeeds'), 'ok'], [T.k, 'idle'], [o('k1', 'create a pending'), 'ok'], [o('k2', 'I compensate') + 0.6, 'back'], [o('k2', 'After the capture'), 'ok'], [a.l1, 'idle'], [o('l2', 'local transactions'), 'ok']],
  1: [[0, 'idle'], [T.s2, 'run'], [o('d3', 'authorizes the card') + 1.1, 'ok'], [a.e1, 'idle'], [o('e1', 'The card is'), 'ok'], [o('e2', 'cancels the'), 'back'], [a.f1, 'ok'], [o('f2', 'So compensate') + 0.4, 'back'], [a.f3, 'run'], [o('f3', 'Then decide'), 'ok'], [o('g2', 'Cancel the authorization'), 'back'], [a.g3, 'ok'], [o('g3', 'undo all three') + 0.5, 'back'], [o('g3', 'If it succeeds') + 0.1, 'ok'], [o('h1', 'to cancel') - 0.1, 'run'], [o('h2', 'running it twice') + 0.7, 'back'], [o('h3', 'still fails') - 0.4, 'bad'], [a.i1, 'ok'], [T.k + 0.05, 'idle'], [o('k1', 'authorize the'), 'ok'], [o('k2', 'I compensate') + 0.4, 'back'], [o('k2', 'After the capture'), 'ok'], [o('k3', 'keeps failing') - 0.3, 'bad'], [a.l1, 'idle'], [o('l2', 'local transactions') + 0.3, 'ok']],
  2: [[0, 'idle'], [T.s3, 'run'], [o('d3', 'still valid') + 0.4, 'ok'], [a.e1, 'idle'], [o('e1', 'inventory refuses'), 'bad'], [a.f1, 'run'], [o('f1', 'until it works') + 0.4, 'ok'], [a.f2, 'bad'], [a.f3, 'idle'], [a.g1, 'ok'], [o('g2', 'Release the'), 'back'], [a.g3, 'ok'], [o('g3', 'undo all three') + 0.1, 'back'], [o('g3', 'If it succeeds') + 0.2, 'ok'], [T.k + 0.1, 'idle'], [o('k1', 'reserve the'), 'ok'], [o('k2', 'is refused'), 'bad'], [o('k2', 'After the capture'), 'ok'], [a.l1, 'idle'], [o('l2', 'local transactions') + 0.6, 'ok']],
  3: [[0, 'idle'], [T.s4, 'run'], [o('d4', 'captures the money') + 1.0, 'ok'], [a.e1, 'idle'], [o('g3', 'refuses it'), 'bad'], [o('g3', 'If it succeeds') + 0.3, 'ok'], [a.g5, 'idle'], [o('g8', 'the capture fails'), 'bad'], [a.h1, 'idle'], [o('i2', 'is refused'), 'bad'], [a.i3, 'idle'], [o('i5', 'then capture'), 'ok'], [T.k + 0.15, 'idle'], [o('k1', 'then capture'), 'ok'], [a.k2, 'idle'], [o('k2', 'After the capture') + 0.2, 'ok'], [o('k3', 'others can see'), 'idle'], [o('l2', 'the point of') + 0.2, 'ok']],
  4: [[0, 'idle'], [T.s5, 'run'], [o('d4', 'to confirmed') + 0.4, 'ok'], [a.e1, 'idle'], [o('g3', 'only go forward'), 'run'], [o('g4', 'orders is down'), 'bad'], [o('g4', 'You wait,'), 'run'], [o('g4', 'up again') + 0.2, 'ok'], [a.g5, 'idle'], [o('i6', 'they do'), 'ok'], [a.i7, 'run'], [o('i7', 'confirmed or') - 0.4, 'ok'], [T.k + 0.2, 'idle'], [o('k2', 'retry forward'), 'run'], [o('k2', 'retry forward') + 1.5, 'ok'], [o('k3', 'others can see'), 'idle'], [o('l2', 'and retries'), 'run'], [o('l2', 'and retries') + 1.3, 'ok']],
} as unknown as Record<number, [number, St][]>;
const NAME = ['Create order', 'Authorize', 'Reserve', 'Capture', 'Confirm'];
const NAMED = [T.s1 + 0.4, o('d3', 'authorizes the card'), o('d3', 'reserves ticket'), o('d4', 'captures the money'), o('d4', 'changes the status')];
const UNDO: Steps[] = [[[0, 'Undo'], [o('e2', 'to cancelled'), 'Cancel order']], [[0, 'Undo'], [o('e2', 'cancels the'), 'Cancel']], [[0, 'Undo'], [o('g2', 'Release the'), 'Release ticket']]];
const TO = ['o', 'p', 'i', 'p', 'o'] as const;

/* a step calls its service: the wire comes, the signal runs, the wire goes */
type Call = [number, number, string, number?];   // time, step, colour, how long the wire stays
const CALLS: Call[] = [[T.s1 + 0.3, 0, BLUE], [o('d3', 'authorizes the card') - 0.4, 1, BLUE], [o('d3', 'reserves ticket') - 0.4, 2, BLUE], [o('d4', 'captures the money') - 0.4, 3, BLUE], [o('d4', 'changes the status') - 0.3, 4, BLUE],
  [o('e1', 'inventory refuses') - 0.6, 2, RED], [o('e2', 'cancels the') - 0.5, 1, SAND], [o('e2', 'Then orders'), 0, SAND],
  [o('f1', 'is restarting') - 0.3, 2, RED], [o('f1', 'try the step'), 2, RED], [o('f1', 'continue until'), 2, BLUE], [o('f2', "that's a final"), 2, RED], [o('f2', 'So compensate'), 1, SAND], [o('f2', 'So compensate') + 1.0, 0, SAND], [o('f3', 'the result is') - 0.5, 1, RED], [o('f3', 'Send the same') - 0.2, 1, BLUE],
  [o('g2', 'Cancel the order') - 0.4, 0, SAND], [o('g2', 'Cancel the authorization') - 0.2, 1, SAND], [o('g2', 'Release the') - 0.2, 2, SAND], [o('g3', 'refuses it') - 0.8, 3, RED], [o('g3', 'only go forward') - 0.2, 4, BLUE], [o('g4', 'orders is down') - 0.3, 4, RED], [o('g4', 'up again') - 0.6, 4, BLUE],
  [o('g5', 'like reserving'), 2, BLUE], [o('g8', 'the capture fails') - 0.6, 3, RED], [o('h1', 'to cancel') - 0.3, 1, SAND], [o('h2', 'try again,') - 0.1, 1, SAND], [o('h2', 'running it twice') - 0.2, 1, SAND], [o('h3', 'still fails') - 1.0, 1, RED],
  [o('i2', 'is refused') - 0.6, 3, RED], [o('i3', 'write confirmed') - 0.7, 4, RED], [o('i5', 'So check') - 0.1, 2, BLUE], [o('i5', 'then capture') - 0.4, 3, BLUE],
  [o('k1', 'create a pending') - 0.3, 0, BLUE], [o('k1', 'authorize the') - 0.2, 1, BLUE], [o('k1', 'reserve the') - 0.2, 2, BLUE], [o('k1', 'then capture') - 0.3, 3, BLUE], [o('k2', 'is refused') - 0.5, 2, RED], [o('k2', 'I compensate') - 0.1, 1, SAND], [o('k2', 'I compensate') + 0.2, 0, SAND], [o('k2', 'retry forward') - 0.2, 4, BLUE], [o('k2', 'retry forward') + 1.0, 4, BLUE],
  [o('l2', 'and retries') - 0.1, 4, BLUE], [o('l2', 'and retries') + 1.0, 4, BLUE]];

/* ── traffic with the outside ── */
const V_PROV: LSig[] = [blue(T.prov + 0.8), sand(T.prov + 1.6), blue(o('b2', 'Authorize:')), sand(o('b2', 'Authorize:') + 1.2), blue(o('b2', 'Capture:')), sand(o('b2', 'Capture:') + 1.0), blue(o('b3', 'Payments authorizes') + 0.1), sand(o('b3', 'authorizes the card') + 0.4), blue(o('c5', 'a card provider') + 0.3), lost(o('c5', 'not a prepare')),
  blue(o('d3', 'authorizes the card') + 0.2), sand(o('d3', 'authorizes the card') + 0.8), blue(o('d4', 'captures the money') + 0.2), sand(o('d4', 'captures the money') + 0.8, GREEN), blue(o('e2', 'cancels the') + 0.1), sand(o('e2', 'the bank releases') + 0.2),
  blue(o('f2', 'So compensate') + 0.5), blue(a.f3 - 0.1), {at: o('f3', 'the answer was'), d: 0.6, c: RED, back: true, stop: 0.62}, blue(o('f3', 'Send the same') + 0.5), sand(o('f3', 'stops it from') + 0.3, GREEN), blue(o('g2', 'Cancel the authorization') + 0.3), blue(o('g3', 'refuses it') - 0.5), sand(o('g3', 'refuses it') + 0.2, RED), blue(o('g3', 'undo all three') + 0.6), sand(o('g3', 'If it succeeds') + 0.3, GREEN),
  blue(o('g6', 'capture first')), blue(o('g6', 'refund later')), sand(o('g6', 'it can fail') + 0.1, RED), blue(o('g6', 'Cancelling an')), sand(o('g6', 'Cancelling an') + 0.8, GREEN), blue(o('g8', 'After that,') + 0.4), sand(o('g8', 'the capture fails') + 0.25, RED),
  lost(o('h1', 'to cancel') + 0.4), lost(o('h2', 'try again,') + 0.3), blue(o('h2', 'running it twice') + 0.2), sand(o('h2', 'running it twice') + 0.8, GREEN), blue(o('h2', 'running it once')), sand(o('h2', 'running it once') + 0.6, GREEN), lost(o('h3', 'still fails') - 0.6), lost(o('h3', 'after many tries')), blue(o('i2', 'is refused') - 0.3), sand(o('i2', 'is refused') + 0.3, RED), blue(o('i5', 'then capture')), sand(o('i5', 'then capture') + 0.6, GREEN),
  blue(o('j2', 'authorize and') + 0.1), sand(o('j2', 'authorize and') + 0.8), blue(o('j2', 'stay separate')), sand(o('j2', 'stay separate') + 0.7), blue(o('k1', 'authorize the') + 0.2), sand(o('k1', 'authorize the') + 0.8), blue(o('k1', 'then capture') + 0.1), sand(o('k1', 'then capture') + 0.7, GREEN), blue(o('k2', 'I compensate') + 0.4), lost(o('k3', 'keeps failing') - 0.8), blue(o('l2', 'the point of'))];
const V_PAGE: LSig[] = [blue(T.orders + 0.9), sand(T.orders + 1.7), blue(o('a4', 'one purchase')), blue(o('b3', 'Orders saves') - 0.5), blue(o('d2', 'Here is')), sand(o('d2', 'not decided') - 0.3), sand(o('d4', 'to confirmed') + 0.3, GREEN), sand(o('e2', 'to cancelled') + 0.3), sand(o('g4', 'up again') + 0.3, GREEN),
  sand(o('g7', 'tell Ana') - 0.4, RED), sand(o('g7', 'another email') - 0.3, RED), blue(o('i3', 'clicks cancel') + 0.4), sand(o('i3', 'over her cancellation') - 0.4, RED), blue(o('i4', 'Orders sees') - 0.4), sand(o('i4', 'try again in') - 0.2), sand(o('i7', "we're processing") - 0.4), blue(o('i7', 'asks for the')), sand(o('i7', 'asks for the') + 0.8), sand(o('i7', 'confirmed or') - 0.2, GREEN),
  blue(o('j1', 'one transaction covers')), sand(o('j1', 'Then the database')), blue(o('k1', 'create a pending') - 0.5), sand(o('k2', 'retry forward') + 1.6, GREEN), sand(o('k3', 'others can see') + 0.2), sand(o('l2', 'and retries') + 1.4, GREEN)];
const V_ASK: LSig[] = [blue(o('a3', 'to ask') + 0.1), sand(o('a3', 'to ask') + 0.9)];
const V_BEN: LSig[] = [sand(o('b3', 'Ben already') + 0.6, RED), lost(o('c3', 'Nobody else') + 0.6), lost(o('c3', 'change those')), sand(o('e1', 'because Ben') + 0.8), blue(o('e5', 'Then Ben buys')), sand(o('e5', 'eight.')), blue(o('i2', 'Ben looks') + 1.0), sand(o('i2', 'Ticket forty-three') + 0.1), sand(a.f2 + 0.6)];
const V_2PC: LSig[] = [blue(o('c1', 'leads two')), blue(o('c2', 'prepare.')), sand(o('c2', 'and promises') + 0.3), blue(o('c2', 'tells them')), {at: o('c2', 'they all roll') - 0.4, d: 0.45, c: RED}, blue(a.c3 + 0.4), sand(o('c3', 'From the promise') + 0.2), lost(o('c4', "don't know")), lost(o('c4', 'and wait')), blue(o('c4', 'it comes back') + 0.1), sand(o('c5', 'has to support'))];
const V_PER: LSig[] = [{at: o('h3', 'alert a person') + 0.5, d: 0.6, c: RED}, {at: o('h3', 'with the order'), d: 0.6, c: RED}, {at: o('h3', 'step that failed') - 0.1, d: 0.6, c: RED}, {at: o('k3', 'a person must') + 0.4, d: 0.6, c: RED}];
const COORD: Tone = [[0, 'Coordinator'], [o('c2', 'Round one:'), 'Round 1: prepare', BLUE], [o('c2', 'Round two:'), 'Round 2: decide', BLUE], [o('c2', 'tells them'), 'Commit', GREEN], [o('c2', 'one said no') + 0.3, 'Roll back', RED], [a.c3, 'Coordinator'], [o('c4', 'coordinator crashes') + 0.3, 'Down', RED], [o('c4', 'it comes back'), 'Commit', GREEN], [a.c5, 'Coordinator']];
const TITLE: Steps = [[0, ''], [o('c1', 'two-phase commit.'), 'Two-phase commit'], [a.d1 - 0.2, ''], [T.seq, 'Saga'], [o('e2', 'So the saga'), 'Compensation'], [a.f1, ''], [o('f1', 'forward recovery:'), 'Forward recovery'], [a.f2, ''], [o('f2', 'backward recovery.'), 'Backward recovery'], [a.f3, ''], [o('f3', 'the result is'), 'Unknown result'], [a.g1 - 0.2, ''], [o('h2', 'be idempotent:'), 'Idempotent'], [a.i1 - 0.1, ''], [o('i1', 'no isolation.'), 'No isolation'], [o('i4', 'a semantic lock:'), 'Semantic lock'], [o('i5', 'read again'), 'Read again'], [a.i6, ''], [o('i6', 'eventual consistency.'), 'Eventual consistency'], [a.j1 - 0.3, '']];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const go = (x: number, d = 0.6) => X([[x - d * 0.5, 0], [x + d * 0.5, 1]]);
  const win = (l: Pt[], d = 0.7) => Math.max(0, ...l.map(([x, y]) => X([[x, 0], [x + d, 1], [y - d, 1], [y, 0]])));

  /* ── layout ── */
  const n1 = go(T.orders - 0.1, 0.8), n2 = go(T.pay - 0.1, 0.8), n3 = go(T.inv - 0.1, 0.8), np = go(T.prov - 0.2, 0.7);
  const J1 = go(T.one + 0.9, 0.9) * (1 - go(T.k + 0.2, 0.9));                                   // steps collapse and hide under payments
  const J2 = go(T.merge - 0.9, 0.9) * (1 - go(T.k - 0.3, 0.8));                                  // payments and its provider go up
  const J3 = go(T.merge, 0.9) * (1 - go(T.k - 0.9, 0.8));                                        // orders and inventory come together
  const dy = mix(-140, 0, go(T.coord - 0.5, 0.9));
  const oc = (l: Flag[]) => win(l.map((f) => [f.x - 0.1, f.y] as Pt), 0.45);
  const fO = oc(FO), fP = oc(FP), fI = oc(FI), ownP = go(T.own - 0.1, 0.5), SH = mix(98, 170, ownP), FH = 58, TOP = 450 + dy;
  const inO = n1 > 0.02 ? 1 : 0;
  const ox = mix(mix(mix(960, 670, n2), 380, n3), 680, J3), pxA = mix(mix(960, 1250, n2), 960, n3), ix = mix(mix(pxA, 1540, n3), 1240, J3);
  const O: Obj = {x: ox, y: mix(TOP, 475, J3) + (SH + FH * fO) / 2, w: 440, h: SH + FH * fO, o: inO};
  const P: Obj = {x: mix(mix(ox, pxA, n2), 680, J2), y: mix(TOP, 130, J2) + (SH + FH * fP) / 2, w: 440 - 6 * (1 - n2), h: SH + FH * fP - 6 * (1 - n2), o: n2 > 0.02 ? 1 : 0};
  const I: Obj = {x: ix, y: mix(TOP, 475, J3) + (SH + FH * fI) / 2, w: 440 - 6 * (1 - n3), h: SH + FH * fI - 6 * (1 - n3), o: n3 > 0.02 ? 1 : 0};
  const BY = 880 + dy * 0.7, bw = 400, bh = 150;
  const inA = k(a.a1 + 0.05, 0.6);
  const A1: Obj = {x: mix(ox, 960, J3), y: mix(mix(540, BY, n1), 885, J3), w: bw * mix(0.7, 1, inA), h: bh * mix(0.7, 1, inA), o: inA};
  const C: Obj = {x: mix(P.x, 1240, Math.min(1, J2 * 1.6)), y: mix(mix(P.y, BY, np), 215, J2), w: bw * mix(0.9, 1, np), h: mix(84, bh, np), o: np > 0.02 ? 1 : 0};
  const bIn = win(BEN_IN), pIn = win(PER_IN);
  const B: Obj = {x: ix, y: mix(I.y, BY, bIn), w: bw, h: bh, o: bIn > 0.02 ? 1 : 0};
  const E: Obj = {x: ix, y: mix(I.y, BY, pIn), w: bw, h: bh, o: pIn > 0.02 ? 1 : 0};
  const FR: Obj = {x: 960, y: 543, w: mix(700, 1120, J3), h: 316, o: J3};

  /* coordinator → step 3, and the other steps slide out from under it */
  const cIn = k(T.coord - 0.1, 0.6), open = go(T.seq + 0.2, 0.9), sub = go(T.comp, 0.5);
  const spread = open * (1 - J1), hide = J1 > 0.98;
  const SX = [274, 617, 960, 1303, 1646], SW = 283;
  const step = (i: number): Obj => ({x: mix(960, SX[i], spread), y: mix(240, 535, Math.max(0, (J1 - 0.55) / 0.45)), w: i === 2 ? mix(430, SW, open) * mix(0.7, 1, cIn) : SW - 8 * (1 - spread), h: mix(96, 140, sub) * mix(0.7, 1, cIn) - (i === 2 ? 0 : 8 * (1 - spread)), o: hide ? 0 : i === 2 ? cIn : open > 0.02 ? 1 : 0});
  const ST = [0, 1, 2, 3, 4].map(step);

  /* closer while there are only one or two boxes */
  const cam = X([[0, 1.8], [T.orders - 0.6, 1.6], [T.orders + 0.4, 1.26], [T.inv - 0.6, 1.2], [T.inv + 0.3, 1]]);

  /* ── heat ── */
  const E2 = (id: string, x: string, y: string, c: string = SAND): [number, string] => [env(t, o(id, x), o(id, y)), c];
  const flash = (l: number[], len = 0.4) => 0.85 * Math.max(0, ...l.map((x) => env(t, x - 0.15, x + len)));
  const land = (l: LSig[], back: boolean) => l.filter((s) => !!s.back === back && !s.stop).map((s) => s.at + (s.d ?? 0.5));
  const called = (s: string, c: string): [number, string] => [flash(CALLS.filter((q) => TO[q[1]] === s && q[2] === c).map((q) => q[0] + 0.75)), c];
  const lit = (id: string, p: string, d = 1, dl = 0, c: string = SAND): [number, string] => [env(t, o(id, p) + dl, o(id, p) + dl + d), c];
  const each = (i: number): [number, string][] => [lit('a3', 'that service may', 0.6, i * 0.55), lit('b1', 'a transaction still', 0.6, i * 0.4), lit('c1', 'cover all', 0.7, i * 0.4), lit('i1', 'others can', 0.7, i * 0.4), lit('i6', 'the three databases', 1.3, i * 0.2), lit('k1', 'Each service', 0.8, i * 0.7)];
  Object.assign(O, max2([...each(0), lit('a3', 'to ask', 0.6, 1.4), lit('b1', 'inside one', 2.0), lit('b4', 'the first two', 1.4, 0, RED), lit('e4', 'a rollback either', 0.9), lit('e4', 'done by the', 1.0), lit('i4', 'but a status', 1.6), called('o', BLUE), called('o', SAND), called('o', RED), [flash(land(V_PAGE, false)), BLUE], [env(t, T.orders, T.pay), SAND], E2('a4', 'three databases', 'databases'), E2('b5', 'A local', 'undo work', SAND), [env(t, o('e4', 'the history'), a.e5 - 0.5), SAND], [env(t, o('j1', 'orders and inventory'), T.merge), SAND]]));
  Object.assign(P, max2([...each(1), lit('a3', 'to ask', 0.6, 0.6, BLUE), lit('b4', 'the first two', 1.4, 0.2, RED), lit('h2', 'after a crash', 0.9, 0, RED), lit('f3', 'was lost', 0.7, 0, RED), called('p', BLUE), called('p', SAND), called('p', RED), [flash(land(V_PROV, true)), SAND], [env(t, T.pay, T.prov), SAND], [env(t, o('a4', 'three databases') + 0.2, o('a4', 'databases') + 0.3), SAND], [env(t, a.h1 + 0.6, o('h1', 'to cancel')), SAND]]));
  Object.assign(I, max2([...each(2), lit('e5', 'the old value', 1.0), lit('e5', 'counts the free', 1.1), called('i', BLUE), called('i', SAND), called('i', RED), [flash(land(V_BEN, false)), BLUE], [env(t, T.inv, a.a3 - 0.6), SAND], [env(t, o('a4', 'three databases') + 0.4, o('a4', 'databases') + 0.5), SAND], [env(t, o('b3', 'inventory says'), a.b4), RED], E2('b5', 'undo work', 'another database', RED), [env(t, o('j1', 'orders and inventory') + 0.4, T.merge), SAND]]));
  Object.assign(A1, max2([[env(t, a.a1 + 0.5, a.a2 - 0.4), SAND], [flash(land(V_PAGE, true)), SAND], [env(t, o('a4', 'So one'), o('a4', 'changes data')), BLUE], [env(t, o('i7', 'the page must'), o('i7', 'It says')), SAND]]));
  Object.assign(C, max2([lit('b2', 'a card payment', 1.4), lit('e3', 'A refund gives', 1.4), lit('g4', 'give the money', 0.9), lit('f3', 'was authorized', 1.1), lit('g8', 'an authorization expires', 1.4, 0, RED), lit('g8', 'With Stripe', 1.4), lit('g8', 'seven days', 1.2), lit('g8', 'check yours', 1.0), [env(t, T.prov, T.inv - 0.3), SAND], [flash(land(V_PROV, false)), BLUE], [env(t, o('j2', 'The card provider'), o('j2', 'stay separate')), SAND]]));
  Object.assign(FR, max2([[env(t, o('j1', 'one transaction covers'), a.j2 - 0.4), GREEN], [env(t, o('j2', 'Split the data'), T.k - 1.4), SAND]]));
  const all3 = (id: string, p: string, d: number): [number, string] => [env(t, o(id, p), o(id, p) + d), SAND];
  const extra: [number, string][][] = [
    [lit('d1', 'have to undo', 1.0, -0.4), lit('d1', 'second action', 0.7, 1.2), lit('e2', 'the finished', 1.0), lit('e2', 'reverse order', 0.6, 0.6), lit('e4', 'a new transaction', 1.6, 0.2), lit('f1', 'going back', 0.7, 0.3), all3('g1', 'three kinds', 1), all3('g2', 'The first three', 1.6), all3('g5', 'every step', 2.0), all3('h2', 'save which', 1.2), all3('l2', 'compensations before', 1.4), all3('k3', 'every compensation', 1.2)],
    [lit('d1', 'have to undo', 1.0, -0.3), lit('d1', 'second action', 0.7, 0.6), lit('e2', 'the finished', 1.0, 0.1), lit('e2', 'reverse order', 0.6), lit('e4', 'a new transaction', 1.6), lit('f1', 'going back', 0.7), lit('h2', 'a compensation must', 1.8, 0, BLUE), all3('g1', 'three kinds', 1.1), all3('g2', 'The first three', 1.7), all3('g5', 'every step', 2.0), all3('h2', 'save which', 1.4), all3('l2', 'compensations before', 1.5), all3('k3', 'every compensation', 1.3)],
    [lit('d1', 'have to undo', 1.0, -0.2), lit('d1', 'second action', 0.7), all3('g1', 'three kinds', 1.2), all3('g2', 'The first three', 1.8), all3('g5', 'every step', 3.6), all3('h2', 'save which', 1.6), all3('l2', 'compensations before', 1.6), all3('k3', 'every compensation', 1.4), [heat(t, COORD).reduce((m, [v]) => Math.max(m, v), 0), max2(heat(t, COORD)).hc]],
    [lit('e3', 'that was captured', 1.0), all3('g1', 'three kinds', 1.3), [env(t, a.g1 + 0.5, o('g1', 'Because')), SAND], all3('g3', 'the pivot:', 2.0), all3('g5', 'before the pivot', 1.2), all3('g7', 'after the pivot', 1.0), all3('i5', 'the pivot', 1.0), all3('l2', 'the point of', 1.0)],
    [all3('g1', 'three kinds', 1.4), all3('g4', 'steps are', 1.6)],
  ];
  const stHot = (i: number): [number, string][] => {
    const col: Record<St, string | undefined> = {idle: undefined, run: BLUE, ok: GREEN, bad: RED, back: SAND};
    return [...S[i].map(([x, s], j): [number, string] => { const y = j + 1 < S[i].length ? S[i][j + 1][0] : END + 9; return [col[s] ? Math.max(env(t, x, x + 0.8), 0.5 * env(t, x, y - 0.25, 0.3, 0.25)) : 0, col[s] ?? SAND]; }), ...extra[i], lit('d1', 'Each one commits', 0.5, i * 0.35, GREEN), lit('d5', 'Who starts', 0.5, i * 0.3), ...(i < 3 ? [lit('i1', 'Each step commits', 0.5, i * 0.4, GREEN)] : []), lit('i4', 'a saga is', 0.4, i * 0.25, BLUE), [env(t, o('d5', 'from the first') + i * 0.25, o('d5', 'from the first') + i * 0.25 + 0.4), GREEN]];
  };
  ST.forEach((s, i) => Object.assign(s, max2(stHot(i))));

  /* dim what is not being talked about */
  const dCount = env(t, o('e5', 'Say inventory'), a.f1 - 0.4, 0.5, 0.5);
  const d2pc = 0.0;

  /* ── wires ── */
  const FL = 90 * t;
  const wPage = X([[T.orders + 0.5, 0], [T.orders + 0.9, 1], [T.merge - 1.0, 1], [T.merge - 0.7, 0], [T.merge + 0.6, 0], [T.merge + 1.0, 1], [T.k - 1.6, 1], [T.k - 1.3, 0], [T.k + 0.1, 0], [T.k + 0.5, 1]]);
  const wProv = X([[T.prov + 0.3, 0], [T.prov + 0.7, 1], [T.merge - 1.6, 1], [T.merge - 1.3, 0], [T.merge - 0.3, 0], [T.merge + 0.1, 1], [T.k - 1.0, 1], [T.k - 0.7, 0], [T.k + 0.3, 0], [T.k + 0.7, 1]]);
  const mid = J3 > 0.5, side = J2 > 0.5;
  const pagP: [Pt, Pt] = [[A1.x, A1.y - A1.h / 2], mid ? [960, FR.y + FR.h / 2] : [O.x, O.y + O.h / 2]];
  const proP: [Pt, Pt] = side ? [[P.x + P.w / 2, 215], [C.x - C.w / 2, 215]] : [[P.x, P.y + P.h / 2], [C.x, C.y - C.h / 2]];
  const w2 = X([[T.coord + 0.4, 0], [T.coord + 0.8, 1], [a.d1 - 0.1, 1], [a.d1 + 0.3, 0]]);
  const crash = t > o('c4', 'coordinator crashes') + 0.3 && t < o('c4', 'it comes back');
  const pDown = (t > o('h1', 'provider is down') && t < o('h2', 'running it twice')) || (t > o('h3', 'still fails') - 0.6 && t < a.i1);
  const box: Record<string, Obj> = {o: O, p: P, i: I};
  const vis = (x: number) => Math.max(0, Math.min(1, x));

  /* ── content of a service ── */
  const flagRow = (l: Flag[], p: number) => { const f = l.reduce((c, s) => (t >= s.x - 0.15 ? s : c), l[0]); const c = now(t, f.l); const col = c[2] ?? SAND;
    const lock = f.i === 'lock' || c[1] === 'Locked';
    return <Row p={p} h={FH} w={390} hot={heat(t, f.l.map(([x, s, q], i) => [i ? x : f.x, s, q]))}>{c[1].endsWith('?') ? <HelpCircle size={24} color={col} strokeWidth={2} /> : lock ? <Lock size={24} color={col} strokeWidth={2} /> : col === RED ? <XIcon size={24} color={RED} strokeWidth={2.2} /> : <Check size={24} color={c[2] ? col : G.g2} strokeWidth={2.2} />}<Roll size={27} steps={txt(f.l)} /></Row>; };
  const service = (Icon: any, name: string, x: number, l: Tone, f: Flag[], p: number, vsb: number) => <div style={{alignSelf: 'flex-start', marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: vsb}}>
    <div style={{height: 66, display: 'flex', alignItems: 'center', gap: 18}}><Icon size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text={name} at={x} size={38} /></div>
    <Row p={ownP} h={72} w={390} hot={heat(t, l)}><Database size={26} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0, opacity: k(T.own - 0.2, 0.4)}} /><span style={{opacity: k(T.own - 0.2, 0.4)}}><Roll size={30} steps={txt(l)} /></span></Row>
    {flagRow(f, p)}
  </div>;
  const outside = (Icon: any, name: string, x: number, l: Tone, vsb: number, still = false, sub2 = 1) => <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: vsb}}>
    <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 18}}><Icon size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text={name} at={x} size={36} /></div>
    <div style={{height: 54 * sub2, opacity: vis((sub2 - 0.6) / 0.4), display: 'flex', alignItems: 'center', gap: 14}}>{still ? <XIcon size={28} color={RED} strokeWidth={2.2} /> : <Ring c={now(t, l)[2] ?? G.g2} />}<Roll size={29} steps={txt(l)} color={G.g1} /></div>
  </div>;
  const mark = (i: number) => { const s = now(t, S[i])[1]; const p = {size: 26, strokeWidth: 2.2, style: {flexShrink: 0} as React.CSSProperties};
    return s === 'ok' ? <Check {...p} color={GREEN} /> : s === 'bad' ? <XIcon {...p} color={RED} /> : s === 'back' ? <Undo2 {...p} color={SAND} /> : s === 'run' ? <Ring c={BLUE} s={26} /> : <Hash {...p} color={G.g3} strokeWidth={1.8} />; };

  /* ── kinds of steps, over the track ── */
  const kOut = T.h - 0.2;
  const KIND: [string, number, number, number, number][] = [['Compensable', 617, SX[0] - SW / 2, SX[2] + SW / 2, o('g2', 'are compensable')], ['Pivot', SX[3], SX[3] - SW / 2, SX[3] + SW / 2, o('g3', 'the pivot:')], ['Retryable', SX[4], SX[4] - SW / 2, SX[4] + SW / 2, o('g4', 'steps are') + 0.3]];

  return (<AbsoluteFill><AbsoluteFill style={{transform: cam > 1.0005 ? `scale(${cam})` : undefined}}>
    {/* wires with the outside */}
    <Line p0={pagP[0]} p1={pagP[1]} draw={wPage} flow={FL} sigs={V_PAGE} dim={dCount} />
    <Line p0={proP[0]} p1={proP[1]} draw={wProv} flow={pDown ? undefined : FL} sigs={V_PROV} dim={dCount} />
    <Line p0={[O.x + O.w / 2, O.y]} p1={[P.x - P.w / 2, P.y]} draw={X([[o('a3', 'The others'), 0], [o('a3', 'The others') + 0.4, 1], [a.a4 - 0.4, 1], [a.a4, 0]])} flow={FL} sigs={V_ASK} />
    <Line p0={[B.x, B.y - bh / 2]} p1={[I.x, I.y + I.h / 2]} draw={vis((bIn - 0.9) / 0.1)} flow={FL} sigs={V_BEN} />
    <Line p0={[P.x + 150, P.y + P.h / 2]} p1={[E.x - 60, E.y - bh / 2]} draw={vis((pIn - 0.9) / 0.1)} flow={FL} sigs={V_PER} />
    {/* two-phase commit */}
    {[O, P, I].map((s, i) => <Line key={i} p0={[960 + (i - 1) * 110, 240 + ST[2].h / 2]} p1={[s.x, s.y - s.h / 2]} draw={w2} flow={crash ? undefined : FL} sigs={V_2PC.map((g) => ({...g, at: g.at + i * 0.08}))} />)}
    {/* a step calls its service */}
    {CALLS.map(([x, i, c], j) => { if (t < x - 0.05 || t > x + 1.5) return null; const s = ST[i], b = box[TO[i]];
      return <Line key={j} p0={[s.x, s.y + s.h / 2]} p1={[b.x + (i === 3 ? 90 : i === 4 ? 120 : 0), b.y - b.h / 2]} draw={X([[x, 0], [x + 0.25, 1], [x + 1.15, 1], [x + 1.45, 0]])} sigs={[{at: x + 0.25, d: 0.4, c}]} />; })}
    {/* between the steps */}
    {[0, 1, 2, 3].map((i) => <Line key={i} p0={[ST[i].x + ST[i].w / 2, ST[i].y]} p1={[ST[i + 1].x - ST[i + 1].w / 2, ST[i + 1].y]} draw={vis((spread - 0.95) / 0.05)} flow={FL} />)}

    {/* the frame of the single database */}
    {J3 > 0.02 && <Box s={FR} name="FR"><div style={{alignSelf: 'flex-start', marginTop: 16, height: 56, display: 'flex', alignItems: 'center', gap: 16, opacity: vis((J3 - 0.7) / 0.3)}}><Database size={30} color={G.g1} strokeWidth={1.7} /><Roll size={34} steps={[[0, 'One database'], [o('j1', 'one transaction covers'), 'One transaction']]} /></div></Box>}

    {/* the steps: 1, 2, 4 and 5 come out from under step 3 */}
    {[0, 4, 1, 3, 2].map((i) => (ST[i].o ?? 0) > 0 && <Box key={i} s={ST[i]} name={`S${i}`}>
      <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: i === 2 ? 1 : vis((spread - 0.8) / 0.2)}}>
        <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 14}}>
          {i === 2 && open < 0.5 ? <Network size={32} color={G.g1} strokeWidth={1.7} /> : mark(i)}
          {i === 2 ? <span style={{opacity: cIn}}><Roll size={30} steps={[...txt(COORD), [T.seq, 'Step 3'], [NAMED[2], NAME[2]]]} /></span> : <Roll size={30} steps={[[0, `Step ${i + 1}`], [NAMED[i], NAME[i]]]} />}
        </div>
        {i < 3 && sub > 0.02 && <div style={{height: 50 * sub, display: 'flex', alignItems: 'center', gap: 10, opacity: vis((sub - 0.7) / 0.3)}}><Undo2 size={22} color={SAND} strokeWidth={2} /><Roll size={26} steps={UNDO[i]} color={G.g2} /></div>}
      </div></Box>)}

    {/* who is outside: they slide out from under the service they talk to */}
    {(B.o ?? 0) > 0 && <Box s={{...B, ...max2(heat(t, BEN))}} name="B">{outside(User, 'Ben', 0, BEN, vis((bIn - 0.75) / 0.25))}</Box>}
    {(E.o ?? 0) > 0 && <Box s={{...E, hot: 0.8 * pIn, hc: RED}} name="E">{outside(BellRing, 'Person', 0, [[0, 'Gets an alert', RED], [o('h3', 'with the order'), "Ana's order", SAND], [o('h3', 'step that failed'), 'Step 2 failed', RED], [o('k3', 'a person must') - 0.3, 'Gets an alert', RED]], vis((pIn - 0.75) / 0.25))}</Box>}
    {(C.o ?? 0) > 0 && <Box s={C} name="C" dim={dCount}>{outside(Landmark, 'Card provider', 0, PROV, vis((np - 0.75) / 0.25), pDown)}</Box>}
    <Box s={A1} name="A1" dim={dCount}>{outside(Globe, "Ana's page", a.a1 + 0.2, PAGE, k(a.a1 + 0.2, 0.4), false, go(o('a1', 'buys ticket'), 0.5))}</Box>

    {/* the services: inventory and payments come out from under the one before */}
    {(I.o ?? 0) > 0 && <Box s={I} name="I">{service(Package, 'Inventory', 0, INV, FI, fI, vis((n3 - 0.75) / 0.25))}</Box>}
    {(P.o ?? 0) > 0 && <Box s={P} name="P" dim={dCount}>{service(CreditCard, 'Payments', 0, PAY, FP, fP, vis((n2 - 0.75) / 0.25))}</Box>}
    {(O.o ?? 0) > 0 && <Box s={O} name="O" dim={dCount}>{service(ShoppingCart, 'Orders', 0, ORD, FO, fO, vis((n1 - 0.6) / 0.4))}</Box>}

    {/* title over the drawing */}
    <div style={{position: 'absolute', left: 0, width: W, top: 82, textAlign: 'center', opacity: 1 - d2pc}}><Roll size={50} steps={TITLE} color={SAND} /></div>
    {/* kinds of steps */}
    {KIND.map(([s, x, x0, x1, q], i) => t > q - 0.1 && t < kOut + 1 && <React.Fragment key={s}>
      <Line p0={[x, 148]} p1={[x0, 148]} draw={k(q, 0.5) * (1 - k(kOut + i * 0.1, 0.4))} /><Line p0={[x, 148]} p1={[x1, 148]} draw={k(q, 0.5) * (1 - k(kOut + i * 0.1, 0.4))} />
      <div style={{position: 'absolute', left: x - 300, width: 600, top: 84, textAlign: 'center'}}><Glyphs text={s} at={q} out={kOut + i * 0.1} size={40} color={SAND} /></div>
    </React.Fragment>)}

    </AbsoluteFill>
    <Reveal at={T.saga} dur={1.9} term="Saga" def="A sequence of local transactions" kicker="" />
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main, cues: revealCues(T.saga)}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Saga and compensation', 'One purchase, three databases, and how to undo it');
