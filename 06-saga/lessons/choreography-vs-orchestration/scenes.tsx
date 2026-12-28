/**
 * Choreography vs orchestration (narrator am_michael). One continuous scene.
 * The three services stand in the same triangle in both styles: orders on top, payments left, inventory right.
 * What changes is the wires: in choreography events run between the services, in orchestration commands and replies
 * run between the orchestrator (inside orders) and each service.
 * Event = sand, dashed, radio icon. Command = solid blue, send icon. Reply = grey outline, return arrow.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {ChartColumn, Check, CircleHelp, Clock, Cog, CornerDownLeft, CreditCard, Database, Layers, Mail, MessageSquare, Package, Radio, RotateCw, Search, Send, ShieldCheck, ShoppingCart, Store, Tag, Timer, TriangleAlert, User, Workflow} from 'lucide-react';
import {D, makePoster, makeStage, measure, MONO, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, makeAt, mix, Obj, Roll} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
/** time of a phrase, searched from the start of a script line */
const p = (id: string, phrase: string) => at(phrase, a[id] - 0.05);
const clamp01 = (x: number) => Math.min(1, Math.max(0, x));
/** a value that moves to v at a time, over d seconds */
type Track = [number, number, number?][];
const V = (t: number, v0: number, tr: Track) => { let v = v0; for (const [s, nv, d = 0.7] of tr) if (t >= s) v = mix(v, nv, ease(clamp01((t - s) / d))); return v; };
type IconT = React.FC<any>;

/* ── state lines, highlights ── */
type St = [number, string, string?];
const ST: Record<string, St[]> = {O: [[0, '']], P: [[0, '']], I: [[0, '']]};
const HOT: Record<string, [number, number, string][]> = {};
const st = (k: string, t: number, s: string, c?: string) => { ST[k].push([t, s, c]); };
const hot = (k: string, t: number, d = 1.1, c = SAND) => { (HOT[k] ??= []).push([t, t + d, c]); };
const heat = (t: number, k: string) => { let h = 0, c = SAND; for (const [f, u, col] of HOT[k] ?? []) { const e = env(t, f, u); if (e > h) { h = e; c = col; } } return {hot: h, hc: c}; };

/* ── messages that travel ── */
type Kind = 'ev' | 'cmd' | 'rep';
type Fly = {k: Kind; s: string; a: string; b: string; at: number; end: number; bad?: boolean; lost?: boolean; by?: number};
const FLY: Fly[] = [];
const fly = (k: Kind, s: string, from: string, to: string, t: number, o: {bad?: boolean; lost?: boolean; by?: number} = {}) => FLY.push({k, s, a: from, b: to, at: t, end: 0, ...o});

/* a: the saga */
hot('ANA', p('a1', 'she buys'), 1.4); hot('SHOP', p('a1', 'ticket forty-two'), 1);
st('O', p('a1', 'Each one has'), 'Own database'); st('P', p('a1', 'Each one has') + 0.15, 'Own database'); st('I', p('a1', 'Each one has') + 0.3, 'Own database');
['O', 'P', 'I'].forEach((k, i) => hot(k, p('a1', 'own database') + 0.2 + i * 0.3, 0.9));
['O', 'P', 'I'].forEach((k, i) => hot(k, p('a2', 'each one inside') + i * 0.35, 0.7));
st('O', p('a3', 'creates the order'), 'Pending'); hot('O', p('a3', 'creates the order'));
st('P', p('a3', 'authorizes'), 'Authorized'); hot('P', p('a3', 'authorizes'), 1.6);
st('I', p('a3', 'reserves the ticket'), '42 reserved'); hot('I', p('a3', 'reserves the ticket'));
st('P', p('a3', 'captures'), 'Captured'); hot('P', p('a3', 'captures'), 1.4);
st('O', p('a3', 'confirms the order'), 'Confirmed', GREEN); hot('O', p('a3', 'confirms the order'), 1, GREEN);
st('O', a.a4, 'Pending'); st('P', a.a4 + 0.1, 'Authorized'); st('I', a.a4 + 0.2, 'Own database');
st('I', p('a4', 'step fails') + 0.3, 'Failed', RED); hot('I', p('a4', 'step fails'), 1.4, RED);
st('P', p('a4', 'compensation'), 'Undone'); hot('P', p('a4', 'compensation'), 1.4);
st('O', p('a4', 'reverses'), 'Undone'); hot('O', p('a4', 'reverses'), 1.2);
hot('P', p('a5', 'payments to start'), 1.4, BLUE); hot('I', p('a5', 'inventory says no'), 0.9, RED); hot('P', p('a5', 'payments to cancel'), 1.4, RED);

/* b: messages */
['O', 'P', 'I'].forEach((k) => st(k, a.b1 + 0.1, 'Ready')); hot('I', p('b1', 'to another'), 0.9, G.g2);
hot('P', p('b2', 'An event'), 1.2); hot('P', p('b2', 'sender'), 1); hot('O', p('b2', 'who should'), 1, G.g2); hot('I', p('b2', 'who should') + 0.3, 1, G.g2); hot('I', p('b3', 'expects a result'), 1); hot('I', p('b3', 'one service'), 1.4, BLUE);
st('I', p('b4', 'is down'), 'Down', RED); hot('I', p('b4', 'is down'), a.b5 - p('b4', 'is down'), RED);
st('I', a.b5 + 0.1, 'Ready'); hot('O', p('b5', 'may want'), 1.2); hot('I', p('b5', 'may want') + 0.3, 1.2);

/* c: choreography, the good path and the failure */
['O', 'P', 'I'].forEach((k, i) => hot(k, p('c1', 'nobody') + i * 0.35, 0.7));
['O', 'P', 'I'].forEach((k, i) => { st(k, p('c1', 'listens') + i * 0.12, 'Listening'); hot(k, p('c1', 'listens') + i * 0.12, 1.4); });
st('O', p('c2', 'creates the order'), 'Pending'); fly('ev', 'OrderCreated', 'O', 'P', p('c2', 'order created'));
st('P', p('c3', 'authorizes the card'), 'Authorized'); fly('ev', 'PaymentAuthorized', 'P', 'I', p('c3', 'payment authorized'));
st('I', p('c4', 'reserves ticket'), '42 reserved'); fly('ev', 'TicketReserved', 'I', 'P', p('c4', 'ticket reserved'));
st('P', p('c5', 'captures'), 'Captured'); fly('ev', 'PaymentCaptured', 'P', 'O', p('c5', 'payment captured'));
st('O', p('c5', 'confirms the order'), 'Confirmed', GREEN); hot('O', p('c5', 'confirms the order'), 1.2, GREEN);
['O', 'P', 'I'].forEach((k, i) => hot(k, p('c6', 'services react') + i * 0.4, 0.8));
st('O', a.c7 + 0.05, 'Pending'); st('P', a.c7 + 0.1, 'Listening'); st('I', a.c7 + 0.2, 'Listening'); st('P', p('c7', 'is authorized'), 'Authorized'); hot('P', p('c7', 'is authorized'));
st('I', p('c7', 'Ben already'), 'Ben has 42', RED); hot('I', p('c7', 'Ben already'), 1.6, RED);
fly('ev', 'TicketReservationFailed', 'I', 'P', p('c7', 'ticket reservation'), {bad: true});
st('P', p('c8', 'cancels the authorization'), 'Released'); hot('P', p('c8', 'cancels the authorization'));
fly('ev', 'AuthorizationCancelled', 'P', 'O', p('c8', 'authorization cancelled'));
st('O', p('c8', 'cancels the order'), 'Cancelled', RED); hot('O', p('c8', 'cancels the order'), 1.2, RED);
['O', 'P', 'I'].forEach((k, i) => hot(k, p('c9', 'no service') + i * 0.35, 0.8));

/* d: what is easy, what is hard */
st('O', p('d1', 'Say the shop'), 'Confirmed', GREEN); st('P', p('d1', 'Say the shop') + 0.1, 'Captured'); st('I', p('d1', 'Say the shop') + 0.2, '42 reserved');
hot('P', p('d1', 'depends on'), 1.2); hot('O', p('d1', 'depends on') + 0.3, 1.2);
hot('ML', p('d2', 'email service subscribes'), 1.3); hot('RP', p('d2', 'sales report'), 1.3);
st('O', p('d2', "doesn't change"), 'No change', GREEN); hot('O', p('d2', "doesn't change"), 1.6, GREEN);
['O', 'P', 'I'].forEach((k, i) => st(k, a.d3 + i * 0.1, 'Listening'));
hot('FR', p('d3', 'before the payment'), 1.2);
st('P', p('d3', 'Payments must stop'), 'Must change', RED); hot('P', p('d3', 'Payments must stop'), 2.6, RED);
st('O', p('d3', 'orders must learn'), 'Must change', RED); hot('O', p('d3', 'orders must learn'), 2.4, RED);
hot('FR', p('d3', 'One new step'), 1); hot('P', p('d3', 'two existing'), 1.6, RED); hot('O', p('d3', 'two existing'), 1.6, RED);
st('O', a.d4, 'Listening'); st('P', a.d4 + 0.1, 'Listening'); st('I', a.d4 + 0.2, 'Listening');
['O', 'P', 'I'].forEach((k, i) => { if (i) st(k, a.d5 + i * 0.1, 'Listening'); });
hot('P', p('d4', 'payments listens'), 1.1); hot('I', p('d4', 'inventory listens'), 1.1);
hot('P', p('d4', 'cyclic'), 2, RED); hot('I', p('d4', 'cyclic'), 2, RED);
st('I', p('d4', 'Change an event'), 'Changed', RED); hot('I', p('d4', 'Change an event'), 1.2, RED);
st('P', p('d4', 'break the other'), 'Broken', RED); hot('P', p('d4', 'break the other'), 1.3, RED);
['O', 'P', 'I'].forEach((k, i) => { st(k, p('d5', "It's spread") + i * 0.3, 'Its own log'); hot(k, p('d5', "It's spread") + i * 0.3, 0.8); hot(k, p('d5', 'you search') + 0.5 + i * 0.65, 0.6); });
['O', 'P', 'I'].forEach((k, i) => { st(k, p('d6', 'shared by') + i * 0.25, 'order-815'); hot(k, p('d6', 'shared by') + i * 0.25, 1.1); hot(k, p('d6', 'one search') + 0.4, 1.4); });
hot('SB', p('d6', 'both styles') - 0.4, 1.6);

/* e: orchestration, the same two stories */
['O', 'P', 'I'].forEach((k, i) => st(k, a.e1 + 0.2 + i * 0.1, 'Ready'));
hot('ORC', p('e1', 'in charge'), 1); hot('ORC', p('e1', 'the orchestrator'), 1.2); hot('P', p('e1', 'tells each') + 0.5, 0.9, BLUE); hot('I', p('e1', 'tells each') + 0.8, 0.9, BLUE); hot('ORC', p('e2', 'inside'), 1); hot('ORC', p('e2', 'service of its own'), 1);
st('O', p('e3', 'creates the order'), 'Pending'); hot('O', p('e3', 'creates the order'), 0.9);
fly('cmd', 'Authorize payment', 'ORC', 'P', p('e3', 'authorize payment'), {by: p('e3', 'Payments does it')}); st('P', p('e3', 'Payments does it'), 'Authorized');
fly('rep', 'PaymentAuthorized', 'P', 'ORC', p('e3', 'payment authorized'));
fly('cmd', 'Reserve ticket', 'ORC', 'I', p('e4', 'reserve ticket'), {by: p('e4', 'The reply')}); st('I', p('e4', 'The reply'), '42 reserved');
fly('rep', 'TicketReserved', 'I', 'ORC', p('e4', 'ticket reserved'));
fly('cmd', 'Capture payment', 'ORC', 'P', p('e4', 'capture payment'), {by: at('The reply', p('e4', 'capture payment'))});
st('P', at('The reply', p('e4', 'capture payment')), 'Captured');
fly('rep', 'PaymentCaptured', 'P', 'ORC', p('e4', 'payment captured'), {by: p('e4', 'order is confirmed')});
st('O', p('e4', 'order is confirmed'), 'Confirmed', GREEN); hot('O', p('e4', 'order is confirmed'), 1.2, GREEN);
hot('ORC', p('e5', 'one coordinator'), 1.8); hot('P', p('e5', 'only know'), 1.3); hot('I', p('e5', 'only know') + 0.2, 1.3);
st('O', a.e6 + 0.05, 'Pending'); st('P', a.e6 + 0.1, 'Ready'); st('I', a.e6 + 0.2, 'Ready'); st('P', p('e6', 'is authorized'), 'Authorized'); hot('P', p('e6', 'is authorized'), 0.9);
fly('cmd', 'Reserve ticket', 'ORC', 'I', p('e6', 'reserve ticket'), {by: p('e6', 'inventory replies')}); st('I', p('e6', 'inventory replies'), 'Ben has 42', RED);
fly('rep', 'TicketReservationFailed', 'I', 'ORC', p('e6', 'ticket reservation'), {bad: true});
hot('ORC', p('e7', 'knows which'), 1.5);
fly('cmd', 'Cancel authorization', 'ORC', 'P', p('e7', 'cancel authorization'), {by: p('e7', 'Payments replies')}); st('P', p('e7', 'Payments replies'), 'Released');
fly('rep', 'AuthorizationCancelled', 'P', 'ORC', p('e7', 'authorization cancelled'), {by: p('e7', 'order is cancelled')});
st('O', p('e7', 'order is cancelled'), 'Cancelled', RED); hot('O', p('e7', 'order is cancelled'), 1.2, RED);
['O', 'P', 'I'].forEach((k, i) => hot(k, p('e8', 'are the same') + i * 0.2, 1));
hot('ORC', p('e8', 'who decides'), 2);

/* f: the same new step, and the risk of a big orchestrator */
st('O', a.f1, 'Pending'); st('P', a.f1 + 0.1, 'Ready'); st('I', a.f1 + 0.2, 'Ready'); st('P', p('f1', "don't change"), 'No change', GREEN); st('I', p('f1', "don't change") + 0.15, 'No change', GREEN);
hot('S0', p('f1', 'one new step'), 1.8); hot('FR2', p('f1', 'one new step'), 1.4);
hot('P', p('f1', "don't change"), 1.2, GREEN); hot('I', p('f1', "don't change") + 0.15, 1.2, GREEN);
hot('P', p('f2', "don't listen"), 1.4); hot('I', p('f2', "don't listen"), 1.4);
[0, 1, 2, 3].forEach((i) => { hot(`S${i}`, p('f2', 'whole flow') + i * 0.45, 0.6); hot(`S${i}`, p('f3', 'which step') + i * 0.35, 0.5); });
st('P', a.f3, 'Ready'); st('I', a.f3 + 0.1, 'Ready');
hot('RU', p('f3', 'every rule'), 1.1, RED);
st('I', p('f3', 'stays in inventory') + 0.4, 'Hold time'); hot('I', p('f3', 'stays in inventory') + 0.3, 1.5, GREEN);

/* g: the orchestrator crashes */
st('O', a.g1 + 0.1, 'Pending'); st('P', a.g1 + 0.2, 'Authorized'); st('I', a.g1 + 0.3, 'Ready');
fly('rep', 'PaymentAuthorized', 'P', 'ORC', p('g1', 'payment authorized') - 0.6);
const CR0 = p('g1', "Ana's money"), CR1 = a.g2 + 0.1;
hot('ORC', CR0, CR1 - CR0, RED); hot('P', p('g1', 'is reserved'), 1.1); hot('I', p('g1', 'nobody asks'), 1.2, RED);
hot('PN', p('g2', 'the row says'), 1.2);
const CR2 = a.g3 - 1.2, CR3 = p('g3', 'starts again');
hot('ORC', CR2, CR3 - CR2, RED); hot('ORC', CR3 + 0.6, 0.9, GREEN);
fly('cmd', 'Reserve ticket', 'ORC', 'I', p('g3', 'reserve ticket'), {by: p('g3', 'continues')}); st('I', p('g3', 'continues'), '42 reserved'); hot('I', p('g3', 'continues'), 1, GREEN);
const CR4 = p('g4', 'If one stops'), CR5 = a.g5 + 0.1;
hot('ORC', CR4, CR5 - CR4, RED); hot('C2', p('g4', 'several copies'), 1.2); hot('C3', p('g4', 'several copies') + 0.25, 1.2); hot('PN', p('g4', 'share this'), 1.2);
hot('C3', p('g4', 'another one'), 1.8, GREEN);
hot('BR', p('g5', 'The broker'), 1.2); hot('BR', p('g5', 'spare copies'), 1.4);
hot('BR', p('g5', "it's down"), a.h1 - p('g5', "it's down"), RED); ['O', 'P', 'I'].forEach((k) => hot(k, p('g5', 'no command'), 1.6, RED));

/* h: no reply */
st('I', a.h1, 'Ready');
fly('cmd', 'Reserve ticket', 'ORC', 'I', p('h1', 'reserve ticket'), {by: p('h1', 'no reply')}); st('I', p('h1', 'no reply'), 'No reply', RED); hot('I', p('h1', 'no reply'), 1.4, RED);
hot('TM', p('h1', 'timeout'), 1.4); hot('TM', p('h1', 'thirty seconds'), 1.2);
st('I', p('h2', 'is unknown'), 'Unknown', RED); hot('I', p('h2', 'is unknown'), 1, RED);
st('I', p('h2', 'reserved the ticket'), '42 reserved?'); hot('I', p('h2', 'reserved the ticket'), 1);
fly('rep', 'TicketReserved', 'I', 'ORC', p('h2', 'the reply was lost') - 0.3, {lost: true});
fly('cmd', 'Reserve ticket', 'ORC', 'I', p('h2', 'sends the same')); hot('I', p('h2', 'handle a repeat'), 1.4);
fly('cmd', 'Reserve ticket', 'ORC', 'I', p('h3', 'Still nothing'), {by: p('h3', 'Then compensate') - 0.2}); hot('ORC', p('h3', 'compensate'), 1);
fly('cmd', 'Cancel authorization', 'ORC', 'P', p('h3', 'Cancel the authorization'), {by: p('h3', 'and also tell')}); st('P', p('h3', 'and also tell'), 'Released');
fly('cmd', 'Release ticket', 'ORC', 'I', p('h3', 'release ticket'), {by: p('h3', 'in case')}); st('I', p('h3', 'in case'), '42 released'); st('O', p('h3', 'in case') + 0.4, 'Cancelled', RED);
st('O', a.h4 + 0.1, 'Pending'); st('P', a.h4 + 0.2, 'Authorized'); st('I', a.h4 + 0.3, '42 reserved');
fly('ev', 'TicketReserved', 'I', 'P', p('h4', 'a missing event') - 0.2, {lost: true});
hot('TM', p('h4', 'own the timer'), 1.4); hot('O', p('h4', 'orders looks'), 1.2);
st('O', p('h4', 'too long') - 0.2, 'Pending too long', RED); hot('O', p('h4', 'too long') - 0.2, 1.6, RED);

/* i: products, and calls instead of messages */
st('O', a.i1 + 0.1, 'Pending'); st('I', a.i1 + 0.3, 'Ready');
hot('ORC', p('i1', 'workflow engine'), 1.8); hot('T1', p('i1', 'Temporal'), 1.2); hot('T2', p('i1', 'Step Functions'), 1.2);
fly('cmd', 'HTTP request', 'ORC', 'I', p('i2', 'call each service')); hot('ORC', p('i2', 'wait for'), 1.4);
fly('rep', 'HTTP response', 'I', 'ORC', p('i2', 'the response'));
st('I', p('i3', 'is down'), 'Down', RED); hot('I', p('i3', 'is down'), p('i3', 'is back') - p('i3', 'is down'), RED);
fly('cmd', 'HTTP request', 'ORC', 'I', p('i3', 'the call fails') - 0.4, {lost: true});
fly('cmd', 'HTTP request', 'ORC', 'I', p('i3', 'try again') - 0.1, {lost: true});
st('I', p('i3', 'is back'), 'Ready'); hot('I', p('i3', 'is back') + 0.4, 1, GREEN);

/* j: how to choose */
hot('LP', p('j1', 'Choreography fits'), 1.4); ['O', 'P', 'I'].forEach((k, i) => hot(k, p('j1', 'few services') + i * 0.35, 0.9)); hot('RPN', p('j2', 'Orchestration fits'), 1.4);
st('O', a.j3, 'Pending'); st('P', a.j3 + 0.1, 'Ready'); st('I', a.j3 + 0.2, 'Ready');
st('P', p('j3', 'runs the purchase') + 0.45, 'Authorized'); st('I', p('j3', 'runs the purchase') + 1.05, '42 reserved'); st('P', p('j3', 'runs the purchase') + 1.65, 'Captured');
hot('ORC', p('j3', 'runs the purchase'), 1.6); st('O', p('j3', 'confirmed order'), 'Confirmed', GREEN); hot('O', p('j3', 'confirmed order'), 1, GREEN);
hot('ML', p('j3', 'the email service'), 1.3); hot('RP', p('j3', 'the sales report'), 1.3);

/* k: the interview */
hot('ORC', p('k1', 'I choose'), 1.5);
hot('P', p('k1', 'order of the steps'), 0.7); hot('I', p('k1', 'order of the steps') + 0.4, 0.7); hot('P', p('k1', 'compensations'), 1.1, RED); hot('O', p('k1', 'one place'), 1.6);
hot('ORC', p('k3', 'one more critical'), 1.4, RED); hot('ORC', p('k3', 'purchase'), 1.5); hot('ML', p('k3', 'the email'), 1.3); hot('RP', p('k3', 'the sales report'), 1.3);

/* l: one sentence */
['O', 'P', 'I'].forEach((k, i) => { st(k, a.l1 + i * 0.1, 'Listening'); hot(k, p('l2', 'each service reacts') + i * 0.35, 0.9); });
hot('ORC', p('l2', 'one coordinator'), 1.8);
['O', 'P', 'I'].forEach((k, i) => { st(k, p('l2', 'In orchestration') + 0.1 * i, 'Own work'); if (i) hot(k, p('l2', 'tells each') + i * 0.25, 1.2, BLUE); });

/* flights: end before the next one starts, and light who receives */
FLY.sort((x, y) => x.at - y.at);
FLY.forEach((f, i) => { const nx = FLY[i + 1]?.at ?? END; f.end = Math.max(f.at + 1.05, Math.min(f.at + (f.lost ? 1.9 : 2.3), nx - 0.05, f.by ?? END));
  const c = f.bad ? RED : f.k === 'cmd' ? BLUE : f.k === 'ev' ? SAND : G.g2; if (!f.lost) hot(f.b, f.end - 0.25, 0.55, c); });
Object.values(ST).forEach((l) => l.sort((x, y) => x[0] - y[0]));

/** times when nobody is there to send or to answer: no background signal starts */
const STOP: [number, number][] = [[CR0 - 0.8, CR1], [CR2 - 0.8, CR3], [CR4 - 0.8, CR5]], DOWN: [number, number][] = [...STOP, [p('i3', 'is down') - 0.8, p('i3', 'is back')]];

/* title: always says which part of the lesson this is */
const TITLE: [number, string][] = [[p('a2', 'saga'), 'Saga'], [p('a5', 'But who'), 'Who decides the next step?'], [p('b1', 'with messages'), 'Messages'], [p('b5', "That's called"), 'Publish-subscribe'],
  [p('b6', 'message broker'), 'Message broker'], [p('c1', 'first answer'), 'First answer'], [p('c6', 'choreography'), 'Choreography'], [p('d1', 'low coupling'), 'Low coupling'], [a.d3, 'Choreography'], [p('d4', 'cyclic'), 'Cyclic dependency'], [a.d5, 'Choreography'], [p('d6', 'correlation'), 'Correlation ID'],
  [p('e1', 'second answer'), 'Second answer'], [p('e5', 'orchestration'), 'Orchestration'], [p('h1', 'timeout'), 'Timeout'], [p('h4', 'choreography'), 'Choreography'], [a.i1, 'Orchestration'],
  [p('i2', 'synchronous'), 'Synchronous call'], [p('i3', 'In a queue'), 'Queue'], [p('j1', 'how do you'), 'How to choose'], [p('j3', 'mix them'), 'Both together'], [p('k1', 'interview'), 'In an interview'],
  [p('l2', 'choreography'), 'Choreography'], [p('l2', 'In orchestration'), 'Orchestration']];

/* ── pieces ── */
const Mono: React.FC<{s: string; size?: number; c?: string}> = ({s, size = 28, c = G.g1}) => <span style={{fontFamily: MONO, fontSize: size, fontWeight: 600, color: c, whiteSpace: 'pre'}}>{s}</span>;
const LOOK: Record<Kind, {I: IconT; fg: string; bg: string; bd: string}> = {
  ev: {I: Radio, fg: SAND, bg: '#16120A', bd: `2.5px dashed ${SAND}`},
  cmd: {I: Send, fg: '#0A1020', bg: BLUE, bd: `2.5px solid ${BLUE}`},
  rep: {I: CornerDownLeft, fg: G.g1, bg: G.g5, bd: `2px solid ${G.g3}`},
};
const chipW = (k: Kind, s: string) => 40 + 28 + 14 + (k === 'cmd' ? measure(s, 30, 600) : measure(s, 28, 600, MONO));
const Chip: React.FC<{k: Kind; s: string; x: number; y: number; sc?: number; bad?: boolean; o?: number}> = ({k, s, x, y, sc = 1, bad, o = 1}) => {
  const L = LOOK[k]; const w = chipW(k, s); const fg = bad ? RED : L.fg;
  return <div style={{position: 'absolute', left: x - w / 2, top: y - 31, width: w, height: 62, boxSizing: 'border-box', borderRadius: 5, border: bad ? L.bd.replace(/#\w+$/, RED) : L.bd, background: bad ? '#1A0D0C' : L.bg,
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, transform: `scale(${sc})`, opacity: o}}>
    <L.I size={28} color={fg} strokeWidth={2} />{k === 'cmd' ? <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 30, letterSpacing: '0.02em', color: fg, whiteSpace: 'pre'}}>{s}</span> : <Mono s={s} c={fg} />}</div>;
};
/** presence 0..1 with entry and exit */
const pres = (t: number, i: number, o: number, d = 0.5) => ease(clamp01((t - i) / d)) * (1 - ease(clamp01((t - o) / 0.45)));
/** box that grows, shows its content once full, and hides it before it shrinks */
const Pop: React.FC<{n: string; x: number; y: number; w: number; h: number; i: number; o?: number; children: React.ReactNode; col?: boolean; d?: number}> = ({n, x, y, w, h, i, o = END + 9, children, col, d = 0.45}) => {
  const t = useT(); const q = pres(t, i, o, d); if (q < 0.02) return null;
  return <Box name={n} s={{x, y, w: w * q, h: h * q, ...heat(t, n)}}><div style={{display: 'flex', flexDirection: col ? 'column' : 'row', alignItems: col ? 'flex-start' : 'center', gap: col ? 12 : 16, opacity: clamp01((q - 0.95) / 0.05)}}>{children}</div></Box>;
};
const Line: React.FC<{A: Obj; B: Obj; draw: number; sigs?: {at: number; c: string; back?: boolean; d?: number}[]; idle?: 0 | 1 | 2; busy?: boolean; seed?: number; quiet?: [number, number][]}> = ({A, B, draw, sigs = [], idle = 0, busy, seed = 0, quiet = []}) => {
  const t = useT(); if (draw < 0.005) return null;
  const P = (f: number): [number, number] => [mix(A.x, B.x, f), mix(A.y, B.y, f)];
  const seg = (h: number, tl: number, back: boolean | undefined, c: string, key: string, sw: number) => { if (h <= 0 || tl >= 1) return null; const [u, v] = back ? [1 - h, 1 - tl] : [tl, h]; const [x1, y1] = P(u), [x2, y2] = P(v); return <line key={key} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c} strokeWidth={sw} strokeLinecap="round" />; };
  const cyc = 2.4, n = Math.floor((t + seed) / cyc), u = ((t + seed) % cyc) / 2;
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={A.x} y1={A.y} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {draw > 0.99 && idle > 0 && !busy && !quiet.some(([q0, q1]) => n * cyc - seed >= q0 && n * cyc - seed < q1) && seg(ease(clamp01(u * 1.5)), ease(clamp01(u * 1.5 - 0.5)), idle === 2 && n % 2 === 1, G.g3, 'idle', 4)}
    {draw > 0.9 && sigs.map((g, i) => { const d = g.d ?? 0.6; return seg(ease(clamp01((t - g.at) / d)), ease(clamp01((t - g.at - d * 0.7) / d)), g.back, g.c, `s${i}`, 4); })}
  </svg>;
};
const Row: React.FC<{I: IconT; s: string; at: number; c?: string; size?: number; mono?: boolean; ic?: string}> = ({I, s, at: s0, c = G.g1, size = 28, mono, ic}) => { const t = useT(); const o = clamp01((t - s0) / 0.3);
  return <div style={{display: 'flex', alignItems: 'center', gap: 14, height: size + 12}}><div style={{opacity: o, display: 'flex'}}><I size={size - 2} color={ic ?? c} strokeWidth={2} /></div><Glyphs text={s} at={s0} size={size} color={c} mono={mono} step={0.015} /></div>; };
const Lab: React.FC<{I: IconT; s: string; size?: number; c?: string}> = ({I, s, size = 32, c = G.g1}) => (<><I size={size} color={c} strokeWidth={1.8} /><span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: size, letterSpacing: '0.02em', color: c, whiteSpace: 'pre'}}>{s}</span></>);
/** queue: a label and four places for messages */
const Queue: React.FC<{n: string; x: number; y: number; i: number; o: number; slots: [number, Kind][]; w?: number}> = ({n, x, y, i, o, slots, w = 380}) => (
  <Pop n={n} x={x} y={y} w={w} h={130} i={i} o={o} col><div style={{display: 'flex', alignItems: 'center', gap: 12, width: 268, justifyContent: 'center'}}><Lab I={Layers} s="Queue" size={26} /></div>
    <div style={{display: 'flex', gap: 12}}>{slots.map(([q, k], j) => { const L = LOOK[k]; return <div key={j} style={{width: 58, height: 42, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid ${G.g4}`, position: 'relative'}}>
      {q > 0.01 && <div style={{position: 'absolute', inset: -1.5, boxSizing: 'border-box', borderRadius: 4, border: L.bd, background: L.bg, opacity: q, transform: `translateX(${(1 - q) * -14}px)`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><L.I size={22} color={L.fg} strokeWidth={2.2} /></div>}</div>; })}</div></Pop>
);

const SVC: Record<string, {I: IconT; s: string}> = {O: {I: ShoppingCart, s: 'Orders'}, P: {I: CreditCard, s: 'Payments'}, I: {I: Package, s: 'Inventory'}};
const Service: React.FC<{k: string; s: Obj; top?: boolean}> = ({k, s, top}) => {
  const t = useT(); if (s.w < 6) return null;
  const f = clamp01((s.w - 130) / 170), o = clamp01((f - 0.92) / 0.08), {I, s: name} = SVC[k];
  let cur: St = ST[k][0]; for (const x of ST[k]) if (t >= x[0]) cur = x;
  return <Box s={{...s, ...heat(t, k)}} name={k}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', alignSelf: top ? 'flex-start' : 'center', marginTop: top ? 18 : 0, opacity: clamp01((s.w - 100) / 20)}}>
    <div style={{height: 60, display: 'flex', alignItems: 'center'}}><I size={36} color={G.g1} strokeWidth={1.7} /><div style={{width: (measure(name, 38, 600) + 18) * f, height: 50, position: 'relative'}}><span style={{position: 'absolute', left: 18, top: 0, lineHeight: '50px', fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 38, letterSpacing: '0.02em', color: D.text, whiteSpace: 'pre', opacity: o}}>{name}</span></div></div>
    <div style={{height: 50 * f * ease(clamp01((t - ST[k][1][0] + 0.35) / 0.4)), display: 'flex', alignItems: 'center', gap: 12, opacity: o * (cur[1] ? 1 : 0)}}><Database size={22} color={G.g3} strokeWidth={2} /><Roll size={28} steps={ST[k].map(([x, y]) => [x, y] as [number, string])} color={cur[2] ?? G.g2} /></div>
  </div></Box>;
};

const Main: React.FC = () => {
  const t = useT(); const ready = useFontsReady(); if (!ready) return null;
  const J1 = p('j1', 'how do you'), J2 = p('j2', 'Orchestration fits'), J3 = a.j3, INO = p('l2', 'In orchestration'), L1 = a.l1;
  const born = (s: number) => ease(clamp01((t - s) / 0.5));
  const CX = 960, TX = 740, QX = 1190;

  /* ── the orchestrator: free, or inside orders ── */
  const E1 = p('e1', 'the orchestrator'), inside: Track = [[p('e2', 'it runs inside'), 1], [p('e2', 'a service of its own') - 0.2, 0, 0.6], [a.e3 - 0.35, 1, 0.6], [a.h4, 0, 0.5], [a.i1, 1, 0.5], [J1, 0, 0.5], [J3, 1, 0.7], [L1, 0, 0.5], [INO, 1, 0.6]];
  const inn = V(t, 0, inside);
  const wide = V(t, 0, [[a.f1 + 0.1, 1, 0.8], [a.g1 - 0.1, 0, 0.7]]);
  const orcQ = V(t, 0, [[p('e1', 'one part'), 1, 0.5], [a.h4, 0, 0.45], [a.i1, 1, 0.5], [J1, 0, 0.45], [J2, 1, 0.5], [J3 - 0.05, 1], [L1, 0, 0.45], [INO, 1, 0.6]]);
  const orcJ = V(t, 0, [[J1 + 0.5, 1, 0.01], [J3, 0, 0.7]]);           // in the comparison it stands in the right panel

  /* ── services ── */
  const svcY = V(t, 800, [[a.b1 + 0.1, 540, 0.9], [a.c1, 800, 0.9]]);
  const jx = V(t, 450, [[J2 - 0.8, 0, 0.8]]);
  const jm = V(t, 0, [[J1, 1, 0.9], [J3, 0, 0.9]]);
  const bm = V(t, 0, [[a.b1 + 0.1, 1, 0.9], [a.c1, 0, 0.9]]);
  const ab = V(t, 1, [[a.b1 + 0.1, 0, 0.9]]);
  const place = (tri: [number, number], b: [number, number], m: [number, number]) => { const x = mix(mix(tri[0], b[0], bm), m[0], jm), y = mix(mix(tri[1], b[1], bm), m[1], jm); return [x, y]; };
  const [ox, oy] = place([CX, mix(330, 440, ab)], [1640, 360], [510 + jx, 385]);
  const [px, py] = place([480, 800], [290, 540], [290 + jx, 570]);
  const [ix, iy] = place([1440, 800], [1640, 720], [730 + jx, 570]);
  void svcY;
  const sw = mix(mix(360, 320, bm), 130, jm), sh = mix(170, 100, jm);
  const oIn = inn * (1 - jm);
  const O: Obj = {x: ox, y: oy + 15 * oIn, w: (sw + 100 * oIn + 720 * wide) * born(p('a1', 'orders')), h: (sh + 84 * oIn) * born(p('a1', 'orders'))};
  const P_: Obj = {x: px, y: py, w: sw * born(p('a1', 'payments')), h: sh * born(p('a1', 'payments'))};
  const I_: Obj = {x: ix, y: iy, w: sw * born(p('a1', 'and inventory')), h: sh * born(p('a1', 'and inventory'))};
  const jr = orcJ;
  const ORC: Obj = {x: mix(CX, 1410, jr), y: mix(mix(600, 410, inn), 385, jr), w: mix(mix(400, 400, inn) + 720 * wide, 130, jr) * orcQ, h: mix(88, 100, jr) * orcQ, ...heat(t, 'ORC')};
  const att = orcQ * (1 - jr);
  const SRC: Obj = {x: mix(O.x, ORC.x, att), y: mix(O.y, ORC.y, att), w: 1, h: 1};
  const pos: Record<string, Obj> = {O, P: P_, I: I_, ORC};

  /* ── wires ── */
  const TELL = p('e1', 'tells each'), INC = p('e1', 'one part'), FIND = p('d5', 'So to find') - 0.1, FC = p('d3', 'a fraud check');
  const dOP = V(t, 0, [[p('a2', 'a sequence'), 1], [a.b1, 0, 0.4], [p('c1', 'nobody'), 1], [FC - 0.1, 0, 0.4], [a.d5 + 0.4, 1], [FIND, 0, 0.35], [INC + 0.6, 1], [a.g4, 0, 0.4], [a.h1, 1]]);
  const dOI = V(t, 0, [[INC + 0.8, 1], [a.g4, 0, 0.4], [a.h1, 1], [a.h4, 0, 0.4], [a.i1 + 0.2, 1], [J1, 0, 0.4], [J3 + 0.5, 1], [L1, 0, 0.4], [INO + 0.3, 1]]);
  const dPI = V(t, 0, [[p('a2', 'a sequence') + 0.4, 1], [a.b1, 0, 0.4], [p('c1', 'nobody') + 0.3, 1], [a.d4, 0, 0.4], [a.d5 + 0.6, 1], [FIND, 0, 0.35], [a.h4 + 0.5, 1], [a.i1, 0, 0.4], [J1 + 0.6, 1], [J3, 0, 0.4], [L1 + 0.4, 1], [INO, 0, 0.4]]);
  const active = FLY.filter((f) => t >= f.at && t < f.end + 0.35);
  const on = (x: string, y: string) => active.some((f) => (f.a === x && f.b === y) || (f.a === y && f.b === x) || (x === 'S' && (f.a === y || f.b === y) && (f.a === 'ORC' || f.b === 'ORC' || f.a === 'O' || f.b === 'O')));
  const fsig = (tst: (f: Fly) => boolean, home: string[]) => FLY.filter(tst).map((f) => ({at: f.at, c: f.bad ? RED : f.k === 'cmd' ? BLUE : f.k === 'ev' ? SAND : G.g2, back: !home.includes(f.a), d: Math.max(0.6, (f.end - f.at) * 0.7)})).filter((s) => t < s.at + 4 && t > s.at - 1);
  const isO = (s: string) => s === 'O' || s === 'ORC';

  /* arcs of the cyclic dependency */
  const arcA = V(t, 0, [[p('d4', 'payments listens'), 1, 0.8], [a.d5, 0, 0.45]]), arcB = V(t, 0, [[p('d4', 'and inventory listens'), 1, 0.8], [a.d5, 0, 0.45]]);
  const cyRed = env(t, p('d4', 'cyclic'), a.d5 - 0.3);
  const arcPt = (u: number, up: boolean) => { const x0 = up ? 1260 : 660, x1 = up ? 660 : 1260, c = up ? 580 : 1020; const y = (1 - u) ** 2 * 800 + 2 * u * (1 - u) * c + u * u * 800; return [mix(x0, x1, u), y]; };
  const arc = (u0: number, u1: number, up: boolean) => Array.from({length: 25}, (_, j) => arcPt(mix(u0, u1, j / 24), up).join(',')).join(' ');
  const loop = ((t / 1.6) % 2);

  /* b: event and command */
  const M0 = p('b1', 'messages'), SPL = p('b1', 'Two kinds'), Q0 = p('b4', 'in a queue'), T0 = p('b5', 'to a topic'), SUBS = p('b5', 'Each service'), COPY = p('b5', 'its own copy'), FR0 = p('b6', 'The program'), C1 = a.c1;
  const evN = p('b2', 'Payment authorized'), cmN = p('b3', 'Reserve ticket');
  const eQ = V(t, 0, [[M0, 1, 0.5], [T0 + 0.1, 0, 0.45]]), cQ = V(t, 0, [[SPL, 1, 0.01], [Q0 + 0.5, 0, 0.45]]);
  const eX = V(t, CX, [[SPL, TX, 0.8]]), cX = V(t, CX, [[SPL, QX, 0.8]]), cY = V(t, 540, [[SPL, 720, 0.8]]);
  const sl = (i: number, o: number) => clamp01((t - i) / 0.35) * (1 - clamp01((t - o) / 0.35));
  const DR = a.b5 + 0.2;
  // the first message in stands next to the receiver, on the right, and leaves first
  const copy = sl(COPY + 0.55, C1);
  const slots2: [number, Kind][] = [[0, 'cmd'], [sl(p('b4', 'its messages'), DR + 0.9), 'cmd'], [sl(p('b4', 'keeps each'), DR + 0.45), 'cmd'], t > T0 ? [copy, 'ev'] : [sl(Q0 + 0.8, DR), 'cmd']];
  const slots1: [number, Kind][] = [[0, 'ev'], [0, 'ev'], [0, 'ev'], [copy, 'ev']];
  const Tb: Obj = {x: TX, y: 540, w: 1, h: 1}, Q1b: Obj = {x: QX, y: 360, w: 1, h: 1}, Q2b: Obj = {x: QX, y: 720, w: 1, h: 1};
  const boxed = (k: Kind, s0: string, s1: string, sw0: number, x: number, y: number, q: number, Ic0: IconT, morph: number) => { if (q < 0.02) return null;
    const m = ease(clamp01((t - morph) / 0.5)), L = LOOK[k], steps: [number, string][] = [[0, 'Message'], [morph, s0], [sw0, s1]];
    const w = 96 + Math.max(measure(s1, 32, 600), measure('Command', 32, 600)) * ease(clamp01((t - sw0 + 0.35) / 0.4)) + measure('Command', 32, 600) * (1 - ease(clamp01((t - sw0 + 0.35) / 0.4)));
    const Ic = m > 0.5 ? L.I : Ic0, fg = m > 0.5 ? L.fg : G.g1;
    return <div style={{position: 'absolute', left: x - w * q / 2, top: y - 40 * q, width: w * q, height: 80 * q, boxSizing: 'border-box', borderRadius: 5, border: m > 0.5 ? L.bd : `1.5px solid ${G.g3}`, background: m > 0.5 ? L.bg : G.g6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: clamp01((q - 0.95) / 0.05)}}><Ic size={32} color={fg} strokeWidth={2} /><Roll size={32} steps={steps} color={fg} /></div></div>; };

  const ML0 = p('d2', 'A new email'), RP0 = p('d2', 'a sales report'), ML1 = p('j3', 'the email service') - 0.5, RP1 = p('j3', 'the sales report') - 0.5;
  const mlD = V(t, 0, [[p('d2', 'email service subscribes'), 1, 0.5], [a.d3, 0, 0.35], [ML1 + 0.3, 1, 0.5], [L1, 0, 0.35]]), rpD = V(t, 0, [[RP0 + 0.4, 1, 0.5], [a.d3, 0, 0.35], [RP1 + 0.3, 1, 0.5], [L1, 0, 0.35]]);
  const MLb: Obj = {x: 1560, y: 330, w: 1, h: 1}, RPb: Obj = {x: 360, y: 330, w: 1, h: 1}, Oh: Obj = {x: 960, y: 330, w: 1, h: 1};
  const ocQ = (i: number, o: number) => pres(t, i, o, 0.6);
  const oc1 = ocQ(p('d2', 'order confirmed'), a.d3), oc2 = ocQ(p('j3', 'publishes order'), a.k1), oc = Math.max(oc1, oc2);

  const FRb: Obj = {x: 710, y: 572, w: 1, h: 1};
  const dFR = V(t, 0, [[FC + 0.35, 1, 0.6], [a.d4, 0, 0.4]]);
  const S0 = p('d5', 'So to find'), SBX = p('d6', 'Then one'), SO = a.e1;
  const sbD = V(t, 0, [[S0 + 0.4, 1, 0.5], [a.e1 - 0.1, 0, 0.3]]);
  const SB: Obj = {x: 960, y: 600, w: 1, h: 1};
  const seek = p('d5', 'you search') + 0.1;
  const steps = ['Fraud check', 'Authorize', 'Reserve', 'Capture'], stepW = (s: string) => measure(s, 26, 600) + 36;
  const newS = V(t, 0, [[p('f1', 'one new step') - 0.3, 1, 0.6]]);
  const F2 = p('f1', 'the fraud check'), dF2 = V(t, 0, [[F2 + 0.4, 1, 0.5], [a.f2, 0, 0.4]]);
  const RU0 = p('f3', "don't let"), RUM = p('f3', 'stays in'), ruQ = pres(t, RU0, RUM + 0.75), ruX = V(t, CX, [[RUM, 1440, 0.8]]), ruY = V(t, 640, [[p('f3', 'every rule'), 590, 0.5], [p('f3', 'The orchestrator'), 640, 0.5], [RUM, 800, 0.8]]);
  const RULE: [number, string][] = [[0, 'Rule'], [p('f3', 'How long'), 'Hold time']];
  const PN1 = p('g2', 'saves its state'), rowQ = V(t, 0, [[p('g2', 'payment authorized') - 0.5, 1, 0.5]]), pnD = V(t, 0, [[PN1 + 0.3, 1, 0.5], [a.g5, 0, 0.35]]), PNb: Obj = {x: 960, y: 800, w: 1, h: 1};
  const CP = p('g4', 'several copies'), cpD = V(t, 0, [[CP + 0.4, 1, 0.5], [a.g5, 0, 0.35]]);
  const BR0 = p('g5', 'The broker'), brD = V(t, 0, [[BR0 + 0.4, 1, 0.5], [a.h1, 0, 0.35]]), BRb: Obj = {x: 960, y: 635, w: 1, h: 1}, spare = V(t, 0, [[p('g5', 'spare copies'), 1, 0.6], [a.h1 - 0.1, 0, 0.3]]);
  const TM0 = p('h1', 'a timeout'), tmY = t < a.h4 + 0.7 ? 800 : 610, OWN = p('h4', 'own the timer') - 0.3, RS = p('h2', 'sends the same'), tmD = V(t, 0, [[p('h4', 'own the timer'), 1, 0.5], [a.i1, 0, 0.35]]);
  const TS = p('h1', 'thirty seconds'), bar = t < RS ? clamp01((t - TS) / (a.h2 + 0.3 - TS)) : t < a.h4 + 0.7 ? Math.max(1 - ease(clamp01((t - RS) / 0.35)), clamp01((t - RS - 0.35) / (a.h3 - RS - 0.35))) : clamp01((t - p('h4', 'orders looks')) / 2.5);
  const QC = p('i3', 'In a queue'), QB = p('i3', 'is back'), QXb: Obj = {x: 1186, y: 593, w: 1, h: 1};
  const orcSteps: [number, string][] = [[0, 'In charge'], [E1, 'Orchestrator'], [CR0, 'Stopped'], [CR1, 'Orchestrator'], [CR2, 'Stopped'], [CR3, 'Orchestrator'], [CR4, 'Stopped'], [CR5, 'Orchestrator'], [p('i1', 'workflow engine'), 'Workflow engine'], [a.i2, 'Orchestrator']];
  const orcF = clamp01((ORC.w - 200) / 180);
  const ttl = pres(t, TITLE[0][0], END + 5, 0.6);
  const anaQ = born(0.35) * (1 - ease(clamp01((t - a.b1) / 0.5)));
  const THREE = p('a1', 'Three services') - 0.1, SHOP: Obj = {x: CX, y: V(t, 650, [[THREE, 440, 0.8]]), w: 1, h: 1};
  const ANA: Obj = {x: CX, y: V(t, 400, [[THREE, 215, 0.8], [a.b1, 330, 0.6]]), w: 320 * anaQ, h: 120 * anaQ, ...heat(t, 'ANA')};
  const quest = V(t, 0, [[p('a5', 'who tells'), 1, 0.5], [a.b1 - 0.2, 0, 0.35]]);
  const rj = (dx: number): Obj => ({x: mix(1410, 1410 + dx, ease(clamp01((t - J2 - 0.3) / 0.6))), y: 570, w: 130 * pres(t, J2 + 0.3, J3 - 0.1), h: 100 * pres(t, J2 + 0.3, J3 - 0.1)});
  const RJ: [string, Obj][] = [['O', rj(-220)], ['P', rj(0)], ['I', rj(220)]];
  const rjD = V(t, 0, [[J2 + 0.8, 1, 0.5], [J3 - 0.2, 0, 0.3]]);

  return (<AbsoluteFill style={{background: D.bg}}>
    {/* comparison panels, behind the small drawings */}
    {([[510 + jx, J1 + 0.1, 'LP'], [1410, J2 - 0.3, 'RPN']] as [number, number, string][]).map(([x, i, n]) => { const q = pres(t, i, J3 - 0.1, 0.6); return q < 0.02 ? null : <Box key={n} name={n} s={{x, y: 560, w: 780 * q, h: 720 * q, ...heat(t, n)}} />; })}
    {/* broker frame, behind topic and queues */}
    {(() => { const q = pres(t, FR0, C1, 0.7); return q < 0.02 ? null : <Box name="FRAME" s={{x: 990, y: 520, w: 840 * q, h: 690 * q, ...heat(t, 'FRAME')}}><div style={{alignSelf: 'flex-start', marginTop: 18, display: 'flex', alignItems: 'center', gap: 16, opacity: clamp01((q - 0.95) / 0.05)}}><MessageSquare size={32} color={G.g1} strokeWidth={1.8} style={{opacity: clamp01((t - p('b6', 'message broker')) / 0.3)}} /><Roll size={34} steps={[[0, ''], [p('b6', 'message broker'), 'Broker'], [p('b6', 'RabbitMQ'), 'Broker: RabbitMQ']]} /></div></Box>; })()}

    {/* wires */}
    <Line A={ANA} B={t < THREE + 2.5 ? SHOP : O} draw={V(t, 0, [[p('a1', 'website') + 0.4, 1], [a.b1 - 0.1, 0, 0.3]])} idle={1} sigs={[{at: p('a1', 'she buys') + 0.3, c: BLUE}, {at: p('a3', 'Orders creates') - 0.3, c: BLUE}]} />
    <Line A={SRC} B={P_} draw={dOP} idle={2} quiet={STOP} busy={on('S', 'P')} sigs={[...fsig((f) => (isO(f.a) && f.b === 'P') || (f.a === 'P' && isO(f.b)), ['O', 'ORC']), {at: p('a3', 'Payments authorizes') - 0.5, c: BLUE}, {at: p('j3', 'runs the purchase'), c: BLUE}, {at: p('j3', 'runs the purchase') + 1.2, c: BLUE}, {at: p('l2', 'each service reacts'), c: SAND}, {at: p('l2', 'tells each'), c: BLUE}, {at: TELL, c: BLUE}, {at: p('k1', 'order of the steps') - 0.4, c: BLUE}]} />
    <Line A={P_} B={I_} draw={dPI} idle={2} seed={1.1} busy={on('P', 'I')} sigs={[...fsig((f) => (f.a === 'P' && f.b === 'I') || (f.a === 'I' && f.b === 'P'), ['P']), {at: p('a3', 'Inventory reserves') - 0.5, c: BLUE}, {at: p('a4', 'compensation') - 0.5, c: RED, back: true}, {at: p('l2', 'each service reacts') + 0.6, c: SAND}]} />
    <Line A={SRC} B={I_} draw={dOI} idle={2} quiet={DOWN} seed={0.6} busy={on('S', 'I') || (t > QC - 0.3 && t < J1)} sigs={[...fsig((f) => (isO(f.a) && f.b === 'I') || (f.a === 'I' && isO(f.b)), ['O', 'ORC']), {at: p('j3', 'runs the purchase') + 0.6, c: BLUE}, {at: p('k1', 'order of the steps'), c: BLUE}, {at: p('l2', 'tells each') + 0.3, c: BLUE}, {at: TELL + 0.3, c: BLUE}]} />
    {t > QC && t < J1 && <Line A={SRC} B={QXb} draw={1} sigs={[{at: p('i3', 'the command') - 0.3, c: BLUE}]} />}{t > QC && t < J1 && <Line A={QXb} B={I_} draw={1} sigs={[{at: QB + 0.4, c: BLUE}]} />}
    {/* b wires */}
    <Line A={{x: 290, y: 540, w: 1, h: 1}} B={{x: CX, y: 540, w: 1, h: 1}} draw={V(t, 0, [[M0 + 0.4, 1, 0.5], [SPL - 0.1, 0, 0.35]])} sigs={[{at: p('b1', 'one service'), c: G.g1, d: 0.5}]} idle={1} />
    <Line A={{x: CX, y: 540, w: 1, h: 1}} B={{x: 1640, y: 720, w: 1, h: 1}} draw={V(t, 0, [[M0 + 0.6, 1, 0.5], [SPL - 0.1, 0, 0.35]])} sigs={[{at: p('b1', 'sends to'), c: G.g1, d: 0.5}]} idle={1} />
    <Line A={{x: 290, y: 540, w: 1, h: 1}} B={Tb} draw={V(t, 0, [[p('b2', 'An event'), 1, 0.5], [C1 - 0.1, 0, 0.3]])} idle={1} sigs={[{at: p('b2', 'An event') + 0.5, c: SAND}, {at: p('b5', 'publishes it'), c: SAND}, {at: p('b6', 'runs the queues'), c: SAND}]} />
    <Line A={Q2b} B={{x: 1640, y: 720, w: 1, h: 1}} draw={V(t, 0, [[p('b3', 'A command'), 1, 0.5], [C1 - 0.1, 0, 0.3]])} idle={t > p('b4', 'is down') && t < a.b5 ? 0 : 1} sigs={[{at: p('b3', 'one service') - 0.4, c: BLUE}, {at: p('b3', 'expects a result'), c: G.g2, back: true}, {at: DR, c: BLUE, d: 0.4}, {at: DR + 0.45, c: BLUE, d: 0.4}, {at: DR + 0.9, c: BLUE, d: 0.4}]} />
    <Line A={Q1b} B={{x: 1640, y: 360, w: 1, h: 1}} draw={V(t, 0, [[SUBS + 0.3, 1, 0.5], [C1 - 0.1, 0, 0.3]])} idle={1} />
    <Line A={Tb} B={Q1b} draw={V(t, 0, [[SUBS + 0.1, 1, 0.5], [C1 - 0.1, 0, 0.3]])} idle={1} sigs={[{at: COPY, c: SAND}, {at: p('b6', 'runs the queues') + 0.5, c: SAND}]} />
    <Line A={Tb} B={Q2b} draw={V(t, 0, [[SUBS + 0.1, 1, 0.5], [C1 - 0.1, 0, 0.3]])} idle={1} sigs={[{at: COPY, c: SAND}, {at: p('b6', 'runs the queues') + 0.5, c: SAND}]} />
    {/* listeners outside the purchase */}
    <Line A={Oh} B={MLb} draw={mlD} idle={1} sigs={[p('d2', 'email service subscribes') + 0.7, p('j3', 'the email service') + 0.1, p('k3', 'the email') - 0.2].map((s) => ({at: s, c: SAND}))} />
    <Line A={Oh} B={RPb} draw={rpD} idle={1} seed={1} sigs={[RP0 + 1, p('j3', 'the sales report') + 0.1, p('k3', 'the sales report') - 0.2].map((s) => ({at: s, c: SAND}))} />
    <Line A={O} B={FRb} draw={dFR} idle={1} sigs={[{at: p('d3', 'before the payment'), c: SAND}, {at: p('d3', 'the check fails'), c: RED, back: true}]} /><Line A={FRb} B={P_} draw={dFR} idle={1} seed={1.8} sigs={[{at: p('d3', 'wait for the fraud'), c: SAND}]} />
    <Line A={{x: CX, y: 330, w: 1, h: 1}} B={{x: CX, y: 600, w: 1, h: 1}} draw={oc} sigs={[{at: p('d2', 'order confirmed') + 0.6, c: SAND}, {at: p('j3', 'publishes order') + 0.6, c: SAND}]} />
    {/* log search */}
    {([['O', 0], ['P', 1], ['I', 2]] as [string, number][]).map(([k, i]) => <Line key={k} A={SB} B={pos[k]} draw={sbD} sigs={[{at: seek + i * 0.65, c: BLUE, d: 0.45}, {at: p('d6', 'shared by') - 0.2 + i * 0.25, c: SAND}, {at: p('d6', 'one search') + 0.2, c: SAND, back: true}]} idle={1} seed={i} />)}
    <Line A={ORC} B={PNb} draw={dF2} idle={2} sigs={[{at: p('f1', 'one new step'), c: BLUE}]} />
    {/* saved state and copies */}
    <Line A={ORC} B={PNb} draw={pnD} idle={2} quiet={STOP} sigs={[{at: PN1 + 0.8, c: SAND}, {at: p('g2', 'payment authorized') - 0.4, c: SAND}, {at: p('g3', 'reads that'), c: SAND, back: true}]} />
    <Line A={{x: 400, y: 330, w: 1, h: 1}} B={PNb} draw={cpD} idle={2} seed={0.8} /><Line A={{x: 1520, y: 330, w: 1, h: 1}} B={PNb} draw={cpD} idle={2} seed={1.7} sigs={[{at: p('g4', 'another one'), c: GREEN, back: true}, {at: p('g4', 'another one') + 0.8, c: GREEN}]} />
    {(['O', 'P', 'I'] as const).map((k, i) => <Line key={k} A={BRb} B={pos[k]} draw={brD} idle={t > p('g5', "it's down") ? 0 : 2} seed={i * 0.8} />)}
    <Line A={O} B={{x: 960, y: 610, w: 1, h: 1}} draw={tmD} idle={2} sigs={[{at: p('h4', 'orders looks'), c: SAND}]} />
    {/* the small orchestration in the comparison */}
    {RJ.map(([k, o], i) => <Line key={k} A={ORC} B={o} draw={rjD} idle={2} seed={i * 0.7} />)}

    {/* cyclic dependency */}
    {([[arcA, true], [arcB, false]] as [number, boolean][]).map(([d, up]) => d < 0.005 ? null : <svg key={String(up)} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
      <polyline points={arc(0, d, up)} fill="none" stroke={`color-mix(in srgb, ${RED} ${Math.round(cyRed * 100)}%, ${G.g4})`} strokeWidth={2.5} />
      {d > 0.99 && (() => { const u = loop - (up ? 0 : 1); return u < 0 || u > 1 ? null : <polyline points={arc(Math.max(0, u - 0.25), u, up)} fill="none" stroke={cyRed > 0.5 ? RED : SAND} strokeWidth={5} strokeLinecap="round" />; })()}</svg>)}
    {arcA > 0.5 && <Chip k="ev" s="TicketReserved" x={960} y={690} sc={ease(clamp01((arcA - 0.5) * 2))} bad={t > p('d4', 'Change an event')} />}
    {arcB > 0.5 && <Chip k="ev" s="PaymentAuthorized" x={960} y={910} sc={ease(clamp01((arcB - 0.5) * 2))} />}

    {/* messages that travel: they leave from behind one box and end behind the other */}
    {FLY.map((f, i) => { if (t < f.at || t > f.end + 0.4) return null; const u = (t - f.at) / (f.end - f.at); const A0 = pos[f.a], B0 = pos[f.b];
      const lim = f.lost ? 0.5 : 1; const q = u < 0.3 ? 0.44 * ease(u / 0.3) : f.lost ? mix(0.44, lim, ease(clamp01((u - 0.3) / 0.3))) : u < 0.7 ? mix(0.44, 0.56, (u - 0.3) / 0.4) : mix(0.56, 1, ease(clamp01((u - 0.7) / 0.3)));
      if (!f.lost && u >= 1) return null; const gone = f.lost ? ease(clamp01((u - 0.85) / 0.2)) : 0; if (gone >= 1) return null;
      const near = Math.min(q, 1 - q) / 0.44; return <Chip key={i} k={f.k} s={f.s} bad={f.bad || (f.lost && u > 0.55)} x={mix(A0.x, B0.x, q)} y={mix(A0.y, B0.y, q)} sc={mix(0.55, 1, clamp01(near * 1.3)) * (1 - gone)} />; })}
    {oc > 0.01 && <Chip k="ev" s="OrderConfirmed" x={960} y={mix(360, 600, oc)} sc={mix(0.55, 1, oc)} />}
    {ruQ > 0.02 && <div style={{position: 'absolute', left: ruX - 130 * ruQ, top: ruY - 40 * ruQ, width: 260 * ruQ, height: 80 * ruQ, boxSizing: 'border-box', borderRadius: 5, background: G.g6, border: `2px solid ${t > RUM ? GREEN : heat(t, 'RU').hot > 0.3 ? RED : G.g3}`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14, opacity: clamp01((ruQ - 0.95) / 0.05)}}><Timer size={30} color={G.g1} strokeWidth={2} /><Roll size={32} steps={RULE} /></div></div>}

    {/* b: messages, queue, topic */}
    {boxed('ev', 'Event', 'PaymentAuthorized', evN, eX, 540, eQ, MessageSquare, p('b2', 'An event'))}
    {boxed('cmd', 'Command', 'Reserve ticket', cmN, cX, cY, cQ, MessageSquare, p('b3', 'A command'))}
    <Pop n="TOPIC" x={TX} y={540} w={280} h={130} i={T0} o={C1}><Lab I={Radio} s="Topic" c={SAND} /></Pop>
    <Queue n="Q1" x={QX} y={360} i={SUBS} o={C1} slots={slots1} /><Queue n="Q2" x={QX} y={720} i={Q0} o={C1} slots={slots2} />
    {quest > 0.02 && <div style={{position: 'absolute', left: 960 - 50, top: 640 - 50, width: 100, height: 100, transform: `scale(${quest * (1 + 0.05 * Math.sin(t * 4))})`}}><CircleHelp size={100} color={SAND} strokeWidth={1.6} /></div>}

    {/* boxes around the purchase */}
    <Pop n="ML" x={1560} y={330} w={320} h={120} i={ML0} o={a.d3}><Lab I={Mail} s="Email" size={36} /></Pop><Pop n="RP" x={360} y={330} w={320} h={120} i={RP0} o={a.d3}><Lab I={ChartColumn} s="Sales report" size={32} /></Pop>
    <Pop n="ML" x={1560} y={330} w={320} h={120} i={ML1} o={L1}><Lab I={Mail} s="Email" size={36} /></Pop><Pop n="RP" x={360} y={330} w={320} h={120} i={RP1} o={L1}><Lab I={ChartColumn} s="Sales report" size={32} /></Pop>
    <Pop n="FR" x={710} y={572} w={310} h={100} i={FC} o={a.d4}><Lab I={ShieldCheck} s="Fraud check" /></Pop>
    <Pop n="FR2" x={960} y={800} w={310} h={110} i={F2} o={a.f2 + 0.1}><Lab I={ShieldCheck} s="Fraud check" /></Pop>
    {(() => { const q = pres(t, S0, SO), g = V(t, 0, [[SBX, 1, 0.7]]); return q < 0.02 ? null : <Box name="SB" s={{x: 960, y: mix(600, 625, g), w: mix(380, 460, g) * q, h: mix(100, 300, g) * q, ...heat(t, 'SB')}}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 * g, opacity: clamp01((q - 0.95) / 0.05)}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center', gap: 16}}>{t < p('d6', 'one ID') ? <Search size={32} color={G.g1} strokeWidth={2} /> : <Tag size={32} color={SAND} strokeWidth={2} />}<Roll size={34} steps={[[0, "Ana's order"], [p('d6', 'one ID'), 'order-815']]} /></div>
      {g > 0.98 && <div style={{display: 'flex', flexDirection: 'column', gap: 4}}>{['OrderCreated', 'PaymentAuthorized', 'TicketReservationFailed', 'AuthorizationCancelled'].map((s, i) => <Row key={s} I={Radio} s={s} at={SBX + 0.75 + i * 0.3} mono size={26} c={i === 2 ? RED : SAND} />)}</div>}</div></Box>; })()}
    {/* saved state */}
    <Pop n="PN" x={960} y={800} w={460} h={mix(90, 180, rowQ)} i={PN1} o={a.g5} col><Row I={Database} s="Saga state" at={PN1 + 0.45} size={30} />
      <div style={{height: 88 * rowQ, marginTop: -12 * (1 - rowQ), display: 'flex', flexDirection: 'column', gap: 12}}>{([[Check, GREEN, p('g2', 'payment authorized'), 'PaymentAuthorized', 'TicketReserved'], [Send, BLUE, p('g2', 'next step'), 'Next: Reserve ticket', 'Next: Capture payment']] as [IconT, string, number, string, string][]).map(([I, c, s0, x, y]) => <div key={x} style={{height: 38, display: 'flex', alignItems: 'center', gap: 14}}><div style={{opacity: clamp01((t - s0) / 0.3), display: 'flex'}}><I size={24} color={c} strokeWidth={2} /></div><Roll size={26} color={G.g1} steps={[[0, ''], [s0, x], [p('g3', 'continues') + 0.7, y]]} /></div>)}</div></Pop>
    <Pop n="C2" x={400} y={330} w={350} h={110} i={CP} o={a.g5}><Lab I={Workflow} s="Orchestrator" /></Pop><Pop n="C3" x={1520} y={330} w={350} h={110} i={CP + 0.2} o={a.g5}><Lab I={Workflow} s="Orchestrator" /></Pop>
    {spare > 0.02 && [2, 1].map((j) => <Box key={j} name={`SP${j}`} s={{x: 960 + 18 * j * spare, y: 635 - 18 * j * spare, w: 400, h: 110, ...heat(t, 'BR')}} />)}
    {(() => { const q = pres(t, BR0, a.h1); return q < 0.02 ? null : <Box name="BR" s={{x: 960, y: 635, w: 400 * q, h: 110 * q, ...heat(t, 'BR')}}><div style={{display: 'flex', alignItems: 'center', gap: 16, opacity: clamp01((q - 0.95) / 0.05)}}><MessageSquare size={32} color={G.g1} strokeWidth={1.8} /><Roll size={32} steps={[[0, 'Message broker'], [p('g5', "it's down"), 'Broker down']]} /></div></Box>; })()}
    {(() => { const q = Math.max(pres(t, TM0, a.h4), pres(t, OWN, a.i1)); return q < 0.02 ? null : <Box name="TM" s={{x: 960, y: tmY, w: 360 * q, h: 120 * q, ...heat(t, 'TM')}}><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, opacity: clamp01((q - 0.95) / 0.05)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16, height: 44}}><Clock size={32} color={G.g1} strokeWidth={2} /><Roll size={34} steps={[[0, 'Timeout'], [p('h1', 'thirty seconds'), '30 seconds'], [a.h4 + 0.7, 'Timer']]} /></div>
      <div style={{width: 260, height: 6, background: G.g5}}><div style={{width: 260 * clamp01(bar), height: 6, background: SAND}} /></div></div></Box>; })()}
    {/* workflow engine */}
    <Pop n="WE" x={960} y={800} w={440} h={190} i={p('i1', 'runs your steps')} o={a.i2} col><Row I={Workflow} s="Runs the steps" at={p('i1', 'runs your steps') + 0.4} size={30} ic={SAND} /><Row I={Database} s="Saves the state" at={p('i1', 'saves the state')} size={30} ic={SAND} /><Row I={RotateCw} s="Timeouts, retries" at={p('i1', 'timeouts')} size={30} ic={SAND} /></Pop>
    <Pop n="T1" x={400} y={330} w={340} h={110} i={p('i1', 'Temporal')} o={a.i2}><Lab I={Cog} s="Temporal" /></Pop><Pop n="T2" x={1510} y={330} w={440} h={110} i={p('i1', 'Step Functions') - 0.6} o={a.i2}><Lab I={Cog} s="AWS Step Functions" /></Pop>
    <Queue n="QX" x={1186} y={593} w={320} i={QC} o={J1 - 0.1} slots={[[0, 'cmd'], [0, 'cmd'], [0, 'cmd'], [sl(p('i3', 'the command') + 0.25, QB + 0.3), 'cmd']]} />
    {/* comparison text */}
    {([[510 + jx, 'Choreography', J1 + 0.7, 'Short flow, few services', p('j1', 'a short flow'), 'No single view of the flow', p('j1', 'no single place')], [1410, 'Orchestration', J2 + 0.3, 'Many steps or time limits', p('j2', 'many steps'), 'One more critical part', p('j2', 'one more critical')]] as [number, string, number, string, number, string, number][]).map(([x, h, h0, g, g0, c, c0]) => t < h0 || t > J3 + 0.1 ? null :
      <div key={h} style={{position: 'absolute', left: x - 350, width: 700, top: 225, height: 660, opacity: 1 - clamp01((t - J3 + 0.45) / 0.3)}}>
        <div style={{textAlign: 'center', height: 70}}><Glyphs text={h} at={h0} size={44} color={SAND} /></div>
        <div style={{position: 'absolute', top: 470, left: 90, display: 'flex', flexDirection: 'column', gap: 26}}><Row I={Check} s={g} at={g0} size={36} ic={GREEN} /><Row I={TriangleAlert} s={c} at={c0} size={36} ic={RED} /></div></div>)}
    {/* interview notes */}
    <Pop n="KN" x={960} y={800} w={440} h={190} i={a.k2 - 0.2} o={L1} col><Row I={Database} s="State saved" at={p('k2', 'save that state')} size={30} ic={SAND} /><Row I={Layers} s="Several copies" at={p('k2', 'several copies')} size={30} ic={SAND} /><Row I={Clock} s="Timeouts" at={p('k2', 'a timeout')} size={30} ic={SAND} /></Pop>

    <Pop n="SHOP" x={CX} y={SHOP.y} w={360} h={170} i={p('a1', 'website')} o={p('a1', 'orders') + 0.5}><Lab I={Store} s="Ticket shop" size={36} /></Pop>
    {/* Ana and the services */}
    {anaQ > 0.02 && <Box s={ANA} name="ANA"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: clamp01((anaQ - 0.95) / 0.05)}}><div style={{height: 54, display: 'flex', alignItems: 'center', gap: 16}}><Lab I={User} s="Ana" size={36} /></div>
      <div style={{height: 40 * ease(clamp01((t - p('a1', 'ticket forty-two') + 0.3) / 0.35)), display: 'flex', alignItems: 'center', gap: 12, opacity: clamp01((t - p('a1', 'ticket forty-two')) / 0.3)}}><Glyphs text="Ticket 42" at={p('a1', 'ticket forty-two')} size={28} color={SAND} /></div></div></Box>}
    <Service k="P" s={P_} /><Service k="I" s={I_} /><Service k="O" s={O} top={oIn > 0.001} />
    {RJ.map(([k, o]) => o.w < 6 ? null : <Service key={'r' + k} k={k} s={o} />)}
    {/* the orchestrator sits on top of orders */}
    {orcQ > 0.02 && <Box s={ORC} name="ORC"><div style={{display: 'flex', alignItems: 'center', opacity: clamp01((orcQ - 0.95) / 0.05)}}><Workflow size={32} color={SAND} strokeWidth={1.8} />
      {orcF > 0.9 && <div style={{marginLeft: 16}}><Roll size={32} steps={orcSteps} /></div>}
      {wide > 0.98 && <div style={{display: 'flex', marginLeft: 36}}>{steps.map((s, i) => { const g = i === 0 ? newS : 1; const h = heat(t, `S${i}`); const e = ease(clamp01((t - a.f1 - 0.9 - i * 0.12) / 0.4));
        return <div key={s} style={{width: (stepW(s) + 14) * g, height: 52, display: 'flex', alignItems: 'center'}}>{g > 0.02 && <div style={{width: stepW(s) * g, height: 52, boxSizing: 'border-box', borderRadius: 4, border: `1.5px solid color-mix(in srgb, ${SAND} ${Math.round(h.hot * 100)}%, ${G.g3})`, background: `color-mix(in srgb, ${SAND} ${Math.round(h.hot * 22)}%, ${G.g5})`, opacity: i === 0 ? 1 : e, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 600, fontSize: 26, letterSpacing: '0.02em', color: G.g1, whiteSpace: 'pre', opacity: clamp01((g - 0.95) / 0.05)}}>{s}</span></div>}</div>; })}</div>}
    </div></Box>}

    {/* title */}
    {ttl > 0.01 && <div style={{position: 'absolute', left: 0, width: W, top: 60, textAlign: 'center', opacity: ttl, transform: `translateY(${(1 - ttl) * 12}px)`}}><Roll size={52} steps={TITLE} color={SAND} /></div>}
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Choreography vs orchestration', 'Two ways to run one purchase over three services');
