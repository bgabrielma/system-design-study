/**
 * Autoscaling and elasticity (narrator am_michael). One drawing for the whole video:
 *   buyers → (gate) → load balancer → servers A to D → (pooler) → database, with a bar on top
 *   that always shows the traffic and the number of servers.
 * The scene is data: `ev(second, {...})` changes a few keys of one state. Numbers move, texts roll,
 * boxes grow and shrink, and the whole row re-centers. Nothing is swapped out.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Bot, Database, Gauge, HardDrive, Hourglass, ListOrdered, LucideIcon, Plug, RefreshCw, Rows3, Server, Split, User, Users} from 'lucide-react';
import {D, FONT, makePoster, makeStage, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
/** Second when `phrase` starts, searching from the start of a line (no phrase = the line itself). */
const o = (line: string, phrase?: string, dx = 0) => (phrase ? at(phrase, a[line] - 0.01) : a[line]) + dx;
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;

/* ═════════ state ═════════ */
const ICONS: Record<string, LucideIcon> = {User, Users, Bot, Hourglass, Gauge, Database, HardDrive, Rows3, ListOrdered};
type V = number | string;
type St = Record<string, V>;
const S0: St = {
  bar: 0, trafP: 0, traf: '100 /s', trafL: 'Traffic', srvP: 0, srvL: 'Servers', n: '2', autoP: 0, timeP: 0, time: '10:00', metP: 0, metL: 'Requests per server', met: '50', tarP: 0, tar: '1,700', minP: 0, min: '2', maxP: 0, max: '4',
  buy: 'Ana', buyI: 'User', buyS: '', flow: 0, gate: 0, gateN: 'Waiting room', gateI: 'Hourglass', gateS: '', lb: 0, wk: 0,
  A: 0, At: '50 /s', Al: 0.025, Ac: SAND, Af: 1, Aq: 0, An: 'A',
  B: 0, Bt: '50 /s', Bl: 0.025, Bc: SAND, Bf: 1, Bq: 0, Bn: 'B',
  C: 0, Ct: '', Cl: 0, Cc: SAND, Cf: 0, Cq: 0, Cn: 'C',
  D: 0, Dt: '', Dl: 0, Dc: SAND, Df: 0, Dq: 0, Dn: 'D',
  tick: 0, room: 0, pool: 0, poolS: '', db: 0, dbS: '', dbC: G.g2,
  sub: 0, subN: 'Shared store', subI: 'HardDrive', subS: '', subC: G.g2, cap: '', capC: G.g1,
};
const EV: [number, St][] = [];
const ev = (t: number, s: St) => { EV.push([t, s]); };
type S4 = 'A' | 'B' | 'C' | 'D';
const fmt = (x: number) => x.toLocaleString('en-US');
/** Traffic: total text, and what each listed server gets. */
const spread = (t: number, total: string, per: number, who: S4[], extra: St = {}) => {
  const s: St = {traf: `${total} /s`, met: fmt(per)};
  who.forEach((x) => { s[x + 't'] = `${fmt(per)} /s`; s[x + 'l'] = per / 2000; s[x + 'c'] = per > 2000 ? RED : SAND; s[x + 'f'] = 1; });
  ev(t, {...s, ...extra});
};
const AB: S4[] = ['A', 'B'], ABC: S4[] = ['A', 'B', 'C'], ABCD: S4[] = ['A', 'B', 'C', 'D'];

/* ── highlights and signals ── */
const HOT: [string, number, number, string][] = [];
const hot = (key: string, t: number, d: number, c: string = SAND) => { HOT.push([key, t, t + d, c]); };
type Sg = {w: string; at: number; c: string; back?: boolean};
const SG: Sg[] = [];
const sg = (w: string, t: number, c: string = BLUE, back = false) => { SG.push({w, at: t, c, back}); };

/* ═════════ a: the sale ═════════ */
ev(o('a1', 'it gets', -0.1), {buy: 'Buyers', buyI: 'Users'});
ev(o('a1', 'one hundred', -0.1), {bar: 1, trafP: 1});
ev(o('a1', 'Servers A', -0.1), {A: 1, B: 1, srvP: 1, flow: 0.3});
ev(o('a2', 'ten', -0.1), {timeP: 1}); hot('time', o('a2', 'ten', 0.3), 1.2);
spread(o('a2', 'five thousand', -0.1), '5,000', 2500, AB, {flow: 1}); hot('traf', o('a2', 'five thousand'), 1.6, RED);
ev(o('a3', 'two thousand', -0.1), {At: 'Max 2,000 /s', Bt: 'Max 2,000 /s'}); hot('A', o('a3', 'two thousand'), 1.2); hot('B', o('a3', 'two thousand', 0.1), 1.2);
ev(o('a3', 'four thousand', -0.1), {cap: '4,000 is not enough', capC: RED});
ev(o('a4', 'third server', -0.1), {C: 1, n: '3', cap: ''}); hot('C', o('a4', 'C,'), 1);
spread(o('a4', 'six thousand', -0.1), '5,000', 1667, ABC, {cap: '6,000 is enough', capC: GREEN});
spread(o('a4', 'after the', -0.1), '100', 33, ABC, {flow: 0.3, time: 'After sale', cap: ''}); hot('C', o('a4', 'almost nothing'), 1.6);
ev(o('a4', 'still pays', -0.1), {Ct: 'Still paid', Cc: RED}); hot('C', o('a4', 'still pays', 0.2), 1.2, RED);
spread(o('a5', undefined, -0.1), '100', 25, ABCD, {cap: 'Scaling', capC: SAND, time: '10:00', D: 1, n: '4'});
spread(o('a5', 'handle more', -0.1), '5,000', 1250, ABCD, {flow: 1});
ev(o('a5', 'Elasticity', -0.1), {cap: 'Elasticity', timeP: 0});
spread(o('a5', 'the load:', -0.5), '100', 50, AB, {C: 0, D: 0, n: '2', flow: 0.3});
spread(o('a5', 'up,', -0.1), '5,000', 1667, ABC, {C: 1, n: '3', flow: 1}); hot('traf', o('a5', 'up,'), 0.8); hot('srv', o('a5', 'up,', 0.1), 0.8);
spread(o('a5', 'down again', -0.1), '100', 50, AB, {C: 0, n: '2', flow: 0.3}); hot('traf', o('a5', 'down again'), 0.8); hot('srv', o('a5', 'down again', 0.1), 0.8);
ev(o('a6', undefined, -0.1), {cap: ''});
ev(o('a6', 'an autoscaler', -0.1), {autoP: 1}); hot('auto', o('a6', 'an autoscaler', 0.4), 1.4);
spread(o('a6', 'It adds', -0.1), '100', 33, ABC, {C: 1, n: '3'}); spread(o('a6', 'removes', 0.2), '100', 50, AB, {C: 0, n: '2'});

/* ═════════ b: two conditions ═════════ */
ev(o('b1', 'First', 0.1), {cap: 'Stateless servers', capC: SAND, buy: 'Ana', buyI: 'User'});
ev(o('b1', 'they keep', -0.1), {At: 'No session', Bt: 'No session'}); hot('A', o('b1', 'they keep'), 1.2); hot('B', o('b1', 'they keep', 0.1), 1.2);
ev(o('b1', 'That data', -0.1), {sub: 1, subS: "Ana's session", subC: SAND}); hot('sub', o('b1', 'shared store'), 1.2);
ev(o('b1', 'any server', -0.1), {A: 0, n: '1'});
ev(o('b1', 'stays logged', -0.1), {buyS: 'Logged in'}); hot('buy', o('b1', 'stays logged'), 1.2, GREEN); hot('sub', o('b1', 'stays logged'), 1.2);
spread(o('b2', undefined, -0.1), '100', 50, AB, {cap: 'Health checks', sub: 0, A: 1, n: '2', buy: 'Buyers', buyI: 'Users', buyS: ''});
ev(o('b2', 'The load', -0.1), {lb: 1}); hot('lb', o('b2', 'The load', 0.5), 1.4);
[o('b2', 'sends each', 0.1), o('b2', 'again', -0.1)].forEach((t, j) => AB.forEach((x, i) => { sg('l' + x, t + 0.1 * i); hot(x, t + 0.45 + 0.1 * i, 0.4, BLUE); sg('l' + x, t + 0.9 + 0.1 * i, j && i ? RED : GREEN, true); }));
ev(o('b2', 'Only the', -0.1), {At: 'Passed', Ac: GREEN, Bt: 'Check failed', Bc: RED, Bf: 0}); hot('B', o('b2', 'Only the'), 1.8, RED); hot('A', o('b2', 'that pass', -0.1), 1.2, GREEN);

/* ═════════ c: the loop ═════════ */
spread(o('c1', undefined, -0.1), '100', 50, AB, {cap: ''}); hot('auto', o('c1', 'autoscaler'), 1.4);
ev(o('c1', 'a metric', -0.1), {metP: 1}); hot('met', o('c1', 'a metric', 0.3), 1.6);
ev(o('c1', 'with a target', -0.1), {tarP: 1}); hot('tar', o('c1', 'with a target', 0.3), 1.2);
spread(o('c1', 'adds servers', -0.1), '100', 33, ABC, {C: 1, n: '3'}); spread(o('c1', 'removes servers', -0.1), '100', 50, AB, {C: 0, n: '2'});
hot('met', o('c2', 'requests per'), 1.4); hot('tar', o('c2', 'one thousand'), 1.6); ev(o('c2', 'one thousand', -0.1), {tick: 1});
ev(o('c2', 'to leave', -0.1), {room: 1}); ev(o('c3', undefined, -0.1), {room: 0, timeP: 1, time: '10:00'});
spread(o('c3', 'get two thousand', -0.2), '5,000', 2500, AB, {flow: 1}); hot('met', o('c3', 'Too high'), 1.2, RED); hot('traf', o('c3', 'Five thousand divided'), 1.1); hot('tar', o('c3', 'by one thousand'), 1.4);
ev(o('c3', 'is almost', -0.1), {cap: '3 servers', capC: SAND});
spread(o('c3', 'adds C', -0.1), '5,000', 1667, ABC, {C: 1, n: '3'}); hot('C', o('c3', 'adds C', 0.4), 1);
spread(o('c4', 'traffic falls', -0.2), '100', 33, ABC, {flow: 0.3, cap: '', time: 'After sale'});
ev(o('c4', 'One server', -0.1), {cap: '1 is enough'});
ev(o('c4', 'a minimum', -0.1), {minP: 1, cap: ''}); hot('min', o('c4', 'a minimum', 0.2), 1.6);
spread(o('c4', "it's two", -0.1), '100', 50, AB, {C: 0, n: '2'});
ev(o('c4', 'one can', -0.1), {At: 'Failed', Ac: RED, Af: 0, Al: 0, Bt: '100 /s', Bl: 0.05}); hot('A', o('c4', 'one can'), 1.2, RED); hot('B', o('c4', 'one can', 0.2), 1.2, GREEN);
spread(o('c5', undefined, -0.1), '100', 50, AB, {timeP: 0});
ev(o('c5', 'a maximum', -0.1), {maxP: 1}); hot('max', o('c5', 'a maximum', 0.2), 2);
ev(o('c5', 'the database', -0.4), {db: 1}); hot('db', o('c5', 'the database', 0.2), 1.2);

/* ═════════ d: which metric ═════════ */
hot('met', o('d1'), 1.6);
spread(o('d1', 'goes down', -0.2), '100', 33, ABC, {C: 1, n: '3'});
spread(o('d2', undefined, -0.1), '100', 50, AB, {C: 0, n: '2', tick: 0});
ev(o('d2', 'CPU', -0.1), {metL: 'CPU', met: '70%', tar: '60%', At: 'CPU 70%', Bt: 'CPU 70%', Al: 0.7, Bl: 0.7}); hot('met', o('d2', 'CPU', 0.2), 1.4);
hot('A', o('d2', 'heavy work', -0.5), 1.2); hot('B', o('d2', 'heavy work', -0.4), 1.2);
ev(o('d3', 'the database', -0.1), {dbS: 'Slow', dbC: RED}); hot('db', o('d3', 'the database'), 2, RED);
ev(o('d3', 'waits for', -0.1), {At: 'Waiting', Bt: 'Waiting'}); sg('sA', o('d3', 'Every request', 0.2)); sg('d', o('d3', 'Every request', 0.6));
ev(o('d3', 'almost no', -0.1), {Al: 0.2, Bl: 0.2, met: '20%'});
ev(o('d4', 'Ana waits', -0.2), {buy: 'Ana', buyI: 'User', buyS: 'Waits 5 s'}); hot('buy', o('d4', 'waits five'), 1.4, RED);
ev(o('d4', 'twenty percent', -0.1), {At: 'CPU 20%', Bt: 'CPU 20%'}); hot('met', o('d4', 'the CPU'), 1.6); hot('auto', o('d4', 'does nothing', -0.3), 1.2);
ev(o('d5', 'more servers', -0.1), {C: 1, n: '3', Ct: 'Waiting', Cl: 0.2, Cf: 1}); hot('db', o('d5', 'The slow'), 1.8, RED);
ev(o('d5', 'So find', -0.1), {cap: 'Bottleneck', capC: RED, C: 0, n: '2'}); hot('db', o('d5', 'the bottleneck', 0.2), 1.8, RED);
spread(o('d6', undefined, -0.1), '100', 50, AB, {cap: '', metL: 'Requests per server', tar: '1,700', dbS: '', dbC: G.g2, buy: 'Buyers', buyI: 'Users', buyS: '', tick: 1}); hot('met', o('d6', undefined, 0.2), 1.8);
ev(o('d7', undefined, -0.1), {lb: 0, srvL: 'Workers', buy: 'Queue', buyI: 'ListOrdered', tick: 0, wk: 1, An: 'Worker 1', Bn: 'Worker 2', At: 'Free', Bt: 'Free', Al: 0, Bl: 0});
ev(o('d7', 'use the', -0.1), {metL: 'Queue per worker', met: '0', tar: '100', trafL: 'Queue', traf: '0'}); hot('met', o('d7', 'use the', 0.3), 1.6);
ev(o('d7', 'One thousand', -0.1), {traf: '1,000', buyS: '1,000 emails'}); hot('buy', o('d7', 'One thousand'), 1.4);
ev(o('d7', 'five hundred', -0.1), {met: '500', At: '500', Bt: '500', Al: 1, Bl: 1, Ac: RED, Bc: RED}); hot('met', o('d7', 'five hundred'), 1.4, RED);
ev(o('d7', 'Add workers', -0.1), {C: 1, D: 1, n: '4', Cn: 'Worker 3', Dn: 'Worker 4', Ct: '250', Dt: '250', At: '250', Bt: '250', met: '250', Al: 0.5, Bl: 0.5, Cl: 0.5, Dl: 0.5, Cc: SAND, Dc: SAND, Cf: 1, Df: 1, Ac: SAND, Bc: SAND});
ev(o('d8', undefined, -0.1), {srvL: 'Servers', C: 0, D: 0, n: '2', lb: 1, wk: 0, buy: 'Buyers', buyI: 'Users', buyS: '', An: 'A', Bn: 'B', At: '50 /s', Bt: '50 /s', Al: 0.025, Bl: 0.025, trafL: 'Traffic', traf: '100 /s', metL: 'Latency', met: '2 s', tar: '1 s'});
hot('met', o('d8', 'latency'), 1.6);
ev(o('d8', 'Put an alert', -0.1), {cap: 'Alert', capC: SAND, Cn: 'C', Dn: 'D'}); ev(o('d8', "it's what", -0.1), {buy: 'Ana', buyI: 'User', buyS: 'Waits 2 s'}); hot('buy', o('d8', "it's what", 0.2), 1.3, RED);
ev(o('d8', "But it's", -0.1), {cap: 'Weak target', capC: RED}); hot('tar', o('d8', 'weak target'), 1.2, RED);
ev(o('d8', 'the database', -0.1), {dbS: 'Slow', dbC: RED}); hot('db', o('d8', 'the database'), 2.4, RED);
ev(o('d8', 'more servers', -0.1), {C: 1, n: '3', Ct: '33 /s', Cl: 0.017, At: '33 /s', Bt: '33 /s'}); hot('met', o('d8', "don't bring"), 1.2, RED);

/* ═════════ e: new servers come late ═════════ */
spread(o('e1', undefined, -0.1), '100', 50, AB, {cap: 'New servers come late', capC: RED, C: 0, n: '2', dbS: '', dbC: G.g2, buy: 'Buyers', buyI: 'Users', buyS: '', metL: 'Requests per server', tar: '1,700', tick: 1});
hot('met', o('e1', 'The metric'), 1.2);
ev(o('e1', 'The machine', -0.1), {C: 1, Ct: 'Machine starts', Cf: 0, Cl: 0}); hot('C', o('e1', 'The machine', 0.4), 0.8);
ev(o('e1', 'the application', -0.1), {Ct: 'App starts'}); hot('C', o('e1', 'the application'), 1);
ev(o('e1', 'a health', -0.1), {Ct: 'Health check'}); sg('lC', o('e1', 'a health', 0.1)); hot('C', o('e1', 'a health', 0.5), 0.6, BLUE); sg('lC', o('e1', 'a health', 1.1), GREEN, true);
ev(o('e1', 'any traffic', 0.2), {Cf: 1, Ct: 'Ready', n: '3', Cc: GREEN});
ev(o('e2', undefined, -0.1), {cap: '3 minutes', C: 0, n: '2'});
spread(o('e2', 'the sale', -0.1), '5,000', 2500, AB, {flow: 1, timeP: 1, time: '10:00'}); hot('traf', o('e2', 'the sale'), 1.4, RED);
ev(o('e3', undefined, -0.1), {C: 1, Ct: 'Starting', Cc: SAND, Cf: 0}); hot('C', o('e3', undefined, 0.5), 1);
hot('A', o('e3', 'A and'), 1.4, RED); hot('B', o('e3', 'A and', 0.1), 1.4, RED);
ev(o('e3', 'can finish', -0.1), {At: 'Max 2,000 /s', Bt: 'Max 2,000 /s'});
ev(o('e3', 'The rest', -0.1), {At: 'Requests wait', Bt: 'Requests wait', Aq: 1, Bq: 1}); ev(o('e4', undefined, -0.1), {cap: ''});
ev(o('e4', 'it fails', -0.1), {At: 'Check failed', Af: 0}); hot('A', o('e4', 'it fails'), 1.6, RED);
ev(o('e4', 'sends everything', -0.1), {Bt: '5,000 /s', met: '5,000'}); hot('lb', o('e4', 'The load'), 1.4); hot('B', o('e4', 'sends everything', 0.3), 1.2, RED);
ev(o('e4', 'and B', -0.1), {Bt: 'Check failed', Bf: 0, flow: 0.3}); hot('B', o('e4', 'and B'), 1.6, RED);
ev(o('e4', "That's a", -0.1), {cap: 'Cascading failure', capC: RED});
spread(o('e5', undefined, -0.1), '100', 50, AB, {flow: 0.3, C: 0, Aq: 0, Bq: 0, cap: '', timeP: 0});
ev(o('e5', 'room:', -0.1), {cap: 'Room', capC: SAND, room: 1}); hot('tar', o('e5', 'the target'), 1.4);
spread(o('e5', 'It covers', -0.1), '2,000', 1000, AB, {flow: 0.6}); spread(o('e5', 'grows slowly', -0.2), '3,000', 1500, AB, {flow: 0.8});
spread(o('e5', 'but not', -0.1), '5,000', 2500, AB, {flow: 1, room: 0}); hot('traf', o('e5', 'but not'), 1.2, RED);
spread(o('e6', undefined, -0.1), '100', 50, AB, {flow: 0.3, cap: ''});
ev(o('e6', 'scheduled scaling', -0.1), {cap: 'Scheduled scaling', capC: SAND});
ev(o('e6', 'half past', -0.1), {timeP: 1, time: '9:30'}); hot('time', o('e6', 'half past', 0.2), 1.2);
ev(o('e6', 'to four', -0.1), {min: '4', C: 1, D: 1, n: '4', Ct: 'Starting', Dt: 'Starting', Cf: 0, Df: 0, Cl: 0, Dl: 0, Cc: SAND, Dc: SAND}); hot('min', o('e6', 'the minimum'), 2.4);
ev(o('e7', undefined, -0.1), {cap: '', Ct: 'Ready', Dt: 'Ready', Cc: GREEN, Dc: GREEN});
spread(o('e7', 'and not', -0.1), '5,000', 1667, ABC, {D: 0, n: '3', time: '10:00', flow: 1, min: '3'});
spread(o('e7', 'of three', 0.2), '5,000', 2500, AB, {Ct: 'Failed', Cc: RED, Cf: 0, Cl: 0}); hot('C', o('e7', 'of three', 0.2), 1.4, RED);
ev(o('e7', 'only four', -0.1), {cap: '4,000 is not enough', capC: RED}); hot('A', o('e7', 'only four'), 1.2, RED); hot('B', o('e7', 'only four', 0.1), 1.2, RED);
spread(at('If one', o('e7', 'If one', 1)) - 0.1, '5,000', 1250, ABCD, {D: 1, n: '4', cap: '', min: '4'});
spread(o('e7', 'of four', 0.5), '5,000', 1667, ABC, {Dt: 'Failed', Dc: RED, Df: 0, Dl: 0}); hot('D', o('e7', 'of four', 0.5), 1.4, RED);
ev(o('e7', 'still handle', -0.1), {cap: '6,000 is enough', capC: GREEN}); ABC.forEach((x, i) => hot(x, o('e7', 'still handle', 0.1 * i), 1.2, GREEN));
spread(o('e8', undefined, -0.1), '100', 25, ABCD, {time: 'After sale', flow: 0.3, cap: ''});
ev(o('e8', 'lower the', -0.1), {min: '2'}); hot('min', o('e8', 'lower the'), 1.4);
spread(o('e8', 'the extra', -0.1), '100', 50, AB, {C: 0, D: 0, n: '2'});

/* ═════════ f: keep it stable ═════════ */
spread(o('f1', undefined, -0.1), '5,000', 1667, AB, {C: 1, Ct: 'Slow at first', Cl: 0.5, Cf: 1, Cc: SAND, n: '3', flow: 1, timeP: 0}); hot('C', o('f1', 'slow'), 1);
ev(o('f1', 'Its memory', -0.1), {Ct: 'Cache empty'}); hot('C', o('f1', 'Its memory'), 1.2); ev(o('f1', 'its database', -0.1), {Ct: 'No connections'}); hot('sC', o('f1', 'its database'), 1.2);
ev(o('f1', 'a warm-up', -0.1), {Ct: 'Warm-up', cap: 'Warm-up', capC: SAND}); hot('C', o('f1', 'a warm-up', 0.2), 1.6);
ev(o('f1', 'leaves its', -0.1), {Ct: 'Not counted'}); hot('met', o('f1', 'the average', -0.8), 1.6);
spread(o('f2', undefined, -0.1), '3,400', 1700, AB, {C: 0, n: '2', flow: 0.8, cap: ''}); hot('traf', o('f2', 'three thousand'), 1.4); hot('tar', o('f2', 'exactly the'), 1.4);
spread(o('f2', 'A little more', -0.1), '3,450', 1150, ABC, {C: 1, n: '3'}); hot('C', o('f2', 'C is'), 0.8);
spread(o('f2', 'A little less', -0.1), '3,350', 1675, AB, {C: 0, n: '2'});
spread(o('f2', 'Again', -0.1), '3,450', 1150, ABC, {C: 1, n: '3'}); spread(o('f2', 'Again', 0.9), '3,350', 1675, AB, {C: 0, n: '2'});
ev(o('f2', 'flapping', -0.2), {cap: 'Flapping', capC: RED}); hot('srv', o('f2', 'flapping'), 1.2, RED);
spread(o('f3', 'add fast', -0.1), '3,450', 1150, ABC, {C: 1, n: '3', cap: 'Add fast', capC: SAND});
ev(o('f3', 'remove slowly', -0.1), {cap: 'Remove slowly'});
spread(o('f3', 'the traffic', -0.1), '3,350', 1117, ABC, {Ct: 'Kept 5 min'}); hot('C', o('f3', 'five minutes', -0.2), 1.4);
ev(o('f3', 'a cooldown', -0.1), {cap: 'Cooldown', Ct: '1,117 /s'}); hot('auto', o('f3', 'a cooldown'), 3);

/* ═════════ g: remove with care ═════════ */
spread(o('g1', undefined, -0.1), '3,000', 1000, ABC, {cap: '', buy: 'Ana', buyI: 'User'});
ev(o('g1', 'If C', -0.1), {Ct: "Ana's purchase"}); sg('b', o('g1', 'If C', -0.1)); sg('lC', o('g1', 'If C', 0.35));
ev(o('g1', 'her connection', -0.7), {Ct: 'Stopped', Cc: RED, Cf: 0, Cl: 0, At: '1,500 /s', Bt: '1,500 /s', Al: 0.75, Bl: 0.75, met: '1,500'}); hot('C', o('g1', 'her connection', -0.7), 1.4, RED);
ev(o('g1', 'her connection', -0.1), {buyS: 'Connection lost'}); sg('lC', o('g1', 'her connection'), RED, true); sg('b', o('g1', 'her connection', 0.45), RED, true); hot('buy', o('g1', 'her connection', 0.8), 1.4, RED);
ev(o('g1', 'if she', -0.1), {buyS: 'Ticket or not?'});
ev(o('g2', undefined, -0.1), {Ct: "Ana's purchase", Cc: SAND, Cl: 0.3, buyS: 'Buying', At: '1,000 /s', Bt: '1,000 /s', Al: 0.5, Bl: 0.5, met: '1,000'}); hot('lb', o('g2', 'load balancer'), 1.2);
ev(o('g2', 'drains C', -0.1), {cap: 'Connection draining', capC: SAND, Ct: 'Draining'}); hot('C', o('g2', 'drains C'), 1.2);
ev(o('g2', 'It sends', -0.1), {At: '1,500 /s', Bt: '1,500 /s', Al: 0.75, Bl: 0.75, met: '1,500'}); sg('lA', o('g2', 'no new')); sg('lB', o('g2', 'no new', 0.1));
sg('sC', o('g2', 'the running', -0.2)); sg('d', o('g2', 'the running', 0.2)); sg('d', o('g2', 'the running', 0.8), SAND, true); sg('sC', o('g2', 'the running', 1.2), SAND, true); sg('lC', o('g2', 'the running', 1.7), SAND, true); sg('b', o('g2', 'the running', 2.1), SAND, true);
ev(o('g2', 'the running', 2.5), {buyS: 'Ticket bought', Cl: 0}); hot('buy', o('g2', 'the running', 2.4), 1.2, GREEN);
ev(o('g2', 'Then C', -0.1), {Ct: 'Stopped'}); ev(o('g2', 'Then C', 0.8), {C: 0, n: '2'});

/* ═════════ h: the database is the next limit ═════════ */
spread(o('h1', undefined, -0.1), '5,000', 1667, ABC, {cap: '', buy: 'Buyers', buyI: 'Users', buyS: '', C: 1, n: '3', flow: 1});
spread(o('h1', 'shrink', -0.1), '3,000', 1500, AB, {C: 0, n: '2', flow: 0.8}); hot('db', o('h1', 'one database'), 1.4); ev(o('h1', 'that one', -0.1), {dbS: 'Same size'}); hot('db', o('h1', 'that one', 0.2), 1.4, RED);
ev(o('h2', 'a connection', -0.1), {cap: 'Connection pool', capC: SAND, At: 'Pool', Bt: 'Pool', dbS: ''}); AB.forEach((x, i) => hot('s' + x, o('h2', 'a connection', 0.3 + i * 0.1), 1.6));
ev(o('h2', 'thirty per', -0.1), {At: '30 connections', Bt: '30 connections'});
ev(o('h3', undefined, -0.1), {cap: ''}); ev(o('h3', 'sixty', -0.1), {dbS: '60 open', dbC: SAND}); hot('db', o('h3', 'sixty'), 0.9);
ev(o('h3', 'With C', -0.1), {C: 1, n: '3', Ct: '30 connections', Al: 0.5, Bl: 0.5, Cl: 0.5, met: '1,000', Cc: SAND, Cf: 1}); ev(o('h3', 'ninety', -0.1), {dbS: '90 open'}); hot('db', o('h3', 'ninety'), 0.9);
ev(o('h3', 'With D', -0.1), {D: 1, n: '4', Dt: '30 connections', Al: 0.375, Bl: 0.375, Cl: 0.375, Dl: 0.375, met: '750', Dc: SAND, Df: 1}); ev(o('h3', 'one hundred and', -0.1), {dbS: '120 open'}); hot('db', o('h3', 'one hundred and'), 1.6);
ev(o('h3', 'allows one', -0.1), {dbS: '120 of 100', dbC: RED}); hot('db', o('h3', 'allows one'), 1.2, RED);
ev(o('h3', 'It refuses', -0.1), {Dt: '20 refused', Dc: RED}); sg('sD', o('h3', 'It refuses'), RED, true); hot('D', o('h3', 'It refuses', 0.4), 1.2, RED);
hot('srv', o('h4', 'by adding'), 1.4, RED); hot('db', o('h4', 'can break'), 1.4, RED); hot('max', o('h4', 'the maximum'), 2);
ev(o('h4', 'the number', -0.1), {cap: 'Servers × pool size', capC: SAND, max: '3', D: 0, n: '3', met: '1,000', Al: 0.5, Bl: 0.5, Cl: 0.5, dbS: '90 of 100', dbC: SAND}); hot('srv', o('h4', 'the number'), 1.2); ABC.forEach((x) => hot(x, o('h4', 'the pool size'), 1.2)); hot('db', o('h4', 'the limit'), 1.6);
ev(o('h5', undefined, -0.1), {cap: '', max: '4', D: 1, n: '4', met: '750', Al: 0.375, Bl: 0.375, Cl: 0.375, Dl: 0.375, Dt: '20 connections', At: '20 connections', Bt: '20 connections', Ct: '20 connections', Dc: SAND});
ev(o('h5', 'make each', 0.1), {dbS: '80 of 100', cap: 'Smaller pools'});
ev(o('h5', 'Or put', -0.1), {cap: '', dbS: '', At: '30 connections', Bt: '30 connections', Ct: '30 connections', Dt: '30 connections'});
ev(o('h5', 'a pooler', -0.1), {pool: 1}); hot('pool', o('h5', 'PgBouncer', -0.2), 1.4);
ev(o('h5', 'One hundred', -0.1), {poolS: '120 in'}); ABCD.forEach((x, i) => sg('s' + x, o('h5', 'One hundred', 0.1 + i * 0.12)));
ev(o('h5', 'only forty', -0.1), {poolS: '40 out', dbS: '40 of 100'}); sg('d', o('h5', 'only forty', 0.1)); hot('db', o('h5', 'only forty', 0.5), 1.2);
ev(o('h6', undefined, -0.1), {cap: 'Transaction mode'});
sg('sA', o('h6', 'the pooler')); sg('d', o('h6', 'lends a')); sg('d', o('h6', 'one transaction', 0.3), SAND, true); sg('sA', o('h6', 'one transaction', 0.7), SAND, true); hot('pool', o('h6', 'lends a', -0.3), 0.9); hot('A', o('h6', 'one transaction'), 1);
sg('sB', o('h6', 'then gives', 0.2)); sg('d', o('h6', 'the next', -0.1)); hot('B', o('h6', 'then gives'), 1.2);
ev(o('h6', 'If all', -0.1), {poolS: 'All 40 busy', cap: ''}); hot('pool', o('h6', 'all forty'), 1.6, RED); ev(o('h6', 'the next one', -0.1), {Ct: 'Waiting'}); hot('C', o('h6', 'the next one'), 1.2, RED);
ev(o('h7', undefined, -0.1), {pool: 0, Ct: '30 connections', dbS: '100 max'}); ev(o('h7', 'five hundred', -0.1), {dbS: '500 max'}); hot('db', o('h7', 'five hundred'), 1.2);
ev(o('h7', 'the same processor', -0.1), {dbS: 'Same processor'}); ev(o('h7', 'the same disk', -0.1), {dbS: 'Same disk'}); hot('db', o('h7', 'the same processor'), 2.4);
ev(o('h7', 'more connections', -0.1), {dbS: 'Too many', dbC: RED}); ev(o('h7', 'it slower', -0.1), {dbS: 'Slower'}); hot('db', o('h7', 'more connections'), 2.6, RED);
spread(o('h8', undefined, -0.1), '3,000', 750, ABCD, {dbS: '', dbC: G.g2});
ev(o('h8', 'a cache', -0.1), {sub: 1, subN: 'Cache', subI: 'HardDrive', subS: 'Answers reads', subC: G.g2}); hot('sub', o('h8', 'a cache', 0.3), 0.8);
ev(o('h8', 'copies of', -0.6), {subN: 'Read replicas', subI: 'Database', dbS: 'Primary'}); hot('sub', o('h8', 'copies of'), 1.4); sg('sC', o('h8', 'answer reads', -0.3)); sg('u', o('h8', 'answer reads', 0.1)); sg('u', o('h8', 'answer reads', 0.8), SAND, true); sg('sC', o('h8', 'answer reads', 1.2), SAND, true);
spread(o('h9', undefined, -0.1), '3,000', 1500, AB, {C: 0, D: 0, n: '2'});
ev(o('h9', 'a hot', -0.1), {subN: 'Hot row', subI: 'Rows3', subS: 'Event 7', subC: RED, dbS: ''}); hot('sub', o('h9', 'a hot', 0.2), 1.8, RED);
[0, 1, 2, 3].forEach((i) => { const t = o('h9', 'one at', i * 0.75); sg(i % 2 ? 'sB' : 'sA', t); sg('u', t + 0.4, RED); });
ev(o('h9', 'ten milliseconds', -0.1), {subS: '10 ms each'}); ev(o('h9', 'one hundred', -0.1), {subS: 'Max 100 /s'}); hot('sub', o('h9', 'one hundred'), 1.6, RED);
spread(o('h9', 'two hundred', -0.1), '3,000', 15, ABCD, {C: 1, D: 1, n: '200'}); hot('sub', o('h9', 'two hundred', 0.2), 1.2, RED); hot('srv', o('h9', 'two hundred', 0.2), 1.2);

/* ═════════ i: more people than you can serve ═════════ */
spread(o('i1', undefined, -0.1), '10,000', 2500, ABCD, {sub: 0, n: '4', flow: 1}); hot('traf', o('i1', undefined, 0.3), 1.8, RED); hot('buy', o('i1', undefined, 0.3), 1.8, RED);
ABCD.forEach((x, i) => hot(x, o('i1', 'than you', 0.1 * i), 1.2, RED));
ev(o('i2', undefined, -0.1), {gate: 1}); hot('gate', o('i2', undefined, 0.4), 1.4);
ev(o('i2', 'the buyers', -0.1), {gateS: 'In a line'});
spread(o('i2', 'and lets', -0.1), '10,000', 1500, ABCD, {gateS: 'Lets in 6,000 /s'}); ABCD.forEach((x, i) => sg('l' + x, o('i2', 'lets them', 0.2 + i * 0.1)));
spread(o('i3', undefined, -0.1), '3,000', 750, ABCD, {gateN: 'Rate limit', gateI: 'Gauge', gateS: ''}); hot('gate', o('i3', 'Rate limiting', 0.2), 1.2);
ev(o('i3', 'ten requests', -0.1), {gateS: '10 /s each'}); hot('gate', o('i3', 'ten requests'), 1.2);
ev(o('i3', "Ben's script", -0.1), {buy: "Ben's script", buyI: 'Bot'}); ev(o('i3', 'sends one', -0.1), {buyS: 'Sends 100 /s'}); hot('buy', o('i3', 'sends one'), 1.4); sg('b', o('i3', 'sends one', 0.2));
sg('b', o('i3', 'Ten pass', -0.5)); sg('g', o('i3', 'Ten pass'), GREEN);
sg('b', o('i3', 'an error', -0.1), RED, true); ev(o('i3', 'too many', -0.1), {buyS: 'Error 429'}); hot('buy', o('i3', 'an error', 0.4), 1.8, RED);
spread(o('i4', undefined, -0.1), '8,000', 2000, ABCD, {gate: 0, buy: 'Buyers', buyI: 'Users', buyS: '', cap: 'Load shedding', capC: SAND}); ABCD.forEach((x, i) => hot(x, o('i4', 'the server', 0.1 * i), 1.4));
ev(o('i4', 'it refuses', -0.1), {At: 'Refuses some', Bt: 'Refuses some', Ct: 'Refuses some', Dt: 'Refuses some', buyS: 'Some: error 503'});
ABCD.forEach((x, i) => sg('l' + x, o('i4', 'it refuses', 0.1 + 0.08 * i), RED, true)); sg('b', o('i4', 'it refuses', 0.55), RED, true);
ABCD.forEach((x, i) => sg('l' + x, o('i4', 'the others', 0.08 * i), SAND, true)); sg('b', o('i4', 'the others', 0.45), SAND, true); ev(o('i4', 'a good', -0.1), {buyS: 'Others: served'}); hot('buy', o('i4', 'a good'), 1.2, GREEN);

/* ═════════ j: cost ═════════ */
spread(o('j1', undefined, -0.1), '5,000', 1250, ABCD, {cap: 'Cost', capC: SAND, buyS: ''});
ev(o('j1', 'while it', -0.1), {At: 'Paid', Bt: 'Paid', Ct: 'Paid', Dt: 'Paid'});
ev(o('j1', 'a few', -0.1), {Ct: 'A few hours', Dt: 'A few hours'}); hot('C', o('j1', 'C and'), 2, GREEN); hot('D', o('j1', 'C and', 0.1), 2, GREEN);
ev(o('j1', 'not for', 0), {At: 'All month', Bt: 'All month', C: 0, D: 0, n: '2', traf: '100 /s', met: '50', flow: 0.3, Al: 0.025, Bl: 0.025});
spread(o('j1', 'But you', -0.1), '3,000', 1500, AB, {flow: 0.8}); ev(o('j1', 'the room', -0.1), {cap: 'Free room', room: 1});

/* ═════════ k: in an interview ═════════ */
ev(o('k1', undefined, -0.1), {cap: 'In an interview', capC: SAND, room: 0});
hot('A', o('k1', 'My servers'), 1.6); hot('B', o('k1', 'My servers', 0.1), 1.6); hot('lb', o('k1', 'a load'), 1.2); hot('min', o('k1', 'at least'), 1.4); hot('auto', o('k1', 'the autoscaler'), 1.2); hot('met', o('k1', 'the requests'), 1.6);
spread(o('k2', undefined, -0.1), '100', 50, AB, {flow: 0.3, timeP: 1, time: '9:30'}); hot('time', o('k2', undefined, 0.3), 1.4);
ev(o('k2', 'I add', -0.1), {C: 1, D: 1, n: '4', min: '4', Ct: 'Starting', Dt: 'Starting', Cf: 0, Df: 0, Cl: 0, Dl: 0, Cc: SAND, Dc: SAND}); hot('min', o('k2', 'I add', 0.2), 1.2);
spread(o('k2', 'because new', 0.6), '5,000', 1250, ABCD, {time: '10:00', flow: 1});
spread(o('k2', 'When I', -0.1), '3,000', 750, ABCD, {time: 'After sale', flow: 0.8, min: '2'});
spread(o('k2', 'I drain', -0.1), '3,000', 1000, ABC, {Dt: 'Draining', Df: 0, Dl: 0.1}); hot('D', o('k2', 'I drain'), 1);
ev(o('k3', undefined, -0.1), {timeP: 0, D: 0, n: '3', dbS: '100 max', dbC: SAND}); hot('db', o('k3', undefined, 0.2), 1.6); hot('max', o('k3', 'my maximum'), 1.6);
ev(o('k3', 'a pooler', -0.1), {pool: 1, poolS: '40 out'}); hot('pool', o('k3', 'a pooler', 0.4), 1.2); ev(o('k3', 'keeps them', -0.1), {dbS: '40 of 100'});
spread(o('k3', 'For more', -0.1), '10,000', 2500, ABCD, {pool: 0, D: 1, n: '4', flow: 1, dbS: '100 max'}); spread(o('k3', 'a waiting', -0.5), '10,000', 1500, ABCD, {gate: 1, gateN: 'Waiting room', gateI: 'Hourglass', gateS: 'In a line'}); hot('gate', o('k3', 'a waiting', 0.2), 1.4);
spread(o('k4', undefined, -0.1), '5,000', 1250, ABCD, {gate: 0, room: 1}); ev(o('k4', 'the database', -0.1), {room: 0}); hot('db', o('k4', 'the database'), 2, RED);

/* ═════════ l: one sentence ═════════ */
spread(o('l1', undefined, -0.1), '100', 50, AB, {C: 0, D: 0, n: '2', min: '2', flow: 0.3, cap: '', dbS: '', dbC: G.g2});
spread(o('l2', 'up', -0.2), '5,000', 1667, ABC, {C: 1, n: '3', flow: 1, cap: 'Up and down', capC: SAND}); spread(o('l2', 'down,', 0.3), '100', 50, AB, {C: 0, n: '2', flow: 0.3});
spread(o('l2', 'before you', -0.1), '100', 25, ABCD, {C: 1, D: 1, n: '4', cap: 'Before you need them'});
spread(o('l2', 'and never', -0.1), '5,000', 1250, ABCD, {flow: 1, cap: 'Within the database limit', dbS: '100 max', dbC: SAND}); hot('db', o('l2', 'the database', -0.2), 9); hot('max', o('l2', 'the database', -0.3), 9);

/* ═════════ reading the state ═════════ */
EV.sort((x, y) => x[0] - y[0]);
/** Changes of one key, without repeats. */
const SER: Record<string, [number, V][]> = {};
Object.keys(S0).forEach((k) => { const l: [number, V][] = [[0, S0[k]]]; EV.forEach(([t, s]) => { if (k in s && s[k] !== l[l.length - 1][1]) l.push([t, s[k]]); }); SER[k] = l; });
export const DEBUG = {SER, SG, HOT, EV, S0, a};
const fold = (t: number, l: [number, number][], d: number) => { let v = l[0][1]; for (let i = 1; i < l.length && t >= l[i][0]; i++) { const u = Math.min(t, i + 1 < l.length ? l[i + 1][0] : t); v = mix(v, l[i][1], ease(cl01((u - l[i][0]) / d))); } return v; };
/* Background traffic: when nothing else travels, one request every 2.4 s, to the next server that works. */
const val = (t: number, k: string) => SER[k].reduce((c, [x, v]) => (t >= x ? v : c), SER[k][0][1]);
const FG = [...SG];
/** Where a request would say something wrong: an empty queue, Ana's own purchase, a pooler with no free connection. */
const QUIET = [[a.d7, o('d7', 'One thousand')], [a.g1, a.h1], [o('h6', 'If all'), a.h7]];
for (let t = a.a2 + 1.5, i = 0; t < END - 2; t += 2.4) {
  if (FG.some((g) => g.at > t - 1.7 && g.at < t + 2.2)) continue;
  if (QUIET.some(([x, y]) => t > x - 2 && t < y)) continue;
  const all = (k: string) => [t - 0.7, t, t + 2.2].map((u) => val(u, k)), on = (k: string) => all(k).every((v) => v === 1), same = (k: string) => all(k).every((v) => v === all(k)[0]);
  const up = ABCD.filter((x) => on(x) && on(x + 'f')); if (!up.length || !['lb', 'gate', 'pool', 'db', 'sub'].every(same)) continue;
  const x = up[i++ % up.length]; let u = t; const go = (w: string) => { sg(w, u); u += 0.4; };
  if (on('lb')) go('b'); if (on('gate')) go('g'); go('l' + x); if (on('db')) { go('s' + x); go('d'); }
}
const cl01 = (x: number) => Math.min(1, Math.max(0, x));
const num = (t: number, k: string, d = 0.6) => fold(t, SER[k] as [number, number][], d);
const str = (t: number, k: string) => SER[k].reduce((c, [x, v]) => (t >= x ? v : c), SER[k][0][1]) as string;
/** Colour of a text: mixes from the old one while the letters roll. */
const tint = (t: number, k: string, f = (c: string) => c) => { const l = SER[k] as [number, string][]; let j = 0; for (let i = 0; i < l.length; i++) if (t >= l[i][0]) j = i;
  const p = j ? ease(cl01((t - l[j][0]) / 0.35)) : 1; return p >= 1 ? f(l[j][1]) : `color-mix(in srgb, ${f(l[j][1])} ${Math.round(100 * p)}%, ${f(l[j - 1][1])})`; };
const steps = (k: string) => SER[k] as [number, string][];
const inner = (p: number) => cl01((p - 0.92) / 0.08);
type Heat = {hot: number; hc: string};
const heat = (t: number, key: string): Heat => { let h = 0, c: string = SAND; HOT.forEach(([k, x, y, col]) => { if (k === key) { const v = env(t, x, y); if (v > h) { h = v; c = col; } } }); return {hot: h, hc: c}; };

/* ═════════ pieces ═════════ */
type Pt = [number, number];
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; id: string; flow?: number; red?: number}> = ({p0, p1, draw, id, flow = 0, red = 0}) => {
  const t = useT(); if (draw < 0.01) return null;
  const g0 = heat(t, id);
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  const seg = (f0: number, f1: number, c: string, key: string) => { const u = P(f0), v = P(f1); return <line key={key} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={c} strokeWidth={5} strokeLinecap="round" />; };
  const e = P(draw);
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={e[0]} y2={e[1]} stroke={`color-mix(in srgb, ${g0.hc} ${Math.round(100 * g0.hot)}%, ${G.g4})`} strokeWidth={2 + 3 * g0.hot} />
    {draw > 0.98 && flow > 0.02 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={`color-mix(in srgb, ${RED} ${Math.round(red * 80)}%, ${BLUE})`} strokeOpacity={0.3 + 0.35 * flow} strokeWidth={2 + 2 * flow} strokeDasharray="16 26" strokeDashoffset={-((t * 95) % 42)} />}
    {draw > 0.98 && SG.filter((g) => g.w === id && t >= g.at && t < g.at + 1).map((g, i) => { const h = ease(cl01((t - g.at) / 0.45)), tl = ease(cl01((t - g.at - 0.3) / 0.4)); if (h < 0.01 || tl > 0.99) return null; return g.back ? seg(1 - h, 1 - tl, g.c, `${i}`) : seg(tl, h, g.c, `${i}`); })}
  </svg>;
};
/** Icon that changes by flipping. */
const Flip: React.FC<{k0: string; s: number}> = ({k0, s}) => {
  const t = useT(); const k = useK(); const l = steps(k0);
  let j = 0; for (let i = 0; i < l.length; i++) if (t >= l[i][0]) j = i;
  const p = j > 0 ? k(l[j][0], 0.4) : 1; const I = ICONS[l[j > 0 && p < 0.5 ? j - 1 : j][1]];
  return <div style={{width: s, height: s, flexShrink: 0, transform: `scaleX(${j > 0 ? Math.abs(1 - 2 * p) : 1})`}}><I size={s} color={G.g1} strokeWidth={1.7} /></div>;
};
/** Label that rolls, in a slot that opens only when there is a text. */
const Slot: React.FC<{k0: string; size: number; color?: string}> = ({k0, size, color = G.g1}) => {
  const t = useT(); const p = fold(t, SER[k0].map(([x, v]) => [x, v === '' ? 0 : 1] as [number, number]), 0.35);
  return <div style={{height: size * 1.3 * p, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Roll size={size} steps={steps(k0)} color={color} /></div>;
};
const Txt: React.FC<{s: string; size: number; c?: string; w?: number}> = ({s, size, c = D.text, w = 600}) => <span style={{fontFamily: FONT, fontWeight: w, fontSize: size, lineHeight: 1, color: c, whiteSpace: 'pre', letterSpacing: '.02em'}}>{s}</span>;
const Col: React.FC<{p: number; children: React.ReactNode}> = ({p, children}) => <div style={{opacity: inner(p), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 12}}>{children}</div>;
/** One number of the bar: opens in width, then shows its content. */
const Cell: React.FC<{p: number; w: number; h: Heat; children: React.ReactNode}> = ({p, w, h, children}) => (p < 0.01 ? null :
  <div style={{width: w * p, height: 84, flexShrink: 0, borderRadius: 4, overflow: 'hidden', background: `color-mix(in srgb, ${h.hc} ${Math.round(26 * h.hot)}%, transparent)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
    <div style={{opacity: inner(p), display: 'flex', alignItems: 'center', flexShrink: 0}}>{children}</div></div>);
const Two: React.FC<{label: React.ReactNode; k0: string}> = ({label, k0}) => <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6, transform: 'translateY(-3px)'}}>{label}<Roll size={32} steps={steps(k0)} /></div>;

/* ═════════ the drawing ═════════ */
const CY = 570, SH = 100, SGAP = 60, SW = 360;
const K: S4[] = ['A', 'B', 'C', 'D'];
const CW = {auto: 262, time: 190, traf: 190, srv: 130, met: 290, tar: 120, min: 84, max: 84};
const ORDER = ['auto', 'time', 'traf', 'srv', 'met', 'tar', 'min', 'max'] as (keyof typeof CW)[];
const Main = () => {
  useFontsReady();
  const t = useT(); const n = (k: string, d?: number) => num(t, k, d);
  const pS = {A: n('A'), B: n('B'), C: n('C'), D: n('D')};
  const pSrv = Math.max(pS.A, pS.B), pG = n('gate'), pL = n('lb'), pP = n('pool'), pDb = n('db'), pSub = n('sub'), pCol = Math.max(pDb, pSub);

  /* one row, always centered */
  const ws = [230, 230 * pG, 200 * pL, SW * pSrv, 230 * pP, 270 * pCol], pr = [1, pG, pL, pSrv, pP, pCol];
  const ng = pr.slice(1).reduce((x, y) => x + y, 0), sum = ws.reduce((x, y) => x + y, 0);
  const gap = Math.min(230, (1680 - sum) / Math.max(1, ng));
  let x0 = 960 - (sum + gap * ng) / 2; const xs = ws.map((w, i) => { if (i > 0) x0 += gap * pr[i]; const c = x0 + w / 2; x0 += w; return c; });
  const col = (i: number, w: number, h: number, p: number, key: string, y = CY): Obj => ({x: xs[i], y, w: w * p, h: h * p, o: 1, ...heat(t, key)});
  const buy = col(0, 230, 200, 1, 'buy'), gate = col(1, 230, 200, pG, 'gate'), lb = col(2, 200, 200, pL, 'lb'), pool = col(4, 230, 190, pP, 'pool');
  pool.x = (xs[3] + ws[3] / 2 + xs[5] - ws[5] / 2) / 2;                      // between the servers and the database: the wires' junction
  const both = Math.min(pDb, pSub);
  const db = col(5, 270, 200, pDb, 'db', CY - 135 * both), sub = col(5, 270, 190, pSub, 'sub', CY + 140 * both);

  /* servers: a centered column */
  const tot = K.reduce((s, x) => s + pS[x] * (SH + SGAP), 0) - SGAP; let y0 = CY - tot / 2;
  const srv = K.map((x) => { const p = pS[x]; const s: Obj = {x: xs[3], y: y0 + (SH * p) / 2, w: SW * p, h: SH * p, o: 1, ...heat(t, x)}; y0 += p * (SH + SGAP); return s; });

  /* wires: buyers → gate → load balancer → servers → junction (or pooler) → database and the box below it */
  const R = (b: Obj): Pt => [b.x + b.w / 2, b.y], Lf = (b: Obj): Pt => [b.x - b.w / 2, b.y];
  const flow = n('flow');
  const lbOut: Pt = pL > 0.02 ? R(lb) : R(buy);
  const jx = pool.x; const jIn: Pt = [jx - pool.w / 2, CY], jOut: Pt = [jx + pool.w / 2, CY];
  const dr = (p: number) => cl01((p - 0.6) / 0.4);
  const cells = {traf: n('trafP'), srv: n('srvP'), auto: n('autoP'), time: n('timeP'), met: n('metP'), tar: n('tarP'), min: n('minP'), max: n('maxP')};
  const barW = ORDER.reduce((s, k) => s + (CW[k] + 14) * cells[k], 0) + 26, bp = n('bar');
  const lab = (s: string) => <Txt s={s} size={24} c={G.g2} w={500} />;
  const inBar: Record<keyof typeof CW, React.ReactNode> = {
    auto: <div style={{display: 'flex', alignItems: 'center', gap: 14}}><div style={{width: 32, height: 32, transform: `rotate(${(t * 90) % 360}deg)`}}><RefreshCw size={32} color={SAND} strokeWidth={1.8} /></div><Txt s="Autoscaler" size={32} /></div>,
    time: <Two label={lab('Time')} k0="time" />, traf: <Two label={<Roll size={24} color={G.g2} steps={steps('trafL')} />} k0="traf" />, srv: <Two label={<Roll size={24} color={G.g2} steps={steps('srvL')} />} k0="n" />,
    met: <Two label={<Roll size={24} color={G.g2} steps={steps('metL')} />} k0="met" />, tar: <Two label={lab('Target')} k0="tar" />, min: <Two label={lab('Min')} k0="min" />, max: <Two label={lab('Max')} k0="max" />};
  const roomGlow = n('room') * (0.65 + 0.35 * Math.sin(t * 3)), tick = n('tick'), slotW = mix(220, 120, n('wk', 0.3));

  /* closer while Ana is alone, then back before the bar opens */
  const t0 = o('a1', 'it gets', -0.3), zoom = mix(1.42 + 0.03 * Math.min(t, t0), 1, ease(cl01((t - t0) / 1)));

  return (<AbsoluteFill>
    <div style={{position: 'absolute', inset: 0, transform: zoom > 1 ? `scale(${zoom})` : 'none', transformOrigin: `960px ${CY}px`}}>
    {/* wires */}
    {pL > 0.02 && <Line id="b" p0={R(buy)} p1={pG > 0.02 ? Lf(gate) : Lf(lb)} draw={1} flow={flow} />}
    {pG > 0.02 && <Line id="g" p0={R(gate)} p1={Lf(lb)} draw={1} flow={flow * 0.7} />}
    {K.map((x, i) => <Line key={x} id={'l' + x} p0={lbOut} p1={Lf(srv[i])} draw={dr(pS[x])} flow={flow * n(x + 'f')} red={cl01((n(x + 'l') - 1) * 4)} />)}
    {pCol > 0.02 && K.map((x, i) => <Line key={x} id={'s' + x} p0={R(srv[i])} p1={jIn} draw={dr(pS[x]) * dr(pCol)} flow={flow * 0.5 * n(x + 'f')} />)}
    {pDb > 0.02 && <Line id="d" p0={jOut} p1={Lf(db)} draw={dr(pDb)} flow={flow * 0.5} />}
    {pSub > 0.02 && <Line id="u" p0={jOut} p1={Lf(sub)} draw={dr(pSub)} flow={flow * 0.5} />}

    <Box s={buy} name="buyers"><Col p={1}><Flip k0="buyI" s={46} /><Roll size={32} steps={steps('buy')} /><Slot k0="buyS" size={24} color={SAND} /></Col></Box>
    {pG > 0.03 && <Box s={gate} name="gate"><Col p={pG}><Flip k0="gateI" s={42} /><Roll size={29} steps={steps('gateN')} /><Slot k0="gateS" size={23} color={SAND} /></Col></Box>}
    {pL > 0.03 && <Box s={lb} name="lb"><Col p={pL}><Split size={42} color={G.g1} strokeWidth={1.7} style={{transform: 'rotate(90deg)'}} /><Txt s="Load" size={32} /><Txt s="balancer" size={32} /></Col></Box>}

    {K.map((x, i) => pS[x] < 0.03 ? null : <Box key={x} s={srv[i]} name={'server' + x}>
      <div style={{opacity: inner(pS[x]), display: 'flex', alignItems: 'center', gap: 14}}>
        <Server size={30} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />
        <Roll size={30} steps={steps(x + 'n')} />
        <div style={{width: slotW, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 11}}>
          <div style={{height: 28, display: 'flex', alignItems: 'center'}}><Roll size={27} steps={steps(x + 't')} color={tint(t, x + 'c', (c) => (c === SAND ? G.g1 : c))} /></div>
          <div style={{position: 'relative', width: '92%', height: 12, borderRadius: 3, background: G.g4, overflow: 'hidden'}}>
            <div style={{position: 'absolute', left: 0, top: 0, bottom: 0, width: `${100 * cl01(n(x + 'l'))}%`, background: `color-mix(in srgb, ${RED} ${Math.round(100 * cl01((n(x + 'l') - 0.98) * 8))}%, ${SAND})`}} />
            <div style={{position: 'absolute', left: '85%', top: 0, bottom: 0, right: 0, background: BLUE, opacity: roomGlow}} />
            <div style={{position: 'absolute', left: '85%', top: 0, bottom: 0, width: 3, background: G.g1, opacity: tick}} />
          </div>
        </div>
      </div>
      {n(x + 'q') > 0.01 && <div style={{position: 'absolute', left: 4, bottom: 4, height: 6, borderRadius: 2, width: (SW - 11) * n(x + 'q', 7), background: RED}} />}
    </Box>)}

    {pP > 0.03 && <Box s={pool} name="pooler"><Col p={pP}><Plug size={42} color={G.g1} strokeWidth={1.7} /><Txt s="PgBouncer" size={31} /><Slot k0="poolS" size={25} color={SAND} /></Col></Box>}
    {pDb > 0.03 && <Box s={db} name="database"><Col p={pDb}><Database size={44} color={G.g1} strokeWidth={1.7} /><Txt s="PostgreSQL" size={34} /><Slot k0="dbS" size={27} color={tint(t, 'dbC')} /></Col></Box>}
    {pSub > 0.03 && <Box s={sub} name="sub"><Col p={pSub}><Flip k0="subI" s={40} /><Roll size={31} steps={steps('subN')} /><Slot k0="subS" size={25} color={tint(t, 'subC')} /></Col></Box>}

    </div>

    {/* bar: traffic and servers, always visible; then the autoscaler's numbers */}
    {bp > 0.03 && <Box name="bar" s={{x: 960, y: 170, w: barW * bp, h: 100 * bp}}>
      <div style={{display: 'flex', gap: 14, alignItems: 'center', opacity: inner(bp)}}>{ORDER.map((k) => <Cell key={k} p={cells[k]} w={CW[k]} h={heat(t, k)}>{inBar[k]}</Cell>)}</div></Box>}

    {/* the name of the idea */}
    <div style={{position: 'absolute', left: 0, width: W, top: 908, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Roll size={48} steps={steps('cap')} color={tint(t, 'capC')} /></div>
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Autoscaling and elasticity', 'Servers that follow the traffic, and the database that does not');
