/**
 * Locking (narrator am_michael, ~12 min). One continuous scene in three columns:
 *   Left: Ana's session. Right: Ben's session. Middle: the row they fight for (EV) over a second table (LO).
 *   Nothing is swapped out: EV and LO change their label and rows from chapter to chapter
 *   (event 7 → ticket 42 → event 7 → ticket 42 → database; orders → pool → tickets → orders → event 8 → orders → Redis).
 *   For the decision table, EV widens and everything else slides under it.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AppWindow, Ban, CalendarClock, Clock, CreditCard, Database, FileText, GitCompare, Hand, Hash, Hourglass, Layers, Lock, LockOpen, LucideIcon, Plug, Server, ShieldCheck, Ticket, Timer, User, Zap} from 'lucide-react';
import {D, makePoster, makeStage, measure, MONO, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
/** Second when `phrase` starts, searching from the start of a line (no phrase = the line itself). */
const o = (line: string, phrase?: string, dx = 0) => (phrase ? at(phrase, a[line] - 0.01) : a[line]) + dx;
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Win = [number, number];
type Hot = [number, string][];
const st = <Q extends [number, ...any[]]>(l: Q[]): Q[] => [...l].sort((x, y) => x[0] - y[0]).filter((q, i, m) => i === 0 || typeof q[1] !== 'string' || q[1] !== m[i - 1][1]);

/* ═════════ local pieces ═════════ */
type LSig = {at: number; d?: number; c: string; back?: boolean};
type Pt = [number, number];
/** Wire with signals (fill → drain). `hold` = a request that waits: it stops before the box until the window ends. */
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; hold?: [number, number, string][]; flow: number}> = ({p0, p1, draw, sigs = [], hold = [], flow}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  const seg = (f0: number, f1: number, c: string, key: string, dash = false) => { const u = P(f0), v = P(f1);
    return <line key={key} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={c} strokeWidth={4} strokeLinecap="round" strokeDasharray={dash ? '14 12' : undefined} strokeDashoffset={dash ? -flow * 0.7 : undefined} />; };
  const held = hold.some(([x, y]) => t >= x && t < y + 0.3);
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {!held && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g3} strokeWidth={3} strokeDasharray="26 44" strokeDashoffset={-flow} />}
    {draw > 0.98 && hold.map(([x, y, c], i) => { const h = 0.8 * ease(Math.min(1, Math.max(0, (t - x) / 0.5))), tl = 0.8 * ease(Math.min(1, Math.max(0, (t - y) / 0.3)));
      return h > 0.001 && tl < 0.799 ? seg(tl, h, c, `h${i}`, true) : null; })}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.45, h = ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= 0.999) return null;
      return g.back ? seg(1 - h, 1 - tl, g.c, `s${i}`) : seg(tl, h, g.c, `s${i}`);
    })}
  </svg>;
};
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={28} height={28} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
/** Icon that changes by flipping. */
const Flip: React.FC<{steps: [number, LucideIcon][]; s: number}> = ({steps, s}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const p = j > 0 ? k(steps[j][0], 0.4) : 1; const I = steps[j > 0 && p < 0.5 ? j - 1 : j][1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${j > 0 ? Math.abs(1 - 2 * p) : 1})`}}><I size={s} color={G.g1} strokeWidth={1.8} /></div>;
};
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
const max2 = (l: Hot) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
/** Small framed row inside a box: grows with `p`, content only when it is almost open. */
const Row: React.FC<{p: number; h: number; w: number; hot: Hot; children: React.ReactNode; left?: boolean}> = ({p, h, w, hot, children, left}) => {
  if (p < 0.02) return null; const x = max2(hot), th = h > 90 ? 0.8 : 0.62;
  return <div style={{height: h * p, opacity: Math.max(0, (p - th) / (1 - th)), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
    <div style={{marginTop: 5, flexShrink: 0, width: w, height: h - 10, boxSizing: 'border-box', padding: '0 12px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: left ? 'flex-start' : 'center', gap: 14, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}</div></div>;
};

/* ── SQL that rolls letter by letter, up to six lines ── */
const CS = 23, LH = 34;
type Sql = string[];
const CodeLine: React.FC<{steps: Steps; hot: Hot}> = ({steps, hot}) => {
  const t = useT(); const k = useK(); const x = max2(hot);
  const l = steps.filter(([, s], i) => i === 0 || s !== steps[i - 1][1]);          // an unchanged line stays still
  let j = 0; for (let i = 0; i < l.length; i++) if (t >= l[i][0]) j = i;
  const [tj, now] = l[j], prev = j > 0 ? l[j - 1][1] : '', cw = measure('0', CS, 500, MONO), done = t > tj + 0.35 + 36 * 0.012;
  const layer = (s: string, isNew: boolean) => [...s].map((c, i) => { const p = j === 0 ? 1 : k(tj + i * 0.012, 0.3), q = isNew ? p : 1 - p;
    return c === ' ' ? null : <span key={(isNew ? 'n' : 'o') + i} style={{position: 'absolute', left: 4 + i * cw, top: 0, lineHeight: `${LH - 4}px`, opacity: q, transform: `translateY(${isNew ? (1 - p) * 10 : -p * 10}px)`}}>{c}</span>; });
  return <div style={{position: 'relative', height: LH - 4, marginBottom: 4, borderRadius: 3, fontFamily: MONO, fontSize: CS, fontWeight: 500, color: G.g1, background: `color-mix(in srgb, ${x.hc} ${Math.round(34 * x.hot)}%, transparent)`}}>
    {!done && prev && layer(prev, false)}{layer(now, true)}</div>;
};

/* ═════════ the SQL ═════════ */
const NONE: Sql = [], COM: Sql = ['COMMIT'], RB: Sql = ['ROLLBACK'];
const SEL: Sql = ['SELECT tickets_left', 'FROM events WHERE id = 7'], SELF: Sql = [...SEL, 'FOR UPDATE'], NOWAIT: Sql = [...SEL, 'FOR UPDATE NOWAIT'], SKIP0: Sql = [...SEL, 'FOR UPDATE SKIP LOCKED'];
const SKIP: Sql = ['SELECT id FROM tickets', 'WHERE NOT sold LIMIT 1', 'FOR UPDATE SKIP LOCKED'];
const SELV: Sql = ['SELECT tickets_left, version', 'FROM events WHERE id = 7'];
const UP: Sql = ['UPDATE events', 'SET tickets_left = 0', 'WHERE id = 7'], ATOM: Sql = ['UPDATE events', 'SET tickets_left = tickets_left - 1', 'WHERE id = 7 AND tickets_left > 0'];
const UPV: Sql = ['UPDATE events', 'SET tickets_left = 0, version = 6', 'WHERE id = 7 AND version = 5'];
const INS = (n: string, id = 7): Sql => ['INSERT INTO orders', `VALUES (${id}, '${n}')`];
const ROWN = (id: number): Sql => ['UPDATE events', 'SET tickets_left = tickets_left - 1', `WHERE id = ${id} AND tickets_left > 0`];
const HOLD = (n: string, id = 42): Sql => ['UPDATE tickets', `SET held_by = '${n}',`, "  held_until = now() + '10 min'", `WHERE id = ${id} AND NOT sold`, '  AND (held_until IS NULL', '    OR held_until <= now())'];
const CONF: Sql = ['UPDATE tickets SET sold = true', 'WHERE id = 42 AND NOT sold', "  AND held_by = 'Ana'", '  AND held_until > now()'];

const c2nd = (l: string, p: string, q: string) => at(p, o(l, q) + 0.05);        // phrase p after phrase q, in line l
const T = {
  a3b: o('a3', 'Then Ben'), a3i2: o('a3', 'inserts his'), a3c1: o('a3', 'commits. Then'), a3c2: c2nd('a3', 'commits.', 'inserts his'),
  tab: o('l1', 'If the rule', -0.6), back: o('m1'),
};
const A_SQL: [number, Sql][] = st<[number, Sql]>([[0, NONE], [o('a2', undefined, -0.1), SEL], [o('a3', undefined, -0.2), UP], [o('a3', 'inserts her', -0.1), INS('Ana')], [T.a3c1, COM], [o('a6'), NONE],
  [o('b1', undefined, -0.1), UP], [o('b2', 'A commit'), COM], [o('b2', 'A rollback'), RB], [o('b3', undefined, -0.1), UP], [o('b5', 'asked for', 0.6), COM],
  [o('c1', 'put the'), ATOM], [o('c5', 'inserts her', -0.1), INS('Ana')], [o('c5', 'commits', -0.1), COM], [o('c7'), ATOM], [o('c8', 'insert the', -0.1), INS('Ana')], [o('c8', 'and commit', -0.1), COM], [o('c9', undefined, -0.2), ATOM], [o('c9', 'rolls back', -0.1), RB],
  [o('d1'), SEL], [o('d2', 'Select, for', -0.1), SELF], [o('d4', 'writes zero', -0.2), UP], [o('d4', 'inserts her', -0.1), INS('Ana')], [o('d4', 'commits', -0.1), COM], [o('d6', undefined, -0.3), SELF], [o('d8', undefined, -0.2), SELF], [o('d9', 'Ana commits', -0.1), COM],
  [o('e1'), SELF], [o('e5', 'no wait', -0.2), NOWAIT], [o('e6', undefined, -0.1), SKIP0], [o('e6', 'in a table'), SKIP],
  [o('f1', undefined, -0.1), SEL], [o('f2', 'a version'), SELV], [o('f4', undefined, -0.2), UPV], [o('f4', 'so she', -0.1), INS('Ana')], [o('f7', 'Your code', -0.2), UPV], [o('f9', undefined, -0.1), SELV],
  [o('g1'), SEL], [o('g2', undefined, -0.4), UP], [o('g2', 'commits first', -0.1), COM], [o('h6', undefined, 0.2), INS('Ana', 42)],
  [o('i1', undefined, -0.1), NONE], [o('i1', 'Both use', -0.1), ROWN(7)], [o('i2', 'Ana needs', -0.2), ROWN(8)], [o('i7'), NONE], [o('i7', 'Seven first', -0.1), ROWN(7)], [o('i7', 'and holds', -0.2), ROWN(8)],
  [o('j1'), NONE], [o('j3', 'one atomic', -0.2), HOLD('Ana')], [o('j5', undefined, 0.3), NONE], [o('j5', 'Then a second', -0.1), CONF], [o('j5', 'so insert', -0.1), INS('Ana', 42)], [o('j6', undefined, -0.1), NONE], [o('j8', 'her confirm', -0.2), CONF], [o('j9'), NONE], [o('j9', 'Confirm the ticket', -0.2), CONF], [o('k1', undefined, -0.1), NONE],
  [o('m1', 'An atomic', -0.1), HOLD('Ana')], [o('m2'), NONE], [o('m2', 'I confirm', -0.1), CONF], [o('m3', undefined, 0.2), NONE], [o('n2', undefined, -0.1), HOLD('Ana')], [o('n2', 'and never', -0.1), NONE], [o('h4'), NONE], [o('i6', 'and Ana finishes', 0.5), COM], [o('m2', 'and a unique', -0.1), INS('Ana', 42)]]);
const B_SQL: [number, Sql][] = st<[number, Sql]>([[0, NONE], [o('a2'), SEL], [o('a3', 'Then Ben', -0.1), UP], [T.a3i2 - 0.1, INS('Ben')], [T.a3c2 - 0.1, COM], [o('a6', undefined, 0.1), NONE],
  [o('b1', 'any other', -0.1), UP], [o('b3', undefined, 0.1), SEL], [o('b4', undefined, -0.1), UP], [o('b5', undefined, -0.1), SEL], [o('b5', 'and asked', -0.1), UP], [o('b5', 'The lock came', -0.1), INS('Ben')],
  [o('c1', 'put the', 0.1), ATOM], [o('c9', 'and Ben gets', -0.1), INS('Ben')],
  [o('d1', undefined, 0.1), SEL], [o('d2', 'Select, for'), SELF], [o('d8', 'an admin'), SEL], [o('d9', undefined, -0.2), UP], [o('d9', 'the page inserts', -0.1), INS('Admin page')],
  [o('e1', undefined, 0.1), SELF], [o('e5', 'no wait', -0.1), NOWAIT], [o('e6'), SKIP0], [o('e6', 'in a table', 0.1), SKIP],
  [o('f1'), SEL], [o('f2', 'a version', 0.1), SELV], [o('f5', undefined, -0.1), UPV], [o('f6', 'It starts', -0.1), SELV], [o('f7', 'Your code', -0.1), UPV], [o('f9'), SELV],
  [o('g1', undefined, 0.1), SEL], [o('g2', "Then Ben's", -0.2), UP], [o('g3', 'and retry', -0.1), RB], [o('g3', 'from the first', -0.1), SEL], [o('h6', 'If a bug', -0.1), INS('Ben', 42)],
  [o('i1'), NONE], [o('i1', 'Both use'), ROWN(8)], [o('i2', 'But Ben', -0.1), ROWN(7)], [o('i4', 'Then it', 0.3), NONE], [o('i6', "Ben's application", 0.5), ROWN(8)], [o('i7', undefined, 0.1), NONE], [o('i7', 'Now Ben', -0.2), ROWN(7)],
  [o('j1', undefined, 0.1), NONE], [o('j4', undefined, -0.1), HOLD('Ben')], [o('j4', 'picks another'), HOLD('Ben', 43)], [o('j6', undefined, 0.1), HOLD('Ben')], [o('j7', undefined, -0.1), NONE], [o('n1', undefined, 0.1), NONE], [o('n2'), HOLD('Ben')], [o('n2', 'and never'), NONE], [o('h4', undefined, 0.1), NONE], [o('m3', undefined, 0.2), HOLD('Ben')]]);

/* ═════════ what each session is ═════════ */
const A_NAME: Steps = st<[number, string]>([[0, 'Ana'], [o('f9'), 'Ana'], [o('j7', undefined, 0.2), 'Cleanup job'], [o('j8'), 'Ana'], [o('k1', 'several servers', -0.1), 'Server 1'], [T.back, 'Ana']]);
const B_NAME: Steps = st<[number, string]>([[0, 'Ben'], [o('d8', 'an admin', -0.1), 'Admin page'], [o('e1'), 'Ben'], [o('k1', 'several servers'), 'Server 2'], [T.back, 'Ben']]);
const ICON: Record<string, LucideIcon> = {Ana: User, Ben: User, 'Admin page': AppWindow, 'Cleanup job': Timer, 'Server 1': Server, 'Server 2': Server};
const TX = 'Transaction open', HL = 'Holds the lock', WT = 'Waiting for the lock', R1 = '1 row changed', R0 = '0 rows changed', OP = 'Order placed', SO = 'Sold out', CO = 'Committed', SF = 'Serialization failure';
const A_ST: Steps = st<[number, string]>([[0, 'Session open'], [o('e1', 'one at', 0.1), WT], [o('e2', undefined, 0.1), HL], [o('e2', 'ten milliseconds', 0.1), WT], [o('e2', 'Then this', 0.1), HL], [o('e2', 'More servers', 0.1), WT], [o('e3', undefined, 0.1), HL], [o('i4', 'waited one'), 'Waited one second'], [o('a1', 'its own'), TX], [o('a3', 'inserts her', 0.5), OP], [T.a3c1 + 0.1, CO], [o('a6'), TX],
  [o('b1', 'belongs to'), HL], [o('b2', 'A commit'), CO], [o('b2', 'A rollback'), 'Rolled back'], [o('b3'), HL], [o('b5', 'asked for', 0.6), CO],
  [o('c1'), TX], [o('c4', "Ana's update", 0.5), HL], [o('c5', 'commits'), CO], [o('c7', 'how many', 0.2), R1], [o('c8', 'insert the'), OP], [o('c8', 'and commit', 0.1), CO], [o('c9', undefined, -0.1), HL], [o('c9', 'rolls back'), 'Rolled back'],
  [o('d1'), TX], [o('d3', 'locks the', 0.1), HL], [o('d4', 'commits'), CO], [o('d6', undefined, -0.3), TX], [o('d6', 'expect a'), HL], [o('d8', undefined, 0.4), HL], [o('d9', 'Ana commits'), CO],
  [o('e1'), HL], [o('e5'), HL], [o('e6', 'one row for', 0.1), TX], [o('e7', 'Ana locks', 0.3), 'Holds ticket 42'],
  [o('f1'), 'No lock while working'], [o('f2'), TX], [o('f3', 'Nobody'), 'No waiting'], [o('f4', undefined, -0.1), TX], [o('f4', 'One row'), R1], [o('f4', 'so she', 0.4), OP], [o('f7', 'Your code'), 'Checks the version'], [o('f9'), TX], [o('f9', 'Most buyers', 0.2), R1],
  [o('g1'), TX], [o('g2', 'commits first'), CO], [o('h6', undefined, 0.8), OP],
  [o('i1'), TX], [o('i2', undefined, 0.6), 'Holds row 7'], [o('i2', 'and waits'), 'Waiting for Ben'], [o('i7'), TX], [o('i7', 'Seven first', 0.6), 'Holds row 7'], [o('i7', 'and holds', 0.5), 'Holds rows 7 and 8'],
  [o('j1', undefined, 0.3), HL], [o('j1', 'She needs'), 'Paying, with a lock'], [o('j2'), 'Session open'], [o('j3', 'one atomic', 0.6), R1], [o('j3', 'It commits'), CO], [o('j5', 'with no'), 'No transaction open'], [o('j5', 'Then a second'), TX], [o('j5', 'One row'), R1], [o('j5', 'so insert', 0.4), OP], [o('j6', undefined, 0.4), 'Page closed'], [o('j7', undefined, 0.2), 'Erases old holds'], [o('j7', 'runs late'), 'Runs late'], [o('j7', 'nothing breaks'), 'Nothing breaks'], [o('j8'), 'Pays too late'], [o('j8', 'changes zero'), R0],
  [o('j9'), 'Session open'], [o('j9', 'Confirm the ticket'), 'Confirms the ticket'], [o('j9', 'If the confirm'), R0], [o('k1'), 'Session open'], [o('k3', undefined, 0.3), 'Paused'], [o('k3', 'both run'), 'Runs the job'],
  [T.back, 'Session open'], [o('m1', 'and I', 0.2), R1], [o('m2'), 'No transaction open'], [o('m2', 'I confirm'), 'Confirms the ticket'], [o('n1'), 'Session open'], [o('n2', undefined, 0.3), 'One statement'], [o('n2', 'keep every'), 'Short lock'], [o('n2', 'take locks'), 'Same order'], [o('n2', 'and never'), 'Paying, no lock'], [o('h4'), TX], [o('i6', 'and Ana finishes'), 'Holds rows 7 and 8'], [o('i6', 'and Ana finishes', 0.9), CO], [o('k1', 'who does'), 'Runs the job'], [o('m2', 'and a unique', 0.4), OP], [o('m3', undefined, 0.5), 'Never pays']]);
const B_ST: Steps = st<[number, string]>([[0, 'Session open'], [o('e1', 'one at', 0.1), HL], [o('e2', undefined, 0.1), WT], [o('e2', 'ten milliseconds', 0.1), HL], [o('e2', 'Then this', 0.1), WT], [o('e2', 'More servers', 0.1), HL], [o('e3', undefined, 0.1), WT], [o('i4', 'waited one', 0.1), 'Waited one second'], [o('i6', 'with a limit'), 'Retries, with a limit'], [o('a1', 'its own', 0.1), TX], [T.a3i2 + 0.5, OP], [T.a3c2 + 0.1, CO], [o('a6', undefined, 0.1), TX],
  [o('b1', 'any other', 0.5), WT], [o('b2', 'Both release', 0.4), HL], [o('b3', undefined, 0.1), 'Reads, no waiting'], [o('b4'), TX], [o('b5', 'and asked', 0.3), WT], [o('b5', 'Then he', 0.2), HL], [o('b5', 'The lock came', 0.4), OP],
  [o('c1', undefined, 0.1), TX], [o('c4', "Ben's update", 0.4), WT], [o('c5', "checks Ben's"), 'Condition checked again'], [o('c5', 'so nothing'), 'Nothing changed'], [o('c7', undefined, 0.3), 'Not an error'], [o('c7', 'how many', 0.3), R0], [o('c8', 'sold out'), SO], [o('c9'), WT], [o('c9', "Ben's update", 0.3), HL], [o('c9', 'changes one', 0.4), R1], [o('c9', 'and Ben gets', 0.4), OP],
  [o('d1', undefined, 0.1), TX], [o('d3', 'he waits'), WT], [o('d5', undefined, 0.6), HL], [o('d5', 'Sold out'), SO], [o('d6', undefined, -0.2), TX], [o('d6', 'and block', 0.3), WT], [o('d8', undefined, 0.3), TX], [o('d8', "It doesn't"), 'No waiting'], [o('d9', undefined, 0.4), WT], [o('d9', 'But it still'), HL], [o('d9', 'the page inserts', 0.4), OP],
  [o('e1', undefined, 0.1), WT], [o('e3', 'every other', 0.2), 'No connection left'], [o('e5', undefined, 0.1), TX], [o('e5', 'it fails'), 'Error: row is locked'], [o('e6', undefined, 0.1), TX], [o('e7', "Ben's select", 0.9), 'Holds ticket 43'],
  [o('f1', undefined, 0.1), 'No lock while working'], [o('f2', undefined, 0.1), TX], [o('f3', 'Nobody', 0.1), 'No waiting'], [o('f5'), TX], [o('f5', 'Zero rows'), R0], [o('f6', 'It starts'), 'Starts again'], [o('f6', 'says sold'), SO], [o('f7', 'Your code', 0.1), 'Checks the version'], [o('f9', undefined, 0.1), TX], [o('f9', 'Most buyers', 0.5), R0], [o('f9', 'start again'), 'Starts again'], [o('f9', 'and fail'), R0],
  [o('g1', undefined, 0.1), TX], [o('g2', 'fails with'), SF], [o('g3', 'and retry'), 'Retries everything'], [o('g3', 'With the', -0.2), SO], [o('h4'), TX], [o('h6', 'the second', 0.3), 'Error: duplicate'],
  [o('i1', undefined, 0.1), TX], [o('i2', "Ben's update", 0.6), 'Holds row 8'], [o('i2', 'and waits for Ana'), 'Waiting for Ana'], [o('i4', 'aborts one'), 'Aborted'], [o('i6', "Ben's application", 0.2), 'Retries everything'], [o('i6', 'a longer'), 'Waits longer each time'], [o('i6', 'Add a'), 'Plus a random wait'], [o('i7', undefined, 0.1), TX], [o('i7', 'Now Ben', 0.3), WT],
  [o('j1', undefined, 0.1), 'Session open'], [o('j1', 'everyone else'), WT], [o('j2', undefined, 0.1), 'Session open'], [o('j4', 'Zero rows'), R0], [o('j4', 'picks another'), 'Takes ticket 43'], [o('j6', undefined, 0.2), 'Session open'], [o('j6', "Ben's condition", 0.5), R1], [o('j7'), 'Session open'], [o('j8', 'Ben already'), 'Holds ticket 42'], [o('k1', undefined, 0.1), 'Session open'], [o('k3', 'a second'), 'Runs the job'],
  [T.back, 'Session open'], [o('n1', undefined, 0.1), 'Session open'], [o('n2', undefined, 0.4), 'One statement'], [o('n2', 'keep every', 0.1), 'Short lock'], [o('n2', 'take locks', 0.1), 'Same order'], [o('n2', 'and never', 0.1), 'Nobody waits'], [o('k1', 'who does', 0.2), 'Skips the job'], [o('m3', 'can block', 0.4), R0]]);
const GOOD = [CO, OP, R1, 'No waiting', 'Reads, no waiting', 'Nothing breaks', 'One statement', 'Short lock', 'Same order', 'Paying, no lock', 'Nobody waits', 'Not an error'];
const BAD = [WT, 'Waiting for Ana', 'Waiting for Ben', 'Aborted', SF, 'Error: duplicate', 'Error: row is locked', 'No connection left', 'Paying, with a lock', 'Paused', 'Never pays', 'Pays too late', 'Waited one second', 'Rolled back'];
const tone = (s: string) => (GOOD.includes(s) ? GREEN : BAD.includes(s) ? RED : SAND);
const A_VAL: Steps = st<[number, string]>([[0, 'Read 1'], [o('a2', 'computes zero'), 'Computed 0'], [o('a5', undefined, 0.2), 'Read 1'], [o('c1', undefined, 1), 'Chooses the price'], [o('d3', 'and returns', 0.3), 'Read 1'], [o('d4'), 'Chooses the price'], [o('d4', 'writes zero'), 'Wrote 0'], [o('d6', 'expect a', -0.6), 'Read 1'], [o('d9', 'Ana commits'), 'Wrote 0'], [o('f1'), 'Nothing read'], [o('f3', undefined, 1.1), 'Read 1, version 5'], [o('f9'), 'Nothing read'], [o('g1', 'detects the'), 'Snapshot: 1'], [o('i1', undefined, 1), 'First 7, then 8'], [o('j1'), 'Paying'], [o('j5', 'Then a second'), 'Paid'], [o('j6'), 'Paying'], [o('j8', "Ana's payment"), 'Paid'], [o('j9', 'Authorize'), 'Money reserved'], [o('j9', 'Capture'), 'Money taken'], [o('j9', 'Confirm the ticket'), 'Money reserved'], [o('j9', 'cancel the'), 'Money released'], [o('j9', 'If you already'), 'Money taken'], [o('j9', 'refund it', -0.2), 'Money refunded'], [T.back, 'Paying'], [o('m2', 'I confirm'), 'Paid'], [o('n1'), 'Paying']]);
const B_VAL: Steps = st<[number, string]>([[0, 'Read 1'], [o('a2', 'computes zero', 0.1), 'Computed 0'], [o('a5', undefined, 0.3), 'Read 1'], [o('b5', 'Then he'), 'Wrote the old 0'], [o('c1', undefined, 1), 'Chooses the price'], [o('d3', 'and he waits'), 'No number yet'], [o('d5', 'the new value', 0.2), 'Read 0'], [o('d6'), 'Nothing read'], [o('d8', 'It reads', 0.6), 'Read 1'], [o('d9', 'But it still', 0.2), 'Wrote the old 0'], [o('e1'), 'Nothing read'], [o('e5', 'try again'), 'Try again in a moment'], [o('e6'), 'Nothing read'], [o('f1'), 'Nothing read'], [o('f3', undefined, 1.3), 'Read 1, version 5'], [o('f6', 'reads zero', 0.2), 'Read 0, version 6'], [o('g1', 'detects the', 0.1), 'Snapshot: 1'], [o('g3', 'from the first', 0.8), 'Snapshot: 0'], [o('i1', undefined, 1), 'First 8, then 7'], [o('i7', 'Lock the', 0.3), 'First 7, then 8']]);
const A_VW: Win[] = st<Win>([[o('a2', 'one ticket', 0.2), o('a6')], [o('d1', 'choose the', -0.2), o('d6')], [o('d6', 'expect a', 0.4), o('e1')], [o('f3', undefined, 0.8), o('f7')], [o('i1', undefined, 3.2), o('j1', undefined, -0.3)], [o('j1', 'She needs', -0.2), o('j2')], [o('j5'), o('j6')], [o('j8', "Ana's payment", -0.1), o('k1')], [o('n2', 'and never', -0.2), END + 9], [o('g1', 'detects the', -0.2), o('h4')], [o('m2'), o('m3')]]);
const B_VW: Win[] = st<Win>([[o('a2', 'one ticket', 0.3), o('a6', undefined, 0.1)], [o('b3', undefined, 1.2), o('c1')], [o('d1', 'choose the', -0.1), o('d6')], [o('d8', 'It reads', 0.3), o('e1')], [o('e5', 'the shop can', -0.1), o('e6')], [o('f3', undefined, 1), o('f7')], [o('i1', 'Ben buys'), o('j1', undefined, -0.3)], [o('g1', 'detects the', -0.1), o('h4')]]);
const A_VI: [number, LucideIcon][] = st<[number, LucideIcon]>([[0, AppWindow], [o('j1'), CreditCard]]);

/* ═════════ EV: the row they fight for ═════════ */
const E_NAME: Steps = st<[number, string]>([[0, 'Event 7'], [o('h6'), 'Ticket 42'], [o('i1', 'events seven', -0.3), 'Event 7'], [o('j2', 'The row', -0.1), 'Ticket 42'], [o('k1', undefined, 1), 'Database'], [T.back, 'Ticket 42']]);
const E_ICON: [number, LucideIcon][] = st<[number, LucideIcon]>([[0, Ticket], [o('h6'), Ticket], [o('k1', undefined, 1), Database], [T.back, Ticket]]);
const one = 'tickets_left = 1', nil = 'tickets_left = 0';
const E_1: Steps = st<[number, string]>([[0, one], [o('a3', undefined, 0.4), nil], [o('a6'), one], [o('b2', 'A commit', 0.4), nil], [o('b2', 'A rollback', 0.4), one], [o('b5', 'asked for', 0.7), nil], [o('c1'), one], [o('c4', 'changes one', 0.2), nil], [o('c9', 'the row still', -0.1), one], [o('c9', 'changes one', 0.2), nil], [o('d1'), one], [o('d4', 'writes zero', 0.3), nil], [o('d6', undefined, -0.3), one], [o('d9', 'Ana commits', 0.2), nil], [o('e1'), 'tickets_left = 50'], [o('e1', 'one at', 0.2), 'tickets_left = 49'], [o('e2', undefined, 0.2), 'tickets_left = 48'], [o('e2', 'ten milliseconds', 0.2), 'tickets_left = 47'], [o('e2', 'Then this', 0.2), 'tickets_left = 46'], [o('e2', 'More servers', 0.2), 'tickets_left = 45'], [o('e3', undefined, 0.2), 'tickets_left = 44'], [o('f1'), one], [o('f4', undefined, 0.6), nil], [o('f9', 'Most buyers', 0.3), 'tickets_left = 49'], [o('f9', 'and fail', 0.1), 'tickets_left = 48'], [o('g1'), one], [o('g2', undefined, 0.1), nil], [o('h6', undefined, 0.1), 'Not sold'], [o('h6', 'one order', 0.5), 'Sold to Ana'], [o('i1', 'events seven'), 'tickets_left = 20'], [o('j2', 'The row'), 'No hold'], [o('j3', 'held by Ana'), 'Held by Ana'], [o('j5', 'Mark the', 0.4), 'Sold to Ana'], [o('j6'), 'Held by Ana'], [o('j6', 'her hold'), 'Hold expired'], [o('j8', 'Ben already'), 'Held by Ben'], [o('k1', undefined, 1), 'Checks every write'], [T.back, 'No hold'], [o('m1', 'a ten-minute', 0.5), 'Held by Ana'], [o('m2', 'I confirm', 0.7), 'Sold to Ana'], [o('f9', undefined, -0.1), 'tickets_left = 50'], [o('i6', 'and Ana finishes', 0.9), 'tickets_left = 19'], [o('m3'), 'Held by Ana']]).filter(([x], i, l) => i === l.length - 1 || x < l[i + 1][0]);
const E_X: Steps = st<[number, string]>([[0, 'Read Committed'], [o('d1'), '10 ms per purchase'], [o('e2', 'Then this', 0.3), 'Max 100 per second'], [o('f1'), 'version'], [o('f2', "it's five", -0.1), 'version = 5'], [o('f4', 'version six', 0.1), 'version = 6'], [o('f9', 'Most buyers', 0.3), 'version = 7'], [o('f9', 'and fail', 0.1), 'version = 8'], [o('g1'), 'Repeatable Read'], [o('j3', 'until ten'), 'Until 10:10'], [o('j8', 'Ben already'), 'Until 10:20'], [o('k1', undefined, 2), 'Until 10:10'], [o('i1'), 'held_until']]);
const E_XW: Win[] = st<Win>([[o('c6', 'its default', -0.9), o('c7', undefined, 0.4)], [o('e2', 'holds the', -0.2), o('e3')], [o('f2', 'one more', -0.1), o('g1')], [o('j2', 'held until', -0.2), o('k1')], [o('m1', 'a ten-minute', 0.5), END + 9], [o('g1', 'At repeatable', -0.1), o('h4')]]);
const E_N: Steps = st<[number, string]>([[0, 'Now 10:00'], [o('j5'), 'Now 10:05'], [o('j6'), 'Now 10:06'], [o('j6', 'At ten'), 'Now 10:10'], [o('j8', 'At eleven'), 'Now 10:11']]);
const E_NW: Win[] = st<Win>([[o('j3', undefined, -0.1), o('j9')]]);
const NL = 'No lock', LA = 'Locked by Ana', LB = 'Locked by Ben';
const E_L: Steps = st<[number, string]>([[0, NL], [o('b1', 'belongs to', 0.2), LA], [o('b2', 'Both release', 0.2), LB], [o('b3', undefined, 0.2), LA], [o('b5', 'asked for', 0.9), LB], [o('c1'), NL], [o('c4', "Ana's update", 0.4), LA], [o('c5', 'commits', 0.4), LB], [o('c5', 'so nothing'), NL], [o('c9', undefined, -0.1), LA], [o('c9', "Ben's update", 0.2), LB], [o('d1'), NL],
  [o('d3', 'locks the'), LA], [o('d4', 'commits', 0.4), LB], [o('d5', 'Sold out', 0.4), NL], [o('d6', 'expect a'), LA], [o('d8', undefined, 0.3), LA], [o('d9', 'Ana commits', 0.3), 'Locked by admin page'], [o('e1'), LA], [o('e1', 'one at'), LB], [o('e2'), LA], [o('e2', 'ten milliseconds'), LB], [o('e2', 'Then this'), LA], [o('e2', 'More servers'), LB], [o('e3'), LA], [o('e5', undefined, 0.2), LA], [o('e6', 'one row for'), NL], [o('h6'), NL], [o('i2', undefined, 0.5), LA], [o('i7', 'Seven first', 0.5), LA], [o('j1', undefined, 0.2), LA], [o('j2'), NL], [o('j3', 'one atomic', 0.4), LA], [o('j3', 'and the lock'), NL], [T.back, NL], [o('n2', 'keep every'), LA], [o('n2', 'take locks', -0.1), NL], [o('i6', 'and Ana finishes', 0.9), NL]]);

/* ═════════ LO: the second table ═════════ */
const L_NAME: Steps = st<[number, string]>([[0, 'Orders'], [o('e3', 'the pool', -0.2), 'Connection pool'], [o('e6', 'one row for', -0.1), 'Tickets'], [o('f1'), 'Orders'], [o('i1', 'and eight', -0.2), 'Event 8'], [o('j1', undefined, 0.5), 'Orders'], [o('k1', 'often in'), 'Redis'], [T.back, 'Orders']]);
const L_ICON: [number, LucideIcon][] = st<[number, LucideIcon]>([[0, FileText], [o('e3', 'the pool', -0.2), Plug], [o('e6', 'one row for', -0.1), Ticket], [o('f1'), FileText], [o('i1', 'and eight', -0.2), Ticket], [o('j1', undefined, 0.5), FileText], [o('k1', 'often in'), Database], [T.back, FileText]]);
const L_1: Steps = st<[number, string]>([[0, 'Event 7, Ana'], [o('e6'), 'Ticket 42'], [o('e7', 'Ana locks', 0.4), '42, locked by Ana'], [o('f1', undefined, 0.6), 'Event 7, Ana'], [o('i1', 'and eight'), 'tickets_left = 20'], [o('j1', undefined, 1.2), 'Ticket 42, Ana'], [o('k1'), 'Lock is free'], [o('k3', 'until its', 0.3), 'Lock expired'], [o('k3', 'a second'), 'Held by server 2'], [T.back, 'Ticket 42, Ana'], [o('h4', undefined, 1), 'Ticket 42, Ana'], [o('i6', 'and Ana finishes', 0.9), 'tickets_left = 19'], [o('k1', 'who does'), 'Held by server 1']]);
const L_1W: Win[] = st<Win>([[o('a3', 'inserts her', 0.4), o('a6')], [o('b5', 'asked for', 0.7), o('c1')], [o('c5', 'inserts her', 0.4), o('c9', undefined, -0.3)], [o('d4', 'inserts her', 0.4), o('d6', undefined, -0.3)], [o('d9', 'Ana commits', 0.2), o('e1')], [o('e6', 'in a table', -0.2), o('f1')], [o('h6', 'one order', 0.2), o('i1')], [o('i1', 'and eight', 0.1), o('j1')], [o('j5', 'so insert', 0.5), o('j6')], [o('f4', 'so she', 0.4), o('f9')], [o('g2', 'commits first'), o('h4', undefined, -0.1)], [o('k1', 'often in', 0.4), o('l1')], [o('m2', 'and a unique', 0.4), o('m3')]]);
const L_2: Steps = st<[number, string]>([[0, 'Event 7, Ben'], [o('d6', undefined, 0.5), 'Event 7, admin page'], [o('e3'), 'Ticket 43'], [o('e7', "Ben's select", 1.0), '43, locked by Ben'], [o('i1'), 'Expires after a time']]);
const L_2W: Win[] = st<Win>([[T.a3i2 + 0.4, o('a6', undefined, 0.1)], [o('b5', 'The lock came', 0.3), o('c1')], [o('c9', 'and Ben gets', 0.4), o('d1')], [o('d9', 'the page inserts', 0.4), o('e1')], [o('e6', 'in a table'), o('f1', undefined, -0.1)], [o('k1', 'The lock expires', -0.1), o('l1')]]);
const L_3: Steps = st<[number, string]>([[0, 'UNIQUE (ticket_id)'], [o('i1'), NL], [o('i2', "Ben's update", 0.5), LB], [o('i7', 'and holds', 0.4), LA], [o('j2'), 'UNIQUE (ticket_id)'], [o('i6', undefined, 0.2), NL], [o('i6', undefined, 0.75), LA], [o('i6', 'and Ana finishes', 0.9), NL]]);
const L_3W: Win[] = st<Win>([ [o('i1', 'and eight', 0.2), o('j1')], [o('h4', 'a unique'), o('i1')], [o('m2', 'and a unique'), END + 9]]);
const POOL: Win = [o('e3', 'the pool'), o('e6', undefined, 0.2)];

/* ═════════ who talks to whom ═════════ */
const ask = (x: number): LSig => ({at: x, c: BLUE}), ans = (x: number, c: string = SAND): LSig => ({at: x, c, back: true});
const rt = (x: number, gap = 0.65, c: string = SAND): LSig[] => [ask(x), ans(x + gap, c)];
const AE: LSig[] = [...rt(o('a2', undefined, 0.4)), ask(o('a3')), ask(o('b1', 'belongs to', -0.3)), ...rt(o('b1', 'While')), ask(o('b2', 'A commit')), ask(o('b2', 'A rollback')), ask(o('b3', undefined, -0.1)), ask(o('b4')), ask(o('b5', 'asked for', 0.5)),
  ...rt(o('c4', "Ana's update"), 1.6), ask(o('c5', 'commits')), ...rt(o('c7', undefined, 1)), ask(o('c8', 'and commit')), ...rt(o('c9', undefined, -0.4)), ask(o('c9', 'rolls back')), ...rt(o('d3', undefined, 0.1), 1.2), ask(o('d4', 'writes zero')), ask(o('d4', 'commits')), ...rt(o('d6', 'expect a', -0.4)), ...rt(o('d8')), ask(o('d9', 'Ana commits', -0.1)),
  ...rt(o('e1', undefined, 0.6)), ...rt(o('e1', 'called a')), ...rt(o('e2', undefined, -0.3)), ...rt(o('e2', 'Then this', -0.3)), ...rt(o('e3', undefined, -0.3)), ...rt(o('e5', undefined, -0.1)), ...rt(o('f3', undefined, 0.3)), ask(o('f4', undefined, 0.2)), ans(o('f4', 'One row', -0.2)), ...rt(o('f7', 'in every')), ...rt(o('f9', 'Most buyers', -0.1)), ...rt(o('f9', 'and fail', -0.4)),
  ...rt(o('g1', 'detects the', -0.5)), ask(o('g2', undefined, -0.2)), ask(o('g2', 'commits first')), ...rt(o('i2')), ...rt(o('i7', 'Seven first')), ask(o('j1')), ...rt(o('j3', 'one atomic'), 1), ask(o('j3', 'It commits')), ...rt(o('j5', 'Mark the', -0.1), 2.4), ...rt(o('j7', 'erase old')), ...rt(o('j8', 'her confirm', 0.1), 0.6, RED), ...rt(o('j9', 'Confirm the ticket', 0.1)), ans(o('j9', 'If the confirm', 0.3), RED), ...rt(o('k3', 'both run', 0.2)),
  ...rt(o('m1', 'a ten-minute'), 1.2), ...rt(o('m2', 'I confirm', 0.2), 1.4), ...rt(o('n2', undefined, 0.3)), ...rt(o('n2', 'keep every', -0.2)), ...rt(o('n2', 'take locks', 0.2)), ask(o('i6', 'and Ana finishes', 0.5)), ...rt(o('k1', 'who does'))];
const BE: LSig[] = [...rt(o('a2', undefined, 0.6)), ask(o('a3', 'Then Ben', 0.2)), ask(T.a3c2), ...rt(o('b3', undefined, 0.4)), ...rt(o('b3', 'he sees', -0.3)), ...rt(o('b5', undefined, 0.2)), ans(o('b5', 'Then he')), ans(o('c5', 'so nothing')), ans(o('c7', 'how many')), ans(o('c9', 'changes one', 0.3)), ans(o('d5', 'and it brings')), ...rt(o('d8', 'It reads', -0.1)), ask(o('d9', 'But it still')),
  ...rt(o('e1', 'They change', 0.3)), ...rt(o('e2', 'ten milliseconds', -0.3)), ...rt(o('e2', 'More servers', -0.3)), ask(o('e5', 'If the')), ans(o('e5', 'it fails', -0.1), RED), ...rt(o('f3', undefined, 0.5)), ask(o('f5', 'the same')), ans(o('f5', 'Zero rows', -0.2), RED), ...rt(o('f6', 'It starts', 0.4)), ...rt(o('f7', 'in every', 0.2)), ...rt(o('f9', 'Most buyers', 0.1), 0.6, RED), ...rt(o('f9', 'and fail', -0.3), 0.6, RED),
  ...rt(o('g1', 'detects the', -0.3)), ask(o('g2', "Then Ben's", 0.1)), ans(o('g2', 'fails with', -0.1), RED), ...rt(o('g3', 'from the first', 0.1)), ans(o('i4', 'aborts one', 0.1), RED), ...rt(o('i6', 'a limit')), ...rt(o('j4', 'the same ticket'), 2.6, RED), ...rt(o('j6', "Ben's condition")), ...rt(o('n2', undefined, 0.6)), ...rt(o('n2', 'take locks', 0.5)), ...rt(o('m3', 'can block', -0.2), 0.6, RED)];
const AL: LSig[] = [ask(o('a3', 'inserts her')), ask(o('b5', 'asked for', 0.3)), ask(o('c5', 'inserts her')), ask(o('c8', 'insert the')), ask(o('d4', 'inserts her')), ask(o('d9', 'Ana commits', -0.2)), ...rt(o('e7', 'Ana locks')), ask(o('f4', 'so she')), ask(o('g2', undefined, 0)), ask(o('h6', 'one order', -0.2)), ...rt(o('i7', 'and holds')), ask(o('j5', 'so insert', 0.1)), ...rt(o('k1', 'can agree')), ans(o('i6', 'and Ana finishes', -0.1)), ask(o('i6', undefined, 0.3)), ...rt(o('k1', 'who does', -0.2)), ask(o('m2', 'and a unique', 0.1))];
const BL: LSig[] = [ask(T.a3i2), ask(o('b5', 'The lock came')), ask(o('c9', 'and Ben gets')), ask(o('d9', 'the page inserts')), ...rt(o('e7', "Ben's select", 0.2), 0.8), ask(o('h6', 'tries to')), ans(o('h6', 'the second', -0.1), RED), ...rt(o('i2', "Ben's update")), ...rt(o('i6', "Ben's application", 0.6)), ...rt(o('k1', 'can agree', 0.2)), ...rt(o('k3', 'a second', -0.2))];
const HBE: [number, number, string][] = [[o('b1', 'any other', 0.2), o('b2', 'Both release', 0.2), BLUE], [o('b5', 'and asked', 0.1), o('b5', 'Then he', -0.1), BLUE], [o('c4', "Ben's update"), o('c5', "checks Ben's"), BLUE], [o('c9', undefined, 0.1), o('c9', "Ben's update", 0.1), BLUE], [o('d3', 'Ben sends', 0.2), o('d5', undefined, 0.5), BLUE], [o('d9', undefined, 0.1), o('d9', 'and the update'), BLUE], [o('i2', 'But Ben', 0.4), o('i4', 'aborts one'), RED], [o('i7', 'Now Ben'), o('j1', undefined, -0.2), BLUE], [o('j1', 'everyone else', -0.3), o('j2', undefined, -0.1), RED], [o('d6', 'and block'), o('d8', undefined, -0.2), BLUE], [o('e3'), o('e5', undefined, -0.2), RED]];
const HAL: [number, number, string][] = [, [o('i2', 'Ana needs'), o('i6', undefined, 0.1), RED]];

/* ═════════ decision table ═════════ */
const TAB: {x: number; I: LucideIcon; when: string; w: number; n: string; nx: number; cost: string; cx: number}[] = [
  {x: o('l1', 'If the rule', -0.2), when: 'The rule fits in one statement', w: o('l1', 'If the rule', -0.05), I: Zap, n: 'Atomic UPDATE', nx: o('l1', 'an atomic'), cost: 'Check the row count', cx: o('l1', 'an atomic', 0.8)},
  {x: o('l2'), when: 'Code decides, many buyers', w: o('l2', undefined, 0.1), I: Lock, n: 'SELECT ... FOR UPDATE', nx: o('l2', 'select for'), cost: 'Cost: waiting', cx: o('l2', 'waiting')},
  {x: o('l3'), when: 'Conflicts are rare', w: o('l3', undefined, 0.1), I: GitCompare, n: 'Version column', nx: o('l3', 'a version'), cost: 'Cost: starting again', cx: o('l3', 'starting')},
  {x: o('l4'), when: 'The rule covers many rows', w: o('l4', undefined, 0.1), I: Layers, n: 'Serializable', nx: o('l4', 'serializable'), cost: 'Cost: retries', cx: o('l4', 'retries')},
  {x: o('l5'), when: 'A person has to pay', w: o('l5', undefined, 0.1), I: Hourglass, n: 'Hold with an expiry', nx: o('l5', 'a hold'), cost: 'Cost: blocked tickets', cx: o('l5', 'an expiry')},
];
const TITLE: Steps = st<[number, string]>([[0, 'Lost update'], [o('a6', 'what a'), 'Row lock'], [o('c1', "That's an"), '1. Atomic UPDATE'], [o('d2', 'take the'), '2. SELECT ... FOR UPDATE'], [o('d6', 'pessimistic'), '2. Pessimistic locking'], [o('e1'), 'The cost of waiting'], [o('e5', 'no wait'), 'NOWAIT'], [o('e6', 'skip locked'), 'SKIP LOCKED'], [o('f1', "don't lock"), '3. No lock'], [o('f1', "That's optimistic"), '3. Optimistic locking'], [o('g1', 'a stricter'), '4. Stricter isolation'], [o('h4', 'a unique'), 'UNIQUE constraint'], [o('i1'), 'Locks on two rows'], [o('i3', 'a deadlock'), 'Deadlock'], [o('i7', 'Lock the'), 'Same order everywhere'], [o('j1', 'how do'), 'How to hold the ticket'], [o('j2', 'a hold'), 'Hold with an expiry'], [o('j9', undefined, 0.2), 'Authorize, confirm, capture'], [o('k1', 'a distributed'), 'Distributed lock'], [o('l1'), 'Which one?'], [T.back, 'In an interview'], [o('n1'), 'Locking']]);

/* extra emphasis on a spoken word */
const E = (l: string, p: string, q?: string, c: string = SAND, len = 1.2): [number, number, string] => [o(l, p), q ? o(l, q) : o(l, p) + len, c];
const EMPH: Record<'an' | 'be' | 'ev' | 'lo' | 'e1' | 'ex' | 'en' | 'el' | 'l3', [number, number, string][]> = {
  an: [E('a1', 'an open'), E('a6', 'four ways'), E('d1', 'in its own'), E('d9', 'So all'), E('e1', 'want the same', undefined, RED), E('e7', 'Nobody waits', undefined, GREEN), E('f1', 'expect no', undefined, GREEN), E('f9', 'nobody waits', undefined, GREEN), E('c7', 'must look'), E('h4', 'Whatever you'), E('i1', 'in one transaction'), E('j1', 'So never', 'or for', RED), E('j1', 'or for', 'while you', RED), E('j9', 'split the'), E('k1', 'so a crashed', undefined, RED), E('k3', 'both run', undefined, RED), E('m1', 'and I check'), E('n2', 'a person pays', undefined, GREEN), E('d6', 'two transactions', undefined, RED, 1.6), E('i3', 'each waiting', undefined, RED, 2.2)],
  be: [E('a1', 'an open'), E('a6', 'four ways'), E('d1', 'in its own'), E('d9', 'So all'), E('e1', 'want the same', undefined, RED), E('e7', 'Nobody waits', undefined, GREEN), E('f1', 'expect no', undefined, GREEN), E('f9', 'nobody waits', undefined, GREEN), E('c7', 'must look'), E('h4', 'Whatever you'), E('a5', 'nothing told', undefined, RED), E('b3', 'Ben can still', undefined, GREEN), E('c1', 'no other write', undefined, RED), E('c6', 'had to wait'), E('e3', 'even for other', undefined, RED), E('f1', 'and detect'), E('f6', 'the application'), E('g2', 'your snapshot', 'the moment'), E('g2', 'the moment'), E('g3', 'must catch', 'and retry', RED), E('g3', 'With the old', undefined, RED, 2), E('i1', 'in the opposite'), E('i4', 'its changes', undefined, RED), E('i4', "it's Ben"), E('i6', 'so that many'), E('k3', 'both run', undefined, RED), E('d6', 'two transactions', undefined, RED, 1.6), E('i3', 'each waiting', undefined, RED, 2.2), E('k3', 'For the last', undefined, RED, 1.4), E('c3', 'the rows', undefined, SAND, 1)],
  ev: [E('c1', 'Atomic means'), E('f9', 'On a hot', 'Most buyers', RED), E('i1', 'Locks also'), E('j2', 'a reservation'), E('j2', 'two more'), E('m1', 'one row for'), E('a1', 'the last'), E('b1', 'covers one'), E('e1', 'that row', 'They change', RED), E('e6', 'the counter', 'so there', RED), E('k3', 'the check', undefined, GREEN, 2), E('n2', 'close the')],
  lo: [E('b4', 'So why', undefined, RED), E('e3', 'the small'), E('e3', 'If the pool'), E('e6', 'a table called'), E('h4', 'a safety'), E('k1', 'kept outside'), E('k1', 'an in-memory'), E('k3', 'until its', undefined, RED), E('a4', 'Two orders', undefined, RED, 2.5), E('b5', 'too late', undefined, RED, 1.2), E('d9', 'Two orders', undefined, RED, 2.2), E('e3', 'every other', undefined, RED, 3), E('h6', 'the second', undefined, GREEN), E('m2', 'safety net', undefined, GREEN)],
  e1: [E('a4', 'the lost'), E('c3', 'changes only'), E('c6', 'checks the row'), E('b2', 'makes her', undefined, GREEN), E('b2', 'throws them', undefined, RED), E('d1', 'the last ten'), E('d1', 'must read'), E('e6', 'a single'), E('g2', 'this row changed', undefined, RED), E('a2', 'one ticket'), E('a5', 'The row changed'), E('b3', 'last committed'), E('c5', 'on the new'), E('c5', 'Zero is', undefined, RED, 1.6), E('j3', 'The hold stays', undefined, GREEN), E('j6', 'free again', undefined, GREEN), E('m3', 'can block', undefined, RED)],
  ex: [E('c6', 'does this at'), E('f2', 'It goes'), E('c6', 'each statement'), E('f3', 'version five'), E('f5', "it's six", undefined, RED), E('j7', 'looks at', undefined, GREEN, 1.6), E('j5', 'has not', undefined, GREEN), E('m2', 'still valid', undefined, GREEN)],
  en: [E('j7', 'looks at', undefined, GREEN, 1.6), E('j5', 'has not', undefined, GREEN)],
  el: [E('b1', 'must wait'), E('d6', 'Pessimistic means'), E('j1', 'while you', undefined, RED), E('b5', 'The lock came', undefined, RED, 1.6), E('d8', 'while Ana'), E('f1', "don't lock", undefined, GREEN), E('i3', 'Neither', undefined, RED, 3), E('n2', 'keep every')],
  l3: [E('h4', "It's a"), E('h4', 'no two'), E('h4', 'the same value'), E('i3', 'Neither', undefined, RED, 3), E('m2', 'a unique', undefined, SAND, 1.6)],
};
/* lines of code to light: [line index, from, to, colour] */
type LH4 = [number, number, number, string];
const both: LH4[] = [[0, o('b4'), o('b4', 'So why', -0.2), SAND], [2, o('d8', 'every purchase'), o('d8', 'Say the', -0.3), SAND], [2, o('c1', 'the check'), o('c1', 'and the change', -0.1), SAND], [1, o('c1', 'and the change'), o('c1', 'in one', 0.3), SAND], [1, o('c2'), o('c2', 'where the', -0.3), SAND], [2, o('c2', 'where the'), o('c3', undefined, -0.4), SAND], [2, o('c3'), o('c4', undefined, -0.5), SAND], [2, o('d2', 'Select, for', 0.3), o('d3', undefined, -0.4), SAND], [2, o('e5', 'no wait'), o('e5', 'If the', -0.2), SAND], [2, o('e6'), o('e6', 'But the', -0.2), SAND], [2, o('f7', 'in every', -0.5), o('f9', undefined, -0.5), SAND]];
const A_HL: LH4[] = [...both, [2, o('f4', 'where the'), o('f4', 'One row'), SAND], [2, o('j5', 'where Ana'), o('j5', 'and the hold', -0.2), GREEN], [3, o('j5', 'and the hold'), o('j5', 'One row'), GREEN], [2, o('j8', 'changes zero'), o('j9', undefined, -0.3), RED], [3, o('m2', 'only if'), o('m2', 'and a unique', -0.2), GREEN]];
const B_HL: LH4[] = [[0, o('d8', 'a plain'), o('d8', "It doesn't", 0.3), RED], ...both, [1, o('b5', 'Then he'), o('b5', 'The lock came', -0.3), RED], [2, o('c5', "checks Ben's"), o('c5', 'Zero is', -0.2), SAND], [2, o('c5', 'Zero is'), o('c6', undefined, -0.4), RED], [1, o('d9', 'But it still'), o('d9', 'the page inserts', -0.3), RED], [2, o('f5', 'where the'), o('f5', 'But', -0.1), SAND], [2, o('f5', "it's six", -0.2), o('f6', undefined, -0.3), RED], [3, o('j4', 'not sold'), o('j4', 'and no', -0.1), SAND], [4, o('j4', 'and no'), o('j4', 'or a', -0.1), SAND], [5, o('j4', 'or a'), o('j4', 'Zero rows'), SAND], [5, o('j6', "Ben's condition"), o('j7', undefined, -0.4), GREEN]];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const go = (x: number, d = 0.6) => kf(t, [[x - d * 0.5, 0], [x + d * 0.5, 1]]);
  const wins = (l: Win[], d = 0.5) => Math.max(0, ...l.map(([x, y]) => (t > x - d && t < y + d ? go(x, d) * (1 - go(y, d)) : 0)));
  const flash = (l: LSig[], back: boolean, c?: string) => 0.8 * Math.max(0, ...l.map((s) => (!!s.back === back && (!c || s.c === c) && Math.abs(t - s.at) < 2 ? env(t, s.at + 0.3, s.at + 0.75, 0.25, 0.4) : 0)));
  const emph = (l: [number, number, string][]): Hot => l.map(([x, y, c]) => [env(t, x - 0.1, y), c]);
  /* a label that has just changed lights its box for a moment */
  const news = (s: Steps, c: (v: string) => string = () => SAND, h = 0.9): Hot => { let j = 0; s.forEach(([x], i) => { if (t >= x) j = i; }); return j === 0 ? [] : [[h * env(t, s[j][0], s[j][0] + 0.7), c(s[j][1])]]; };

  /* ── phases ── */
  const tab = go(T.tab, 0.9) * (1 - go(T.back, 0.9));
  const lockP = go(o('a6', 'what a'), 0.5), ordOut = go(o('a3', 'inserts her', -0.4), 0.7);
  const xP = wins(E_XW), nP = wins(E_NW), p1 = wins(L_1W), p2 = wins(L_2W), p3 = wins(L_3W), pool = wins([POOL], 0.6);
  const vA = wins(A_VW), vB = wins(B_VW);

  /* ── geometry ── */
  const CY = 575, LW = 480, MW = 440, HEAD = 100, RH = 62;
  const inA = k(o('a1'), 0.6), inB = k(o('a1', 'Ben'), 0.6), inE = k(o('a1', 'the last'), 0.6), stP = go(o('a1', 'a session'), 0.5);
  /* the code area follows the number of lines */
  const lines = (s: [number, Sql][]) => { let j = 0; for (let i = 0; i < s.length; i++) if (t >= s[i][0]) j = i; const n = (q: Sql) => (q.length ? Math.max(3, q.length) : 0);
    const now = n(s[j][1]), prev = j > 0 ? n(s[j - 1][1]) : now; return mix(prev, now, kf(t, [[s[j][0], 0], [s[j][0] + 0.45, 1]])); };
  const nA = lines(A_SQL), nB = lines(B_SQL);
  const codeH = (n: number) => (n < 3 ? (n / 3) * (3 * LH + 26) : n * LH + 26);
  const sH = (v: number, n: number) => HEAD + 56 * stP + RH * v + codeH(n);
  const AN: Obj = {x: mix(360, 960, tab), y: CY, w: LW * mix(0.7, 1, inA), h: sH(vA, nA) * mix(0.7, 1, inA), o: tab > 0.97 ? 0 : inA};
  const BN: Obj = {x: mix(1560, 960, tab), y: CY, w: LW * mix(0.7, 1, inB), h: sH(vB, nB) * mix(0.7, 1, inB), o: tab > 0.97 ? 0 : inB};
  const EH = HEAD + RH * (1 + lockP + xP + nP), LH2 = HEAD + 6 + RH * (p1 + p2 + p3) + 136 * pool, GAP = 90, TH = 50 + 104 * Math.max(1, TAB.reduce((v, q) => v + go(q.x - 0.1, 0.5), 0));
  const topY = CY - (EH + ordOut * (GAP + LH2)) / 2;
  const EV: Obj = {x: 960, y: mix(topY + EH / 2, CY, tab), w: mix(MW, 1600, tab) * mix(0.7, 1, inE), h: mix(EH, TH, tab) * mix(0.7, 1, inE), o: inE};
  [AN, BN].forEach((b) => { b.h = mix(b.h, Math.min(b.h, EV.h - 24), tab); });
  const lp = ordOut * (1 - tab);
  const LO: Obj = {x: 960, y: mix(EV.y, topY + EH + GAP + LH2 / 2, lp), w: MW - 8 * (1 - lp), h: Math.min(LH2, mix(EV.h - 10, LH2, lp)), o: lp > 0.03 ? 1 : 0};

  /* ── highlights ── */
  Object.assign(AN, max2([[flash(AE, true, SAND), SAND], [flash(AE, true, RED), RED], [flash(AL, true, SAND), SAND], ...news(A_ST, tone), ...emph(EMPH.an)]));
  Object.assign(BN, max2([[flash(BE, true, SAND), SAND], [flash(BE, true, RED), RED], [flash(BL, true, SAND), SAND], [flash(BL, true, RED), RED], ...news(B_ST, tone), ...emph(EMPH.be)]));
  Object.assign(EV, max2([[flash([...AE, ...BE], false), BLUE], ...news(E_NAME), ...emph(EMPH.ev)].map(([v, c]) => [(v as number) * (1 - tab), c]) as Hot));
  Object.assign(LO, max2([[flash([...AL, ...BL], false), BLUE], ...news(L_NAME), ...emph(EMPH.lo)]));
  const lockTone = (v: string) => (v === NL ? GREEN : SAND);
  const lockHot = (s: Steps, p: number): Hot => { const v = cur(t, s); return [[v.startsWith('Lock') || v.startsWith('Shared') ? 0.6 * p : 0, SAND], ...news(s, lockTone)]; };
  const bad = (l: Win[]) => Math.max(0, ...l.map(([x, y]) => env(t, x, y - 0.3)));
  const twoBad = bad([[o('a4'), o('a6')], [o('b5', 'too late'), o('c1')], [o('d9', 'Two orders'), o('e1')]]);

  /* ── wires ── */
  const FL = 90 * t, Lx = AN.x + LW / 2, Rx = BN.x - LW / 2, ml = 960 - MW / 2, mr = 960 + MW / 2;
  const off = kf(t, [[T.tab - 0.5, 1], [T.tab - 0.15, 0], [T.back + 0.6, 0], [T.back + 1, 1]]);
  const wE = kf(t, [[o('a1', 'an open', -0.1), 0], [o('a1', 'an open', 0.5), 1]]) * off, wL = kf(t, [[o('a3', 'inserts her', -0.25), 0], [o('a3', 'inserts her', 0), 1]]) * off;
  const from = (y: number, s: Obj, d: number) => Math.min(s.y + s.h / 2 - 40, Math.max(s.y - s.h / 2 + 40, y)) + d;

  const session = (isA: boolean) => { const S1 = isA ? A_ST : B_ST, N = isA ? A_NAME : B_NAME, V = isA ? A_VAL : B_VAL, Q = isA ? A_SQL : B_SQL, H = isA ? A_HL : B_HL, n = isA ? nA : nB, h = codeH(n);
    return <div style={{alignSelf: 'flex-start', marginTop: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k(o('a1', isA ? undefined : 'Ben', 0.15), 0.35)}}>
      <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 18}}><Flip s={36} steps={N.map(([x, v]) => [x, ICON[v]])} /><Roll size={38} steps={N} /></div>
      <div style={{height: 56 * stP, display: 'flex', alignItems: 'center', gap: 14, opacity: Math.max(0, (stP - 0.7) / 0.3)}}><Ring c={tone(cur(t, S1))} /><Roll size={28} steps={S1} color={G.g1} /></div>
      <Row p={isA ? vA : vB} h={RH} w={456} hot={news(V, (v) => (/old|taken/.test(v) ? RED : SAND))}>{isA ? <Flip s={26} steps={A_VI} /> : <AppWindow size={26} color={G.g2} strokeWidth={1.7} style={{flexShrink: 0}} />}<Roll size={28} steps={V} /></Row>
      {h > 8 && <div style={{height: h, overflow: 'hidden', opacity: Math.max(0, Math.min(1, (n - 2.6) / 0.4))}}><div style={{marginTop: 5, width: 456, height: h - 10, boxSizing: 'border-box', padding: '7px 12px 0', borderRadius: 4, border: `1.5px solid ${G.g4}`, background: G.g5, overflow: 'hidden'}}>
        {[0, 1, 2, 3, 4, 5].slice(0, Math.max(3, Math.ceil(n))).map((i) => <div key={i} style={{opacity: i < 3 ? 1 : Math.max(0, Math.min(1, (n - i - 0.6) / 0.4))}}><CodeLine steps={Q.map(([x, s]) => [x, s[i] ?? ''])} hot={H.filter((q) => q[0] === i).map(([, x, y, c]) => [env(t, x, y), c])} /></div>)}</div></div>}
    </div>; };
  const icon = (v: string) => { const c = {size: 25, strokeWidth: 1.8, color: G.g2, style: {flexShrink: 0}} as const;
    return v === NL || v === 'Lock is free' || v === 'Lock expired' ? <LockOpen {...c} color={G.g3} /> : v.startsWith('Lock') || v.startsWith('Shared') || v.startsWith('Held by server') || v.startsWith('Advisory') ? <Lock {...c} color={SAND} /> : v.startsWith('UNIQUE') || v.startsWith('Checks') ? <ShieldCheck {...c} /> : v.startsWith('tickets_left') ? <Hash {...c} /> : v.startsWith('version') ? <GitCompare {...c} /> : v.startsWith('Now') ? <Clock {...c} /> : /^Until|^held_until|^Expires/.test(v) ? <CalendarClock {...c} /> : v.startsWith('Held by') ? <Hand {...c} /> : /ms per|per second/.test(v) ? <Timer {...c} /> : /Committed|Repeatable/.test(v) ? <Layers {...c} /> : /^Hold exp|^No hold/.test(v) ? <Hand {...c} color={G.g3} /> : /Event 7, |, Ana$|Sold/.test(v) ? <User {...c} /> : v === 'Not sold' ? <Ban {...c} color={G.g3} /> : <Ticket {...c} />; };
  const R = (s: Steps, p: number, hot: Hot) => <Row p={p} h={RH} w={404} hot={hot}>{icon(cur(t, s))}<Roll size={27} steps={s} /></Row>;
  const head = (ic: [number, LucideIcon][], s: Steps) => <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 18}}><Flip s={36} steps={ic} /><Roll size={36} steps={s} /></div>;
  const col: React.CSSProperties = {alignSelf: 'flex-start', marginTop: 16, display: 'flex', flexDirection: 'column', alignItems: 'center'};
  const dimE = Math.max(env(t, o('e6', 'in a table'), o('f1', undefined, -0.6)), env(t, o('e3', 'the pool'), o('e5', undefined, -0.4)) * 0.6);
  const titleP = k(o('a4', "That's the"), 0.4);
  const full = POOL[0] + 0.6, tenB = o('e3', 'and ten'), freeAt = o('e5', undefined, -0.1);

  return (<AbsoluteFill>
    {/* wires */}
    <Line p0={[Lx, from(EV.y, AN, -8)]} p1={[ml, EV.y]} draw={wE} flow={FL} sigs={AE} />
    <Line p0={[Rx, from(EV.y, BN, -8)]} p1={[mr, EV.y]} draw={wE} flow={FL} sigs={BE} hold={HBE} />
    <Line p0={[Lx, from(LO.y, AN, 8)]} p1={[ml, LO.y]} draw={wL} flow={FL} sigs={AL} hold={HAL} />
    <Line p0={[Rx, from(LO.y, BN, 8)]} p1={[mr, LO.y]} draw={wL} flow={FL} sigs={BL} />

    {/* the two sessions: they slide under the middle box for the decision table */}
    {(AN.o ?? 0) > 0 && <Box s={AN} name="AN">{session(true)}</Box>}
    {(BN.o ?? 0) > 0 && <Box s={BN} name="BN">{session(false)}</Box>}

    {/* second table: slides out from under the row */}
    {(LO.o ?? 0) > 0 && <Box s={LO} name="LO"><div style={{...col, opacity: Math.max(0, (lp - 0.75) / 0.25)}}>
      {head(L_ICON, L_NAME)}
      {pool > 0.02 && <div style={{height: 136 * pool, opacity: Math.max(0, (pool - 0.7) / 0.3), overflow: 'hidden'}}><div style={{width: 404, display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center', paddingTop: 8}}>
        {Array.from({length: 10}, (_, i) => { const f = k(tenB + i * 0.12, 0.3) * (1 - k(freeAt + i * 0.1, 0.3)), open = k(full + i * 0.05, 0.3);
          return <div key={i} style={{width: 64, height: 52, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: open, border: `1.5px solid color-mix(in srgb, ${RED} ${Math.round(100 * f)}%, ${G.g4})`, background: `color-mix(in srgb, ${RED} ${Math.round(24 * f)}%, ${G.g5})`}}>{f > 0.5 ? <User size={26} color={G.g1} strokeWidth={1.8} /> : <Plug size={24} color={G.g3} strokeWidth={1.8} />}</div>; })}
      </div></div>}
      {R(L_1, p1, [[twoBad, RED], ...news(L_1)])}
      {R(L_2, p2, [[twoBad, RED], ...news(L_2)])}
      {R(L_3, p3, [...lockHot(L_3, p3), ...emph(EMPH.l3)])}
    </div></Box>}

    {/* the row, and later the decision table: the same box */}
    <Box s={EV} name="EV" dim={dimE}>
      {tab < 0.4 && <div style={{...col, opacity: k(o('a1', 'the last', 0.15), 0.35) * Math.max(0, 1 - tab * 3)}}>
        {head(E_ICON, E_NAME)}
        {R(E_1, 1, [...news(E_1), ...emph(EMPH.e1)])}
        {R(E_X, xP, [...news(E_X), ...emph(EMPH.ex)])}
        {R(E_N, nP, [...news(E_N), ...emph(EMPH.en)])}
        {R(E_L, lockP, [...lockHot(E_L, lockP), ...emph(EMPH.el)])}
      </div>}
      {tab > 0.6 && <div style={{display: 'flex', flexDirection: 'column', opacity: Math.max(0, (tab - 0.96) / 0.04)}}>
        {TAB.map((q, i) => { const on = env(t, q.x + (i === 0 ? 0.1 : -0.1), (TAB[i + 1]?.x ?? T.back) - 0.3), p = i === 0 ? 1 : go(q.x - 0.1, 0.5), br = on * (0.7 + 0.3 * Math.cos((2 * Math.PI * (t - q.x)) / 2.2));
          return p > 0.02 && <div key={i} style={{height: 104 * p, opacity: Math.max(0, (p - 0.8) / 0.2), overflow: 'hidden'}}><div style={{height: 92, margin: '6px 0', width: 1520, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', padding: '0 28px',
            border: `1.5px solid color-mix(in srgb, ${SAND} ${(100 * br).toFixed(1)}%, ${G.g4})`, background: `color-mix(in srgb, ${SAND} ${(16 * br).toFixed(2)}%, ${G.g5})`}}>
            <div style={{width: 540}}><Glyphs text={q.when} at={q.w - 0.1} size={30} color={G.g1} weight={500} step={0.015} /></div>
            <div style={{width: 540, display: 'flex', alignItems: 'center', gap: 18, opacity: k(q.nx - 0.1, 0.35)}}><q.I size={34} color={on > 0.4 ? SAND : G.g2} strokeWidth={1.8} /><Glyphs text={q.n} at={q.nx} size={34} /></div>
            <div style={{width: 380}}><Glyphs text={q.cost} at={q.cx} size={30} color={SAND} weight={500} step={0.015} /></div>
          </div></div>; })}
      </div>}
    </Box>

    {/* title */}
    <div style={{position: 'absolute', left: 0, width: W, top: 110, textAlign: 'center', opacity: titleP, transform: `translateY(${(1 - titleP) * 12}px)`, filter: `blur(${(1 - titleP) * 6}px)`}}>
      <Roll size={52} steps={TITLE} colorAt={[o('n1'), SAND]} /></div>
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Locking', 'Two buyers, one ticket, and four ways to stop the race');
