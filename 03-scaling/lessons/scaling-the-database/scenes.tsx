/**
 * Scaling the database (narrator am_michael, ~16 min). One continuous scene, built from data.
 *   AP = who asks (API servers, Ana, the purchase). P = the database (primary, table, shard 1, decision table).
 *   R1-R4 = replicas. S2-S5 = the other shards. IX = index, pooler, cache, queue. BN = failover tool, worker, Ben, event page. CP = the three letters of CAP.
 *   Every box lives the whole video: it slides out from under another box and back, moves, and changes its label and its rows.
 *   One primary with replicas = one box above three equal copies (four of four parts). Shards = four boxes with one part each, and a small replica under each.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {SquareTerminal, AppWindow, ChartColumn, Mail, Ban, Box as BoxIcon, CalendarDays, Check, CircleHelp, Clock, Copy, Cpu, CreditCard, Database, Eye, FileText, Gauge, Hash, HardDrive, HeartPulse, Hourglass, Key, Layers, Cog, Inbox, Terminal, ListOrdered, LucideIcon, Network, Pencil, Plug, Scale, Server, ShoppingCart, Store, Table2, Ticket, TriangleAlert, User, Users, Zap} from 'lucide-react';
import {MONO, measure, D, makePoster, makeStage, Scene, useFontsReady, useT, W} from '../ds';
import {kf, BLUE, Box, ease, env, est, G, Glyphs, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
/** Second when `phrase` starts, searching from the start of a line (no phrase = the line itself). */
const o = (line: string, phrase?: string, dx = 0) => (phrase ? at(phrase, a[line] - 0.01) : a[line]) + dx;
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand, END = a.end;
type Steps = [number, string][];
type Win = [number, number];
type Hot = [number, string][];
type Id = 'AP' | 'P' | 'R1' | 'R2' | 'R3' | 'R4' | 'S2' | 'S3' | 'S4' | 'S5' | 'IX' | 'BN' | 'CP';
const st = <Q extends [number, ...any[]]>(l: Q[]): Q[] => [...l].sort((x, y) => x[0] - y[0]);
const c01 = (x: number) => Math.min(1, Math.max(0, x));
/** 0→1 that starts at x. */
const go = (t: number, x: number, d = 0.8) => ease(c01((t - x) / d));
const wins = (t: number, l: Win[], d = 0.5) => Math.max(0, ...l.map(([x, y]) => (t > x && t < y + d ? go(t, x, d) * (1 - go(t, y, d)) : 0)));
const cur = <V,>(t: number, s: [number, V][]): V => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
const track = (t: number, l: [number, number][], d = 0.9) => l.slice(1).reduce((v, [x, q]) => mix(v, q, go(t, x, d)), l[0][1]);
const max2 = (l: Hot) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };

/* ═════════ moments ═════════ */
const T = {
  copy: o('a4', 'With two'), copyOut: o('b1', undefined, -0.5), ix: o('b4', 'an index', -0.1), big: o('b6', 'And a bigger', -0.2),
  fan: o('c1'), rep: o('c2', 'A replica', -0.2), rowL: o('d1'), spare: o('d5', 'So have', -0.2), oneR: o('e1'),
  down: o('f1', 'When the', -0.3), tool: o('f2', 'You need', -0.2), split: o('f3', undefined, 0.2), alone: o('w1'), que: o('w4', 'a queue', -0.1), wkr: o('w4', 'A worker', -0.1), one: o('g1'), cells: o('g2', 'The table', -0.2),
  shard: o('g4'), srep: o('g5', 'So each', -0.2), key: o('h1'), four: o('j4', 'Go from', -0.2), cap: o('k1'), nosql: o('m1'), tab: o('n1'),
};

/* ═════════ geometry: [time, x, y, w] ═════════ */
const X4 = [390, 770, 1150, 1530], X5 = [320, 640, 960, 1280, 1600], SY = 545, RY = 835;
const POS: Record<Id, [number, number, number, number][]> = {
  AP: [[0, 430, 540, 360], [T.copy - 0.4, 330, 540, 340], [T.big, 430, 540, 360], [T.fan, 960, 880, 420], [T.rowL, 330, 540, 340], [T.down, 960, 840, 360], [T.split, 480, 840, 360], [T.alone, 285, 540, 310], [T.one, 370, 540, 340], [T.shard, 960, 250, 420], [T.cap, 480, 840, 360], [T.nosql, 960, 840, 400], [T.tab, 960, 580, 400]],
  P: [[0, 1430, 540, 420], [T.copy - 0.4, 960, 540, 380], [T.copyOut + 0.4, 1510, 540, 420], [T.big, 1430, 540, 520], [T.fan, 960, 255, 400], [T.rowL, 960, 540, 380], [T.down, 480, 420, 380], [T.alone, 1590, 540, 370], [T.one, 1190, 540, 900], [T.shard + 0.3, X4[0], SY, 330], [T.four, X5[0], SY, 260], [T.cap, 480, 420, 380], [T.nosql, 500, 420, 520], [T.tab, 960, 580, 1560]],
  R1: [[0, 1590, 540, 340], [T.copyOut + 1, 480, 575, 300], [T.rowL, 1590, 540, 340], [T.spare, 1590, 380, 340], [T.oneR, 1590, 540, 340], [T.down, 1440, 420, 380], [T.alone + 1, X4[0], RY, 270], [T.key + 1, 1440, 420, 380], [T.nosql, 1420, 420, 520]],
  R2: [[0, 960, 575, 300], [T.rowL + 1, 1590, 720, 340], [T.oneR + 1, X4[1], RY, 270]],
  R3: [[0, 1440, 575, 300], [T.rowL + 1, X4[2], RY, 270]],
  R4: [[0, X4[3], RY, 270]],
  S2: [[0, X4[1], SY, 330], [T.four, X5[1], SY, 260]], S3: [[0, X4[2], SY, 330], [T.four, X5[2], SY, 260]], S4: [[0, X4[3], SY, 330], [T.four, X5[3], SY, 260]], S5: [[0, X5[4], SY, 260]],
  IX: [[0, 905, 540, 360], [T.alone + 1, 715, 540, 320]],
  BN: [[0, 960, 420, 340], [T.split, 1440, 840, 360], [T.alone + 1, 1145, 540, 310], [T.shard, 1440, 840, 360]],
  CP: [[0, 960, 790, 400]],
};
const VIS: Partial<Record<Id, Win[]>> = {
  R1: [[T.copy, T.copyOut], [T.rep, T.alone], [T.srep, T.key], [T.cap + 0.7, T.tab]],
  R2: [[T.rep + 0.12, T.rowL], [T.spare, T.oneR], [T.srep + 0.1, T.key]], R3: [[T.rep + 0.24, T.rowL], [T.srep + 0.2, T.key]], R4: [[T.srep + 0.3, T.key]],
  S2: [[T.shard + 0.6, T.cap - 0.3]], S3: [[T.shard + 0.7, T.cap - 0.3]], S4: [[T.shard + 0.8, T.cap - 0.3]], S5: [[T.four, T.cap - 0.3]],
  IX: [[T.ix, T.big], [T.que, T.one - 0.4]], BN: [[T.tool, T.alone - 0.3], [T.wkr, T.one - 0.3], [o('k5', 'Ben asks', -1), T.nosql - 0.2]], CP: [[o('k1', 'three letters', -0.2), T.nosql - 0.2]],
};
const parent = (id: Id, t: number): Id => id === 'BN' ? (t > T.alone + 1 && t < T.shard ? 'P' : 'R1') : id === 'S5' && t < T.four + 3 ? 'S4' : id === 'R2' && t > T.srep - 1 ? 'S2' : id === 'R3' && t > T.srep - 1 ? 'S3' : id === 'R4' ? 'S4' : id === 'R2' && t > T.spare - 1 && t < T.oneR + 2 ? 'R1' : 'P';

/* ═════════ labels ═════════ */
const NAME: Record<Id, Steps> = {
  AP: st<[number, string]>([[0, 'Ana'], [o('a2', 'API servers', -0.1), 'API servers'], [o('b2'), 'Ana'], [o('q1'), 'Developer'], [o('q3'), 'Ana'], [o('q4', 'the date', -0.2), 'API servers'], [o('q6'), 'Ana'], [o('q7'), 'API servers'], [o('b6'), 'API servers'], [o('d1', 'Her purchase', -0.2), 'Ana'], [T.alone, 'API servers'], [o('w7'), 'Ana'], [o('w7', 'the waiting', -0.1), 'Waiting room'], [o('w8'), 'API servers'], [o('h4', "Ana's order", -0.2), 'Ana'], [o('h6'), 'API servers'], [o('i1', 'everybody', -0.1), 'Buyers'], [o('i4', 'a waiting', -0.1), 'Waiting room'], [o('j1'), 'Ana'], [o('j3'), 'API servers'], [T.cap, 'Ana'], [o('l1'), 'Ana'], [o('l4'), 'Purchase'], [T.nosql, 'Ticket shop']]),
  P: st<[number, string]>([[0, 'Ticket shop'], [o('a2', 'the same database', -0.1), 'PostgreSQL'], [o('b2', 'all the'), 'Table orders'], [o('b6'), 'PostgreSQL'], [o('c3', 'the primary', -0.1), 'Primary'], [T.split + 0.2, 'Old primary'], [T.alone, 'PostgreSQL'], [T.cells, 'Table orders'], [T.shard, 'Shard 1'], [T.cap, 'Primary'], [T.nosql, 'PostgreSQL'], [T.tab, 'PostgreSQL']]),
  R1: st<[number, string]>([[0, 'Copy'], [T.copyOut + 1.5, 'Replica'], [o('f1', 'it becomes', -0.1), 'New primary'], [T.alone + 1.5, 'Replica'], [T.nosql, 'NoSQL'], [o('m3', undefined, -0.1), 'DynamoDB'], [o('m4', 'fits a'), 'Key-value store']]),
  R2: [[0, 'Replica']], R3: [[0, 'Replica']], R4: [[0, 'Replica']],
  S2: [[0, 'Shard 2']], S3: [[0, 'Shard 3']], S4: [[0, 'Shard 4']], S5: [[0, 'Shard 5']],
  IX: st<[number, string]>([[0, 'Index'], [o('q3', 'An index', -0.1), 'Index: buyer, date'], [o('q7', 'an index', -0.1), 'Index: event'], [o('b6'), 'Index'], [o('b6', 'Smaller', -0.1), 'Pooler'], [o('b6', 'A cache', -0.1), 'Cache'], [T.alone, 'Queue']]),
  BN: st<[number, string]>([[0, 'Failover tool'], [T.split + 0.2, 'Ben'], [T.alone + 1.2, 'Worker'], [T.shard, 'Ben'], [o('l3', 'The event', -0.1), 'Event page']]),
  CP: [[0, 'CAP theorem']],
};
const ICON = (v: string): LucideIcon => ({Ana: User, Ben: User, Developer: Terminal, Queue: Inbox, Worker: Cog, 'Index: buyer, date': ListOrdered, 'Index: event': ListOrdered, Buyers: Users, 'API servers': Server, 'Waiting room': Hourglass, Purchase: CreditCard, 'Ticket shop': Store, 'Table orders': Table2, Copy, Index: ListOrdered, Pooler: Plug, Cache: Zap, 'Failover tool': HeartPulse, 'Event page': AppWindow, 'CAP theorem': Network, 'Key-value store': Key} as Record<string, LucideIcon>)[v] ?? Database;

/* ═════════ rows ═════════ */
const TWO = o('q3', 'buyer, then', -0.1), EVX = o('q7', 'on the event', -0.1);
type Row = {id: string; k?: 'bar' | 'parts' | 'count' | 'cells' | 'space' | 'line'; s?: Steps; w: Win[]};
/* four shards, one generic row each for "what is here" and "a detail" */
const G1 = (i: number): Steps => { const m = (x: number, l: string[]): [number, string] => [x, l[i]]; return st<[number, string]>([
  m(0, ['September', 'October', 'November', 'December']), m(o('h4'), ["Ben's order", 'Event 7', 'Event 9', "Ana's order"]), m(o('h5'), ['Event 3', 'Event 7', 'Event 9', 'Event 12']),
  m(o('h6', 'events 1', -0.1), ['1 to 1,000', '1,001 to 2,000', '2,001 to 3,000', '3,001 to 4,000']), m(o('h7', 'That spreads', -0.1), ['3, 104, 160', '7, 118, 131', '9, 102, 155', '12, 140, 187']),
  m(o('i1'), ['Event 3', 'Event 7', 'Event 9', 'Event 12']), m(o('i3', 'the event,', -0.1), ['Event 7, A', 'Event 7, B', 'Event 7, C', 'Event 7, D']), m(o('i4', undefined, -0.1), ['Event 3', 'Event 7', 'Event 9', 'Event 12']), m(o('j1'), ['Event 2', 'Event 7', 'Event 9', 'Event 12'])]); };
const G2 = (i: number): [Steps, Win[]] => [st<[number, string]>([[0, ['Its orders', "Ana's order", 'Its orders', 'Its orders'][i]], [o('i2'), 'Only event 7'], [o('i2', 'that hot row'), 'Hot row'], [o('i3', 'to count', -0.2), ['12 left', '8 left', '0 left', '5 left'][i]], [o('j1'), ["Ana's order", "Ana's order", "Ana's order", 'No order'][i]], [o('j2'), "Ana's order"], [o('j3'), 'Seat 12, once'], [o('j3', 'But an order', -0.1), 'Order 500']]),
  st<Win>([[o('h5', 'and all'), o('h6', undefined, -0.3)], [o('i3', 'to count', -0.1), o('i4', undefined, -0.2)], [o('j1', 'so they', -0.2), o('j2', undefined, -0.3)],
    ...(i === 1 ? [[o('i2', 'a shard of'), o('i3', undefined, -0.3)] as Win, [o('j3', 'One order'), o('j3', 'But an order', -0.4)] as Win] : []), ...(i === 1 || i === 2 ? [[o('j2', 'on two', -0.2), o('j3', undefined, -0.3)] as Win] : []), ...(i === 0 || i === 2 ? [[o('j3', 'Two shards', -0.2), o('j4', undefined, -0.4)] as Win] : [])])];
const PARTS: Win[] = [[o('c2', 'with a copy', -0.2), T.rowL - 0.3]], OWN: Win = [o('g4', 'with its', -0.2), o('h2', undefined, 0.3)], CHIP: Win = [o('j4', 'The simple', -0.3), T.cap - 0.8];
const LOADW: Win[] = [[o('g4', 'each one does', -0.2), T.srep - 0.7], [o('h3', 'Every new', -0.3), o('h4', undefined, -0.3)], [o('h6', 'But new', -0.3), o('h7', undefined, -0.2)], [o('h7', 'That spreads', -0.2), o('i3', 'to count', -0.4)], [o('i4'), o('j1', undefined, -0.3)]];
const shardRows = (i: number): Row[] => { const [s, w] = G2(i); return [{id: 'g1', s: G1(i), w: [[o('h3', 'the month', -0.2), o('j4', undefined, -0.3)]]}, {id: 'g2', s, w}, {id: 'load', k: 'bar', w: LOADW}, {id: 'chips', k: 'space', w: [CHIP]}]; };
const parts: Row = {id: 'parts', k: 'parts', w: [...PARTS, OWN]};
const wr = (from: number): Row => ({id: 'wps', s: [[0, '1,000 writes/s']], w: [[from, T.rowL - 0.3]]});
const OD = "Ana's order";
const PO: Win[] = st<Win>([[o('d2', 'on its own', -0.2), o('d4', undefined, -0.1)], [o('d4', 'waits until', 0.3), o('d5', undefined, -0.1)], [o('d5', 'every commit', 0.2), o('d5', 'So have', -0.2)], [o('d5', 'to take', -0.2), o('e2', undefined, -0.2)], [o('e2', 'and the primary', 0.2), T.down - 0.2]]);
const ROWS: Record<Id, Row[]> = {
  AP: [
    {id: 'rate', s: [[0, '5,000 requests/s']], w: [[o('a1', 'five thousand', -0.1), o('b1')]]},
    ...['Server A', 'Server B', 'Server C'].map((v, i): Row => ({id: v, s: [[0, v]], w: [[o('a2', 'API servers', 0.2 + i * 0.1), o('b1')]]})),
    {id: 'wr', s: [[0, 'Write']], w: [[o('c3', 'Every write', -0.2), T.rowL - 0.3]]}, {id: 'rd', s: [[0, 'Read']], w: [[o('c1', 'most of', -0.2), T.rowL - 0.3]]},
    {id: 'st', s: st<[number, string]>([[0, 'Where are mine?'], [o('b5', 'every new', -0.1), 'New order'], [o('q1', 'Put the'), 'EXPLAIN the query'], [o('q2', 'A sequential', -0.1), 'Sequential scan'], [o('q2', 'An index scan', -0.1), 'Index scan'], [o('q2', 'So a'), 'Sequential scan'], [o('q3', undefined, 0.2), 'December orders?'], [o('q4', 'a query', -0.1), 'All my orders?'], [o('q4', 'the date', -0.1), 'All of December?'], [o('q5', 'it will'), 'Sequential scan'], [o('q6', undefined, 0.2), 'December orders?'], [o('q7', undefined, 0.2), 'Orders of event 7?'], [o('q7', 'the sequential'), 'Sequential scan'], [o('d1', 'Her purchase'), 'Buys a ticket'], [o('d2', 'By default'), 'Commit sent'], [o('d2', 'and confirms'), 'Confirmed'], [o('d4'), 'Commit sent'], [o('d4', 'waits until', -0.1), 'Waiting'], [o('d4', 'Then one', -0.2), 'Confirmed'], [o('d5', 'every commit', -0.1), 'Waiting'], [o('d5', 'to take', 0.6), 'Confirmed'],
      [o('e2'), 'Buys a ticket'], [o('e2', 'and the primary', 0.5), 'Confirmed'], [o('e2', 'her orders', -0.2), 'Opens her orders'], [o('e2', "isn't there"), 'No order'], [o('e2', 'and she buys'), 'Buys again'], [o('e4'), 'Opens her orders'], [o('e4', 'your next', 0.3), 'Order is there'], [o('e5'), 'Opens her orders'], [o('e5', 'to the primary', 0.7), 'Order is there'], [o('e8'), 'Buys a ticket'],
      [T.down, "Can't buy"], [o('f1', 'and accepts', 0.4), 'Can buy'], [o('f2', 'nobody'), "Can't buy"], [T.split + 0.2, 'Buys a ticket'], [o('f3', 'the last ticket'), 'Got the last one'], [T.alone, 'Page views'], [o('w4', 'received', -0.1), 'Received'], [o('w5'), 'Page views'], [o('w5', 'After the'), 'Fewer page views'], [o('w5', 'But if'), 'Page views'], [o('w6', 'the word'), 'Received'], [o('w7', undefined, 0.1), 'Buys a ticket'], [o('w7', 'buyers wait'), 'A few at a time'], [o('w8', undefined, 0.1), 'Page views'], [T.shard - 0.3, 'Writes'],
      [T.key, 'Which shard?'], [o('h3', 'the month'), 'Key: month'], [o('h4', 'the buyer'), 'Key: buyer'], [o('h5', 'the event', -0.1), 'Key: event ID'], [o('h6', 'ranges'), 'Ranges of IDs'], [o('h7', 'a hash'), 'Hash of the ID'], [o('h7', 'a query for', -0.2), 'Events 100 to 200?'], [o('i1', 'everybody'), 'All want event 7'], [o('i3', 'a finer', -0.1), 'Event + section'], [o('i3', 'to count'), 'Tickets left?'], [o('i4'), 'All want event 7'], [o('i4', 'lets the'), 'A few at a time'],
      [o('j1'), 'All my orders?'], [o('j2', 'transactions', -0.1), 'One purchase'], [o('j2', 'two-phase', -0.1), 'Two-phase commit'], [o('j2', 'or a saga'), 'Or a saga'], [o('j3', 'unique', -0.1), 'Unique rules'], [o('j4', 'The simple'), 'Hash, divided by 4'], [T.four + 0.2, 'Hash, divided by 5'], [T.four + 2.4, 'Moved: 16 of 20'], [o('j5'), 'Parts of the hash'], [o('j5', 'and all the'), 'Moved: 4 of 20'],
      [T.cap + 0.2, 'Buys the last one'], [o('l4', 'or it fails', -0.1), 'Or an error'], [o('l4', 'An error', 0.8), 'Never sold twice'], [T.nosql, 'New questions'], [o('m3', 'by key', -0.1), 'Known questions'], [o('m4'), 'Uses both']]),
      w: st<Win>([[o('b2', 'all the', -0.2), o('b6', undefined, -0.2)], [o('d1', 'Her purchase', 0.2), T.alone - 0.2], [T.alone + 0.4, T.one - 0.3], [T.shard + 0.3, T.cap - 0.2], [o('k5', 'Ana buys', -0.2), o('k7', undefined, 0.5)], [o('l4', 'or it fails', -0.2), T.nosql - 0.2], [o('m2', 'answers', -0.2), T.tab - 0.3]])},
  ],
  P: [
    {id: 'load', k: 'bar', w: [[o('a2', 'Now the', -0.2), T.copy - 0.4], [T.big, T.fan], [T.alone + 0.9, T.one - 0.2], [T.one + 0.9, T.shard - 0.2]]},
    {id: 'val', s: st<[number, string]>([[0, 'tickets_left = 0'], [o('e8'), 'tickets_left = 1'], [o('f3', 'and each'), 'Sells the last one'], [T.cap, 'tickets_left = 1'], [o('k5', 'zero left', -0.1), 'tickets_left = 0'], [o('l2', 'And while', 0.2), 'tickets_left = 1'], [o('l2', 'The choice', 0.3), 'tickets_left = 0'], [T.nosql, 'New questions: yes']]), w: st<Win>([[T.copy, T.copyOut - 0.1], [o('e8'), T.down - 0.2], [o('f3', 'and each', -0.2), T.alone - 0.2], [o('k2', 'every read', -0.2), T.nosql - 0.3], [o('m2', 'answers', 0.3), o('m4', undefined, -0.1)]])},
    ...['Ana, event 2', 'Ben, event 7', 'Ana, event 5', 'Carla, event 3', 'Dan, event 7', 'Ana, event 7'].map((v, i): Row => ({id: 'r' + i, s: [[0, v]], w: [[o('b2', 'all the', 0.1 + i * 0.08), o('b6', undefined, -0.3)]]})),
    {id: 'new', s: [[0, 'Eve, event 7']], w: [[o('b5', 'every new', 0.3), o('b6', undefined, -0.3)]]},
    {id: 'cnt2', s: st<[number, string]>([[0, 'Reads 10,000,000 rows'], [o('q2', 'An index scan', 0.6), 'Reads 3 rows'], [o('q2', 'So a'), 'Reads 10,000,000 rows'], [o('q3', undefined, 0.1), 'Reads 2 rows'], [o('q4', 'a query', 0.3), 'Reads 3 rows'], [o('q5', 'the whole'), 'Reads 10,000,000 rows'], [o('q6', undefined, 0.3), 'Reads 2 rows'], [o('q7', 'half of all', -0.1), 'Reads half the rows'], [o('q7', 'the sequential'), 'Reads the whole table']]), w: [[o('q2', 'reads all', -0.2), o('q3', undefined, -0.2)], [o('q3', 'next to', -0.2), o('q4', undefined, -0.2)], [o('q4', 'helps a', 0.2), o('q4', 'But with', -0.2)], [o('q5', 'the whole', -0.2), o('q6', undefined, -0.2)], [o('q7', 'To fetch', -0.2), o('b6', undefined, -0.3)]]},
    ...['Index: buyer, date', 'Index: event', 'Unused index'].map((v, i): Row => ({id: 'px' + i, s: [[0, v]], w: [[o('w2', 'every index', -0.2 + i * 0.12), i === 2 ? o('w2', 'no query', 0.6) : o('w3', undefined, -0.1 + i * 0.1)]]})),
    {id: 'cm', s: [[0, '1,000 commits'], [o('w3', 'only one', -0.1), '1 commit']], w: [[o('w3', 'are one', -0.2), T.que - 0.1]]},
    {id: 'cnt', k: 'count', w: [[o('b3', 'reads the', -0.2), o('b5')]]},
    parts, wr(o('c5', 'one thousand', -0.2)),
    {id: 'ord', s: st<[number, string]>([[0, OD + ', saved'], [T.nosql, 'Purchases']]), w: [...PO, [o('m4', 'purchases', -0.1), T.tab - 0.3]]},
    {id: 'dn', s: st<[number, string]>([[0, 'Down'], [T.split, 'Cut off, not down'], [o('f3', 'and still', -0.1), 'Accepts writes'], [o('f4', 'has stopped', -0.3), 'Stopped']]), w: [[o('d3', 'if the primary'), o('d4', undefined, -0.1)], [T.down + 0.3, T.alone - 0.2]]},
    {id: 'cells', k: 'cells', w: [[T.cells + 0.3, T.shard - 0.3]]},
    {id: 'tx', s: [[0, 'One transaction']], w: [[o('m2', 'And one', -0.1), o('m4', undefined, -0.1)]]},
    ...shardRows(0),
  ],
  R1: [
    {id: 'val', s: st<[number, string]>([[0, 'tickets_left = 1'], [o('f3', 'and each'), 'Sells the last one'], [T.cap, 'tickets_left = 1'], [T.nosql, 'Data by key']]), w: st<Win>([[T.copy + 0.3, T.copyOut], [o('f3', 'and each', -0.1), T.alone - 0.2], [o('k2', 'every read', -0.1), T.nosql - 0.3], [o('m3', 'by key', -0.1), o('m4', 'Data', -0.2)]])},
    parts, wr(o('c5', 'Add three', -0.2)),
    {id: 'ord', s: st<[number, string]>([[0, OD + ', saved'], [o('d3', 'a replica', -0.1), 'Order is missing'], [o('d4'), OD + ', saved'], [o('d5', 'if that', -0.1), 'Down'], [T.oneR, 'Not there yet'], [o('e1', 'under a', 0.3), OD + ', saved'], [o('e1', "can't keep", -0.1), 'Not there yet'], [o('e4', 'Other people', -0.2), OD + ', later'], [o('e5'), 'Not there yet']]),
      w: st<Win>([[o('d2', 'a moment', 0.2), o('d3', undefined, -0.2)], [o('d3', 'a replica', 0.2), o('d4', undefined, -0.1)], [o('d4', 'on its disk', -0.3), o('d5', undefined, -0.1)], [o('d5', 'if that', -0.1), T.oneR - 0.2], [o('e1', "there's a delay", -0.1), o('e2', undefined, -0.3)], [o('e2', "isn't there", -0.3), o('e8', undefined, 0.2)]])},
    {id: 'ans', s: st<[number, string]>([[0, 'Accepts writes'], [T.cap, 'Answers: 1'], [o('k6', 'Or it', -0.1), 'Refuses to answer'], [o('l3'), 'Answers: 1'], [T.nosql, 'New questions: hard'], [o('m3', 'And one key'), 'Hot key'], [o('m4'), 'Sessions']]), w: st<Win>([[o('f1', 'and accepts', -0.1), T.alone - 0.2], [o('k6', 'The replica', -0.1), o('l1')], [o('l3', 'may show', -0.2), T.nosql - 0.3], [o('m3', 'Others can', -0.2), o('m4', undefined, -0.1)], [o('m4', 'like a', -0.2), T.tab - 0.3]])},
  ],
  R2: [parts, wr(o('c5', 'Add three', -0.1)), {id: 'ord', s: [[0, 'Takes its place']], w: [[o('d5', 'to take', -0.2), T.oneR - 0.2]]}], R3: [parts, wr(o('c5', 'Add three'))], R4: [parts],
  S2: [parts, ...shardRows(1)], S3: [parts, ...shardRows(2)], S4: [parts, ...shardRows(3)], S5: [{id: 'chips', k: 'space', w: [CHIP]}],
  IX: [...[['Ana: 3 orders', 'Ana, Nov 28', 'Event 2, Ana'], ['Ben: 1 order', 'Ana, Dec 5', 'Event 3, Carla'], ['Carla: 1 order', 'Ana, Dec 12', 'Event 5, Ana'], ['Dan: 1 order', 'Ben, Nov 30', 'Event 7, Ana'], ['', 'Carla, Dec 3', 'Event 7, Ben'], ['', 'Dan, Nov 29', 'Event 7, Dan'], ['Eve: 1 order', 'Eve, Dec 14', 'Event 7, Eve']]
    .map((v, i): Row => ({id: 'i' + i, s: [[0, v[0] || v[1]], [TWO + i * 0.08, v[1]], [EVX + i * 0.08, v[2]]], w: [[i === 6 ? o('b5', 'must also', 0.2) : i > 3 ? TWO + (i - 4) * 0.12 : T.ix + 0.5 + i * 0.1, o('b6', undefined, -0.3)]]})),
    {id: 'line', k: 'line', w: [[T.que + 0.8, T.one - 0.5]]},
    {id: 'kind', s: st<[number, string]>([[0, 'Page views'], [o('w6', 'emails', -0.1), 'Emails'], [o('w6', 'statistics', -0.1), 'Statistics'], [o('w7'), 'Page views'], [o('w8', 'the same'), 'Sent twice']]), w: [[o('w4', 'a message', -0.1), T.one - 0.5]]},
    {id: 'ix', s: st<[number, string]>([[0, 'Fewer connections'], [o('b6', 'A cache'), 'Event page']]), w: [[o('b6', 'so that fewer', -0.2), T.big - 0.1]]}],
  BN: [{id: 'st', s: st<[number, string]>([[0, 'Checks the primary'], [o('f2', 'And until'), 'Promotes a replica'], [T.split + 0.2, 'Buys a ticket'], [o('f3', 'the last ticket', 0.1), 'Got the last one'], [T.alone + 1, 'Writes them'], [o('w5'), 'Same speed'], [o('w5', 'After the'), 'Catches up'], [o('w5', 'But if'), 'Same speed'], [o('w8', 'So a'), 'Already saved'], [T.shard, 'Tickets left?'], [o('k6', 'The replica', 0.6), 'Got an answer'], [o('k6', 'Or it', 0.3), 'No answer'], [o('l1'), 'Tickets left?'], [o('l3', 'The event'), 'Old number is fine']]), w: [[T.tool + 0.3, T.alone - 0.4], [o('w4', 'takes the', -0.2), T.one - 0.4], [o('k5', 'Ben asks', -0.4), T.nosql - 0.4]]}],
  CP: [['C', 'Consistency', "Consistency: every"], ['A', 'Availability', 'Availability: every'], ['P', 'Partition tolerance', 'Partition tolerance:']].map(([id, v, p], i): Row => ({id, s: [[0, v]], w: [[o(['k2', 'k3', 'k4'][i], p, -0.2), T.nosql - 0.3]]})),
};
const RH = (r: Row) => (r.k === 'cells' ? 200 : r.k === 'space' ? 70 : 54);
const HEAD = 82;

/** Boxes at time t. Pure: scratch tools can run it without a render. */
const memo = new Map<string, Obj & {p: number}>();
export const box = (id: Id, t: number): Obj & {p: number} => {
  const mk = id + t.toFixed(4); const hit = memo.get(mk); if (hit) return hit;
  const kf4 = (i: 1 | 2 | 3) => track(t, POS[id].map((q) => [q[0], q[i]]));
  const rows = ROWS[id].reduce((h, r) => h + RH(r) * wins(t, r.w), 0), open = c01(rows / 40);
  let x = kf4(1), y = kf4(2), w = kf4(3), h = HEAD + rows + 14 * open, p = 1;
  if (id === 'P') { const b = go(t, T.tab, 1); h = mix(h, tabH(t), b); }
  if (id === 'P' || id === 'AP') { const q = go(t, id === 'P' ? o('a1', 'website', -0.3) : o('a1', undefined, -0.2), 0.6); w *= mix(0.7, 1, q); h *= mix(0.7, 1, q); p = q; }
  if (VIS[id]) p = wins(t, VIS[id]!, 0.85);
  if (id === 'AP' && t > T.tab) p = 1 - go(t, T.tab, 0.7);
  if (VIS[id] || (id === 'AP' && t > T.tab)) { const q = box(id === 'AP' ? 'P' : parent(id, t), t); if (p < 1) { x = mix(q.x, x, p); y = mix(q.y, y, p); w = mix(Math.min(q.w - 24, w), w, p); h = mix(Math.min(q.h - 16, h), h, p); } }
  const r = {x, y, w, h, p, o: p < 0.03 ? 0 : id === 'P' || (id === 'AP' && t < T.tab) ? c01(p * 1.6) : 1};
  if (memo.size > 4000) memo.clear(); memo.set(mk, r); return r;
};

/* load bars, 0..1 */
const L4 = (l: [number, number[]][], i: number): [number, number][] => l.map(([x, v]) => [x, v[i]]);
const SL: [number, number[]][] = [[0, [0.25, 0.25, 0.25, 0.25]], [o('h3', 'Every new'), [0.03, 0.03, 0.03, 1]], [o('h6', 'So the'), [0.1, 0.12, 0.15, 1]], [o('h7', 'That spreads'), [0.5, 0.48, 0.52, 0.5]], [o('i1', 'So that shard'), [0.04, 1, 0.05, 0.03]], [o('i3', 'Then event'), [0.5, 0.52, 0.48, 0.5]], [o('i4', undefined, -0.1), [0.1, 1, 0.1, 0.1]], [o('i4', 'lets the'), [0.1, 0.45, 0.1, 0.1]]];
const LOAD: Partial<Record<Id, [number, number][]>> = {
  P: st<[number, number]>([[0, 0.3], [o('a2', 'is full', -0.4), 1], [T.big, 1], [T.big + 1, 0.35], [T.alone, 0.7], [o('w1', "can't keep", -0.4), 1], [o('w2', 'no query', 0.8), 0.9], [o('w3', 'One thousand'), 1], [o('w3', 'only one'), 0.5], [T.que, 0.55], [T.one, 0.6], [o('g1', "don't fit", -0.4), 1], ...L4(SL.slice(1).concat([[T.shard, SL[0][1]]]), 0)]),
  S2: L4(SL, 1), S3: L4(SL, 2), S4: L4(SL, 3),
};

/* messages in the queue, 0..10 */
const QLEN: [number, number][] = [[0, 0], [o('w4', 'puts a', 0.3), 2], [o('w4', 'takes the'), 3], [o('w5', 'a peak'), 8.4], [o('w5', 'the worker'), 2], [o('w5', 'But if', 0.3), 6], [o('w5', 'the queue only'), 10], [o('w6'), 3], [o('w8', 'the same'), 5]];

/* ═════════ wires ═════════ */
type Pt = [number, number];
type Side = 't' | 'b' | 'l' | 'r';
const pin = (q: Obj, s: Side, d = 0): Pt => (s === 't' ? [q.x + d, q.y - q.h / 2] : s === 'b' ? [q.x + d, q.y + q.h / 2] : s === 'l' ? [q.x - q.w / 2, q.y + d] : [q.x + q.w / 2, q.y + d]);
type WireDef = {a: Id; as: Side; b: Id; bs: Side; w: Win[]; via?: 'left' | 'under'; cut?: Win[]};
const SHW: Win = [T.shard + 1.5, T.cap - 0.9];
const WIRES: Record<string, WireDef> = {
  main: {a: 'AP', as: 'r', b: 'P', bs: 'l', w: [[o('a1', 'website', 0.4), T.ix - 0.4], [T.big + 0.9, T.fan - 0.3], [T.rowL + 1, T.down - 0.4], [T.alone + 1, T.que - 0.3], [T.one + 1, T.shard - 0.3]]},
  ai: {a: 'AP', as: 'r', b: 'IX', bs: 'l', w: [[T.ix + 0.8, T.big - 0.3], [T.que + 0.9, o('w7', undefined, -0.2)], [o('w8', undefined, 0.4), T.one - 0.5]]}, ip: {a: 'IX', as: 'r', b: 'P', bs: 'l', w: [[T.ix + 0.8, T.big - 0.3], [T.que + 0.9, T.wkr - 0.3]]},
  qb: {a: 'IX', as: 'r', b: 'BN', bs: 'l', w: [[T.wkr + 0.9, T.one - 0.5]]}, bp: {a: 'BN', as: 'r', b: 'P', bs: 'l', w: [[T.wkr + 0.9, T.one - 0.5]]},
  by: {a: 'AP', as: 'b', b: 'P', bs: 'b', via: 'under', w: [[o('q1'), o('b6', undefined, -0.3)], [o('w7', undefined, 0.2), o('w8', undefined, -0.2)]]},
  wr: {a: 'AP', as: 'l', b: 'P', bs: 'l', via: 'left', w: [[T.fan + 0.95, T.rowL - 0.4]]},
  p1: {a: 'P', as: 'b', b: 'R1', bs: 't', w: [[T.rep + 0.9, T.rowL - 0.4]]}, p2: {a: 'P', as: 'b', b: 'R2', bs: 't', w: [[T.rep + 1, T.rowL - 0.4]]}, p3: {a: 'P', as: 'b', b: 'R3', bs: 't', w: [[T.rep + 1.1, T.rowL - 0.4]]},
  a1: {a: 'AP', as: 't', b: 'R1', bs: 'b', w: [[o('c3', 'A read', -0.4), T.rowL - 0.4]]}, a2: {a: 'AP', as: 't', b: 'R2', bs: 'b', w: [[o('c3', 'A read', -0.3), T.rowL - 0.4]]}, a3: {a: 'AP', as: 't', b: 'R3', bs: 'b', w: [[o('c3', 'A read', -0.2), T.rowL - 0.4]]},
  rep: {a: 'P', as: 'r', b: 'R1', bs: 'l', w: [[T.rowL + 1, T.down - 0.4], [T.cap + 1.7, T.nosql - 0.3]], cut: [[o('k4', 'loses', -0.1), o('l2', 'And while', -0.1)], [o('l2', 'The choice', -0.1), T.nosql + 1]]},
  rep2: {a: 'P', as: 'r', b: 'R2', bs: 'l', w: [[T.spare + 0.9, T.oneR - 0.4]]},
  und: {a: 'AP', as: 'b', b: 'R1', bs: 'b', via: 'under', w: [[o('e2', 'Then she', -0.3), T.down - 0.4]]},
  up: {a: 'AP', as: 't', b: 'P', bs: 'b', w: [[T.down + 0.95, T.alone - 0.3], [T.cap + 0.95, T.nosql - 0.3], [T.nosql + 0.95, T.tab - 0.2]]},
  ur: {a: 'AP', as: 't', b: 'R1', bs: 'b', w: [[o('f1', 'it becomes', -0.2), T.split - 0.3], [T.nosql + 0.95, T.tab - 0.2]]},
  tp: {a: 'BN', as: 'l', b: 'P', bs: 'r', w: [[T.tool + 0.9, T.split - 0.3]]}, tr: {a: 'BN', as: 'r', b: 'R1', bs: 'l', w: [[T.tool + 0.9, T.split - 0.3]]},
  br: {a: 'BN', as: 't', b: 'R1', bs: 'b', w: [[T.split + 0.95, T.alone - 0.6], [o('k5', 'Ben asks', -0.1), T.nosql - 0.5]]},
  s1: {a: 'AP', as: 'b', b: 'P', bs: 't', w: [SHW]}, s2: {a: 'AP', as: 'b', b: 'S2', bs: 't', w: [SHW]}, s3: {a: 'AP', as: 'b', b: 'S3', bs: 't', w: [SHW]}, s4: {a: 'AP', as: 'b', b: 'S4', bs: 't', w: [SHW]}, s5: {a: 'AP', as: 'b', b: 'S5', bs: 't', w: [[T.four + 0.9, T.cap - 0.9]]},
  q1: {a: 'P', as: 'b', b: 'R1', bs: 't', w: [[T.srep + 0.85, T.key - 0.4]]}, q2: {a: 'S2', as: 'b', b: 'R2', bs: 't', w: [[T.srep + 0.95, T.key - 0.4]]}, q3: {a: 'S3', as: 'b', b: 'R3', bs: 't', w: [[T.srep + 1.05, T.key - 0.4]]}, q4: {a: 'S4', as: 'b', b: 'R4', bs: 't', w: [[T.srep + 1.15, T.key - 0.4]]},
};
export const wirePts = (w: WireDef, t: number): Pt[] => {
  const q = box(w.a, t), r = box(w.b, t), p0 = pin(q, w.as), p1 = pin(r, w.bs);
  if (w.via === 'left') return [p0, [210, p0[1]], [210, p1[1]], p1];
  if (w.via === 'under') { const y = 850; return [p0, [p0[0], y], [p1[0], y], p1]; }
  return [p0, p1];
};
type Sg = {at: number; c: string; back?: boolean};
const ask = (x: number, c = BLUE): Sg => ({at: x, c}), ans = (x: number, c: string = SAND): Sg => ({at: x, c, back: true});
const rt = (x: number, gap = 0.7, c: string = SAND): Sg[] => [ask(x), ans(x + gap, c)];
const every = (x: number, y: number, d = 2.4, f: (x: number) => Sg[] = (q) => rt(q)): Sg[] => { const l: Sg[] = []; for (let q = x; q < y; q += d) l.push(...f(q)); return l; };
/** the same moment on the four shards, with a small delay each */
const all4 = (x: number, y = 0.7): Record<string, Sg[]> => ({s1: rt(x, y), s2: rt(x + 0.05, y), s3: rt(x + 0.1, y), s4: rt(x + 0.15, y)});
/* queries that use the index: [time, reaches the table] */
const IQ: [number, boolean][] = [[o('q2', 'An index scan'), true], [o('q3', 'So her', -0.2), true], [o('q4', 'a query'), true], [o('q4', 'the date', 0.2), false], [o('q5', undefined, 0.2), false], [o('q6'), true]];
const SIGS: Record<string, Sg[]> = {
  main: [...every(o('b1', undefined, 1.2), o('b2', undefined, -0.8), 1.7), ask(o('d1', 'a group of', 0.2)), ask(o('d1', 'kept together', 0.2)), ask(o('w3', 'many rows'), SAND), ask(o('w3', 'one command'), SAND), ...every(o('a1', 'website', 0.9), o('a2', 'is full'), 1.4), ...every(o('a2', 'Even more'), T.copy - 0.5, 1.1, (x) => [ask(x)]), ask(o('b2', 'That sends')), ...every(o('b3'), T.ix - 1.2, 1.5, (x) => [ask(x)]), ...every(T.big + 1, T.fan - 1, 1.3),
    ask(o('d1', 'Her purchase', 0.6)), ask(o('d1', 'The commit')), ask(o('d2', 'The primary')), ans(o('d2', 'and confirms', -0.2)), ask(o('d4', 'the commit')), ans(o('d4', 'Then one', -0.4)), ask(o('d5', 'every commit', -0.3)), ans(o('d5', 'its place', 0.1)),
    ask(o('e2', 'buys a', -0.1)), ans(o('e2', 'the primary commits', 0.3)), ask(o('e2', 'and she buys', 0.1)), ask(o('e4', 'after you')), ans(o('e4', 'your next')), ...rt(o('e5', "send Ana's")), ...rt(o('e5', 'to the primary')), ...rt(o('e8', 'It checks')), ...every(T.alone + 1.3, o('w3'), 0.7, (x) => [ask(x)]), ...every(o('w3', 'saved one', -0.3), o('w3', 'Saved together', -0.6), 0.45, (x) => [ask(x)]), ask(o('w3', 'Saved together', 0.2), SAND), ask(o('w3', 'only one', 0.3), SAND), ...every(T.one + 1.3, T.shard - 1, 1.2, (x) => [ask(x)])],
  by: [ask(o('q1', 'before the')), ans(o('q1', 'shows its')), ask(o('q1', 'how it will')), ans(o('q2', 'two names')), ...rt(o('q2', 'A sequential', 0.3), 1.6), ask(o('q2', 'So a', 0.3)), ans(o('q2', 'to find', 0.2)), ask(o('q5', 'it will')), ans(o('q5', 'the whole', 0.6)), ask(o('q7', 'costs more', 0.5)), ask(o('q7', 'the sequential')), ans(o('q7', 'the right')), ...rt(o('w7', 'So her'), 1), ...every(o('w7', 'buyers wait'), o('w8', undefined, -1.2), 2)],
  qb: every(T.wkr + 1.3, T.one - 1, 1.5, (x) => [ask(x)]), bp: every(T.wkr + 1.9, o('w8', 'must change', -0.4), 1.5, (x) => [ask(x)]),
  ai: [...rt(T.ix + 1.3, 2.2), ask(o('b5', 'every new')), ...rt(o('b5', 'only for'), 1.6), ask(o('q4', undefined, 0.3)), ...IQ.flatMap(([x]) => rt(x, 1.6)), ...every(o('b6'), T.big - 1, 1.6), ...every(o('w4', 'puts a'), o('w5'), 1.1, (x) => [ask(x)]), ...every(o('w5'), o('w5', 'After the', -0.3), 0.45, (x) => [ask(x)]), ...every(o('w5', 'After the', 1), o('w5', 'But if'), 2.4, (x) => [ask(x)]), ...every(o('w5', 'But if'), o('w6', undefined, -0.3), 0.45, (x) => [ask(x)]), ...every(o('w6', 'the user'), o('w7', undefined, -0.6), 1.3, (x) => [ask(x)]), ask(o('w8', 'the same')), ask(o('w8', 'message twice')), ask(o('w8', 'and it has'))], ip: [...rt(T.ix + 1.9, 0.9), ask(o('b5', 'every new', 0.5)), ...rt(o('b5', 'only for', 0.5), 0.7), ...IQ.flatMap(([x, far]) => (far ? rt(x + 0.5, 0.7) : [])), ...every(o('q7', 'To fetch', 0.6), o('q7', 'costs more', 0.3), 0.55, (x) => [ask(x)]), ...every(o('b6', undefined, 0.5), o('b6', 'A cache', -0.6), 1.6)],
  wr: [ask(o('c3', 'Every write')), ask(o('c4', 'The primary does', -0.2)), ...every(o('c5'), T.rowL - 1, 1.6, (x) => [ask(x)]), ...every(T.fan + 1.3, o('c3', 'Every write', -0.6), 1.7, (x) => [ask(x)])],
  ...Object.fromEntries([1, 2, 3].map((i) => ['p' + i, [ask(o('c2', 'It keeps', i * 0.08), SAND), ask(o('c2', 'the changes', i * 0.08), SAND), ask(o('c4', 'each replica', i * 0.08), SAND), ask(o('c5', 'Add three', 0.6 + i * 0.08), SAND), ask(o('c5', 'and the limit', 0.4 + i * 0.08), SAND)]])),
  a1: [...rt(o('c3', 'A read', 0.2)), ...rt(o('c4', "don't help", 0.3))], a2: [...rt(o('c3', 'so each')), ...rt(o('c4', 'don\'t help', 0.4))], a3: [...rt(o('c3', 'a part')), ...rt(o('c4', "don't help", 0.5))],
  rep: [ask(o('d1', 'does a', 0.2), SAND), ...[o('k4', 'That break', 0.2), o('k4', 'It has nothing'), o('k5'), o('k5', 'The network', 0.4), o('k6'), o('l1', 'But Eric'), o('l1', 'the idea'), o('l3', 'for each', 0.2), o('l4', 'An error')].map((x) => ask(x, RED)), ask(o('k2', 'The exact'), SAND), ask(o('d2', 'The replica gets', 0.3), SAND), ask(o('d4', 'waits until', 0.4), SAND), ans(o('d4', 'on its disk', 0.3), SAND), ask(o('d5', 'every commit', 0.6), SAND), ask(o('e1', "there's a delay", 0.5), SAND), ask(o('e1', 'until a commit', 0.6), SAND), ask(o('e1', "Usually it's", 0.4), SAND), ask(o('e1', "can't keep", 0.2), SAND), ask(o('e4', 'Other people'), SAND), ask(o('k1', 'and each'), SAND), ask(o('k2', 'as if'), SAND), ask(o('l2', 'And while', 0.6), SAND), ask(o('l2', 'to give up'), SAND)],
  rep2: [ask(o('d5', 'ready to'), SAND), ans(o('d5', 'to take'), SAND)],
  und: [ask(o('e2', 'That read')), ans(o('e2', "isn't there", -0.5), RED), ask(o('e4', 'Other people', 0.8))],
  up: [ask(T.down + 1.1, RED), ...rt(o('k2', "It's not")), ...rt(o('k3', 'every request')), ...rt(o('k3', 'gets an')), ...rt(o('k4', 'the system')), ...rt(o('k7', 'during a')), ...rt(o('l3', 'not for')), ask(o('f3', 'and each', -0.3)), ans(o('f3', 'the last ticket', -0.1)), ask(o('f4', undefined, 0.2), RED), ...rt(o('k2', 'every read')), ask(o('k5', 'Ana buys')), ans(o('k5', 'zero left', 0.2)), ...rt(o('l2', 'And while', 0.8)), ask(o('l4', 'It must')), ans(o('l4', 'the primary,', 0.3)), ...every(T.nosql + 1.2, T.tab - 1, 2.6)],
  ur: [ask(o('f1', 'and accepts')), ans(o('f1', 'and accepts', 0.8)), ...every(T.nosql + 1.8, T.tab - 1, 2.6)],
  tp: [ask(o('f2', 'You need', 0.8)), ask(o('f2', 'another tool', 0.8), RED)], tr: [ask(o('f2', 'And until')), ans(o('f2', 'nobody'))],
  br: [ask(o('f3', 'and each', -0.1)), ask(o('k7', 'during a', 0.2)), ...rt(o('l3', 'And you', 0.3)), ans(o('f3', 'the last ticket', 0.1)), ask(o('k5', 'Ben asks', 0.4)), ans(o('k6', 'The replica', 0.2)), ask(o('k6', 'Or it', -0.4)), ...rt(o('l2', 'And while', 1)), ...rt(o('l3', 'may show', -0.4))],
  s1: [], s2: [], s3: [], s4: [], s5: [ask(T.four + 1.4), ask(o('j5', 'A new shard', 0.2), SAND)],
  ...Object.fromEntries([1, 2, 3, 4].map((i) => ['q' + i, [ask(o('g5', 'its own', i * 0.08), SAND), ask(o('g5', 'in case', i * 0.08), SAND)]])),
};
const SH = ['s1', 's2', 's3', 's4'];
const add = (m: Record<string, Sg[]>) => Object.entries(m).forEach(([q, l]) => SIGS[q].push(...l));
[o('g4', 'Each one is'), o('g4', 'with its'), o('g4', 'each one does'), o('g5', 'Don\'t mix'), o('g5', 'A replica'), o('h1', 'One column'), o('h2', undefined, 0.3), o('h6', undefined, 0.3), o('h7', undefined, 0.3), o('h7', 'a function', 0.4), o('i1', undefined, 0.2), o('j3', 'Each shard'), o('h1', undefined, 0.3), o('h2', 'It spreads'), o('h7', 'That spreads', 0.2), o('h7', 'must ask'), o('i3', 'Then event', 0.2), o('i3', 'you must'), o('j1', 'The shop', 0.1), o('j4', undefined, 0.6), o('j4', 'and the remainder'), o('j5', 'Each shard')].forEach((x) => add(all4(x)));
SIGS.s4.push(...every(o('h3', 'Every new'), o('h4', undefined, -0.5), 0.9, (x) => [ask(x)]), ask(o('h4', "Ana's order"), SAND), ask(o('h4', 'So one')), ...every(o('h6', 'and those'), o('h7', undefined, -0.8), 0.9, (x) => [ask(x)]));
SIGS.s2.push(...rt(o('h2', 'it keeps')), ...rt(o('h2', 'that one')), ...rt(o('h6', 'the next')), ...rt(o('h5', 'For this')), ask(o('j2', 'One normal'), RED), ans(o('j2', 'where several'), SAND), ask(o('h4', 'the row')), ask(o('h4', 'So one')), ...rt(o('h5', "So Ana's")), ...every(o('i1', 'everybody', 0.2), o('i3', undefined, -0.8), 0.9, (x) => [ask(x)]), ...every(o('i4', 'keep load', 0.2), o('i4', 'a waiting', -0.4), 0.9, (x) => [ask(x)]), ...every(o('i4', 'lets the'), o('j1', undefined, -0.8), 1.6), ask(o('j2', 'on two')), ask(o('j2', 'two-phase', 0.2), SAND), ask(o('j2', 'or a saga'), SAND), ...rt(o('j3', 'One order')));
SIGS.s3.push(ask(o('j2', 'One normal', 0.1), RED), ans(o('j2', 'where several', 0.1), SAND), ask(o('j2', 'on two', 0.1)), ask(o('j2', 'two-phase', 0.3), SAND), ask(o('j2', 'or a saga', 0.5), SAND), ...rt(o('j3', 'Two shards', 0.1), 0.7, RED), ans(o('j1', 'the slowest', -0.2)));
SIGS.s1.push(...rt(o('h6', 'events 1')), ...rt(o('j3', 'Two shards'), 0.7, RED));

/* ═════════ emphasis ═════════ */
const E = (id: Id, l: string, p: string, c: string = SAND, len = 1.2, dx = 0): [Id, number, number, string] => [id, o(l, p, dx), o(l, p, dx) + len, c];
const EMPH: [Id, number, number, string][] = [
  E('P', 'a2', 'is full', RED, 2), E('P', 'a2', 'Even more', RED, 2.5), E('P', 'a4', 'it holds'), E('R1', 'a4', 'one of them', SAND, 2), E('P', 'b1', 'find out', SAND, 1.6), E('IX', 'b5', 'must also', RED), E('P', 'b7', 'one database', GREEN, 1.6),
  E('AP', 'q2', 'So a', RED, 2.4), E('IX', 'q5', 'a million', RED, 1.8), E('IX', 'q4', 'The order', SAND, 2), E('IX', 'q7', 'the index is', SAND, 1.2), E('CP', 'l1', 'calls that', RED, 1.6), E('CP', 'l3', 'And you', SAND, 1.4), E('IX', 'q2', 'an index is', RED, 1.4, -0.2), E('IX', 'q4', 'all over', RED, 2.4), E('IX', 'q6', 'the first', GREEN, 2.6), E('IX', 'q7', "doesn't use", RED, 1.6), E('IX', 'q7', 'costs more', RED, 1.6), E('P', 'q7', 'the right', GREEN, 1.6),
  E('P', 'w1', "can't keep", RED, 2), E('P', 'w3', 'only one', GREEN, 1.6), E('IX', 'w5', 'a peak', SAND, 2.4), E('P', 'w5', "it doesn't", GREEN, 2), E('BN', 'w5', 'the worker', SAND, 1.6), E('IX', 'w5', 'the queue only', RED, 2), E('AP', 'w6', 'the word', SAND, 2), E('P', 'w7', 'So her', GREEN, 2), E('BN', 'w8', 'must change', GREEN, 2),
  E('P', 'c5', 'and the limit', RED, 2.2), E('P', 'd3', 'if the primary', RED, 3), E('R1', 'd3', 'a replica', SAND, 1.5), E('AP', 'd3', 'and the order', RED, 1.6), E('R1', 'd4', 'a replica has', GREEN, 2), E('R1', 'd5', 'if that', RED, 3.5), E('R2', 'd5', 'So have', GREEN, 2), E('R1', 'e1', "can't keep", RED, 1.6), E('AP', 'e2', 'She thinks', RED, 2.4), E('AP', 'e4', 'your next', GREEN, 1.6), E('P', 'e5', 'The cost', RED, 1.6), E('P', 'e8', 'It checks', GREEN, 1.8),
  E('P', 'f1', 'When the', RED, 2.5), E('R1', 'f1', 'it becomes', GREEN, 2.5), E('BN', 'f2', 'another tool'), E('P', 'f3', 'two primaries', RED, 2), E('R1', 'f3', 'two primaries', RED, 2, 0.1), E('P', 'f3', "That's split", RED, 1.6), E('R1', 'f3', "That's split", RED, 1.6), E('P', 'f4', 'has stopped', GREEN, 1.6, -0.2),
  E('P', 'g1', 'one server', SAND, 1.6), E('P', 'g2', 'that machine', RED, 2), E('P', 'h3', 'Every new', SAND, 0.4), E('S4', 'h3', 'Every new', RED, 2), E('S2', 'h4', 'the row', RED, 2.4), E('S4', 'h4', "Ana's order", RED, 4), E('S2', 'h5', 'The row', GREEN, 3.4), E('S2', 'h5', 'For this', GREEN, 1.6), E('S4', 'h6', 'So the', RED, 2), E('S2', 'i1', 'So that shard', RED, 5), E('S2', 'i2', 'that hot row', RED, 1.8),
  E('S2', 'j2', 'on two', RED, 3), E('S3', 'j2', 'on two', RED, 3), E('S2', 'j3', 'That works', GREEN, 2), E('P', 'j3', 'Two shards', RED, 2.4), E('S3', 'j3', 'Two shards', RED, 2.4, 0.1), E('S5', 'j4', 'to five', SAND, 1.2), E('S5', 'j5', 'A new shard', SAND, 2), E('S3', 'j1', 'the slowest', SAND, 1.2, -0.2),
  E('P', 'k5', 'both servers', GREEN, 1.4), E('R1', 'k5', 'both servers', GREEN, 1.4), E('R1', 'k5', 'It still', RED, 2.4), E('R1', 'k6', 'That keeps availability,', SAND, 1.6), E('R1', 'k6', 'Or it', RED, 2.2), E('CP', 'k7', 'you can\'t', RED, 1.8), E('P', 'l4', 'It must', GREEN, 1.6), E('R1', 'l3', 'may show', SAND, 1.6),
  E('P', 'm1', 'how', SAND, 1.6), E('R1', 'm1', 'People say', SAND, 1.6), E('R1', 'm3', 'And one key', RED, 1.8), E('P', 'm4', 'purchases', GREEN, 1.6), E('R1', 'm4', 'Data', SAND, 1.6),
];
/* rows that light up: [box, row, from, to, colour] */
type RHt = [Id, string, number, number, string];
const ER = (id: Id, r: string, l: string, p: string, c: string = SAND, len = 1.2, dx = 0): RHt => [id, r, o(l, p, dx), o(l, p, dx) + len, c];
const scan = o('b3', 'reads the'), scanD = Math.max(0.35, (T.ix - 0.6 - scan) / 7);
const rowsLit = (id: Id, l: number[], x: number, y: number, c: string): RHt[] => l.map((i) => [id, id === 'IX' ? 'i' + i : i === 6 ? 'new' : 'r' + i, x, y, c]);
/** every row of the table, one after the other */
const sweep = (x: number, d: number, c: string): RHt[] => [0, 1, 2, 3, 4, 5, 6].flatMap((i) => rowsLit('P', [i], x + (i * d) / 7, x + ((i + 0.8) * d) / 7, c));
const LIT: RHt[] = [
  ...[0, 1, 2, 3, 4, 5].map((i): RHt => ['P', 'r' + i, scan + i * scanD, scan + (i + 0.7) * scanD, SAND]), ...[0, 2, 5].map((i): RHt => ['P', 'r' + i, T.ix + 2.6, o('b5'), GREEN]), ['IX', 'i0', T.ix + 1.5, o('b5'), GREEN], ['P', 'new', o('b5', 'every new', 0.6), o('q1', undefined, -0.3), SAND], ['IX', 'i6', o('b5', 'must also', 0.4), o('q1', undefined, -0.3), SAND],
  ...sweep(o('q2', 'reads all'), 1.3, SAND), ...sweep(o('q2', 'over ten'), 1.3, RED), ...sweep(o('q5', 'read the'), 1.3, RED), ...sweep(o('q7', 'reading all'), 1.3, GREEN),
  ...rowsLit('IX', [0], o('q2', 'An index scan', 0.4), o('q2', 'So a', -0.3), GREEN), ...rowsLit('P', [0, 2, 5], o('q2', 'An index scan', 0.8), o('q2', 'So a', -0.3), GREEN),
  ...rowsLit('IX', [1, 2], o('q3', 'So her'), o('q4'), GREEN), ...rowsLit('P', [2, 5], o('q3', 'So her', 0.5), o('q4'), GREEN), ...rowsLit('IX', [0, 1, 2], o('q4', 'a query', 0.4), o('q4', 'But with', -0.2), GREEN), ...rowsLit('IX', [1, 2, 4, 6], o('q4', 'the orders of', -0.1), o('q5'), RED),
  ...[0, 1, 2, 3, 4, 5, 6].flatMap((i) => rowsLit('IX', [i], o('q3', "It's sorted", i * 0.3), o('q3', "It's sorted", i * 0.3 + 0.5), SAND)), ...rowsLit('IX', [0, 1, 2], o('q3', 'by date.', -0.2), o('q3', 'So her', -0.2), SAND),
  ...[0, 3, 4, 5, 6].flatMap((i, j) => rowsLit('IX', [i], o('q5', 'few different', j * 0.2), o('q5', 'few different', j * 0.2 + 0.4), GREEN)),
  ...[0, 3, 4, 5, 6].flatMap((i, j) => rowsLit('IX', [i], o('q5', 'can skip', j * 0.28), o('q5', 'can skip', j * 0.28 + 0.5), SAND)), ...rowsLit('IX', [1, 2], o('q6', 'the first'), o('q7'), GREEN), ...rowsLit('P', [2, 5], o('q6', 'the first', 0.5), o('q7'), GREEN),
  ...rowsLit('IX', [3, 4, 5, 6], o('q7', 'half of all'), o('q7', 'So here'), SAND), ...rowsLit('P', [1, 4, 5, 6], o('q7', 'To fetch', 0.8), o('q7', 'than reading', -0.2), SAND),
  ...[0, 1, 2].map((i): RHt => ER('P', 'px' + i, 'w2', 'every index', RED, 1.8, i * 0.12)), ER('P', 'px2', 'w2', 'So remove', RED, 3),
  ER('AP', 'wr', 'c3', 'Every write', BLUE, 2), ER('AP', 'rd', 'c3', 'A read', BLUE, 3), ER('AP', 'rd', 'c1', 'reads:', BLUE, 2.5), ER('AP', 'wr', 'c4', "don't help", RED, 2),
  ER('P', 'wps', 'c5', 'and the limit', RED, 2.4), ER('R1', 'wps', 'c5', 'and the limit', RED, 2.4), ER('R2', 'wps', 'c5', 'and the limit', RED, 2.4), ER('R3', 'wps', 'c5', 'and the limit', RED, 2.4), ...(['R1', 'R2', 'R3'] as Id[]).map((r) => ER(r, 'parts', 'c2', 'with a copy', SAND, 2)),
  ...(['P', 'S2', 'S3', 'S4'] as Id[]).flatMap((r, i): RHt[] => [ER(r, 'parts', 'g4', 'with its', SAND, 2, i * 0.1), ER(r, 'parts', 'g5', 'A shard', SAND, 2, i * 0.1)]), ...(['R1', 'R2', 'R3', 'R4'] as Id[]).map((r, i) => ER(r, 'parts', 'g5', 'its own', SAND, 1.6, i * 0.1)),
  ER('CP', 'C', 'k2', 'Consistency:', SAND, 4), ER('CP', 'C', 'k2', 'The exact', SAND, 2.6), ER('CP', 'A', 'k3', 'Availability:', SAND, 4), ER('CP', 'P', 'k4', 'Partition tolerance:', SAND, 5), ER('CP', 'P', 'k5', 'The network', RED, 1.6),
  ER('CP', 'A', 'k6', 'That keeps availability,', GREEN, 1.6), ER('CP', 'C', 'k6', 'and gives up consistency.', RED, 1.4), ER('CP', 'C', 'k6', 'That keeps consistency,', GREEN, 1.6), ER('CP', 'A', 'k6', 'and gives up availability.', RED, 1.4), ER('CP', 'C', 'k7', "you can't", RED, 2), ER('CP', 'A', 'k7', "you can't", RED, 2),
  ER('CP', 'C', 'l1', 'pick two', SAND, 1.4), ER('CP', 'A', 'l1', 'two of', SAND, 1.4), ER('CP', 'P', 'l2', "You don't", RED, 2), ER('CP', 'C', 'l2', 'And while', GREEN, 3), ER('CP', 'A', 'l2', 'And while', GREEN, 3), ER('CP', 'P', 'l2', 'The choice', SAND, 2), ER('CP', 'A', 'l3', 'so it takes', GREEN, 2), ER('CP', 'C', 'l4', 'The purchase', GREEN, 3),
];
const DOWN: Partial<Record<Id, Win[]>> = {P: [[o('d3', 'if the primary', 0.3), o('d4', undefined, -0.1)], [T.down + 0.3, T.split], [o('f4', 'has stopped'), T.alone]], R1: [[o('d5', 'if that', 0.3), T.oneR]]};

const GOOD = ['Confirmed', 'Order is there', 'Can buy', 'Got an answer', 'Seat 12, once', 'Never sold twice', 'Stopped', 'Takes its place', 'Moved: 4 of 20', 'New questions: yes', 'Reads 3 rows', 'Reads 2 rows', 'Reads the whole table', '1 commit', 'Catches up', 'Already saved', 'Received'];
const BAD = ['No order', "Can't buy", 'Waiting', 'Buys again', 'Down', 'Order is missing', 'Not there yet', 'Got the last one', 'Sells the last one', 'Hot row', 'Hot key', 'Order 500', 'No answer', 'Refuses to answer', 'Moved: 16 of 20', 'Or an error', 'New questions: hard', 'Reads 10,000,000 rows', '1,000 commits', 'Unused index'];
const tone = (v: string) => (GOOD.includes(v) ? GREEN : BAD.includes(v) ? RED : SAND);
const rowIcon = (v: string): LucideIcon => v.includes('/s') ? Gauge : v.includes('commit') ? HardDrive : v.includes('ndex') || v === 'Sequential scan' ? ListOrdered : v === 'Page views' || v === 'Fewer page views' ? AppWindow : v === 'Emails' ? Mail : v === 'Statistics' ? ChartColumn : v === 'Sent twice' ? Copy : v === 'Writes them' ? Pencil : v === 'Same speed' ? Gauge : v.startsWith('Server') ? Server : v === 'Write' || v === 'Writes' || v === 'Accepts writes' ? Pencil : v === 'Read' ? Eye : v.includes('?') || v.startsWith('New questions') || v.startsWith('Known') ? CircleHelp : v.startsWith('tickets_left') || v.includes('last one') || v.endsWith(' left') || v.startsWith('Event') || v.startsWith('Only event') || v.startsWith('Seat') ? Ticket
  : v.startsWith('Key') || v === 'Data by key' ? Key : v.startsWith('Hash') || v.startsWith('Parts') || v.startsWith('Ranges') || /^\d/.test(v) ? Hash : v === 'Waiting' || v === 'Not there yet' || v.startsWith('A few') ? Clock : GOOD.includes(v) ? Check : v === 'Hot row' || v === 'Hot key' ? TriangleAlert : BAD.includes(v) || v.startsWith('Cut') ? Ban : v.includes('saved') ? HardDrive : /ber$/.test(v) ? CalendarDays : v.startsWith('Consis') ? Copy : v.startsWith('Avail') ? Check : v.startsWith('Partition') ? Network
    : v.startsWith('Buys') || v === 'Purchases' || v === 'One purchase' ? ShoppingCart : v === 'Fewer connections' ? Plug : v === 'Event page' || v.startsWith('Old number') || v.startsWith('Opens') ? AppWindow : v === 'Sessions' ? User : v.startsWith('Uses') ? Layers : v.startsWith('Moved') ? BoxIcon : v.startsWith('Checks') || v.startsWith('Promotes') ? HeartPulse : FileText;

/* ═════════ titles ═════════ */
const TITLE: Steps = st<[number, string]>([[0, 'Before you split the data'], [T.ix, 'Index'], [o('q1', 'explain', -0.1), 'EXPLAIN'], [o('q3', 'An index', -0.1), 'Index on two columns'], [o('q7', undefined, 0.2), 'When the index is not used'], [o('b6'), 'Three more steps'], [T.fan, 'Too many reads'], [o('c2', 'replicas.', -0.6), 'Read replicas'], [o('d2', 'replication is', -0.1), 'Asynchronous replication'], [o('d4', undefined, 0.2), 'Synchronous replication'], [o('e1', "That's replication", -0.1), 'Replication lag'], [o('e4', undefined, 0.8), 'Read your own writes'], [T.down, 'The primary dies'], [o('f1', "That's failover", -0.1), 'Failover'], [o('f3', "That's split", -0.1), 'Split brain'], [T.alone, 'Too many writes'], [o('w2', undefined, 0.2), 'Fewer indexes'], [o('w3', 'batching', -0.1), 'Batching'], [o('w4', 'a queue', -0.1), 'Queue'], [o('w8', "That's idem-potency", -0.1), 'Idempotency'], [o('g1'), 'Split the data'], [o('g2', 'partitioning', -0.1), 'Partitioning'], [T.shard, 'Sharding'], [o('h1', 'the shard', -0.1), 'Shard key'], [o('h6', 'ranges', -0.1), 'Ranges'], [o('h7', 'a hash', -0.1), 'Hash'], [o('i1', "That's a hot", -0.1), 'Hot shard'],
  [o('j1', 'First', -0.1), 'Cost 1: no shard key'], [o('j2'), 'Cost 2: transactions'], [o('j3'), 'Cost 3: unique rules'], [o('j4'), 'Cost 4: a new shard'], [o('j5'), 'Consistent hashing'], [o('k1', 'the cap', -0.1), 'CAP theorem'], [o('k4', 'That break', -0.1), 'Network partition'], [o('l1', 'pick two', -0.1), '"Pick two of three"'], [o('l3'), 'Choose for each operation'], [T.nosql, 'SQL or NoSQL?'], [T.tab, 'In an interview']]);

/* ═════════ decision table ═════════ */
const TAB: {x: number; I: LucideIcon; when: string; w: number; n: string; nx: number; cost: string; cx: number}[] = [
  {x: o('n1', 'say the'), when: 'A query is slow', w: o('n1', 'say the', 0.2), I: ListOrdered, n: 'Index', nx: o('n2', 'an index'), cost: 'Cost: each write updates it', cx: o('n2', 'with the right')},
  {x: o('n2', 'Then fewer', -0.1), when: 'One database is still enough', w: o('n2', 'Then fewer'), I: Cpu, n: 'Pooler, cache, bigger machine', nx: o('n2', 'fewer connections'), cost: 'Cost: a limit stays', cx: o('n2', 'and a bigger')},
  {x: o('n3'), when: 'Reads are the limit', w: o('n3', 'reads are'), I: Copy, n: 'Read replicas', nx: o('n3', 'I add'), cost: 'Cost: old data', cx: o('n3', 'The cost')},
  {x: o('n8'), when: 'Writes are the limit', w: o('n8', 'writes are'), I: Layers, n: 'Batches and a queue', nx: o('n8', 'batches,'), cost: 'Cost: data arrives later', cx: o('n8', 'can wait')},
  {x: o('n4'), when: 'Still too much, or too big', w: o('n4', "that's not"), I: Scale, n: 'Shards, by event', nx: o('n4', 'I shard'), cost: 'Cost: hot shard, ask all', cx: o('n4', 'a hot')},
  {x: o('n5'), when: 'The network is broken', w: o('n5', 'network'), I: Network, n: 'Purchase: consistency', nx: o('n5', 'the purchase'), cost: 'Event page: availability', cx: o('n5', 'the event page')},
];
const tabH = (t: number) => 50 + 108 * Math.max(1, TAB.reduce((v, q) => v + go(t, q.x - 0.2, 0.5), 0));

/* ═════════ keys that move when a shard is added: hash values 0..19 ═════════ */
type Asg = [number, number, number][];                       // [shard, slot, keys in that shard]
const order = (f: (h: number) => number): Asg => { const s = Array.from({length: 20}, (_, h) => f(h)); return s.map((q, h) => [q, s.slice(0, h).filter((z) => z === q).length, s.filter((z) => z === q).length]); };
const own = (h: number) => (h < 12 ? Math.floor(h / 3) : Math.floor((h - 12) / 2)), TAKE = [2, 5, 8, 11];
const ASG: [number, Asg][] = [[0, order((h) => h % 4)], [T.four + 1, order((h) => h % 5)], [o('j5'), order(own)], [o('j5', 'takes a few', -0.2), order((h) => (TAKE.includes(h) ? 4 : own(h)))]];
const SID: Id[] = ['P', 'S2', 'S3', 'S4', 'S5'];

/* ═════════ pieces ═════════ */
const Line: React.FC<{pts: Pt[]; draw: number; sigs: Sg[]; cut: number}> = ({pts, draw, sigs, cut}) => {
  const t = useT(); if (draw < 0.01) return null;
  const seg = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i][0], q[1] - pts[i][1])), L = seg.reduce((x, y) => x + y, 0) || 1;
  const pt = (f: number): Pt => { let d = c01(f) * L; for (let i = 0; i < seg.length; i++) { if (d <= seg[i] || i === seg.length - 1) return [mix(pts[i][0], pts[i + 1][0], d / (seg[i] || 1)), mix(pts[i][1], pts[i + 1][1], d / (seg[i] || 1))]; d -= seg[i]; } return pts[pts.length - 1]; };
  const path = (f0: number, f1: number) => { const l: Pt[] = [pt(f0)]; let d = 0; seg.forEach((s, i) => { d += s; const f = d / L; if (i < seg.length - 1 && f > f0 && f < f1) l.push(pts[i + 1]); }); l.push(pt(f1)); return l.map((q) => q.join(',')).join(' '); };
  const D0 = L > 900 ? 0.8 : 0.5, gap = cut * 70 / L, col = cut > 0.05 ? RED : G.g4;
  const base = (f0: number, f1: number) => <polyline points={path(f0, f1)} fill="none" stroke={col} strokeWidth={2} />;
  const flow = (f0: number, f1: number) => <polyline points={path(f0, f1)} fill="none" stroke={G.g3} strokeWidth={3} strokeDasharray="22 46" strokeDashoffset={-90 * t} />;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    {cut > 0.01 ? <>{base(0, 0.5 - gap)}{base(0.5 + gap, 1)}</> : base(0, draw)}
    {draw > 0.98 && (cut > 0.01 ? flow(0, 0.5 - gap) : flow(0, 1))}
    {draw > 0.98 && sigs.map((g, i) => { const h = ease(c01((t - g.at) / D0)), tl = ease(c01((t - g.at - D0 * 0.65) / (D0 * 0.65 + 0.12)));
      if (h <= 0.001 || tl >= 0.999) return null; const lim = cut > 0.5 ? 0.5 - gap : 1; const [f0, f1] = g.back ? [1 - h, 1 - tl] : [Math.min(tl, lim), Math.min(h, lim)];
      return f1 - f0 < 0.002 ? null : <polyline key={i} points={path(f0, f1)} fill="none" stroke={g.c} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />; })}
  </svg>;
};
/** Icon that changes by flipping. */
const Flip: React.FC<{steps: [number, LucideIcon][]; s: number; c?: string}> = ({steps, s, c = G.g1}) => {
  const t = useT(); const l = steps.filter(([, I], i) => i === 0 || I !== steps[i - 1][1]);
  let j = 0; l.forEach(([x], i) => { if (t >= x) j = i; });
  const p = j > 0 ? go(t, l[j][0], 0.4) : 1, I = l[j > 0 && p < 0.5 ? j - 1 : j][1];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${j > 0 ? Math.abs(1 - 2 * p) : 1})`}}><I size={s} color={c} strokeWidth={1.8} /></div>;
};
/** Font size that fits the current label and the one before it. */
const fit = (t: number, s: Steps, size: number, room: number) => { let j = 0; s.forEach(([x], i) => { if (t >= x) j = i; }); const l = Math.max(est(s[j][1], size), j > 0 && t < s[j][0] + 1 ? est(s[j - 1][1], size) : 0); return Math.min(size, Math.floor((size * room) / l * 2) / 2); };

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
  {on: o('b4', 'sorted by'), off: o('q1', 'Put the', -0.6), lines: [['CREATE INDEX ON orders (buyer);']]},
  {on: o('q1', 'Put the'), off: o('q3', 'buyer, then', -0.6), lines: [["EXPLAIN SELECT id FROM orders WHERE buyer = 'Ana';"]]},
  {on: o('q3', 'buyer, then'), off: o('q5', undefined, -0.3), lines: [['CREATE INDEX ON orders (buyer, created_at);']]},
];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const flash = (id: Id): Hot => { const l: Hot = []; Object.entries(WIRES).forEach(([key, w]) => { if (w.a !== id && w.b !== id) return; const d = w.via ? 0.75 : 0.42, broken = w.cut && wins(t, w.cut) > 0.5; if (wins(t, w.w) < 0.9 || broken) return;
    (SIGS[key] ?? []).forEach((g) => { if (Math.abs(t - g.at) < 2.5 && (g.back ? w.a : w.b) === id) l.push([0.8 * env(t, g.at + d - 0.1, g.at + d + 0.3, 0.25, 0.4), g.c]); }); }); return l; };
  const news = (s: Steps, h = 0.9): Hot => { let j = 0; s.forEach(([x], i) => { if (t >= x) j = i; }); return j === 0 || s[j][1] === s[j - 1][1] ? [] : [[h * env(t, s[j][0], s[j][0] + 0.7), tone(s[j][1])]]; };
  const tab = go(t, T.tab, 1);

  const Rw = ({id, r, w}: {id: Id; r: Row; w: number}): React.ReactElement | null => {
    const p = wins(t, r.w), H = RH(r); if (p < 0.02) return null;
    const lit = LIT.filter((q) => q[0] === id && q[1] === r.id).map((q): [number, string] => [env(t, q[2], q[3], 0.25, 0.35), q[4]]);
    const x = max2([...(r.s ? news(r.s, 0.8) : []), ...lit]), op = c01((p - 0.7) / 0.3);
    const frame: React.CSSProperties = {marginTop: 4, width: w, height: H - 8, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 12, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`};
    let body: React.ReactNode = null;
    if (r.k === 'space') return <div style={{height: H * p}} />;
    if (r.k === 'bar') { const v = track(t, LOAD[id] ?? [[0, 0.3]], 0.8), c = v > 0.85 ? RED : v > 0.6 ? SAND : BLUE;
      body = <><Gauge size={24} color={G.g2} strokeWidth={1.8} style={{flexShrink: 0}} /><div style={{width: w - 90, height: 14, borderRadius: 3, background: G.g6, border: `1px solid ${G.g4}`, overflow: 'hidden'}}><div style={{width: `${100 * c01(v * (0.96 + 0.04 * Math.sin(t * 7)))}%`, height: '100%', background: c}} /></div></>; }
    if (r.k === 'parts') { const i = ({P: 0, R1: 0, S2: 1, R2: 1, S3: 2, R3: 2, S4: 3, R4: 3} as Record<string, number>)[id], one = t > T.shard; body = <>{[0, 1, 2, 3].map((j) => { const on = !one || j === i; return <div key={j} style={{width: (w - 70) / 4, height: 22, borderRadius: 3, boxSizing: 'border-box', border: `1.5px solid ${on ? SAND : G.g4}`, background: on ? `color-mix(in srgb, ${SAND} 55%, ${G.g5})` : 'transparent'}} />; })}</>; }
    if (r.k === 'count') { const n = t < T.ix + 2.4 ? Math.round(1e7 * c01((t - scan) / (scanD * 6)) / 1000) * 1000 : Math.round(mix(1e7, 3, go(t, T.ix + 2.4, 0.6))); body = <><FileText size={24} color={G.g2} strokeWidth={1.8} style={{flexShrink: 0}} /><span style={{fontFamily: 'inherit', fontSize: 25, fontWeight: 600, color: n > 1000 ? RED : GREEN, whiteSpace: 'pre', fontVariantNumeric: 'tabular-nums'}}>{`Rows read: ${n.toLocaleString('en-US')}`}</span></>; }
    if (r.k === 'line') { const n = track(t, QLEN, 1.6); body = <>{Array.from({length: 10}, (_, j) => { const on = c01(n - j); return <div key={j} style={{width: (w - 90) / 10 - 4, height: 26, marginLeft: -6, borderRadius: 3, boxSizing: 'border-box', border: `1.5px solid ${on > 0.5 ? (n > 9 ? RED : BLUE) : G.g4}`, background: `color-mix(in srgb, ${n > 9 ? RED : BLUE} ${Math.round(55 * on)}%, ${G.g5})`}} />; })}</>; }
    if (r.k === 'cells') { const cw = (w - 48) / 3; return <div style={{height: H * p, opacity: op, overflow: 'hidden', display: 'flex', gap: 24, justifyContent: 'center'}}>{['October', 'November', 'December'].map((m, i) => { const g = go(t, T.cells + 0.5 + i * 0.2, 0.5), hot = i === 2 ? env(t, o('g2', 'reads only'), o('g2', 'But they', -0.2)) : 0, off = i < 2 ? env(t, o('g2', 'reads only'), o('g2', 'But they', -0.2)) : 0;
      return <div key={m} style={{marginTop: 4, width: cw, height: H - 12, boxSizing: 'border-box', borderRadius: 4, opacity: c01((g - 0.3) / 0.7) * (1 - 0.6 * off), transform: `translateX(${(1 - g) * (1 - i) * 60}px)`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14, border: `1.5px solid color-mix(in srgb, ${SAND} ${Math.round(100 * hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${SAND} ${Math.round(18 * hot)}%, ${G.g5})`}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}><CalendarDays size={28} color={G.g1} strokeWidth={1.8} /><Glyphs text={m} at={T.cells + 0.7 + i * 0.2} size={30} /></div>
        {[0, 1, 2].map((j) => <div key={j} style={{width: cw - 70, height: 12, borderRadius: 3, background: `color-mix(in srgb, ${SAND} ${Math.round(70 * hot)}%, ${G.g4})`}} />)}</div>; })}</div>; }
    if (r.s) { const f = fit(t, r.s, 25, w - 70); body = <><Flip s={24} c={G.g2} steps={r.s.map(([z, v]) => [z, rowIcon(v)])} /><Roll size={f} steps={r.s} /></>; }
    return <div style={{height: H * p, opacity: op, overflow: 'hidden', flexShrink: 0, display: 'flex', alignItems: 'flex-start', fontFamily: '"M PLUS 1p"'}}><div style={{...frame, flexShrink: 0}}>{body}</div></div>;
  };

  const node = (id: Id) => {
    const b = box(id, t); if ((b.o ?? 0) === 0) return null;
    const isTab = id === 'P' ? tab : 0, down = DOWN[id] ? wins(t, DOWN[id]!, 0.4) : 0;
    const h = max2([...flash(id), ...news(NAME[id]), ...EMPH.filter((q) => q[0] === id).map((q): [number, string] => [env(t, q[1], q[2]), q[3]])].map(([v, c]): [number, string] => [v * (1 - isTab), c]));
    const child = !!VIS[id] || (id === 'AP' && t > T.tab), op = child ? c01((b.p - 0.88) / 0.12) : k(id === 'P' ? o('a1', 'website', 0.1) : o('a1', undefined, 0.15), 0.4);
    const nf = fit(t, NAME[id], 34, b.w - 90);
    return <Box key={id} name={id} s={{...b, ...h, ...(down > 0.5 && h.hot < 0.5 ? {hot: 0.5, hc: RED} : {})}} dim={0.55 * down}>
      {isTab < 0.4 && <div style={{alignSelf: 'flex-start', marginTop: 8, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: op * Math.max(0, 1 - isTab * 3)}}>
        <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 16}}><Flip s={34} steps={NAME[id].map(([x, v]) => [x, ICON(v)])} /><Roll size={nf} steps={NAME[id]} /></div>
        {ROWS[id].map((r) => <React.Fragment key={r.id + (r.k ?? '')}>{Rw({id, r, w: b.w - 36})}</React.Fragment>)}
      </div>}
      {isTab > 0.6 && <div style={{display: 'flex', flexDirection: 'column', opacity: c01((isTab - 0.9) / 0.1)}}>
        {TAB.map((q, i) => { const last = o('n6'), sum = i === 2 ? env(t, o('n7'), o('n7', 'shards for')) : i === 4 ? env(t, o('n7', 'shards for'), o('n7', 'and')) : i < 2 || i === 3 ? env(t, o('n7', 'and'), END + 3) : 0; const on = Math.max(env(t, q.x - 0.1, (TAB[i + 1]?.x ?? last) - 0.3), sum), p = go(t, q.x - 0.2, 0.5);
          return p > 0.02 && <div key={i} style={{height: 108 * p, opacity: c01((p - 0.8) / 0.2), overflow: 'hidden'}}><div style={{height: 96, margin: '6px 0', width: 1500, boxSizing: 'border-box', borderRadius: 4, display: 'flex', alignItems: 'center', padding: '0 28px',
            border: `1.5px solid color-mix(in srgb, ${SAND} ${Math.round(100 * on)}%, ${G.g4})`, background: `color-mix(in srgb, ${SAND} ${Math.round(14 * on)}%, ${G.g5})`}}>
            <div style={{width: 420}}><Glyphs text={q.when} at={q.w - 0.1} size={28} color={G.g1} weight={500} step={0.015} /></div>
            <svg width={54} height={10} style={{flexShrink: 0, marginRight: 20}}><line x1={0} y1={5} x2={54} y2={5} stroke={G.g3} strokeWidth={3} strokeDasharray="14 14" strokeDashoffset={-60 * t} /></svg>
            <div style={{width: 540, display: 'flex', alignItems: 'center', gap: 18, opacity: k(q.nx - 0.1, 0.35)}}><q.I size={32} color={on > 0.4 ? SAND : G.g2} strokeWidth={1.8} /><Glyphs text={q.n} at={q.nx} size={28} /></div>
            <div style={{width: 400}}><Glyphs text={q.cost} at={q.cx} size={28} color={SAND} weight={500} step={0.015} /></div>
          </div></div>; })}
      </div>}
    </Box>;
  };

  /* keys */
  const cp = wins(t, [CHIP], 0.5);
  const key = (h: number) => { const d = h * 0.025, pos = (q: Asg): Pt => { const [s, i, n] = q[h], b = box(SID[s], t); return [b.x + (i - (n - 1) / 2) * 49, b.y + b.h / 2 - 48]; };
    const [x, y] = ASG.slice(1).reduce((v: Pt, [z, q]): Pt => { const p = go(t, z + d, 0.9), w = pos(q); return [mix(v[0], w[0], p), mix(v[1], w[1], p)]; }, pos(ASG[0][1]));
    const m1 = h > 3 ? env(t, ASG[1][0] + d, ASG[2][0] - 0.4) : 0, m2 = TAKE.includes(h) ? env(t, ASG[3][0] + d, CHIP[1] - 0.2) : 0, c = m2 > 0 ? GREEN : RED, v = Math.max(m1, m2), s = c01((cp - 0.6) / 0.4);
    return s < 0.05 ? null : <div key={h} style={{position: 'absolute', left: x - 21, top: y - 23, width: 42, height: 46, boxSizing: 'border-box', borderRadius: 4, transform: `scale(${s})`, opacity: s, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: '"M PLUS 1 Code"', fontSize: 23, fontWeight: 600, color: G.g1,
      border: `1.5px solid color-mix(in srgb, ${c} ${Math.round(100 * v)}%, ${G.g3})`, background: `color-mix(in srgb, ${c} ${Math.round(28 * v)}%, ${G.g5})`}}>{h}</div>; };
  const tp = k(o('b1', undefined, 0.1), 0.4), rp = box('P', t), rq = box('R1', t), cut = wins(t, WIRES.rep.cut!, 0.4) * wins(t, WIRES.rep.w);

  return (<AbsoluteFill>
    {Object.entries(WIRES).map(([id, w]) => <Line key={id} pts={wirePts(w, t)} draw={wins(t, w.w, 0.4)} sigs={SIGS[id] ?? []} cut={w.cut ? wins(t, w.cut, 0.4) : 0} />)}
    {(['BN', 'CP', 'S5', 'R4', 'R3', 'R2', 'R1', 'IX', 'S4', 'S3', 'S2'] as Id[]).map(node)}
    {t > T.tab - 0.1 ? <>{node('AP')}{node('P')}</> : <>{node('P')}{node('AP')}</>}
    <CodePanel x={760} y={196} size={27} codes={CODES} />
    {cp > 0.02 && Array.from({length: 20}, (_, h) => key(h))}
    {cut > 0.05 && <div style={{position: 'absolute', left: (rp.x + rp.w / 2 + rq.x - rq.w / 2) / 2 - 30, top: rp.y - 30, width: 60, height: 60, transform: `scale(${cut})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Ban size={44} color={RED} strokeWidth={2} /></div>}
    <div style={{position: 'absolute', left: 0, width: W, top: 62, textAlign: 'center', opacity: tp, transform: `translateY(${(1 - tp) * 12}px)`, filter: `blur(${(1 - tp) * 6}px)`}}><Roll size={48} steps={TITLE} colorAt={[T.tab, SAND]} /></div>
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Scaling the database', 'Replicas, shards and CAP');
/* for the geometry check in the scratch folder */
export const WIRES_ = WIRES, inWin = wins;
