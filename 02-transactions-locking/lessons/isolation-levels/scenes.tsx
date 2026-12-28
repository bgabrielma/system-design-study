/**
 * Isolation levels (narrator am_michael), second version, 28 Dec 2026. One continuous scene in three columns:
 *   left session (Ana, later Ben's phone), the database in the middle, right session (Ben, a report, later Ben's laptop).
 *   What the reader sees → two versions of a row → snapshot per query or per transaction → how to set it → a report
 *   → names of the read problems → lost update → the error and the retry → one update → write skew → serializable
 *   → the database widens into the table of levels and how to choose → interview → summary.
 *   A code panel slides out from under the database when the command is said.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Ban, Calculator, Camera, Check, ClipboardList, CreditCard, Database, Eye, FileText, Hourglass, Laptop, Layers, ListOrdered, Lock, Mail, Pencil, Plus, RotateCw, Shield, Smartphone, SquareTerminal, Star, Ticket, Undo2, User, X as XIcon} from 'lucide-react';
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
/** time of a phrase, searched from the start of a script line */
const p = (id: string, phrase: string) => at(phrase, a[id] - 0.05);

/* ── local pieces ── */
type LSig = {at: number; d?: number; c: string; back?: boolean};
const Line: React.FC<{x0: number; x1: number; y: number; draw: number; sigs: LSig[]}> = ({x0, x1, y, draw, sigs}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number) => mix(x0, x1, f);
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={x0} y1={y} x2={P(draw)} y2={y} stroke={G.g4} strokeWidth={2} />
    {draw > 0.98 && <line x1={x0} y1={y} x2={x1} y2={y} stroke={G.g3} strokeWidth={3} strokeDasharray="22 38" strokeDashoffset={-80 * t} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.45;
      if (t < g.at || t > g.at + 2 * d + 0.3) return null;
      const h = ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= 0.999) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h];
      return <line key={i} x1={P(f0)} y1={y} x2={P(f1)} y2={y} stroke={g.c} strokeWidth={5} strokeLinecap="round" />;
    })}
  </svg>;
};
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={28} height={28} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
/** Sort by time and drop steps that repeat the label before them (a Roll would roll to the same text). */
const tidy = (s: Steps): Steps => [...s].sort((p, q) => p[0] - q[0]).filter((x, i, l) => i === 0 || x[1] !== l[i - 1][1]);
/** Held highlights breathe, so a lit object is never a still picture. */
const breathe = (t: number) => 0.84 + 0.16 * Math.cos(t * 2.8);
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
/** Framed row inside a box: grows with `p`, content only when it is almost open. */
const Row: React.FC<{p: number; h: number; w: number; hot: [number, string][]; dim?: number; gap?: number; children: React.ReactNode}> = ({p, h, w, hot, dim = 0, gap = 14, children}) => {
  const t = useT(); if (p < 0.02) return null; const x = max2(hot); x.hot *= breathe(t);
  return <div style={{height: h * p, opacity: Math.max(0, (p - 0.6) / 0.4) * (1 - 0.6 * dim), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', flexShrink: 0}}>
    <div style={{marginTop: 4, flexShrink: 0, width: w, height: h - 8, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}</div></div>;
};

/* ── what each session does ── */
type Kind = 'read' | 'calc' | 'write' | 'insert' | 'commit' | 'undo' | 'error' | 'stop' | 'retry' | 'snap' | 'ok' | 'wait' | 'mail' | 'pay' | 'lock' | 'turn';
/** on/off = when the row opens and closes; re = a later label; bad = marked red; more = lit again; quiet = no signal on the wire */
type St = {k: Kind; on: number; off: number; lab: string; re?: Steps; more?: Win[]; bad?: Win; quiet?: boolean};
const ICON: Record<Kind, any> = {read: Eye, calc: Calculator, write: Pencil, insert: Plus, commit: Check, undo: Undo2, error: XIcon, stop: Ban, retry: RotateCw, snap: Camera, ok: Check, wait: Hourglass, mail: Mail, pay: CreditCard, lock: Lock, turn: ListOrdered};
const TONE: Record<Kind, string> = {read: SAND, calc: SAND, write: BLUE, insert: BLUE, commit: GREEN, undo: RED, error: RED, stop: SAND, retry: SAND, snap: SAND, ok: GREEN, wait: SAND, mail: BLUE, pay: BLUE, lock: SAND, turn: GREEN};
const LEFT: St[] = [], RIGHT: St[] = [];
/** rows of one part: they close together, one after the other, at `off` */
const add = (l: St[], off: number, rows: [Kind, number, string, Partial<St>?][]) => rows.forEach(([k, on, lab, x], i) => l.push({k, on, off: off + i * 0.05, lab, ...x}));

/* key moments that several objects use */
const M = {
  w1: p('a4', 'has changed'), r1: p('a6', 'Ben gets') - 0.3,
  c5r: p('c5', 'Ben reads,'), c5c: p('c5', 'Ana commits'), c5r2: p('c5', 'Ben reads again'), c5z: p('c5', 'he gets zero'),
  c8r: p('c8', 'Ben reads,'), c8c: p('c8', 'Ana commits'), c8r2: p('c8', 'Ben reads again'), c8z: p('c8', 'still gets'),
  e2r: p('e2', 'The first one'), e2b: p('e2', 'Ana buys'), e2c: p('e2', 'and commits'), e3r: p('e3', 'The second query'), e3f: p('e3', "finds Ana's"), e3w: p('e3', 'one ticket left'),
  e4s: p('e4', 'Both queries'), e4a: p('e4', 'One ticket left'), e4b: p('e4', 'no orders'),
  f3: p('f3', 'Ben reading'), f5a: p('f5', 'Ben gets'), f5b: p('f5', 'and then zero'), f7a: p('f7', 'Ben looks'), f7n: p('f7', 'There are none'), f7o: p('f7', "Ana's order"), f7c: p('f7', 'is committed'), f7b: p('f7', 'He searches'), f7d: p('f7', 'now there is'),
  g3r: p('g3', 'Both get'), g3c: p('g3', 'Both calculate'), g4w: p('g4', 'Ana writes'), g4i: p('g4', 'saves her'), g4c: p('g4', 'and commits'), g4bw: p('g4', 'Ben writes'), g4bi: p('g4', 'saves his'), g4bc: at('and commits', p('g4', 'saves his')),
  h2r: p('h2', 'Both get'), h2w: p('h2', 'Ana writes'), h2c: p('h2', 'and commits'), h3w: p('h3', 'Ben tries'), h3s: p('h3', 'it stops him'), h3e: p('h3', 'with an error'), h4r: p('h4', 'rolled back'),
  h6r: p('h6', 'run the transaction'), h8r: p('h8', 'Ben reads'), h8s: p('h8', 'sold out'), h11a: p('h11', "Ana's update"), h11b: p('h11', "Ben's update"),
  i4a: p('i4', 'The phone counts'), i4b: p('i4', 'one more is'), i4c: p('i4', 'The laptop counts'), i4d: p('i4', 'Also allowed'), i5i: p('i5', 'Both save'), i5c: p('i5', 'both commit'), i5t: p('i5', 'has three'),
  j4c: p('j4', 'One of them'), j4e: p('j4', 'gets the error'), j5r: p('j5', 'runs again'), j5n: p('j5', 'counts two'), j5s: p('j5', 'it stops'), j6l: p('j6', 'If the laptop'), j6t: p('j6', 'can have three'),
  m2r: p('m2', 'both read'), m2w: p('m2', 'both write'), m3e: p('m3', 'gets an error'), m3r: p('m3', 'runs the whole'),
  n2s: p('n2', 'the snapshot'), n2c: p('n2', 'which conflicts'), n2e: p('n2', 'an error'),
  code1: p('d3', 'a normal begin'), code2: p('d5', 'begin, isolation'), code3: p('h6', 'has to catch'), code4: p('h10', 'one update'), code5: p('j3', 'begin, isolation'),
};
/* a, b: a change that is not committed, and two versions */
add(LEFT, a.c1, [['write', M.w1, 'Write: 0', {more: [[p('b1', 'Ana already'), p('b1', 'How can')]]}]]);
add(RIGHT, a.c1, [['read', p('a5', 'His transaction'), 'Read', {re: [[M.r1 + 0.3, 'Read: 1']], more: [[M.r1, a.a7 - 0.3], [p('b1', 'Ben still'), a.b2 - 0.3], [p('b6', 'Ben can'), p('b6', 'while Ana')]]}]]);
/* c: the snapshot */
add(RIGHT, a.c4 - 0.1, [['snap', p('c1', 'A snapshot is'), 'Snapshot', {more: [[p('c2', 'from a snapshot'), p('c2', 'Anything')]]}], ['read', p('c2', "Ben's query"), 'Query', {quiet: false}], ['snap', p('c3', 'several queries'), 'Snapshot?', {}], ['read', p('c3', 'several queries') + 0.4, 'Query']]);
add(LEFT, a.c7 - 0.1, [['write', M.c5c - 0.35, 'Write: 0'], ['commit', M.c5c + 0.35, 'Commit']]);
add(RIGHT, a.c7 - 0.1, [['snap', p('c4', 'a new snapshot'), 'Snapshot', {more: [[M.c5r - 0.2, M.c5r + 0.8]]}], ['read', p('c4', 'for each query'), 'Query 1', {re: [[M.c5r + 0.4, 'Read: 1']], more: [[M.c5r, M.c5r + 1.2], [p('c6', 'two queries'), a.c7 - 0.6]]}], ['snap', M.c5r2 - 0.2, 'New snapshot', {more: [[p('c6', 'the newest'), p('c6', 'But two')]]}], ['read', M.c5r2 + 0.4, 'Query 2', {re: [[M.c5z, 'Read: 0']], more: [[M.c5z, M.c5z + 1.4], [p('c6', 'two queries'), a.c7 - 0.6]]}]]);
add(LEFT, a.d1, [['write', M.c8c - 0.35, 'Write: 0'], ['commit', M.c8c + 0.35, 'Commit']]);
add(RIGHT, a.d1, [['snap', p('c7', 'one snapshot'), 'One snapshot', {more: [[p('c7', "It's taken"), a.c8 - 0.3], [M.c8z - 0.8, M.c8z + 0.8]]}], ['read', p('c7', 'the first query'), 'Query 1', {re: [[M.c8r + 0.4, 'Read: 1']], more: [[M.c8r, M.c8r + 1.2], [p('c9', 'all his'), p('c9', 'But the')]]}], ['read', M.c8r2, 'Query 2', {re: [[M.c8z, 'Read: 1']], more: [[M.c8z, M.c8z + 1.2], [p('c9', 'all his'), p('c9', 'But the')]]}]]);
/* d: the level */
add(RIGHT, a.d4, [['snap', p('d2', 'a snapshot'), 'Snapshot'], ['read', p('d2', 'each query'), 'Query 1'], ['snap', p('d2', 'is the level'), 'New snapshot'], ['read', p('d2', 'is the level') + 0.5, 'Query 2']]);
add(RIGHT, a.e1, [['snap', p('d4', 'one snapshot'), 'One snapshot', {more: [[p('d6', 'set it once'), p('d6', 'Not on')]]}], ['read', p('d4', 'the whole'), 'Query 1', {more: [[p('d6', 'on each'), a.e1 - 0.3]]}], ['read', p('d4', 'the whole') + 0.5, 'Query 2', {more: [[p('d6', 'on each') + 0.2, a.e1 - 0.3]]}]]);
/* e: the report */
add(LEFT, a.f1, [['write', M.e2b, 'Write: 0'], ['insert', M.e2b + 0.6, 'Insert order'], ['commit', M.e2c, 'Commit']]);
add(RIGHT, a.e4 - 0.1, [['read', p('e1', 'several queries'), 'Query 1', {re: [[M.e2r + 1.5, 'Tickets: 1']], bad: [M.e3w, a.e4], more: [[M.e2r, M.e2r + 2.2]]}], ['read', p('e1', 'must match'), 'Query 2', {re: [[M.e3f, 'Sold: 1']], bad: [M.e3w + 0.8, a.e4], more: [[M.e3r, M.e3f + 1.2]]}]]);
add(RIGHT, a.f1, [['snap', M.e4s, 'One snapshot'], ['read', M.e4s + 0.6, 'Query 1', {re: [[M.e4a, 'Tickets: 1']], more: [[M.e4a, a.f1 - 0.4]]}], ['read', M.e4s + 1.1, 'Query 2', {re: [[M.e4b, 'Sold: 0']], more: [[M.e4b, a.f1 - 0.4]]}]]);
/* f: names of the read problems */
add(LEFT, a.f4 - 0.1, [['write', p('f2', 'data that'), 'Write: 0']]);
add(RIGHT, a.f4 - 0.1, [['read', M.f3, 'Read: 0', {bad: [M.f3 + 0.3, a.f4], re: [[p('f3', 'it never'), 'Never']]}]]);
add(LEFT, a.f6 - 0.1, [['write', p('f4', 'and its value'), 'Write: 0'], ['commit', p('f4', 'has changed'), 'Commit']]);
add(RIGHT, a.f6 - 0.1, [['read', p('f4', 'the same row'), 'Read row 7', {re: [[M.f5a, 'Read: 1']], more: [[M.f5a, a.f6 - 0.5]]}], ['read', p('f4', 'twice'), 'Read row 7', {re: [[M.f5b, 'Read: 0']], more: [[M.f5b, a.f6 - 0.5]]}]]);
add(LEFT, a.f8 - 0.1, [['insert', M.f7o, 'Insert order'], ['commit', M.f7c + 0.2, 'Commit']]);
add(RIGHT, a.f8 - 0.1, [['read', p('f6', 'the same search'), 'Search', {re: [[M.f7n, 'Orders: none']], more: [[M.f7a, M.f7n + 1.2], [M.f7d, a.f8 - 0.5]]}], ['read', p('f6', 'twice'), 'Search', {re: [[M.f7d, 'Orders: Ana']], more: [[M.f7b, a.f8 - 0.5]]}]]);
add(RIGHT, a.f9 - 0.1, [['snap', p('f8', 'one snapshot'), 'One snapshot'], ['read', p('f8', 'the whole'), 'Query 1'], ['read', p('f8', 'the whole') + 0.5, 'Query 2']]);
add(RIGHT, a.g1, [['ok', p('f9', 'the dirty read'), 'No dirty read'], ['ok', p('f9', 'all three'), 'No non-repeatable'], ['ok', p('f9', 'all three') + 0.35, 'No phantom']]);
/* g: the lost update */
add(LEFT, a.h1, [['read', p('g2', 'Read how'), 'Read', {re: [[M.g3r, 'Read: 1']], more: [[M.g3r, M.g3c]]}], ['calc', p('g2', 'Subtract one'), 'Subtract 1', {re: [[M.g3c, 'Calculate: 0']], more: [[M.g3c, M.g3c + 1.2]]}], ['write', p('g2', 'Write the'), 'Write', {quiet: true, re: [[M.g4w, 'Write: 0']], more: [[M.g4w, M.g4w + 1], [p('g8', 'Both of'), p('g8', 'and zero')]]}], ['insert', M.g4i, 'Insert order', {more: [[a.g5, a.g6 - 0.3]]}], ['commit', M.g4c, 'Commit']]);
add(RIGHT, a.h1, [['read', p('g2', 'Read how') + 0.15, 'Read', {re: [[M.g3r + 0.1, 'Read: 1']], more: [[M.g3r, M.g3c]], bad: [p('g7', 'an old read'), a.g8 - 0.3]}], ['calc', p('g2', 'Subtract one') + 0.15, 'Subtract 1', {re: [[M.g3c + 0.1, 'Calculate: 0']], more: [[M.g3c, M.g3c + 1.2]]}], ['write', p('g2', 'Write the') + 0.15, 'Write', {quiet: true, re: [[M.g4bw, 'Write: 0']], more: [[M.g4bw, M.g4bw + 1], [p('g8', 'Both of'), p('g8', 'and zero')], [p('g9', 'When Ben'), p('g9', 'nobody')]]}], ['insert', M.g4bi, 'Insert order', {more: [[a.g5, a.g6 - 0.3]]}], ['commit', M.g4bc, 'Commit']]);
/* h: the same race at repeatable read, the retry, and the single update */
add(LEFT, M.code3 - 0.6, [['read', M.h2r, 'Read: 1']]); add(LEFT, a.h9, [['write', M.h2w, 'Write: 0', {more: [[p('h3', 'has changed'), M.h3s]]}]]); add(LEFT, M.code3 - 0.5, [['insert', M.h2w + 0.65, 'Insert order']]); add(LEFT, a.h9, [['commit', M.h2c, 'Commit', {more: [[p('h4', 'One ticket'), a.h5 - 0.3]]}]]);
add(RIGHT, M.h6r - 0.1, [['snap', M.h2r - 0.3, 'Snapshot', {quiet: true, more: [[p('h3', 'his snapshot'), M.h3s]]}], ['read', M.h2r + 0.15, 'Read: 1'], ['write', M.h3w, 'Write: 0', {bad: [M.h3s, M.h6r]}], ['error', M.h3e, 'Error', {re: [[p('h5', 'four, zero'), 'Error 40001']], more: [[p('h5', 'a serialization'), a.h6 - 0.3]]}]]);
add(RIGHT, a.h9, [['retry', M.h6r, 'New transaction', {more: [[a.h7, p('h7', 'from the')]]}], ['read', p('h7', 'the first read'), 'Read', {quiet: true, re: [[M.h8r + 0.3, 'Read: 0']], more: [[M.h8r, M.h8s]]}], ['stop', M.h8s, 'Sold out']]);
add(RIGHT, a.h10, [['retry', p('h9', 'Set a limit'), 'Limit: 3 tries'], ['pay', p('h9', 'payments'), 'Payment', {quiet: true, bad: [p('h9', 'outside'), a.h10]}], ['mail', p('h9', 'emails'), 'Email', {quiet: true, bad: [p('h9', 'outside') + 0.1, a.h10]}]]);
add(LEFT, a.i1, [['write', M.h11a, 'Update: 1 row'], ['insert', M.h11a + 0.7, 'Insert order'], ['commit', M.h11a + 1.3, 'Commit']]);
add(RIGHT, a.i1, [['write', M.h11b, 'Update: 0 rows', {quiet: false}], ['stop', p('h11', "it's sold"), 'Sold out']]);
/* i: write skew */
add(LEFT, a.j1, [['read', M.i4a, 'Count', {re: [[p('i4', 'One.'), 'Count: 1']], more: [[p('i7', 'read the same'), p('i7', 'and decide')]]}], ['ok', M.i4b, 'Allowed', {more: [[p('i7', 'and decide'), p('i7', 'Then they')]]}], ['insert', M.i5i, 'Insert order', {more: [[p('i6', 'Each one'), a.i7 - 0.3], [p('i7', 'different rows'), a.j1 - 0.5]]}], ['commit', M.i5c, 'Commit']]);
add(RIGHT, a.j1, [['read', M.i4c, 'Count', {re: [[p('i4', 'Also one'), 'Count: 1']], more: [[p('i7', 'read the same'), p('i7', 'and decide')]]}], ['ok', M.i4d, 'Allowed', {more: [[p('i7', 'and decide'), p('i7', 'Then they')]]}], ['insert', M.i5i + 0.2, 'Insert order', {more: [[p('i6', 'Each one'), a.i7 - 0.3], [p('i7', 'different rows'), a.j1 - 0.5]]}], ['commit', M.i5c + 0.2, 'Commit']]);
/* j: serializable */
add(LEFT, a.j4 - 0.1, [['turn', p('j2', 'one after'), 'Runs first']]);
add(RIGHT, a.j4 - 0.1, [['turn', p('j2', 'the other') + 0.2, 'Runs second']]);
add(LEFT, a.j6, [['read', a.j4 + 0.2, 'Count: 1'], ['insert', a.j4 + 1.2, 'Insert order'], ['commit', M.j4c + 0.5, 'Commit']]);
add(RIGHT, M.j5r - 0.2, [['read', a.j4 + 0.4, 'Count: 1'], ['insert', a.j4 + 1.5, 'Insert order', {bad: [M.j4e, M.j5r]}], ['error', M.j4e, 'Error 40001']]);
add(RIGHT, a.j6, [['retry', M.j5r, 'New transaction'], ['read', M.j5n, 'Count: 2'], ['stop', M.j5s, 'Stop', {more: [[p('j5', 'The rule'), a.j6 - 0.3]]}]]);
add(LEFT, a.k1, [['read', M.j6l, 'Count: 1'], ['insert', M.j6t - 0.6, 'Insert order'], ['commit', M.j6t, 'Commit']]);
add(RIGHT, a.k1, [['read', M.j6l + 0.5, 'Count: 1'], ['insert', M.j6t - 0.4, 'Insert order'], ['commit', M.j6t + 0.2, 'Commit']]);
/* m, n: interview and summary */
add(LEFT, a.m3, [['read', M.m2r, 'Read: 1'], ['write', M.m2w, 'Write: 0'], ['commit', M.m2w + 0.6, 'Commit']]);
add(RIGHT, a.m3, [['read', M.m2r + 0.15, 'Read: 1'], ['write', M.m2w + 0.9, 'Write: 0', {bad: [p('m2', 'a lost'), a.m3]}], ['commit', M.m2w + 1.4, 'Commit']]);
add(LEFT, a.m4, [['write', a.m3 + 0.3, 'Write: 0'], ['commit', a.m3 + 0.9, 'Commit']]);
add(RIGHT, a.m4, [['write', p('m3', 'the second one'), 'Write: 0', {bad: [M.m3e, a.m4]}], ['error', M.m3e, 'Error 40001'], ['retry', M.m3r, 'New transaction']]);
add(LEFT, a.m5, [['read', p('m4', 'several rows'), 'Count: 1'], ['insert', p('m4', 'I use'), 'Insert order'], ['commit', p('m4', 'I use') + 0.7, 'Commit']]);
add(RIGHT, a.m5, [['read', p('m4', 'several rows') + 0.2, 'Count: 1'], ['error', p('m4', 'serializable') + 0.4, 'Error 40001'], ['retry', p('m4', 'more retries'), 'New transaction']]);
add(LEFT, a.n1 + 0.2, [['write', p('m5', 'a single'), 'Update: 1 row']]);
add(RIGHT, a.n1 + 0.2, [['write', p('m5', 'a single') + 0.4, 'Update: 0 rows'], ['lock', p('m5', 'or a lock'), 'Or a lock']]);
add(LEFT, END + 9, [['write', p('n2', 'and which') - 0.2, 'Write: 0'], ['commit', M.n2c + 0.4, 'Commit']]);
add(RIGHT, END + 9, [['snap', M.n2s, 'Snapshot'], ['write', M.n2c + 0.6, 'Write: 0', {bad: [M.n2e - 0.1, END + 9]}], ['error', M.n2e, 'Error 40001']]);

const sigsOf = (l: St[]): LSig[] => l.flatMap((s): LSig[] => {
  const round = (x: number): LSig[] => [{at: x - 0.25, c: BLUE}, {at: x + 0.4, c: SAND, back: true}];
  if (s.quiet) return (s.re ?? []).flatMap(([x]) => (s.k === 'read' ? round(x - 0.35) : s.k === 'write' ? [{at: x - 0.05, c: BLUE}] : []));
  if (s.k === 'read') return [...round(s.on), ...(s.re ?? []).filter(([x]) => x > s.on + 1.4).flatMap(([x]) => round(x - 0.35))];
  if (s.k === 'write') return [{at: s.on - 0.05, c: BLUE}, ...(s.re ?? []).map(([x]): LSig => ({at: x - 0.05, c: BLUE}))];
  if (s.k === 'insert' || s.k === 'commit') return [{at: s.on - 0.05, c: BLUE}];
  if (s.k === 'undo') return [{at: s.on, c: RED}];
  if (s.k === 'error') return [{at: s.on - 0.35, c: RED, back: true}];
  return [];
});
/** background traffic: a question and its answer, only where the session has nothing else to say */
const fill = (l: LSig[], shift: number): LSig[] => { const busy = l.map((g) => g.at), r = [...l];
  for (let x = a.a3 + shift; x < END - 1.6; x += 1.9) if (!busy.some((b) => b > x - 0.9 && b < x + 1.3)) r.push({at: x, c: G.g2, d: 0.5}, {at: x + 0.65, c: G.g2, back: true, d: 0.5});
  return r; };
const L_SIG = fill(sigsOf(LEFT), 0), R_SIG = fill(sigsOf(RIGHT), 0.9);

/* ── the table of levels: first what each level does, then when to choose it ── */
const LEVELS = ['Read uncommitted', 'Read committed', 'Repeatable read', 'Serializable', 'One busy row'];
const TBL: Win = [a.k1 - 0.1, a.m1 - 0.2];
const LON = [p('k1', 'reed uncommitted') - 0.2, a.k1 + 0.6, a.k1 + 0.8, a.k1 + 1.0, a.l6];
const USE: Steps[] = [
  [[0, 'Dirty reads allowed'], [p('k2', 'it works like'), 'PostgreSQL: like read committed']],
  [[0, 'A snapshot for each query'], [p('k2b', 'prevents the dirty'), 'Prevents the dirty read'], [p('l2', 'Start with'), 'Start here: enough for most work']],
  [[0, 'One snapshot for the transaction'], [p('k2b', 'also prevents'), 'Also the other two, and lost update'], [p('k3', 'the default'), 'The default in MySQL'], [p('k4', 'snapshot isolation'), 'Also called snapshot isolation'], [a.l1, 'Also the other two, and lost update'], [p('l3', 'Do you only'), 'Only reads, and queries must match']],
  [[0, 'As if one ran after the other'], [p('k2b', 'prevents all'), 'All of that, and write skew'], [p('l4', 'Do you read'), 'Read several rows, decide, write']],
  [[0, 'A single update'], [p('l6', 'Or a lock'), 'A single update, or a lock']]];

/* ── the code panel ── */
type Code = {on: number; off: number; lines: string[]};
const CODES: Code[] = [
  {on: M.code1, off: M.code2 - 0.5, lines: ['BEGIN;']},
  {on: M.code2, off: a.e1 - 0.1, lines: ['BEGIN ISOLATION LEVEL REPEATABLE READ;']},
  {on: M.code3, off: a.h10 - 0.3, lines: ['for (let i = 1; ; i++) {', '  try { return await buyTicket(); }', "  catch (e) { if (e.code !== '40001' || i === 3) throw e; }", '}']},
  {on: M.code4, off: a.i1 - 0.1, lines: ['UPDATE events SET tickets_left = tickets_left - 1', 'WHERE id = 7 AND tickets_left > 0;']},
  {on: M.code5, off: a.j6 - 0.1, lines: ['BEGIN ISOLATION LEVEL SERIALIZABLE;']},
];
const CS = 28, CL = 42;
const statOf = (l: St[]): Steps => {
  const O = 'In a transaction', s: Steps = [[0, O]];
  l.forEach((r) => { if (r.k === 'commit') s.push([r.on + 0.3, 'Committed'], [r.off, O]); if (r.k === 'error') s.push([(r.on === M.h3e ? M.h4r : r.on) + 0.3, 'Rolled back'], [r.off, O]); if (r.k === 'retry') s.push([r.on + 0.1, O]); });
  return tidy(s);
};
const L_STAT = statOf(LEFT), R_STAT = statOf(RIGHT);

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: Win[]) => kf(t, f);
  const go = (x: number, d = 0.6) => X([[x - d * 0.5, 0], [x + d * 0.5, 1]]);
  const span = (x: number, y: number, d = 0.5) => X([[x, 0], [x + d, 1]]) * (1 - X([[y, 0], [y + d, 1]]));

  /* ── phases ── */
  const tb = X([[TBL[0], 0], [TBL[0] + 0.9, 1]]) * (1 - X([[TBL[1], 0], [TBL[1] + 0.9, 1]]));
  const shut = X([[TBL[0] - 0.2, 0], [TBL[0] + 0.35, 1]]) * (1 - X([[TBL[1] + 0.45, 0], [TBL[1] + 1.0, 1]]));     // rows that need the wide session
  const lvl = LON.map((x, i) => span(x, TBL[1] - 0.1 + i * 0.03));
  const chip = go(p('d2', 'reed committed') - 0.2, 0.5) * (1 - shut);

  /* ── code panel: it slides out from under the database, and the drawing moves up to make room ── */
  const cP = CODES.map((c) => span(c.on - 0.45, c.off, 0.55)), cq = Math.min(1, cP.reduce((s, v) => s + v, 0));
  const cw = (c: Code) => Math.max(...c.lines.map((l) => measure(l, CS, 600, MONO))) + 160, ch = (c: Code) => c.lines.length * CL + 56;
  const sum = cP.reduce((s, v) => s + v, 0) || 1;
  const CW2 = cP.reduce((s, v, i) => s + v * cw(CODES[i]), 0) / sum, CH2 = cP.reduce((s, v, i) => s + v * ch(CODES[i]), 0) / sum;
  const CY = mix(575, 490, cq);

  /* ── rows and sizes ── */
  const rp = (s: St) => X([[s.on - 0.2, 0], [s.on + 0.2, 1]]) * (1 - X([[s.off, 0], [s.off + 0.35, 1]]));
  const SH = 58, HEAD = 66, STAT = 48, CH = 62;
  const tall = (l: St[]) => HEAD + 40 + STAT * (1 - shut) + CH * chip + SH * l.reduce((s, r) => s + rp(r), 0);
  const inA = k(p('a1', 'One is'), 0.6), inB = k(p('a1', 'the other one'), 0.6);
  const LN: Obj = {x: mix(340, 215, tb), y: CY, w: mix(400, 190, tb) * mix(0.7, 1, inA), h: tall(LEFT) * mix(0.7, 1, inA), o: inA};
  const RN: Obj = {x: mix(1580, 1705, tb), y: CY, w: mix(400, 190, tb) * mix(0.7, 1, inB), h: tall(RIGHT) * mix(0.7, 1, inB), o: inB};
  const DH = 108, dRow = go(p('a3', 'One row') - 0.1, 0.5) * (1 - shut), ord = go(a.e2, 0.5) * (1 - shut);
  const ver = Math.max(span(M.w1 + 0.3, a.c1), span(M.c8c + 0.7, a.d1), span(M.e4s, a.f1), span(p('f2', 'data that') + 0.3, a.f4)) * (1 - shut);
  const inD = k(a.a1 + 0.05, 0.6);
  const DB: Obj = {x: 960, y: CY, w: mix(500, 1120, tb) * mix(0.7, 1, inD), h: (72 + 40 + DH * (dRow + ord + ver) + 84 * lvl.reduce((s, v) => s + v, 0)) * mix(0.7, 1, inD), o: inD};
  const CODE: Obj = {x: 960, y: mix(CY, 872 - Math.max(0, CH2 - 100) * 0.12, cq), w: mix(460, CW2 || 460, cq), h: mix(80, CH2 || 80, cq), o: cq > 0.02 ? 1 : 0};

  /* ── names over the sessions ── */
  const nameL: Steps = [[0, 'Writer'], [p('a4', 'Ana is'), 'Ana'], [p('i3', 'his phone') - 0.2, "Ben's phone"], [a.k1 + 0.2, 'Ana'], [a.m4 + 0.1, "Ben's phone"], [a.m5, 'Ana']];
  const nameR: Steps = [[0, 'Reader'], [p('a5', 'Ben opens') - 0.1, 'Ben'], [p('e1', 'several queries') - 0.2, 'Report'], [a.f1 + 0.2, 'Ben'], [p('i3', 'his laptop') - 0.2, "Ben's laptop"], [a.k1 + 0.2, 'Ben'], [a.m4 + 0.1, "Ben's laptop"], [a.m5, 'Ben']];

  /* ── values in the database ── */
  const Z = 'tickets_left = 0', O1 = 'tickets_left = 1', MAX = 'Max 2 per buyer';
  const EV = 'Event 7', DONE = 'Committed', RULE = 'Rule of the shop';
  const tick: Steps = tidy([[0, O1], [M.c5c + 0.7, Z], [a.c7, O1], [M.c8c + 0.7, Z], [a.d1, O1], [M.e2c + 0.4, Z], [a.f1, O1], [p('f4', 'has changed') + 0.4, Z], [a.f6, O1], [M.g4c + 0.4, Z], [a.h1, O1], [M.h2c + 0.4, Z], [a.h10, O1], [M.h11a + 1.6, Z], [p('i2', 'a rule'), MAX], [a.k1, O1], [M.m2w + 0.9, Z], [a.m3, O1], [a.m3 + 1.2, Z], [a.m4 + 0.1, MAX], [a.m5, O1], [p('m5', 'a single') + 0.4, Z], [a.n1 + 0.2, O1], [M.n2c + 0.8, Z]]);
  const tState: Steps = tidy([[0, EV], [p('b2', 'the old one'), 'Old version, committed'], [a.c1, EV], [p('c1', 'the committed data'), DONE], [a.c3, EV], [M.c5c + 0.7, DONE], [a.c7, EV], [M.c8c + 0.7, DONE], [a.d1, EV], [M.e2c + 0.4, DONE], [a.f1, EV], [p('f4', 'has changed') + 0.4, DONE], [a.f6, EV], [M.g4c + 0.4, DONE], [a.h1, EV], [M.h2c + 0.4, DONE], [a.h10, EV], [M.h11a + 1.6, DONE], [p('i2', 'a rule'), RULE], [a.k1, EV], [M.m2w + 0.9, DONE], [a.m3, EV], [a.m3 + 1.2, DONE], [a.m4 + 0.1, RULE], [a.m5, EV], [p('m5', 'a single') + 0.4, DONE], [a.n1 + 0.2, EV], [M.n2c + 0.8, DONE]]);
  const N0 = 'orders: none', OA = 'orders: Ana', OB = 'orders: Ana, Ben', B = "Ben's orders: ";
  const ordr: Steps = tidy([[0, N0], [M.e2c + 0.4, OA], [a.f1, N0], [M.f7c + 0.6, OA], [a.f8, N0], [M.g4c + 0.4, OA], [M.g4bc + 0.4, OB], [a.h1, N0], [M.h2c + 0.4, OA], [a.h10, N0], [M.h11a + 1.6, OA], [p('i2', 'a rule'), N0], [p('i2', 'Ben has'), B + 1], [M.i5c + 0.3, B + 2], [M.i5t - 0.1, B + 3], [a.j1, B + 1], [M.j4c + 0.9, B + 2], [a.j6, B + 1], [M.j6t + 0.3, B + 3], [a.k1, N0], [M.m2w + 0.9, OA], [M.m2w + 1.7, OB], [a.m3, N0], [a.m3 + 1.2, OA], [a.m4 + 0.1, B + 1], [p('m4', 'I use') + 1.0, B + 2], [a.m5, N0], [p('m5', 'a single') + 0.4, OA], [a.n1 + 0.2, N0], [M.n2c + 0.8, OA]]);
  const oState: Steps = tidy([[0, EV], [M.e2c + 0.4, DONE], [a.f1, EV], [M.f7c + 0.6, DONE], [a.f8, EV], [M.g4c + 0.4, DONE], [a.h1, EV], [M.h2c + 0.4, DONE], [a.h10, EV], [M.h11a + 1.6, DONE], [p('i2', 'a rule'), 'All events'], [a.k1, EV], [M.m2w + 0.9, DONE], [a.m3, EV], [a.m3 + 1.2, DONE], [a.m4 + 0.1, 'All events'], [a.m5, EV], [p('m5', 'a single') + 0.4, DONE], [a.n1 + 0.2, EV], [M.n2c + 0.8, DONE]]);
  const vLab: Steps = [[0, Z], [a.c2, O1], [M.e4s - 1, 'Before the purchase'], [a.f1 + 0.6, Z]], vState: Steps = [[0, 'Not committed'], [p('b2', "Ana's new"), 'New version, not committed'], [a.c2, "Old version, in Ben's snapshot"], [M.e4s - 1, "In the report's snapshot"], [a.f1 + 0.6, 'Not committed']];
  const stTone = (s: string) => (/ot committed/.test(s) ? SAND : /ommitted/.test(s) ? GREEN : G.g2);
  const tHot: [number, string][] = [[env(t, p('a3', 'One row'), a.a4 - 0.4), SAND], [env(t, p('b2', 'the old one') - 0.1, p('b2', "and Ana's")), SAND], [env(t, p('b3', 'the old version'), a.b4 - 0.4), SAND], [env(t, p('c1', 'the committed data'), a.c2 - 0.4), SAND], [env(t, M.c5c + 0.7, M.c5c + 1.7), GREEN], [env(t, M.c8c + 0.7, M.c8c + 1.7), GREEN], [env(t, M.e2c + 0.4, M.e2c + 1.4), GREEN], [env(t, p('f4', 'has changed') + 0.4, a.f5 - 0.3), GREEN], [env(t, M.g4c + 0.4, M.g4c + 1.2), GREEN], [env(t, a.g5, a.g6 - 0.3), RED], [env(t, p('g7', 'it replaced'), a.g8 - 0.3), RED], [env(t, p('g8', 'never below'), p('g8', "doesn't")), SAND], [env(t, M.h2c + 0.4, M.h2c + 1.2), GREEN], [env(t, p('h3', 'the same row'), M.h3s), SAND], [env(t, p('h4', 'One ticket'), a.h5 - 0.3), GREEN], [env(t, p('h10', 'the check'), p('h10', 'in one')), SAND], [env(t, M.h11a + 1.6, M.h11b + 0.6), GREEN], [env(t, p('i2', 'a rule'), p('i2', 'Ben has') - 0.2), SAND], [env(t, p('i7', 'they break') - 0.2, a.j1 - 0.3), RED], [env(t, p('j5', 'The rule'), a.j6 - 0.3), GREEN], [env(t, p('j6', 'touches this'), M.j6l - 0.2), SAND], [env(t, p('m2', 'a lost'), a.m3 - 0.3), RED], [env(t, M.n2c + 0.8, END), GREEN]];
  const oHot: [number, string][] = [[env(t, M.e3r, M.e3f), SAND], [env(t, M.e3f, a.e4 - 0.3), GREEN], [env(t, p('f6', 'the same search'), a.f7 - 0.4), SAND], [env(t, M.f7c + 0.6, a.f8 - 0.4), GREEN], [env(t, M.g4bc + 0.4, a.g6 - 0.3), RED], [env(t, p('h4', 'one order'), a.h5 - 0.3), GREEN], [env(t, p('i2', 'Ben has'), a.i3 - 0.3), SAND], [env(t, M.i4a, M.i4a + 1.2), SAND], [env(t, M.i4c, M.i4c + 1.2), SAND], [env(t, M.i5t - 0.1, a.i6 - 0.3), RED], [env(t, p('i6', 'Each one'), a.i7 - 0.3), SAND], [env(t, p('i7', 'they break') - 0.2, a.j1 - 0.3), RED], [env(t, M.j5n, M.j5n + 1.2), SAND], [env(t, p('j5', 'The rule'), a.j6 - 0.3), GREEN], [env(t, M.j6t + 0.3, a.k1 - 0.4), RED], [env(t, M.m2w + 1.7, a.m3 - 0.3), RED]];
  const vHot: [number, string][] = [[env(t, M.w1 + 0.5, a.a5 - 0.3), BLUE], [env(t, p('a6', "Ana's change"), a.a7 - 0.4), SAND], [env(t, p('a7', 'roll back'), a.b1 - 0.3), RED], [env(t, p('b1', 'wrote zero'), p('b1', 'How can')), BLUE], [env(t, p('b2', "Ana's new"), a.b3 - 0.4), BLUE], [env(t, p('b6', 'while Ana'), a.c1 - 0.3), BLUE], [env(t, M.c8r2, a.d1 - 0.3), SAND], [env(t, M.e4s + 0.2, a.f1 - 0.3), SAND], [env(t, M.f3, a.f4 - 0.3), RED]];
  const tDim = Math.max(env(t, a.f6, a.f8), 0), oDim = Math.max(env(t, a.f1 + 0.3, a.f6 - 0.2), 0);

  /* ── labels of the sessions ── */
  const RC = 'Read committed', RR = 'Repeatable read', SER = 'Serializable';
  const levB: Steps = [[0, RC], [p('d4', 'repeatable read'), RR], [a.e1 + 0.2, RC], [p('e4', 'repeatable read'), RR], [a.f1 + 0.2, RC], [p('f8', 'Repeatable read'), RR], [p('f9', 'reed committed') - 0.2, RC], [p('f9', 'Repeatable read'), RR], [a.g1 + 0.2, RC], [p('h1', 'repeatable read'), RR], [p('h10', 'a simpler'), RC], [p('i1', 'repeatable read'), RR], [p('j1', 'serializable'), SER]];
  const levE: Steps = [[TBL[1], RC], [p('m3', 'repeatable read'), RR], [p('m4', 'I use'), SER], [a.m5, RC], [p('n2', 'and which') - 0.4, RR]];
  const levL = tidy([...levB, ...levE]), levR = tidy([...levB, [p('j6', 'reed committed') - 0.3, RC], ...levE]);
  const levHot = (d: number, right: boolean): [number, string][] => [[env(t, p('d2', 'reed committed') + d, a.d3 + 1.2), SAND], [env(t, p('d4', 'repeatable read') + d, a.d5 - 0.3), SAND], [env(t, p('d5', 'repeatable read') + d, a.d6 - 0.3), SAND], [env(t, p('e4', 'repeatable read') + d, M.e4s), SAND], [env(t, p('f5', 'reed committed') + d, a.f6 - 0.3), RED], [env(t, p('f7', 'reed committed') + d, a.f8 - 0.3), RED], [env(t, p('f8', 'Repeatable read') + d, p('f8', 'because')), SAND], [env(t, p('f9', 'reed committed') + d, p('f9', 'Repeatable read') - 0.4), GREEN], [env(t, p('f9', 'Repeatable read') + d, a.g1 - 0.3), GREEN], [env(t, p('g9', 'reed committed') + d, p('g9', 'this can')), RED], [env(t, p('h1', 'repeatable read') + d, a.h2 - 0.3), SAND], [env(t, p('h11', 'the default') + d, a.i1 - 0.3), SAND], [env(t, p('i1', 'repeatable read') + d, a.i2 - 0.3), SAND], [env(t, p('j1', 'serializable') + d, a.j2 - 0.3), SAND], [env(t, p('j3', 'serializable') + d, a.j4 - 0.3), SAND], [env(t, p('j6', 'must use') + d, M.j6l), SAND], [right ? env(t, p('j6', 'reed committed'), a.k1 - 0.4) : 0, RED], [env(t, p('m2', 'the default') + d, M.m2r), SAND], [env(t, p('m3', 'repeatable read') + d, p('m3', 'the second one')), SAND], [env(t, p('m4', 'serializable') + d, p('m4', 'The cost')), SAND], [env(t, p('n2', 'isolation level') + d, M.n2s), SAND]];
  const tone = (s: string) => (s === 'Committed' ? GREEN : s === 'Rolled back' ? RED : SAND);
  const landed = (l: LSig[], back: boolean) => 0.6 * Math.max(0, ...l.filter((s) => !!s.back === back && s.c !== G.g2 && t > s.at && t < s.at + 1.5).map((s) => env(t, s.at + 0.3, s.at + 0.65)));
  const lift = (x: {hot: number; hc: string}) => ({...x, hot: x.hot * breathe(t)});
  Object.assign(LN, lift(max2([[landed(L_SIG, true), SAND], [env(t, p('a1', 'One is'), p('a1', 'while the')), BLUE], [env(t, p('a4', 'Ana is'), M.w1 - 0.2), SAND], [env(t, p('i3', 'his phone') - 0.1, p('i3', 'At the')), SAND], [env(t, p('g3', 'Ana and Ben'), M.g3r - 0.2), SAND]])));
  Object.assign(RN, lift(max2([[landed(R_SIG, true), SAND], [env(t, p('a1', 'the other one'), a.a2 - 0.3), SAND], [env(t, p('a2', 'the reader'), a.a3 - 0.5), SAND], [env(t, p('a5', 'Ben opens'), p('a5', 'His')), SAND], [env(t, p('i3', 'his laptop') - 0.1, p('i3', 'for a different')), SAND], [env(t, p('g3', 'Ana and Ben') + 0.1, M.g3r - 0.1), SAND], [env(t, M.h3s, a.h5 - 0.2), RED], [env(t, M.j4e, M.j5r - 0.2), RED], [env(t, M.m3e, M.m3r - 0.2), RED], [env(t, M.n2e, END), RED]])));
  Object.assign(DB, lift(max2([[Math.max(landed(L_SIG, false), landed(R_SIG, false)) * (1 - 0.7 * tb), BLUE], [env(t, a.a1 + 0.2, p('a1', 'One is')), SAND], [env(t, p('b5', "it's always"), a.b6 - 0.4), BLUE], [env(t, M.h3s - 0.2, a.h4 - 0.3), RED], [env(t, p('l5', 'to track'), a.l6 - 0.3), SAND]])));
  Object.assign(CODE, lift(max2([[env(t, M.code1, a.d4 - 0.3), SAND], [env(t, M.code2, a.d6 - 0.3), SAND], [env(t, M.code3, a.h7), SAND], [env(t, p('h9', 'Set a limit'), p('h9', 'And keep')), SAND], [env(t, M.code4, a.h11 - 0.3), SAND], [env(t, M.code5, a.j4 - 0.3), SAND]])));

  const session = (s: Obj, box: string, name: Steps, l: St[], stat: Steps, lev: Steps, right: boolean, born: number) => {
    const nm = cur(t, name), NI = /phone/i.test(nm) ? Smartphone : /laptop/i.test(nm) ? Laptop : nm === 'Report' ? FileText : nm === 'Writer' ? Pencil : nm === 'Reader' ? Eye : User;
    const RW = mix(348, 162, tb), sz = mix(28, 24, tb), ic = mix(24, 20, tb);
    return <Box s={s} name={box}><div style={{alignSelf: 'flex-start', marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: HEAD, display: 'flex', alignItems: 'center', gap: mix(18, 12, tb), opacity: k(born, 0.4)}}><NI size={mix(34, 26, tb)} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} /><Roll size={mix(38, 28, tb)} steps={name} /></div>
      {shut < 0.98 && <div style={{height: STAT * (1 - shut), overflow: 'hidden', opacity: Math.max(0, (0.3 - shut) / 0.3) * k(born, 0.4), display: 'flex', alignItems: 'center', gap: 14}}><Ring c={tone(cur(t, stat))} /><Roll size={28} steps={stat} color={G.g1} /></div>}
      <Row p={chip} h={CH} w={RW} hot={levHot(right ? 0.1 : 0, right)}><Shield size={24} color={SAND} strokeWidth={1.8} style={{flexShrink: 0}} /><Roll size={28} steps={lev} color={SAND} /></Row>
      {l.map((r, i) => {
        const q = rp(r); if (q < 0.02) return null;
        const bad = !!r.bad && t >= r.bad[0], c = bad ? RED : TONE[r.k];
        const I = bad && (r.k === 'write' || r.k === 'insert') ? XIcon : ICON[r.k];
        return <Row key={i} p={q} h={SH} w={RW} gap={mix(14, 8, tb)} hot={[[env(t, r.on - 0.1, r.on + 0.9), TONE[r.k]], [r.bad ? env(t, r.bad[0], r.bad[1]) : 0, RED], ...(r.more ?? []).map(([x0, x1]): [number, string] => [bad ? 0 : env(t, x0, x1), TONE[r.k]])]}>
          <I size={ic} color={c} strokeWidth={2} style={{flexShrink: 0}} /><Roll size={sz} steps={[[0, r.lab], ...(r.re ?? [])]} color={G.g1} /></Row>;
      })}
    </div></Box>; };

  const rowHot = (r: number): [number, string][] => [[env(t, LON[r] + 0.2, LON[r] + 1.2), SAND], [r === 0 ? env(t, p('k1', 'reed uncommitted'), a.k2b - 0.4) : 0, SAND], [r > 0 && r < 4 ? env(t, [0, p('k2b', 'reed committed'), p('k2b', 'Repeatable read'), p('k2b', 'Serializable')][r], [0, p('k2b', 'Repeatable read') - 0.3, p('k2b', 'Serializable') - 0.3, a.k3 - 0.4][r]) : 0, GREEN], [r === 2 ? env(t, p('k3', 'repeatable read'), p('k3', 'So check')) : 0, SAND], [r === 2 ? env(t, a.k4, a.l1 - 0.3) : 0, SAND], [r > 0 && r < 4 ? env(t, [0, a.l2, a.l3, a.l4][r], [0, a.l3, a.l4, a.l5][r] - 0.4) : 0, SAND], [r === 3 ? env(t, a.l5, p('l5', 'And the database')) : 0, RED], [r === 4 ? env(t, a.l6, TBL[1] - 0.3) : 0, SAND]];

  /* ── title ── */
  const title: Steps = [[0, 'What should the reader see?'], [p('a6', "because it isn't"), 'Only committed data'], [p('b2', 'two versions'), 'Two versions of the row'], [p('b4', 'multiversion'), 'MVCC: multiversion concurrency control'], [p('c1', 'A snapshot is'), 'Snapshot: committed data at one moment'], [p('c3', 'when is the'), 'When is the snapshot taken?'], [p('c4', 'a new snapshot'), '1. A new snapshot for each query'], [p('c7', 'one snapshot'), '2. One snapshot for the transaction'], [p('d1', 'the isolation level'), 'Isolation level'], [p('d2', 'reed committed'), 'Read committed: the default'], [p('d4', 'repeatable read'), 'Repeatable read: you ask for it'],
    [p('e1', 'several queries'), 'Several queries must match'], [p('e4', 'the same report'), 'Same report, one snapshot'], [p('f1', 'the names'), 'Three read problems'], [p('f2', 'the dirty read'), '1. Dirty read'], [p('f4', 'the non-repeatable'), '2. Non-repeatable read'], [p('f6', 'the phantom'), '3. Phantom read'], [p('f8', 'prevents both'), 'Repeatable read prevents both'], [p('f9', 'in Postgress'), 'Which level prevents what'], [p('g1', 'reads, and then'), 'Read, then write'], [p('g3', 'at the same time'), 'Two buyers, one ticket'], [p('g6', 'a race condition'), 'Race condition'], [p('g7', 'a lost update'), 'Lost update'], [p('h1', "Let's repeat"), 'The same race, at repeatable read'], [p('h5', 'a serialization'), 'Serialization failure: 40001'], [M.h6r, 'Run the whole transaction again'], [a.h9, 'Two rules for the retry'], [p('h10', 'one update'), 'Simpler for one row: one update'],
    [p('i1', "doesn't stop"), 'What repeatable read does not stop'], [p('i2', 'a rule'), 'A rule over several rows'], [p('i7', 'write skew'), 'Write skew'], [p('j1', 'serializable'), 'Serializable: the strictest level'], [p('j2', 'one after'), 'As if one ran after the other'], [a.j4, 'The same race, at serializable'], [a.j6, 'Every transaction must use it'], [a.k1 + 0.1, 'The four levels'], [p('k2b', 'which level'), 'Which level prevents what'], [p('k3', 'can be different'), 'Other databases can differ'], [p('k4', 'snapshot isolation'), 'Snapshot isolation'], [a.l1, 'Which one do you choose?'], [p('l5', 'it has a cost'), 'Serializable costs retries'], [a.l6, 'Which one do you choose?'], [a.m1, 'In an interview'], [a.n2, 'Isolation level']];
  const now = cur(t, title);
  const tCol = ['Race condition', 'Lost update', 'Write skew', 'Serialization failure: 40001', 'What repeatable read does not stop'].includes(now) ? RED : SAND;
  const tIn = k(p('a2', 'what should'), 0.4);

  /* ── wires ── */
  const wL = X([[p('a1', 'changing data') - 0.2, 0], [p('a1', 'changing data') + 0.3, 1]]), wR = X([[p('a1', 'is reading') - 0.1, 0], [p('a1', 'is reading') + 0.4, 1]]);
  const head: Steps = [[0, 'Database'], [p('a6', 'Postgress') - 0.1, 'PostgreSQL'], [p('k1', 'standard'), 'SQL standard: four levels'], [p('k2', 'in Postgress') - 0.1, 'PostgreSQL'], [p('k3', 'Other databases'), 'Other databases'], [a.k4, 'PostgreSQL'], [a.l1 + 0.2, 'PostgreSQL: how to choose'], [TBL[1] - 0.1, 'PostgreSQL']];
  const HeadI = cur(t, head).startsWith('SQL') ? ClipboardList : Database;

  return (<AbsoluteFill>
    <Line x0={LN.x + LN.w / 2} x1={DB.x - DB.w / 2} y={CY} draw={wL} sigs={L_SIG} />
    <Line x0={RN.x - RN.w / 2} x1={DB.x + DB.w / 2} y={CY} draw={wR} sigs={R_SIG} />

    {inA > 0.01 && session(LN, 'LEFT', nameL, LEFT, L_STAT, levL, false, p('a1', 'One is') + 0.15)}
    {inB > 0.01 && session(RN, 'RIGHT', nameR, RIGHT, R_STAT, levR, true, p('a1', 'the other one') + 0.15)}

    {/* the code panel slides out from under the database */}
    {(CODE.o ?? 0) > 0 && <Box s={CODE} name="CODE"><div style={{position: 'relative', width: '100%', height: '100%', opacity: Math.max(0, (cq - 0.75) / 0.25)}}>
      <div style={{position: 'absolute', left: 34, top: 0, bottom: 0, display: 'flex', alignItems: 'center'}}><SquareTerminal size={34} color={SAND} strokeWidth={1.7} /></div>
      {CODES.map((c, i) => (cP[i] < 0.02 ? null : <div key={i} style={{position: 'absolute', left: 100, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', opacity: Math.max(0, (cP[i] - 0.7) / 0.3)}}>
        {c.lines.map((l, j) => <div key={j} style={{height: CL, display: 'flex', alignItems: 'center'}}><Glyphs text={l} at={c.on + j * 0.25} size={CS} mono step={0.012} color={G.g1} /></div>)}</div>))}
    </div></Box>}

    {/* the database, and the table of levels it turns into */}
    {inD > 0.01 && <Box s={DB} name="DB"><div style={{alignSelf: 'flex-start', marginTop: 20, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 72, display: 'flex', alignItems: 'center', gap: 18}}><HeadI size={34} color={G.g1} strokeWidth={1.7} /><Roll size={38} steps={head} /></div>
      <Row p={dRow} h={DH} w={440} hot={tHot} dim={tDim}><Ticket size={30} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} /><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        <Roll size={32} steps={tick} /><Roll size={24} steps={tState} color={stTone(cur(t, tState))} /></div></Row>
      <Row p={ver} h={DH} w={440} hot={vHot}><Layers size={30} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} /><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        <Roll size={32} steps={vLab} /><Roll size={24} steps={vState} color={stTone(cur(t, vState))} /></div></Row>
      <Row p={ord} h={DH} w={440} hot={oHot} dim={oDim}><ClipboardList size={30} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} /><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14}}>
        <Roll size={32} steps={ordr} /><Roll size={24} steps={oState} color={stTone(cur(t, oState))} /></div></Row>
      {LEVELS.map((n, r) => lvl[r] < 0.02 ? null : <Row key={n} p={lvl[r]} h={84} w={1060} hot={rowHot(r)}><div style={{display: 'flex', alignItems: 'center', height: '100%'}}>
        <div style={{width: 380, display: 'flex', alignItems: 'center', gap: 14, justifyContent: 'center'}}>{r === 4 ? <Ticket size={24} color={SAND} strokeWidth={2} style={{flexShrink: 0}} /> : r === 1 ? <Star size={24} color={SAND} strokeWidth={2} style={{flexShrink: 0}} /> : <Shield size={24} color={G.g2} strokeWidth={1.8} style={{flexShrink: 0}} />}<Glyphs text={n} at={LON[r] + 0.2} size={30} /></div>
        <div style={{width: 660, display: 'flex', justifyContent: 'center'}}><Roll size={30} steps={USE[r]} color={G.g1} /></div>
      </div></Row>)}
    </div></Box>}

    {/* title */}
    {tIn > 0.01 && <div style={{position: 'absolute', left: 0, width: W, top: 124, textAlign: 'center', opacity: tIn, transform: `translateY(${(1 - tIn) * 12}px)`, filter: `blur(${(1 - tIn) * 6}px)`}}><Roll size={52} steps={title} color={tCol} /></div>}
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Isolation levels', 'What a transaction can see');
