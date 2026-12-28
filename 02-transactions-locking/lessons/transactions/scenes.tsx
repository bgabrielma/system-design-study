/**
 * Transactions (narrator am_michael). One continuous scene in three columns:
 *   Left: Ana (and, for the payment, the card provider). Middle: the API server and its commands, over a second box
 *   that is first another session and later the connection pool. Right: the database, with two parts:
 *   what is permanent, and the open transaction.
 * The story is written as tracks (labels, tones, presence, signals), filled in time order below. The drawing only reads them.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {BookOpen, Check, CircleHelp, Clock, CreditCard, Database, Fingerprint, Flag, Gift, History, Layers, Lock, Mail, Pencil, Play, Plug, Save, Server, Table2, Undo2, User, Users, X as XIcon} from 'lucide-react';
import {D, makePoster, makeStage, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
/** time of a phrase, searched from the start of a script line */
const p = (id: string, phrase: string) => at(phrase, a[id] - 0.05);

/* ── tracks ── */
type Steps = [number, string][];
type Tone = 'idle' | 'sent' | 'pend' | 'ok' | 'bad';
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
const LAB: Record<string, Steps> = {}, TON: Record<string, [number, Tone][]> = {}, NUM: Record<string, [number, number, number][]> = {};
const SIG: Record<string, LSig[]> = {S: [], P: [], c1: [], c2: [], c3: [], card: [], pay: [], ana: []};
const lab = (k: string, t: number, s: string) => { (LAB[k] ??= []).push([t, s]); };
const tone = (k: string, t: number, s: Tone, until?: number) => { (TON[k] ??= []).push([t, s]); if (until !== undefined) TON[k].push([until, 'idle']); };
const set = (k: string, t: number, v: number, d = 0.5) => { (NUM[k] ??= []).push([t, v, d]); };
const on = (t: number, ...ks: string[]) => ks.forEach((k, i) => set(k, t + i * 0.1, 1));
const off = (t: number, ...ks: string[]) => ks.forEach((k) => set(k, t, 0));
const sig = (w: string, t: number, c: string, back = false, d = 0.45, stop?: number) => SIG[w].push({at: t, c, back, d, stop});

/** One command: the row lights up, the signal goes to the database, the answer comes back. via 0 = the direct session, 1-3 = a pool connection. */
const cmd = (t: number, row: string, res: Tone = 'ok', via = 0) => {
  const c = res === 'bad' ? RED : SAND;
  tone(row, t, 'sent'); tone(row, t + 0.95, res);
  if (via === 0) { sig('S', t, BLUE); sig('S', t + 0.6, c, true); return; }
  sig('P', t, BLUE, false, 0.3); sig(`c${via}`, t + 0.25, BLUE, false, 0.35); sig(`c${via}`, t + 0.75, c, true, 0.35); sig('P', t + 1.05, c, true, 0.3);
};
const T1 = 'id = 7, tickets_left = 1', T0 = 'id = 7, tickets_left = 0', NOO = 'No order', ANA = 'buyer = Ana';
const ROWS = ['id', 'begin', 'w1', 'w2', 'sp', 'note', 'payin', 'end', 'payout', 'drv'];
const open = (t: number, label = 'Transaction open') => { on(t, 'tx'); lab('tx', t - 0.1, label); tone('tx', t, 'pend'); };
const close = (t: number, label?: string, good = false) => {
  if (label) { lab('tx', t - 0.7, label); tone('tx', t - 0.7, good ? 'ok' : 'bad'); }
  off(t, 'tx'); off(t + 0.5, 'p1', 'p2', 'p3', 'p4'); tone('tx', t + 0.6, 'idle'); ['p1', 'p2', 'p3', 'p4'].forEach((k) => tone(k, t + 0.6, 'idle'));
};
const reset = (t: number, data = true) => {
  ROWS.forEach((r) => tone(r, t, 'idle')); lab('end', t, 'COMMIT'); lab('begin', t, 'BEGIN'); lab('w1', t, '1. Lower tickets_left'); lab('w2', t, "2. Insert Ana's order");
  tone('api', t, 'idle'); tone('db', t, 'idle'); tone('sT', t, 'idle'); tone('sO', t, 'idle');
  if (data) { lab('sT', t, T1); lab('sO', t, NOO); }
};
const st = (t: number, s: string) => lab('api', t, s);
const ana = (t: number, s: string) => lab('ana', t, s);
const title = (t: number, s: string) => { lab('title', t, s); set('title', t, 1, 0.4); };
const saved = (t: number, tk: string | null, od: string | null) => { if (tk) lab('sT', t, tk); if (od) lab('sO', t + 0.1, od); };
const crash = (t: number) => { set('dead', t, 1, 0.1); tone('api', t, 'bad'); st(t, 'Crashed'); };
const alive = (t: number, s = 'Running') => { set('dead', t, 0, 0.1); tone('api', t, 'idle'); st(t, s); };
const wire = (t: number, v: number, d = 0.5) => set('S', t, v, d);

/* first values */
lab('title', 0, ' '); lab('payS', 0, 'No payment'); lab('ana', 0, 'On the website'); lab('api', 0, 'Running'); lab('db', 0, 'Database'); lab('sv', 0, 'Tables'); lab('sT', 0, 'id = 7'); lab('sO', 0, 'One row per purchase'); lab('old', 0, 'Old versions: 1');
lab('tx', 0, 'Transaction open'); lab('p1', 0, 'tickets_left = 0'); lab('p2', 0, ANA); lab('p3', 0, 'Savepoint'); lab('p4', 0, 'Gift note');
lab('begin', 0, 'BEGIN'); lab('w1', 0, '1. Lower tickets_left'); lab('w2', 0, "2. Insert Ana's order"); lab('end', 0, 'COMMIT'); lab('sp', 0, 'SAVEPOINT'); lab('note', 0, '3. Insert the gift note'); lab('payin', 0, 'Pay by card'); lab('payout', 0, 'Pay by card'); lab('id', 0, 'Purchase ID: A-81'); lab('drv', 0, 'Driver');
lab('low', 0, 'Another session'); lab('lowS', 0, 'Reading'); lab('c1', 0, 'Connection 1'); lab('c2', 0, 'Connection 2'); lab('c3', 0, 'Connection 3');
lab('card', 0, 'Another system'); lab('cardS', 0, 'Slow answer'); lab('cap', 0, 'Connection');

/* ── a: a purchase is two writes ── */
const T_API = p('a2', 'API server'), T_DB = p('a2', 'in a database');
set('ana', p('a1', 'Ana'), 1, 0.6); ana(p('a1', 'she buys'), 'Buying'); tone('ana', p('a1', 'last ticket'), 'pend', p('a2', 'reaches'));
set('api', T_API - 0.1, 1, 0.8); sig('ana', T_API + 0.9, BLUE); tone('api', p('a2', 'own program'), 'pend', T_DB);
set('db', T_DB, 1, 0.8); lab('db', T_DB + 1.2, 'PostgreSQL');
tone('db', p('a3', 'Two tables'), 'pend', p('a3', 'In the table events')); set('sv', p('a3', 'In the table events') - 0.1, 1); on(p('a3', 'In the table events'), 'sT'); tone('sT', p('a3', 'the table events'), 'pend', p('a3', 'In the table orders')); lab('sT', p('a3', 'tickets left'), T1);
on(p('a3', 'the table orders'), 'sO'); tone('sO', p('a3', 'the table orders'), 'pend', a.a4); lab('sO', a.a4, NOO);
tone('api', p('a4', 'two writes'), 'pend', p('a4', 'A write is')); tone('db', p('a4', 'changes data'), 'pend', p('a4', 'One lower'));
on(p('a4', 'One lower'), 'w1'); tone('w1', p('a4', 'lower'), 'pend', p('a4', 'Two insert')); on(p('a4', 'Two insert'), 'w2'); tone('w2', p('a4', 'insert'), 'pend', a.a5);
wire(p('a5', 'opens a connection'), 1, 0.8); set('cap', p('a5', 'connection to'), 1); lab('cap', p('a5', 'share a session'), 'Session'); tone('cap', p('a5', 'share a session'), 'pend', a.a6 + 0.6);
sig('S', p('a6', 'sends commands'), BLUE); tone('api', p('a6', 'the server'), 'sent', p('a6', 'And the')); sig('S', p('a6', 'answers them'), SAND, true); tone('db', p('a6', 'database answers'), 'pend', p('a6', 'one after') + 0.5);
sig('S', p('a6', 'one after'), BLUE); sig('S', p('a6', 'one after') + 0.7, SAND, true); sig('S', p('a6', 'one after') + 1.4, BLUE); sig('S', p('a6', 'one after') + 2.1, SAND, true);

/* ── b: the crash ── */
cmd(p('b1', 'sends'), 'w1'); lab('sT', p('b1', 'Tickets left'), T0); tone('sT', p('b1', 'Tickets left'), 'ok', a.b2);
tone('w2', p('b2', 'second write'), 'bad'); crash(p('b2', 'crashes')); wire(p('b2', 'crashes') + 0.6, 0); off(p('b2', 'crashes') + 0.6, 'cap');
tone('db', p('b3', 'the database'), 'pend', p('b3', 'Zero')); tone('sT', p('b3', 'Zero'), 'bad'); tone('sO', p('b3', 'no order'), 'bad');
ana(p('b4', 'has nothing'), 'No ticket'); tone('ana', p('b4', 'has nothing'), 'bad', a.c2); tone('sO', a.b4, 'idle'); tone('sT', p('b4', 'buy that'), 'idle'); tone('sT', p('b4', 'buy that') + 0.5, 'bad', a.c2);

/* ── c: autocommit ── */
tone('w1', p('c1', 'half a purchase'), 'pend'); tone('w1', a.c2, 'ok'); tone('sO', p('c1', 'half a purchase'), 'bad', a.c2);
tone('w1', p('c2', 'each command'), 'pend'); tone('w1', p('c2', 'succeeds'), 'ok'); lab('sv', p('c2', 'change permanent'), 'Permanent'); tone('sv', p('c2', 'change permanent'), 'pend', a.c3); title(p('c2', 'called autocommit'), 'Autocommit');
tone('sT', p('c3', 'already permanent'), 'pend'); tone('sT', p('c3', 'too late') + 1.2, 'idle'); tone('api', p('c3', 'The crash'), 'idle'); tone('api', p('c3', 'The crash') + 0.4, 'bad');
alive(a.c4); wire(a.c4 + 0.1, 1); on(a.c4 + 0.3, 'cap'); off(a.c4, 'w2'); tone('w1', a.c4, 'idle'); tone('w2', a.c4, 'idle'); ana(a.c4, 'Buying'); lab('w1', p('c4', 'single command'), 'One command');
cmd(p('c4', 'One command'), 'w1'); lab('sT', p('c4', 'a thousand') - 0.2, '1,000 rows changed'); tone('sT', p('c4', 'a thousand'), 'ok', a.c5);
reset(a.c5); on(a.c5, 'w2'); tone('w1', p('c5', 'two commands'), 'pend'); tone('w2', p('c5', 'two commands') + 0.3, 'pend'); tone('db', p('c5', 'nobody told'), 'bad', p('c5', 'belong')); tone('w1', a.d1, 'idle'); tone('w2', a.d1, 'idle');

/* ── d: the transaction ── */
title(p('d1', 'a transaction'), 'Transaction'); on(p('d1', 'a group'), 'begin'); on(p('d1', 'a group') + 0.3, 'end');
['begin', 'w1', 'w2', 'end'].forEach((r, i) => { tone(r, p('d1', 'one unit') + i * 0.08, 'pend'); tone(r, p('d1', 'all of') + i * 0.08, 'ok'); tone(r, p('d1', 'or none') + i * 0.08, 'bad'); tone(r, a.d2 + i * 0.05, 'idle'); });
cmd(p('d2', 'begin') - 0.2, 'begin'); open(p('d2', 'begin') + 0.4);
cmd(p('d3', 'sends the first'), 'w1', 'pend'); on(p('d3', 'sends the first') + 0.7, 'p1'); tone('p1', p('d3', 'tickets left'), 'pend'); tone('cap', p('d3', 'Inside this'), 'pend', p('d3', 'But the')); lab('tx', p('d3', 'only pending'), 'Pending, not committed');
on(p('d3', 'every other') - 0.6, 'low'); on(p('d3', 'every other'), 'c2w'); sig('c2', p('d3', 'every other') + 0.6, BLUE); sig('c2', p('d3', 'still reads') + 0.1, SAND, true); lab('lowS', p('d3', 'still reads'), 'Reads 1'); tone('low', p('d3', 'still reads'), 'pend', a.d4); tone('sT', p('d3', 'still reads'), 'pend', a.d4);
cmd(p('d4', 'second write') - 0.1, 'w2', 'pend'); on(p('d4', 'second write') + 0.6, 'p2'); tone('p2', p('d4', 'pending'), 'pend');
cmd(p('d5', 'commit') - 0.1, 'end'); close(p('d5', 'become permanent') + 1.0, 'Committed', true); saved(p('d5', 'become permanent'), T0, ANA); tone('sT', p('d5', 'become permanent'), 'ok'); tone('sO', p('d5', 'become permanent') + 0.1, 'ok');
['w1', 'w2'].forEach((r) => tone(r, p('d5', 'become permanent'), 'ok')); sig('c2', p('d5', 'other sessions'), BLUE); sig('c2', p('d5', 'can see them'), SAND, true); lab('lowS', p('d5', 'can see them') + 0.3, 'Reads 0'); tone('low', p('d5', 'can see them') + 0.2, 'ok', a.d6);
reset(a.d6, false); tone('cap', p('d6', 'One session'), 'pend', p('d6', 'But many')); tone('tx', a.d6, 'idle'); cmd(p('d6', 'one transaction'), 'begin'); tone('begin', p('d6', 'But many'), 'idle');
tone('low', p('d6', 'many sessions'), 'pend', p('d6', 'What each')); sig('S', p('d6', 'many sessions'), BLUE); sig('c2', p('d6', 'many sessions') + 0.2, BLUE); sig('S', p('d6', 'can run'), SAND, true); sig('c2', p('d6', 'can run') + 0.2, SAND, true); sig('c2', p('d6', 'What each'), BLUE); sig('c2', p('d6', 'What each') + 0.7, SAND, true);
reset(a.d7); lab('lowS', a.d7, 'Two reads'); tone('low', p('d7', 'Reads'), 'sent'); sig('c2', p('d7', 'several of'), BLUE); sig('c2', p('d7', 'several of') + 0.6, SAND, true); lab('lowS', p('d7', 'several of') + 0.9, 'First read: 1');
sig('S', p('d7', 'by default'), BLUE); lab('sT', p('d7', 'by default') + 0.6, T0); tone('sT', p('d7', 'by default') + 0.6, 'pend'); sig('c2', p('d7', 'commit alone'), BLUE); sig('c2', p('d7', 'commit alone') + 0.6, RED, true); lab('lowS', p('d7', 'commit alone') + 1.0, 'Second read: 0'); tone('low', p('d7', 'commit alone') + 0.9, 'bad', p('d7', 'Lesson 3') + 1.2); tone('sT', p('d7', 'Lesson 3'), 'idle');

/* ── e: the crash again ── */
off(a.e1 - 0.2, 'low', 'c2w'); reset(a.e1);
cmd(p('e1', 'Begin') - 0.1, 'begin'); open(p('e1', 'Begin') + 0.3); cmd(p('e1', 'First write') - 0.1, 'w1', 'pend'); on(p('e1', 'First write') + 0.5, 'p1'); tone('p1', p('e1', 'First write') + 0.6, 'pend');
crash(p('e1', 'crashes')); wire(p('e2', 'closes'), 0); lab('cap', p('e2', 'session ends') - 0.4, 'Session over'); off(p('e2', 'And the'), 'cap'); tone('end', p('e2', 'never got'), 'bad'); tone('tx', p('e2', 'the transaction'), 'bad');
tone('db', p('e3', 'throws'), 'pend', p('e3', "That's")); close(p('e3', 'away') + 0.4, 'Rolled back'); title(p('e3', 'a rollback'), 'Rollback'); ['begin', 'w1', 'w2', 'end'].forEach((r, i) => tone(r, p('e3', 'undoes') + (3 - i) * 0.25, 'idle'));
tone('sT', p('e4', 'still 1'), 'ok'); tone('sO', p('e4', 'no order'), 'ok'); tone('sT', a.e5, 'idle'); tone('sO', a.e5, 'idle'); alive(p('e4', 'Ana can')); ana(p('e4', 'can try'), 'Trying again'); tone('ana', p('e4', 'can try'), 'ok', a.e5); lab('cap', p('e4', 'Ana can') - 0.3, 'Session'); wire(p('e4', 'Ana can'), 1); on(p('e4', 'Ana can'), 'cap');
cmd(p('e4', 'nothing is half'), 'begin'); open(p('e4', 'nothing is half') + 0.5); cmd(p('e4', 'nothing is half') + 1.0, 'w1', 'pend'); on(p('e4', 'nothing is half') + 1.6, 'p1'); tone('p1', p('e4', 'nothing is half') + 1.7, 'pend');
wire(p('e5', 'network'), 0); off(p('e5', 'network'), 'cap'); st(p('e5', 'network'), 'No network'); tone('api', p('e5', 'network'), 'bad', p('e5', 'it rolls')); tone('db', p('e5', 'database sees'), 'pend', p('e5', 'it rolls')); close(p('e5', 'rolls the open') + 1.0, 'Rolled back');
reset(p('e5', 'transaction back') + 0.4, false); st(p('e5', 'transaction back') + 0.4, 'Running'); wire(p('e5', 'transaction back') + 0.4, 1); on(p('e5', 'transaction back') + 0.5, 'cap');
saved(p('e5', 'transaction back') + 1.2, T0, ANA); ana(p('e5', 'transaction back') + 1.2, 'Has the ticket'); ana(a.f1, 'Buying'); open(a.e6 - 0.2, 'Another purchase, pending'); set('p2', a.e6 + 0.2, 1); lab('p2', a.e6 - 0.3, 'Another order'); tone('p2', a.e6 + 0.3, 'pend');
tone('db', p('e6', 'crashes'), 'bad'); set('dbdead', p('e6', 'crashes'), 1, 0.1); wire(p('e6', 'crashes') + 0.4, 0); off(p('e6', 'crashes') + 0.4, 'cap'); tone('db', p('e6', 'restart'), 'idle'); set('dbdead', p('e6', 'restart'), 0, 0.1);
tone('sT', p('e6', 'committed changes'), 'ok'); tone('sO', p('e6', 'committed changes') + 0.1, 'ok'); close(p('e6', 'pending changes') + 0.9, 'Rolled back'); wire(p('e6', 'Lesson 2'), 1); on(p('e6', 'Lesson 2'), 'cap');

/* ── f: an error inside the transaction ── */
reset(a.f1); lab('p2', a.f1 + 1, ANA); cmd(p('f1', 'ask for'), 'begin'); open(p('f1', 'ask for') + 0.5); cmd(p('f1', 'a rollback'), 'w1', 'pend'); on(p('f1', 'a rollback') + 0.6, 'p1'); tone('p1', p('f1', 'a rollback') + 0.7, 'pend');
lab('sO', p('f1', 'has a rule'), 'Every order needs a buyer'); tone('sO', p('f1', 'has a rule'), 'pend', p('f2', 'refuses')); lab('w2', p('f2', 'sends the second') - 0.4, '2. Insert, no buyer'); cmd(p('f2', 'sends the second'), 'w2', 'bad'); tone('sO', p('f2', 'refuses'), 'bad', a.f3); st(p('f2', 'an error'), 'Got an error'); tone('api', p('f2', 'an error'), 'bad', a.f3 + 0.5);
lab('tx', p('f3', 'breaks'), 'Transaction failed'); tone('tx', p('f3', 'breaks'), 'bad'); sig('S', p('f3', 'rejects'), RED, false, 0.6, 0.85); sig('S', p('f3', 'next commands'), RED, false, 0.6, 0.85); tone('db', p('f3', 'rejects'), 'bad', p('f3', 'until')); lab('sO', a.f4, NOO);
lab('end', p('f4', 'the server'), 'ROLLBACK'); cmd(p('f4', 'command rollback'), 'end'); close(p('f4', 'thrown away') + 0.8, 'Rolled back'); ['w1', 'w2'].forEach((r) => tone(r, p('f4', 'thrown away'), 'idle')); st(p('f4', 'is ready'), 'Ready'); tone('cap', p('f4', 'the session'), 'ok', a.f5);
lab('end', a.f5, 'COMMIT'); ['begin', 'end'].forEach((r) => tone(r, a.f5, 'idle')); tone('begin', a.f5 + 0.1, 'ok'); tone('w1', a.f5 + 0.1, 'pend'); tone('w2', a.f5 + 0.2, 'bad'); open(a.f5 + 0.1, 'Transaction failed'); tone('tx', a.f5 + 0.2, 'bad'); on(a.f5 + 0.2, 'p1'); tone('p1', a.f5 + 0.3, 'pend');
cmd(p('f5', 'sends commit'), 'end', 'bad'); st(p('f5', 'does a rollback'), 'Answer: ROLLBACK'); close(p('f5', 'does a rollback') + 1.0, 'Rolled back'); tone('sT', p('f5', 'Nothing'), 'pend', a.f6); tone('sO', p('f5', 'Nothing') + 0.1, 'pend', a.f6);
reset(a.f6); set('title', a.f6, 0, 0.4); st(a.f6, 'Running'); cmd(a.f6 + 0.3, 'begin'); open(a.f6 + 0.8); cmd(a.f6 + 1.1, 'w1', 'pend'); on(a.f6 + 1.7, 'p1'); tone('p1', a.f6 + 1.8, 'pend'); cmd(a.f6 + 1.9, 'w2', 'pend'); on(a.f6 + 2.5, 'p2'); tone('p2', a.f6 + 2.6, 'pend');
on(p('f6', 'gift note') - 0.2, 'note'); tone('note', p('f6', 'gift note'), 'pend', a.f7);
on(p('f7', 'set a') - 0.1, 'sp'); title(p('f7', 'savepoint'), 'Savepoint'); cmd(p('f7', 'savepoint') + 0.1, 'sp'); on(p('f7', 'a mark'), 'p3'); tone('p3', p('f7', 'a mark'), 'pend');
cmd(p('f7', 'If the note') - 0.3, 'note', 'bad'); on(p('f7', 'If the note') + 0.1, 'p4'); tone('p4', p('f7', 'fails'), 'bad'); tone('sp', p('f7', 'roll back'), 'sent'); sig('S', p('f7', 'roll back'), BLUE); sig('S', p('f7', 'roll back') + 0.6, SAND, true); off(p('f7', 'to the mark'), 'p4'); tone('p3', p('f7', 'to the mark'), 'ok'); tone('p1', p('f7', 'keep the work'), 'ok'); tone('p2', p('f7', 'keep the work') + 0.1, 'ok'); tone('sp', p('f7', 'keep the work'), 'ok');
['begin', 'w1', 'w2', 'sp', 'note'].forEach((r) => tone(r, a.f8, 'idle')); lab('begin', p('f8', 'one transaction') - 0.2, 'Outer transaction'); lab('sp', p('f8', 'inside another') - 0.2, 'Inner = savepoint'); tone('begin', p('f8', 'use savepoints'), 'pend'); tone('sp', p('f8', 'inside another'), 'pend'); tone('note', p('f8', 'inside another') + 0.1, 'pend');
set('title', a.f9, 0, 0.4); off(a.f9, 'sp', 'note', 'p3'); reset(a.f9, false); cmd(p('f9', 'a commit') - 0.2, 'end'); close(p('f9', 'a commit') + 1.4, 'Committed', true); saved(p('f9', 'a commit') + 0.7, T0, ANA);
lab('end', p('f9', 'rollback') - 0.2, 'ROLLBACK'); cmd(p('f9', 'rollback') + 0.2, 'end', 'idle'); st(p('f9', 'nothing to undo'), 'Nothing to undo'); tone('sT', p('f9', 'nothing to undo'), 'ok', p('f9', 'To reverse')); tone('sO', p('f9', 'nothing to undo') + 0.1, 'ok', p('f9', 'To reverse'));
{ const n = p('f9', 'you run'); lab('begin', n - 1.2, 'BEGIN'); lab('w1', p('f9', 'To reverse'), '1. Raise tickets_left'); lab('w2', p('f9', 'To reverse') + 0.1, '2. Cancel the order'); lab('end', p('f9', 'To reverse') + 0.2, 'COMMIT'); st(n, 'New transaction'); lab('p1', n - 1, 'tickets_left = 1'); lab('p2', n - 1, 'Order cancelled');
  cmd(n - 0.6, 'begin'); open(n - 0.1); cmd(n + 0.1, 'w1', 'pend'); on(n + 0.6, 'p1'); tone('p1', n + 0.7, 'pend'); cmd(n + 0.6, 'w2', 'pend'); on(n + 1.1, 'p2'); tone('p2', n + 1.2, 'pend'); cmd(n + 1.4, 'end'); saved(n + 2.1, T1, 'buyer = Ana, cancelled'); close(n + 2.8, 'Committed', true); }

/* ── g: autocommit in other products ── */
const T_MY = p('g1', 'also has it') - 1.0;
reset(a.g1 + 0.2); lab('p1', a.g1 + 1.4, 'tickets_left = 0'); lab('p2', a.g1 + 1.4, ANA); off(a.g1 + 0.2, 'begin', 'end'); title(a.g1 + 0.1, 'Autocommit'); st(a.g1 + 0.2, 'Running'); lab('db', T_MY, 'MySQL'); tone('db', T_MY, 'pend', a.g2);
cmd(p('g1', 'also has it'), 'w1'); lab('sT', p('g1', 'by default'), T0); tone('sT', p('g1', 'by default'), 'ok');
reset(a.g2); lab('db', p('g2', 'standard'), 'SQL standard'); tone('db', p('g2', 'official'), 'pend', p('g2', 'works in')); cmd(p('g2', 'any command'), 'w1', 'pend'); open(p('g2', 'opens a transaction')); on(p('g2', 'opens a transaction') + 0.3, 'p1'); tone('p1', p('g2', 'opens a transaction') + 0.4, 'pend');
on(p('g2', 'you have') - 0.1, 'end'); cmd(p('g2', 'with commit'), 'end'); saved(p('g2', 'with commit') + 0.8, T0, null); close(p('g2', 'with commit') + 1.8, 'Committed', true);
reset(a.g3); lab('db', a.g3 + 0.1, 'PostgreSQL'); off(a.g3, 'end'); on(p('g3', 'a driver'), 'drv'); tone('drv', p('g3', 'a driver'), 'pend', p('g3', 'Some drivers')); on(p('g3', 'send begin'), 'begin'); on(p('g3', 'and commit'), 'end'); tone('begin', p('g3', 'send begin'), 'sent'); tone('end', p('g3', 'and commit'), 'sent'); sig('S', p('g3', 'send begin'), BLUE); sig('S', p('g3', 'and commit'), BLUE); tone('drv', p('g3', 'check the'), 'pend', a.h1);

/* ── h: the connection pool ── */
reset(a.h1); set('title', a.h1, 0, 0.4); wire(a.h1 + 0.4, 0); off(a.h1 + 0.4, 'cap'); wire(p('h1', 'Opening'), 1, p('h1', 'takes time') - p('h1', 'Opening') + 1.0); lab('cap', p('h1', 'Opening') - 0.5, 'Connection'); on(p('h1', 'Opening'), 'cap'); st(p('h1', 'Opening'), 'Connecting'); st(p('h1', 'takes time') + 1.0, 'Running'); tone('db', p('h1', 'limited'), 'bad', a.h2);
const T_POOL = p('h2', 'keeps a few');
lab('low', T_POOL - 1.5, 'Open connections'); wire(T_POOL - 0.4, 0, 0.3); off(T_POOL - 0.4, 'cap'); set('pool', T_POOL - 0.6, 1, 0.1); set('c1', T_POOL - 0.6, 1, 0.1); set('c2', T_POOL - 0.6, 1, 0.1); set('c3', T_POOL - 0.6, 1, 0.1); set('low', T_POOL - 0.2, 1, 0.8); on(T_POOL + 0.7, 'P', 'c1w', 'c2w', 'c3w');
['c1', 'c2', 'c3'].forEach((c, i) => { tone(c, p('h2', 'uses them') + i * 0.25, 'pend', p('h2', 'uses them') + 0.5 + i * 0.25); sig(c, p('h2', 'uses them') + i * 0.25, BLUE); sig(c, p('h2', 'uses them') + 0.6 + i * 0.25, SAND, true); }); lab('low', p('h2', 'a connection pool'), 'Connection pool'); title(p('h2', 'a connection pool'), 'Connection pool'); tone('low', p('h2', 'a connection pool'), 'pend', a.h3);
tone('drv', p('h3', 'the driver manages'), 'pend', p('h3', 'In Node')); lab('drv', p('h3', 'the driver node'), 'node-postgres'); tone('drv', p('h3', 'the driver node'), 'pend', a.h4);
st(p('h4', 'You call') - 0.1, 'Calls pool.query'); tone('api', p('h4', 'You call'), 'sent', p('h4', 'And the pool')); ['c1', 'c2', 'c3'].forEach((c, i) => tone(c, p('h4', 'any free') + i * 0.3, 'sent', p('h4', 'any free') + 0.4 + i * 0.3));
cmd(p('h5', 'begin goes'), 'begin', 'ok', 1); tone('c1', p('h5', 'connection 1'), 'pend'); open(p('h5', 'connection 1') + 0.2); cmd(p('h5', 'first write goes'), 'w1', 'ok', 2); tone('c2', p('h5', 'connection 2'), 'sent'); tone('tx', p('h5', 'with no open'), 'idle'); tone('tx', p('h5', 'with no open') + 0.6, 'pend');
lab('sT', p('h5', 'the write permanent'), T0); tone('sT', p('h5', 'the write permanent'), 'bad'); tone('c2', a.h6, 'idle');
cmd(p('h6', 'second write'), 'w2', 'bad', 3); tone('c3', p('h6', 'fails'), 'bad', p('h6', 'you send')); lab('end', p('h6', 'you send') - 0.2, 'ROLLBACK'); cmd(p('h6', 'you send') + 0.1, 'end', 'ok', 1); close(p('h6', 'send rollback') + 1.2, 'Rolled back'); tone('sT', p('h6', 'write stays') - 0.4, 'idle'); tone('sT', p('h6', 'write stays'), 'bad'); tone('sO', p('h6', 'half a purchase'), 'bad'); tone('c1', p('h6', 'write stays'), 'idle');
reset(a.h7); st(a.h7, 'Calls client.query'); tone('c1', p('h7', 'one connection'), 'ok'); lab('c1', p('h7', 'one connection'), 'Connection 1: Ana');
{ const b = p('h7', 'Begin') - 0.2; cmd(b, 'begin', 'ok', 1); open(b + 0.4); cmd(p('h7', 'both writes') - 0.1, 'w1', 'pend', 1); on(p('h7', 'both writes') + 0.3, 'p1'); tone('p1', p('h7', 'both writes') + 0.4, 'pend'); cmd(p('h7', 'both writes') + 0.4, 'w2', 'pend', 1); on(p('h7', 'both writes') + 0.8, 'p2'); tone('p2', p('h7', 'both writes') + 0.9, 'pend'); cmd(p('h7', 'commit') + 0.1, 'end', 'ok', 1); saved(p('h7', 'commit') + 0.8, T0, ANA); close(p('h7', 'commit') + 1.6, 'Committed', true); }
lab('end', p('h8', 'send rollback') - 0.3, 'ROLLBACK'); tone('end', p('h8', 'send rollback'), 'sent'); ['begin', 'w1', 'w2'].forEach((r) => tone(r, a.h8, 'idle')); lab('c1', p('h8', 'give the connection'), 'Connection 1'); tone('c1', p('h8', 'give the connection'), 'idle'); tone('low', p('h8', 'give the connection'), 'ok', p('h8', 'If you'));
['c1', 'c2', 'c3'].forEach((c, i) => { lab(c, p('h8', 'you forget') + 0.3 + i * 0.35, `Connection ${i + 1}: taken`); tone(c, p('h8', 'you forget') + 0.3 + i * 0.35, 'bad'); lab(c, a.h9 + i * 0.05, `Connection ${i + 1}`); tone(c, a.h9 + i * 0.05, 'idle'); }); st(p('h8', 'runs out'), 'No connection free'); tone('api', p('h8', 'runs out'), 'bad');
reset(a.h9); st(a.h9, 'Running'); tone('begin', a.h9 + 0.1, 'ok'); tone('w1', a.h9 + 0.1, 'pend'); open(a.h9 + 0.2, "Ana's transaction, open"); on(a.h9 + 0.4, 'p1'); tone('p1', a.h9 + 0.5, 'pend'); tone('c1', p('h9', 'still open'), 'bad'); tone('drv', p('h9', 'The driver'), 'pend', p('h9', 'Then the'));
st(p('h9', 'next request'), 'Next request'); ['begin', 'w1'].forEach((r) => tone(r, p('h9', 'next request'), 'idle')); sig('P', p('h9', 'gets that'), BLUE, false, 0.3); sig('c1', p('h9', 'gets that') + 0.4, RED); tone('tx', p('h9', 'lands inside'), 'bad');

/* ── i: keep it short ── */
close(a.i1 + 0.3); reset(a.i1); off(a.i1, 'drv'); st(a.i1, 'Running'); title(p('i1', 'keep transactions'), 'Short transactions'); tone('c1', a.i1, 'idle');
cmd(p('i1', 'A transaction holds') - 0.2, 'begin', 'ok', 1); open(p('i1', 'A transaction holds') + 0.4); lab('c1', p('i1', 'A transaction holds'), 'Connection 1: Ana'); cmd(p('i1', 'two things'), 'w1', 'pend', 1); on(p('i1', 'two things') + 0.6, 'p1'); tone('p1', p('i1', 'two things') + 0.7, 'pend');
set('lock', p('i2', 'a lock'), 1, 0.1); lab('sT', p('i2', 'a lock'), 'id = 7, locked'); tone('sT', p('i2', 'a lock'), 'pend'); lab('c2', p('i2', 'other writes') - 0.2, 'Another write: waits'); sig('c2', p('i2', 'other writes'), RED, false, 0.6, 0.85); sig('c2', p('i2', 'must wait'), RED, false, 0.6, 0.85); tone('c2', p('i2', 'must wait'), 'bad'); tone('tx', p('i2', 'until it'), 'idle'); tone('tx', p('i2', 'until it') + 0.5, 'pend');
lab('c2', a.i3, 'Connection 2'); tone('c2', a.i3, 'idle'); tone('sT', a.i3, 'idle'); tone('c1', p('i3', 'is a connection'), 'pend'); lab('low', p('i3', 'has 10') - 0.2, 'Connection pool: 10'); tone('low', p('i3', 'has 10'), 'pend', p('i3', 'With'));
lab('c1', p('i3', 'ten slow'), '10 connections'); lab('c2', p('i3', 'ten slow') + 0.3, '10 slow transactions'); tone('c1', p('i3', 'ten slow'), 'bad'); tone('c2', p('i3', 'ten slow') + 0.3, 'bad'); lab('c3', p('i3', 'request number'), 'Request 11 waits'); tone('c3', p('i3', 'request number'), 'bad');
lab('low', a.i4, 'Connection pool'); ['c1', 'c2', 'c3'].forEach((c, i) => { lab(c, a.i4 + i * 0.1, i ? `Connection ${i + 1}` : 'Connection 1: Ana'); tone(c, a.i4 + i * 0.1, 'idle'); }); cmd(a.i4 + 0.2, 'w2', 'pend', 1); on(a.i4 + 0.8, 'p2'); tone('p2', a.i4 + 0.9, 'pend');
set('card', p('i4', 'another system'), 1, 0.8); on(p('i4', 'another system') + 0.8, 'cardw'); on(p('i4', 'the payment') - 0.3, 'payin'); tone('payin', p('i4', 'the payment'), 'bad');
lab('card', p('i5', 'the card provider'), 'Card provider'); lab('cardS', p('i5', 'the card provider'), 'Charging'); sig('card', p('i5', 'charges the'), BLUE); tone('payin', p('i5', 'charges the'), 'sent'); tone('card', p('i5', 'charges the'), 'pend', p('i5', 'is locked')); lab('cardS', p('i5', 'takes 5'), 'Working');
const T_BAR: [number, number] = [p('i5', 'takes 5'), a.i6 - 0.2];
tone('sT', p('i5', 'is locked') - 0.5, 'bad'); tone('c1', p('i5', 'one connection') , 'bad'); sig('card', a.i6 - 0.2, SAND, true); lab('cardS', a.i6 - 0.1, 'Charged');
lab('end', p('i6', 'rollback') - 0.2, 'ROLLBACK'); cmd(p('i6', 'rollback') + 0.1, 'end', 'ok', 1); close(p('i6', 'It undoes') + 1.1, 'Rolled back'); set('lock', p('i6', 'It undoes') + 1.0, 0, 0.1); lab('sT', p('i6', 'It undoes') + 1.0, T1); tone('sT', p('i6', 'It undoes') + 1.0, 'ok', p('i6', "It can't")); tone('c1', p('i6', 'It undoes') + 1.0, 'idle'); ['w1', 'w2'].forEach((r) => tone(r, p('i6', 'It undoes') + 1.0, 'idle'));
tone('card', p('i6', 'a charge'), 'bad'); lab('card', p('i6', 'an email'), 'Email service'); lab('cardS', p('i6', 'an email') + 0.1, 'Sent'); lab('card', a.i7, 'Card provider'); tone('card', a.i7, 'idle');
reset(a.i7); off(p('i7', 'goes outside') - 0.1, 'payin'); on(p('i7', 'goes outside'), 'payout'); tone('payout', p('i7', 'goes outside') + 0.3, 'ok'); ['begin', 'w1', 'w2', 'end'].forEach((r, i) => { tone(r, p('i7', 'the transaction') + i * 0.06, 'pend'); tone(r, p('i7', 'How to') + i * 0.06, 'idle'); }); lab('cardS', a.i7, 'Charging'); sig('card', p('i7', 'How to'), BLUE); sig('card', p('i7', 'while Ana pays'), SAND, true); tone('ana', p('i7', 'while Ana pays'), 'pend', a.i8);
lab('c1', a.i7, 'Connection 1');
set('card', a.i8 + 0.1, 0, 0.7); off(a.i8 - 0.2, 'cardw'); off(a.i8 + 0.1, 'payout'); tone('payout', a.i8, 'idle'); tone('begin', p('i8', 'begin and'), 'pend'); tone('end', p('i8', 'commit go'), 'pend'); ['begin', 'w1', 'w2', 'end'].forEach((r, i) => { tone(r, p('i8', 'one business') + i * 0.1, 'ok'); tone(r, a.i9 + i * 0.05, 'idle'); });
['w1', 'w2'].forEach((r, i) => tone(r, p('i8', 'the two writes') + i * 0.3, 'pend')); tone('w1', p('i9', 'each command'), 'bad'); tone('w2', p('i9', 'each command') + 0.5, 'bad'); tone('sT', p('i9', 'half a'), 'bad', p('i9', 'And not')); ['w1', 'w2'].forEach((r) => tone(r, p('i9', 'And not'), 'idle')); tone('ana', p('i9', 'whole request'), 'bad', a.i10); tone('api', p('i9', 'whole request'), 'bad', a.i10); sig('ana', p('i9', 'whole request'), RED); sig('ana', p('i9', 'stays open'), RED, true);
reset(a.i10); cmd(a.i10 + 0.1, 'begin', 'ok', 1); open(a.i10 + 0.6, 'Forgotten transaction'); on(a.i10 + 0.9, 'p1'); tone('p1', a.i10 + 1, 'pend'); tone('c1', a.i10 + 0.6, 'bad'); on(p('i10', 'old versions') - 0.3, 'old'); tone('tx', p('i10', 'one more'), 'bad'); tone('old', p('i10', 'old versions'), 'pend'); [2, 3, 4].forEach((n, i) => lab('old', p('i10', 'so tables') + i * 0.6, `Old versions: ${n}00`)); tone('old', p('i10', 'so tables'), 'bad');
sig('c1', p('i11', 'end a session'), RED, true); close(p('i11', 'sends nothing') + 0.4, 'Session ended'); off(p('i11', 'sends nothing') + 0.4, 'c1w', 'old'); tone('begin', p('i11', 'sends nothing'), 'idle'); tone('db', p('i11', 'that limit'), 'bad', p('i11', 'so you')); tone('db', p('i11', 'have to'), 'ok', a.j1); tone('c1', p('i11', 'that limit'), 'idle');

/* ── j: two databases on different servers ── */
const PS = (t: number, x: string) => lab('payS', t, x);
/** between two parts of j: every highlight goes out, the text stays */
const calm = (t: number) => { ROWS.forEach((r) => tone(r, t, 'idle')); ['api', 'db', 'pay', 'sT', 'sO'].forEach((x) => tone(x, t, 'idle')); };
const both = (t: number, c: string, back = false) => { sig('S', t, c, back); sig('pay', t, c, back); };
off(a.j1 - 0.3, 'P', 'c2w', 'c3w'); set('low', a.j1, 0, 0.7); wire(a.j1 + 0.4, 1); lab('cap', a.j1, 'Session'); on(a.j1 + 0.5, 'cap'); set('pool', a.j1 + 0.9, 0, 0.1); off(a.j1 + 0.9, 'c1', 'c2', 'c3'); reset(a.j1);
title(p('j1', 'two databases'), 'Two databases'); { const n = p('j1', 'Orders in'); lab('db', n, 'Orders database'); tone('db', n, 'pend', p('j1', 'and payments')); lab('w1', n, '1. Insert the order'); lab('w2', n + 0.1, '2. Insert the payment'); }
{ const n = p('j1', 'payments in'); set('pay', n - 0.3, 1, 0.8); on(n + 0.5, 'payw'); tone('pay', n + 0.4, 'pend', a.j2); }
{ const n = a.j2; cmd(n + 0.1, 'begin'); lab('p2', a.j1 + 1, ANA); open(n + 0.7); cmd(n + 1.0, 'w1', 'pend'); on(n + 1.6, 'p2'); tone('p2', n + 1.7, 'pend'); const m = p('j2', "can't cover"); tone('w2', m, 'bad'); sig('pay', m, RED, false, 0.6, 0.85); tone('pay', m + 0.3, 'bad', p('j2', 'It lives')); }
tone('cap', p('j2', 'one session'), 'pend', a.j3); tone('db', p('j2', 'one database'), 'pend', a.j3); tone('w2', p('j2', 'It lives'), 'idle');
tone('db', p('j3', 'the same server'), 'pend', p('j3', 'Some allow')); tone('pay', p('j3', 'the same server'), 'pend', p('j3', 'Some allow')); tone('db', p('j3', 'Some allow'), 'ok'); tone('pay', p('j3', 'Some allow'), 'ok'); tone('pay', p('j3', 'and some'), 'bad'); tone('db', p('j3', 'and some'), 'pend');
calm(a.j4); { const n = p('j4', 'order can'); cmd(n, 'end'); saved(n + 0.6, null, ANA); tone('sO', n + 0.7, 'ok'); close(n + 1.4, 'Committed', true); }
{ const n = p('j4', 'the payment'); tone('w2', n, 'bad'); sig('pay', n, RED); tone('pay', n + 0.4, 'bad'); PS(n + 0.4, 'Payment failed'); } lab('end', p('j4', 'Rollback'), 'ROLLBACK'); tone('end', p('j4', "can't help"), 'bad'); tone('sO', p('j4', 'the order is'), 'bad');
calm(a.j5); saved(a.j5, null, NOO); PS(a.j5, 'No payment'); lab('end', a.j5, 'COMMIT'); title(p('j5', 'a distributed'), 'Distributed transaction');
{ const n = p('j5', 'one transaction'); cmd(n, 'begin'); tone('db', n + 0.4, 'pend'); tone('pay', n + 0.4, 'pend'); both(n + 0.8, BLUE); }
{ const n = p('j5', 'All of'); tone('end', n, 'ok'); both(n, BLUE); tone('db', n + 0.35, 'ok'); tone('pay', n + 0.35, 'ok'); saved(n + 0.3, null, ANA); PS(n + 0.4, 'Payment saved'); }
{ const n = p('j5', 'or none'); tone('end', n, 'bad'); tone('db', n, 'bad'); tone('pay', n, 'bad'); saved(n, null, NOO); PS(n + 0.1, 'No payment'); }
calm(a.j6); title(p('j6', 'two-phase'), 'Two-phase commit'); off(a.j6 + 0.1, 'begin', 'w2', 'end'); lab('w1', p('j6', 'Phase one') - 0.1, 'Phase 1: prepare'); lab('w2', a.j6 + 1.2, 'Phase 2: commit'); tone('w1', p('j6', 'Phase one'), 'sent');
st(p('j6', 'a coordinator'), 'Coordinator'); tone('api', p('j6', 'a coordinator'), 'pend', p('j6', 'asks each')); both(p('j6', 'asks each'), BLUE); both(p('j6', 'database to'), BLUE);
{ const n = p('j6', 'does its'); tone('db', n, 'pend'); tone('pay', n, 'pend'); open(n, 'Doing its part'); on(n + 0.5, 'p2'); PS(n, 'Doing its part'); } { const n = p('j6', 'promises'); lab('tx', n, 'Can commit'); PS(n, 'Can commit'); both(n + 0.2, SAND, true); tone('w1', n + 0.7, 'ok'); }
{ const n = p('j7', 'Phase two'); on(n - 0.1, 'w2'); tone('w2', n + 0.2, 'sent'); const m = p('j7', 'tells them'); both(m, BLUE); saved(m + 0.5, null, ANA); tone('sO', m + 0.6, 'ok'); tone('pay', m + 0.5, 'ok'); tone('db', m + 0.5, 'ok'); PS(m + 0.5, 'Payment saved'); tone('w2', m + 0.6, 'ok'); lab('tx', m + 0.5, 'Committed'); tone('tx', m + 0.5, 'ok'); }
{ const n = p('j7', 'If one'); calm(n); saved(n, null, NOO); lab('tx', n, 'Can commit'); tone('tx', n + 0.1, 'pend'); PS(n, 'Said no'); sig('pay', n + 0.3, RED, true); tone('pay', n + 0.2, 'bad'); const m = p('j7', 'they all'); lab('w2', m, 'Phase 2: roll back'); tone('w2', m, 'bad'); both(m, RED); lab('tx', m + 0.4, 'Rolled back'); tone('tx', m + 0.4, 'bad'); PS(m + 0.4, 'Rolled back'); }
calm(a.j8); lab('w2', a.j8, 'Phase 2: commit'); lab('tx', a.j8, 'Can commit'); tone('tx', a.j8 + 0.1, 'pend'); PS(a.j8, 'Can commit'); tone('w1', a.j8 + 0.2, 'ok'); tone('w2', p('j8', 'is waiting'), 'pend'); { const n = p('j8', 'keeps its'); lab('tx', n, 'Keeps its locks'); PS(n, 'Keeps its locks'); tone('pay', n, 'pend'); tone('db', n, 'pend'); }
crash(p('j8', 'the coordinator crashes')); tone('w2', p('j8', 'the coordinator crashes') + 0.2, 'bad'); { const n = p('j8', 'they stay'); lab('tx', n, 'Still locked'); tone('tx', n, 'bad'); PS(n, 'Still locked'); tone('pay', n, 'bad'); tone('db', n, 'bad'); }
{ const n = p('j8', 'And every'); alive(n, 'Coordinator'); tone('w2', n, 'idle'); tone('tx', n, 'pend'); tone('db', n, 'pend'); tone('pay', n + 0.3, 'pend'); lab('tx', n, 'Can commit'); PS(n, 'Can commit'); }
calm(a.j9); close(a.j9 + 0.1); st(a.j9, 'Running'); lab('w1', a.j9, '1. Insert the order'); lab('w2', a.j9, '2. Insert the payment'); PS(a.j9, 'No payment'); lab('end', a.j9, '3. Cancel the order'); title(p('j9', 'a saga'), 'Saga');
cmd(p('j9', 'commits its'), 'w1'); saved(p('j9', 'commits its') + 0.6, null, ANA); tone('sO', p('j9', 'commits its') + 0.7, 'ok', p('j9', 'a new')); { const n = p('j9', 'a later'); tone('w2', n, 'sent'); sig('pay', n + 0.1, BLUE); tone('w2', p('j9', 'step fails') + 0.3, 'bad'); sig('pay', p('j9', 'step fails') + 0.3, RED, true); tone('pay', p('j9', 'step fails') + 0.3, 'bad', p('j9', 'But in')); PS(p('j9', 'step fails') + 0.3, 'Payment failed'); }
{ on(p('j9', 'a new') - 0.1, 'end'); tone('end', p('j9', 'a new') + 0.2, 'pend'); const n = p('j9', 'it cancels'); cmd(n, 'end'); saved(n + 0.5, null, 'Order canceled'); tone('sO', n + 0.6, 'pend', p('j9', 'But in')); }
{ const n = p('j9', 'But in'); off(n, 'end'); saved(n, null, ANA); PS(n, 'No payment yet'); tone('w2', n, 'idle'); tone('sO', p('j9', 'an order'), 'bad'); tone('pay', p('j9', 'without a'), 'bad'); }
calm(a.j10); title(p('j10', 'Two-phase'), 'Two-phase commit'); both(p('j10', 'Two-phase'), BLUE); { const n = p('j10', 'keeps everything'); tone('db', n, 'ok'); tone('pay', n, 'ok'); PS(n, 'Payment saved'); const m = p('j10', 'it makes'); tone('db', m, 'pend'); tone('pay', m, 'pend'); tone('api', m, 'pend'); }
{ const n = p('j10', 'a saga'); calm(n); title(n, 'Saga'); sig('S', n, BLUE); tone('db', n + 0.4, 'ok'); sig('pay', n + 0.9, BLUE); tone('pay', n + 1.3, 'ok'); }
on(a.k1 - 0.45, 'begin'); on(a.k1 - 0.45, 'end'); open(a.k1 - 0.3); on(a.k1 - 0.1, 'p2'); tone('p2', a.k1, 'pend');

/* ── k: the unknown result ── */
off(a.k1 - 0.3, 'payw'); set('pay', a.k1 - 0.1, 0, 0.7); lab('db', a.k1, 'PostgreSQL'); set('title', a.k1 - 0.2, 0, 0.4); reset(a.k1 - 0.1); tone('begin', a.k1 + 0.1, 'ok'); tone('w1', a.k1 + 0.2, 'pend'); tone('w2', a.k1 + 0.3, 'pend'); on(a.k1 + 0.2, 'p1'); tone('p1', a.k1 + 0.3, 'pend');
tone('end', p('k1', 'sends commit'), 'sent'); sig('S', p('k1', 'sends commit'), BLUE, false, 0.7); wire(p('k1', 'drops'), 0, 0.3); off(p('k1', 'drops'), 'cap'); st(p('k1', 'drops'), 'No answer'); tone('api', p('k1', 'drops'), 'bad');
title(p('k2', 'Did it'), 'Did it commit?'); lab('tx', p('k2', 'never arrived'), 'Maybe: rolled back'); close(p('k2', 'rolled back') + 0.8, 'Maybe: rolled back'); tone('sT', p('k2', 'rolled back'), 'bad'); tone('sO', p('k2', 'rolled back') + 0.1, 'bad');
saved(p('k2', 'it did commit'), T0, ANA); tone('sT', p('k2', 'it did commit'), 'ok'); tone('sO', p('k2', 'it did commit') + 0.1, 'ok'); tone('sT', a.k3, 'idle'); tone('sO', a.k3, 'idle');
lab('sT', p('k3', 'look the'), 'tickets_left: 1 or 0?'); lab('sO', p('k3', 'look the') + 0.1, 'Order: yes or no?'); st(p('k3', 'is unknown'), 'Result unknown'); title(p('k3', 'is unknown'), 'Unknown result');
saved(a.k4, T0, ANA); reset(a.k4, false); st(a.k4, 'Tries again'); wire(a.k4, 1); on(a.k4 + 0.1, 'cap'); { const n = p('k4', 'run the'); cmd(n - 0.2, 'begin'); cmd(n + 0.2, 'w1'); cmd(n + 0.6, 'w2'); cmd(n + 1.0, 'end'); } lab('sO', p('k4', 'two orders'), '2 orders for Ana'); tone('sO', p('k4', 'two orders'), 'bad'); ana(p('k4', 'two orders'), 'Has 2 orders'); tone('ana', p('k4', 'two orders'), 'bad', a.k5);
reset(a.k5); ana(a.k5, 'Buying'); st(a.k5, 'First try'); on(p('k5', 'its own ID') - 0.2, 'id'); tone('id', p('k5', 'its own ID'), 'pend', p('k5', 'save it')); { const n = p('k5', 'the first try'); cmd(n, 'begin'); cmd(n + 0.35, 'w1'); cmd(p('k5', 'save it'), 'w2'); cmd(p('k5', 'save it') + 0.6, 'end'); } saved(p('k5', 'in the order'), T0, 'buyer = Ana, ID = A-81'); tone('sO', p('k5', 'in the order'), 'ok', a.k6);
reset(a.k6, false); wire(a.k6 - 0.2, 0, 0.3); wire(p('k6', 'connect again') + 0.2, 1); st(p('k6', 'connect again'), 'Looks for the ID'); tone('id', p('k6', 'look for'), 'sent'); sig('S', p('k6', 'look for'), BLUE); sig('S', p('k6', "it's there") - 0.5, SAND, true); tone('sO', p('k6', "it's there"), 'ok', p('k6', 'If not')); st(p('k6', 'is done'), 'Purchase done'); ana(p('k6', 'is done'), 'Has the ticket'); tone('ana', p('k6', 'is done'), 'ok', p('k6', 'If not'));
st(p('k6', 'run it'), 'Second try'); ana(p('k6', 'run it'), 'Buying'); tone('id', p('k6', 'the same ID'), 'pend', a.k7);
lab('sO', p('k7', 'add a rule'), 'ID must be unique'); tone('sO', p('k7', 'must be unique') - 0.4, 'pend', p('k7', 'So even')); lab('sO', p('k7', 'first try'), 'buyer = Ana, ID = A-81'); { const n = p('k7', 'So even'); cmd(n, 'begin'); open(n + 0.5); cmd(n + 0.6, 'w1', 'pend'); on(n + 1.2, 'p1'); tone('p1', n + 1.3, 'pend'); lab('p1', n - 1, 'tickets_left = -1'); }
cmd(p('k7', 'refuses') - 0.5, 'w2', 'bad'); tone('sO', p('k7', 'refuses'), 'bad', p('k7', 'That error')); close(p('k7', 'second try') + 0.6, 'Rolled back'); ['begin', 'w1', 'w2'].forEach((r) => tone(r, p('k7', 'second try') + 0.4, 'idle')); tone('sT', p('k7', 'lowered'), 'ok', a.k8 + 0.5); tone('sO', p('k7', 'lowered') + 0.1, 'ok', a.k8 + 0.5);
title(p('k8', 'key'), 'Idempotency key'); tone('id', p('k8', 'one ID'), 'pend', a.l1); sig('S', p('k8', 'on every'), BLUE); sig('S', p('k8', 'on every') + 0.7, SAND, true); sig('S', p('k8', 'on every') + 1.4, BLUE); sig('S', p('k8', 'on every') + 2.1, SAND, true);

/* ── l: in an interview ── */
title(p('l1', 'an interview'), 'In an interview'); off(a.l1, 'id'); reset(a.l1 + 0.1); lab('p1', a.l1 + 0.5, 'tickets_left = 0'); st(a.l1, 'Running');
{ const n = p('l2', 'several writes'); tone('w1', n, 'pend'); tone('w2', n + 0.2, 'pend'); cmd(p('l2', 'one transaction') - 0.3, 'begin'); open(p('l2', 'one transaction') + 0.3); on(p('l2', 'one transaction') + 0.6, 'p1', 'p2'); tone('p1', p('l2', 'one transaction') + 0.7, 'pend'); tone('p2', p('l2', 'one transaction') + 0.8, 'pend'); tone('cap', p('l2', 'one connection'), 'pend', p('l2', 'If anything')); }
tone('w2', p('l2', 'anything fails'), 'bad'); tone('tx', p('l2', 'anything fails'), 'bad'); close(p('l2', 'nothing is kept') + 0.5, 'Rolled back');
reset(a.l3); { const n = p('l3', 'keep it'); cmd(n - 0.1, 'begin'); open(n + 0.3); cmd(n + 0.3, 'w1'); cmd(n + 0.7, 'w2'); on(n + 0.8, 'p1', 'p2'); tone('p1', n + 0.9, 'pend'); tone('p2', n + 1, 'pend'); } set('lock', p('l3', 'holds locks'), 1, 0.1); tone('sT', p('l3', 'holds locks'), 'pend'); tone('cap', p('l3', 'a connection while'), 'pend', a.l4); tone('tx', p('l3', "it's open"), 'bad');
set('lock', a.l4, 0, 0.1); cmd(a.l4 + 0.1, 'end'); saved(a.l4 + 0.9, T0, ANA); close(a.l4 + 1.6, 'Committed', true); tone('sT', a.l4 + 0.3, 'idle'); tone('db', p('l4', 'database servers') - 0.4, 'pend', p('l4', 'And if')); { const n = p('l4', 'two database'); set('pay', n - 0.2, 1, 0.8); on(n + 0.6, 'payw'); PS(n - 1, 'Another server'); tone('pay', n + 0.3, 'pend', p('l4', 'And if')); both(p('l4', 'a distributed') + 0.3, BLUE); sig('S', p('l4', 'a saga') - 0.1, BLUE); sig('pay', p('l4', 'a saga') + 0.3, BLUE); off(p('l4', 'And if') - 0.3, 'payw'); set('pay', p('l4', 'And if') - 0.1, 0, 0.7); }
wire(p('l4', 'drops during'), 0, 0.3); off(p('l4', 'drops during'), 'cap'); st(p('l4', 'as unknown'), 'Result unknown'); tone('api', p('l4', 'as unknown'), 'bad', p('l4', 'I check')); wire(p('l4', 'I check') - 0.3, 1, 0.3); on(p('l4', 'I check') - 0.3, 'cap'); st(p('l4', 'I check'), 'Checks first'); sig('S', p('l4', 'I check') + 0.1, BLUE); sig('S', p('l4', 'I check') + 0.8, SAND, true); tone('sO', p('l4', 'I check') + 0.6, 'ok');

/* ── m: one sentence ── */
reset(a.m1); set('title', a.m1, 0, 0.4); st(a.m1, 'Running'); cmd(p('m2', 'begin') - 0.1, 'begin'); open(p('m2', 'opens')); cmd(p('m2', 'a transaction'), 'w1', 'pend'); cmd(p('m2', 'a transaction') + 0.4, 'w2', 'pend'); on(p('m2', 'a transaction') + 0.5, 'p1', 'p2'); tone('p1', p('m2', 'a transaction') + 0.6, 'pend'); tone('p2', p('m2', 'a transaction') + 0.7, 'pend');
cmd(p('m2', 'commit keeps') - 0.1, 'end'); saved(p('m2', 'all of its'), T0, ANA); tone('sT', p('m2', 'all of its'), 'ok'); tone('sO', p('m2', 'all of its') + 0.1, 'ok'); close(p('m2', 'its changes') + 0.4, 'Committed', true);
{ const n = p('m2', 'and rollback'); reset(n + 0.1); ['begin', 'w1', 'w2'].forEach((r) => tone(r, n + 0.2, r === 'begin' ? 'ok' : 'pend')); open(n + 0.75); on(n + 0.95, 'p1', 'p2'); tone('p1', n + 1.1, 'pend'); tone('p2', n + 1.2, 'pend'); lab('end', n + 0.1, 'ROLLBACK'); cmd(n + 0.3, 'end'); tone('api', p('m2', 'a crash'), 'bad'); st(p('m2', 'a crash'), 'Crashed'); set('dead', p('m2', 'a crash'), 1, 0.1); close(p('m2', 'keeps none') + 0.5, 'Rolled back'); tone('sT', p('m2', 'keeps none') + 0.2, 'ok'); tone('sO', p('m2', 'keeps none') + 0.3, 'ok'); }

/* ── highlights that follow the words in the longer sentences ── */
tone('ana', p('a1', 'on the website'), 'pend', p('a1', 'ticket shop')); 
tone('sT', p('a3', 'event 7 says') - 0.3, 'idle'); tone('sT', p('a3', 'event 7 says') + 0.1, 'pend'); tone('sO', p('a3', 'every purchase') - 0.2, 'idle'); tone('sO', p('a3', 'every purchase') + 0.2, 'pend');
tone('db', p('a4', 'from 1 to'), 'pend', p('a4', 'Two insert')); tone('db', p('a4', 'for Ana'), 'pend', a.a5); tone('api', p('a5', 'the server'), 'pend', p('a5', 'the database'));
tone('cap', p('a5', "While it's"), 'pend'); tone('api', p('a5', 'the two'), 'pend', a.a6 - 0.4); tone('db', p('a5', 'the two') + 0.2, 'pend', a.a6 - 0.2);
tone('w1', p('c4', 'autocommit is'), 'pend'); ['w1', 'w2'].forEach((r) => tone(r, p('d1', 'that the database'), 'pend')); tone('db', p('d1', 'the database'), 'pend', p('d1', 'as one')); tone('api', p('d2', 'The server'), 'pend', p('d2', 'with a command'));
tone('sT', p('f9', 'that is already'), 'pend', p('f9', 'you run')); tone('sO', p('f9', 'that is already') + 0.2, 'pend', p('f9', 'you run'));
tone('sv', p('g2', 'works in'), 'pend', p('g2', 'any command')); tone('api', p('g3', 'your code'), 'pend', p('g3', 'through')); tone('api', p('h1', 'in real code'), 'pend', p('h1', 'Opening'));
tone('id', p('k7', 'this ID') + 0.1, 'pend', p('k7', 'So even')); tone('api', p('l1', 'you can'), 'pend', p('l2', 'When') - 0.2);

/* ── finish the tracks: time order, no repeated labels ── */
Object.keys(LAB).forEach((k) => { LAB[k].sort((x, y) => x[0] - y[0]); LAB[k] = LAB[k].filter((s, i, l) => i === 0 || s[1] !== l[i - 1][1]); });
Object.values(TON).forEach((l) => l.sort((x, y) => x[0] - y[0]));
Object.values(NUM).forEach((l) => l.sort((x, y) => x[0] - y[0]));

/* ── reading the tracks ── */
const num = (t: number, k: string) => (NUM[k] ?? []).reduce((v, [x, to, d]) => (t <= x ? v : mix(v, to, ease(Math.min(1, (t - x) / d)))), 0);
const TC: Record<Tone, [string, number]> = {idle: [SAND, 0], sent: [BLUE, 0.85], pend: [SAND, 0.8], ok: [GREEN, 0.75], bad: [RED, 0.85]};
const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
/** colour and strength of a target: every change blends from the current value, so nothing jumps */
const hue = (t: number, k: string): {hot: number; hc: string} => {
  let c = rgb(SAND), v = 0;
  (TON[k] ?? []).forEach(([x, s]) => { if (t <= x) return; const q = ease(Math.min(1, (t - x) / 0.35)); const [h, o] = TC[s]; if (o > 0) { const n = rgb(h); c = v < 0.02 ? n : c.map((z, i) => mix(z, n[i], q)); } v = mix(v, o, q); });
  v *= 0.84 + 0.16 * Math.cos(2.6 * t);
  return {hot: v, hc: `rgb(${c.map((z) => Math.round(z)).join(',')})`};
};
const cur = (t: number, k: string) => LAB[k].reduce((c, [x, s]) => (t >= x ? s : c), LAB[k][0][1]);

/** background traffic: Ana's browser and the server, only when no other signal is near. A crashed server does not answer. */
const BUSY = Object.values(SIG).flatMap((l) => l.map((g) => g.at));
const AMB: LSig[] = [];
for (let x = T_DB + 2, back = false; x < END - 1.5; x += 1.5) {
  if (BUSY.some((b) => b > x - 0.7 && b < x + 0.6)) continue;
  const down = num(x, 'dead') > 0.5; AMB.push(down ? {at: x, d: 0.7, c: RED, stop: 0.85} : {at: x, d: 0.6, c: back ? SAND : BLUE, back}); back = down ? false : !back;
}

/* ── local pieces ── */
type Pt = [number, number];
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs: LSig[]; flow?: number}> = ({p0, p1, draw, sigs, flow}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {flow !== undefined && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke="#8A919C" strokeWidth={3} strokeDasharray="30 50" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.45, lim = g.stop ?? 1;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>;
};
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={28} height={28} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const RH = 54, SH = 48;
/** Heights change in whole steps of 2 px. The box grows by 1 px on each side, so its text moves one way only and never shakes. */
const even = (v: number) => 2 * Math.round(v / 2);
const rh = (q: number) => even(RH * q);
type Icon = React.FC<{size?: number; color?: string; strokeWidth?: number; style?: React.CSSProperties}>;
const Row: React.FC<{k: string; pk?: string; w: number; icon: Icon; tag?: string; size?: number}> = ({k, pk, w, icon, tag, size = 26}) => {
  const t = useT(); const q = num(t, pk ?? k); if (q < 0.02) return <div style={{height: rh(q), flexShrink: 0}} />; const x = hue(t, k);
  const last = (TON[k] ?? []).reduce((c, [s, v]) => (t >= s + 0.15 ? v : c), 'idle' as Tone);
  const I = (last === 'ok' && !tag ? Check : last === 'bad' && !tag ? XIcon : icon) as Icon;
  return <div style={{height: rh(q), opacity: Math.max(0, (q - 0.6) / 0.4), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center', flexShrink: 0}}>
    <div style={{marginTop: 4, flexShrink: 0, width: w, height: RH - 8, boxSizing: 'border-box', padding: '0 16px', borderRadius: 4, display: 'flex', alignItems: 'center', gap: 14, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>
      <I size={22} color={last === 'idle' || tag ? G.g2 : TC[last][0]} strokeWidth={2} style={{flexShrink: 0}} />
      {tag && <span style={{fontFamily: '"M PLUS 1p"', fontWeight: 500, fontSize: 22, lineHeight: 1, color: G.g2, width: 78, flexShrink: 0}}>{tag}</span>}
      <Roll size={size} steps={LAB[k]} /></div></div>;
};
const Section: React.FC<{k: string; q: number; h: number; icon: Icon; children: React.ReactNode}> = ({k, q, h, icon: I, children}) => {
  const t = useT(); if (q < 0.02) return <div style={{height: even(q * (h + 10)), flexShrink: 0}} />; const x = hue(t, k);
  return <div style={{height: even(q * (h + 10)), overflow: 'hidden', flexShrink: 0, opacity: Math.max(0, (q - 0.35) / 0.65)}}>
    <div style={{width: 584, height: h, boxSizing: 'border-box', borderRadius: 5, border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(10 * x.hot)}%, ${G.g6})`, display: 'flex', flexDirection: 'column', alignItems: 'center', overflow: 'hidden'}}>
      <div style={{height: SH, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 12}}><I size={22} color={x.hot > 0.3 ? x.hc : G.g2} strokeWidth={2} style={{flexShrink: 0}} /><Roll size={25} steps={LAB[k]} color={G.g1} /></div>
      {children}
    </div></div>;
};

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const n = (x: string) => num(t, x);
  const ttl = n('title'), CY = 540 + 32 * ttl;

  /* ── columns: Ana alone → Ana and the server → all three ── */
  const s1 = n('api'), s2 = n('db');
  const inA = k(p('a1', 'Ana'), 0.6);
  const AW = 420, DW = 620;
  const apiH = 132 + ROWS.reduce((s, r) => s + rh(n(r)), 0) + 14 * Math.min(1, n('w1') + n('begin'));
  const low = n('low'), pool = n('pool');
  const lowH = 66 + 50 * (1 - pool) + rh(n('c1')) + rh(n('c2')) + rh(n('c3')) + 16, GAP = 66;
  const top = CY - (apiH + low * (GAP + lowH)) / 2;
  const ax = mix(mix(960, 700, s1), 258, s2);
  const API: Obj = {x: mix(mix(960, 1180, s1), 760, s2), y: top + apiH / 2, w: AW, h: apiH, o: s1 > 0.02 ? 1 : 0};
  const ANA_: Obj = {x: ax, y: API.y, w: 260 * mix(0.7, 1, inA), h: 150 * mix(0.7, 1, inA), o: inA};
  const LOW: Obj = {x: API.x, y: mix(API.y, top + apiH + GAP + lowH / 2, low), w: AW - 6 * (1 - low), h: mix(Math.min(apiH - 8, lowH), lowH, low), o: low > 0.02 ? 1 : 0};
  const card = n('card');
  const CARD: Obj = {x: ax, y: mix(ANA_.y, top + apiH + GAP + lowH / 2, card), w: 276 - 20 * (1 - card), h: mix(140, 178, card), o: card > 0.02 ? 1 : 0};
  const tx = n('tx'), sv = n('sv'), pay = n('pay');
  const txIn = SH + rh(n('p1')) + rh(n('p2')) + rh(n('p3')) + rh(n('p4')) + 12, svIn = SH + rh(n('sT')) + rh(n('sO')) + rh(n('old')) + 12;
  const dbH = 98 + even(tx * (txIn + 10)) + even(sv * (svIn + 10)) + 4 * sv, payH = 150, PG = 80;
  const dTop = CY - (dbH + pay * (PG + payH)) / 2;
  const DB: Obj = {x: mix(API.x, 1490, s2), y: dTop + dbH / 2, w: mix(AW - 6, DW, s2), h: dbH, o: s2 > 0.02 ? 1 : 0};
  const PAY: Obj = {x: DB.x, y: mix(DB.y, dTop + dbH + PG + payH / 2, pay), w: DW - 6 * (1 - pay), h: payH, o: pay > 0.02 ? 1 : 0};

  /* ── highlights: the tone track, plus a short flash when a signal arrives ── */
  const flash = (ws: [string, boolean][]) => 0.7 * Math.max(0, ...ws.flatMap(([w, back]) => SIG[w].filter((g) => !!g.back === back && !g.stop).map((g) => env(t, g.at + (g.d ?? 0.45) - 0.1, g.at + (g.d ?? 0.45) + 0.25, 0.25, 0.4))));
  const lit = (key: string, f: number, c: string) => { const x = hue(t, key); return x.hot >= f ? x : {hot: f, hc: c}; };
  Object.assign(ANA_, lit('ana', flash([['ana', true]]), SAND));
  Object.assign(API, lit('api', flash([['S', true], ['P', true], ['card', true]]), SAND));
  Object.assign(DB, lit('db', flash([['S', false], ['c1', false], ['c2', false], ['c3', false]]), BLUE));
  Object.assign(LOW, lit('low', pool > 0.5 ? 0 : flash([['c2', true]]), SAND));
  Object.assign(CARD, lit('card', flash([['card', false]]), BLUE)); Object.assign(PAY, hue(t, 'pay'));

  /* ── wires ── */
  const FL = 90 * t, aR = API.x + AW / 2, dL = DB.x - DB.w / 2;
  const sY = Math.min(DB.y + DB.h / 2 - 24, Math.max(DB.y - DB.h / 2 + 24, API.y));
  const lowTop = LOW.y - LOW.h / 2, cy = (i: number) => mix(LOW.y, lowTop + 66 + RH * (i + 0.5), pool);
  const txB = dTop + 84 + tx * (txIn + 10), dy = [mix(dTop + 60, dTop + 84 + (txIn + 10) / 2, tx), txB + sv * svIn * 0.4, txB + sv * svIn * 0.8];
  const dead = n('dead') > 0.5, dbdead = n('dbdead') > 0.5;
  const capH = hue(t, 'cap'), cap = n('cap');
  const bar = t >= T_BAR[0] && t < T_BAR[1] ? 1 - (t - T_BAR[0]) / (T_BAR[1] - T_BAR[0]) : 0;
  const ringC = (key: string) => { const x = hue(t, key); return x.hot > 0.3 ? x.hc : SAND; };
  const dbName = cur(t, 'db'), HeadI = (dbdead ? XIcon : dbName === 'SQL standard' ? BookOpen : Database) as Icon;
  const lockOn = n('lock') > 0.5;

  const zoom = mix(mix(1.9, 1.4, s1), 1, s2);

  return (<AbsoluteFill>
    <div style={{position: 'absolute', left: 0, top: 0, width: W, height: 1080, transformOrigin: '960px 540px', transform: `scale(${zoom})`}}>
    <Line p0={[ANA_.x + ANA_.w / 2, ANA_.y]} p1={[API.x - AW / 2, API.y]} draw={Math.max(0, (s1 - 0.85) / 0.15)} flow={dead ? undefined : FL} sigs={[...SIG.ana, ...AMB]} />
    <Line p0={[aR, sY]} p1={[dL, sY]} draw={n('S')} flow={dead || dbdead ? undefined : FL} sigs={SIG.S} />
    <Line p0={[API.x, API.y + API.h / 2]} p1={[LOW.x, lowTop]} draw={n('P')} flow={FL} sigs={SIG.P} />
    {[0, 1, 2].map((i) => <Line key={i} p0={[aR, cy(i)]} p1={[dL, dy[i]]} draw={n(`c${i + 1}w`)} flow={FL} sigs={SIG[`c${i + 1}`]} />)}
    <Line p0={[API.x - AW / 2, API.y + API.h / 2 - 40]} p1={[CARD.x + CARD.w / 2, CARD.y]} draw={n('cardw')} flow={FL} sigs={SIG.card} />
    <Line p0={[aR, API.y + API.h / 2 - 40]} p1={[dL, PAY.y]} draw={n('payw')} flow={FL} sigs={SIG.pay} />

    {/* name of the wire between the server and the database */}
    {cap > 0.01 && <div style={{position: 'absolute', left: (aR + dL) / 2 - 150, width: 300, top: sY - 58, textAlign: 'center', opacity: cap, filter: `blur(${(1 - cap) * 6}px)`}}>
      <Roll size={30} steps={LAB.cap} color={capH.hot > 0.4 ? capH.hc : G.g2} /></div>}

    {/* payments database slides out from under the orders database */}
    {(PAY.o ?? 0) > 0 && <Box s={PAY} name="PAY"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: Math.max(0, (pay - 0.7) / 0.3)}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18}}><Database size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text="Payments database" at={0} size={36} /></div>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}><Table2 size={22} color={G.g2} strokeWidth={2} /><Roll size={26} steps={LAB.payS} color={G.g1} /></div></div></Box>}

    {/* database */}
    {(DB.o ?? 0) > 0 && <Box s={DB} name="DB"><div style={{alignSelf: 'flex-start', marginTop: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (s2 - 0.7) / 0.3)}}>
      <div style={{height: 68, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 18}}><HeadI size={36} color={dbdead ? RED : G.g1} strokeWidth={1.7} /><Roll size={38} steps={LAB.db} /></div>
      <Section k="tx" q={tx} h={txIn} icon={Clock as Icon}>
        <Row k="p1" w={548} icon={Pencil as Icon} tag="events" /><Row k="p2" w={548} icon={Pencil as Icon} tag="orders" /><Row k="p3" w={548} icon={Flag as Icon} tag="mark" /><Row k="p4" w={548} icon={Gift as Icon} tag="orders" />
      </Section>
      <Section k="sv" q={sv} h={svIn} icon={Database as Icon}>
        <Row k="sT" w={548} icon={(lockOn ? Lock : Table2) as Icon} tag="events" /><Row k="sO" w={548} icon={Table2 as Icon} tag="orders" /><Row k="old" w={548} icon={History as Icon} tag="events" />
      </Section>
    </div></Box>}

    {/* card provider slides out from under Ana */}
    {(CARD.o ?? 0) > 0 && <Box s={CARD} name="CARD"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (card - 0.75) / 0.25)}}>
      <div style={{height: 56, display: 'flex', alignItems: 'center', gap: 14}}>{cur(t, 'card') === 'Email service' ? <Mail size={28} color={G.g1} strokeWidth={1.7} /> : <CreditCard size={28} color={G.g1} strokeWidth={1.7} />}<Roll size={26} steps={LAB.card} /></div>
      <div style={{height: 48, display: 'flex', alignItems: 'center', gap: 12}}><Ring c={ringC('card')} /><Roll size={24} steps={LAB.cardS} color={G.g1} /></div>
      <div style={{height: 16, width: 230, display: 'flex', alignItems: 'center'}}><div style={{height: 6, width: `${100 * bar}%`, background: RED}} /></div></div></Box>}

    {/* another session, later the connection pool, slides out from under the server */}
    {(LOW.o ?? 0) > 0 && <Box s={LOW} name="LOW"><div style={{alignSelf: 'flex-start', marginTop: 6, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (low - 0.75) / 0.25)}}>
      <div style={{height: 60, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 16}}>{pool > 0.5 ? <Layers size={30} color={G.g1} strokeWidth={1.7} /> : <Users size={30} color={G.g1} strokeWidth={1.7} />}<Roll size={32} steps={LAB.low} /></div>
      {pool < 0.5 && <div style={{height: 50, display: 'flex', alignItems: 'center', gap: 14}}><Ring c={ringC('low')} /><Roll size={28} steps={LAB.lowS} color={G.g1} /></div>}
      {['c1', 'c2', 'c3'].map((c) => <Row key={c} k={c} w={380} icon={Plug as Icon} />)}
    </div></Box>}

    {/* API server */}
    {(API.o ?? 0) > 0 && <Box s={API} name="API"><div style={{alignSelf: 'flex-start', marginTop: 10, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (s1 - 0.75) / 0.25)}}>
      <div style={{height: 62, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 18}}>{dead ? <XIcon size={34} color={RED} strokeWidth={2.2} /> : <Server size={34} color={G.g1} strokeWidth={1.7} />}<Glyphs text="API server" at={0} size={38} /></div>
      <div style={{height: 54, flexShrink: 0, display: 'flex', alignItems: 'center', gap: 14}}><Ring c={ringC('api')} /><Roll size={28} steps={LAB.api} color={G.g1} /></div>
      {ROWS.map((r) => <Row key={r} k={r} w={380} icon={({id: Fingerprint, begin: Play, w1: Pencil, w2: Pencil, sp: Flag, note: Gift, payin: CreditCard, end: cur(t, 'end') === 'ROLLBACK' ? Undo2 : (hue(t, 'end').hot > 0.3 && cur(t, 'api') === 'Result unknown' ? CircleHelp : Save), payout: CreditCard, drv: Plug} as Record<string, any>)[r]} />)}
    </div></Box>}

    {/* Ana */}
    <Box s={ANA_} name="ANA"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 16}}><User size={36} color={G.g1} strokeWidth={1.7} /><Glyphs text="Ana" at={p('a1', 'Ana') + 0.1} size={38} /></div>
      <div style={{height: 50, display: 'flex', alignItems: 'center', gap: 12, opacity: k(p('a1', 'Ana') + 0.4, 0.4)}}><Ring c={ringC('ana')} /><Roll size={25} steps={LAB.ana} color={G.g1} /></div></div></Box>

    </div>

    {/* title */}
    {ttl > 0.01 && <div style={{position: 'absolute', left: 0, width: W, top: 100, textAlign: 'center', opacity: ttl, transform: `translateY(${(1 - ttl) * 12}px)`, filter: `blur(${(1 - ttl) * 6}px)`}}><Roll size={48} steps={LAB.title} color={SAND} /></div>}
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Transactions', 'Several writes, kept together or not at all');
