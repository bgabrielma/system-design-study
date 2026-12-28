/**
 * Caching (narrator am_michael, ~11 min). One continuous drawing, read left → right:
 *   Left: Ana, Ben and the crowd (100 dots = the requests). Middle: servers A, B, C. Right: Redis over PostgreSQL.
 *   PostgreSQL always shows how many queries reach it. The CDN slides out from under the servers for "where the copy sits".
 *   Same query 4,000 times → cache-aside → hit ratio → stale and TTL → invalidation and the race → the other patterns
 *   → eviction → stampede and its fixes → hot key → Redis down or cold → four places → private data → recap
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Cloud, Database, Key, Lock, MemoryStick, Server, User, Users, X as XIcon} from 'lucide-react';
import {D, FONT, letterSpacing, makePoster, makeStage, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, est, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
/** second a phrase starts, searched from the start of line `id` */
const w = (id: string, phrase?: string, off = 0) => (phrase ? at(phrase, a[id] - 0.15) : a[id]) + off;
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Win = [number, number];
type Hot = [number, number, string];
type Pt = [number, number];
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};

/* ── signals ── */
const ask = (x: number, c: string = BLUE): LSig => ({at: x, d: 0.45, c}), ans = (x: number, c: string = SAND): LSig => ({at: x, d: 0.45, c, back: true});
const S: Record<'A' | 'B' | 'C' | 'R' | 'P' | 'V' | 'E' | 'D', LSig[]> = {A: [], B: [], C: [], R: [], P: [], V: [], E: [], D: []};
type Who = 'A' | 'B' | 'C';
const hit = (x: number, who: Who = 'C') => { S[who].push(ask(x), ans(x + 1.4, GREEN)); S.R.push(ask(x + 0.45), ans(x + 0.95, GREEN)); };
const query = (x: number, c: string = SAND) => { S.P.push(ask(x), ans(x + 0.65, c)); };
const store = (x: number, c: string = SAND) => { S.R.push(ask(x, c)); };
const buy = (x: number, who: Who, c: string) => { S[who].push(ask(x), ans(x + 1.65, c)); S.P.push(ask(x + 0.45), ans(x + 1.1, c)); };

/** background traffic: one hit every 2.4 s */
const bg = (from: number, to: number) => { for (let x = from; x < to; x += 2.4) hit(x); };
/** a hit that goes through the CDN: people → CDN → servers → Redis, and back */
const farHit = (x: number) => { S.C.push(ask(x), ans(x + 2.1, GREEN)); S.D.push(ask(x + 0.4), ans(x + 1.7, GREEN)); S.R.push(ask(x + 0.8), ans(x + 1.3, GREEN)); };

/* ── all the times, by line ── */
const grow5 = w('a1', 'traffic grows'), b1Keep = w('b1', 'keep the'), keyIs = w('b3', 'the key is'), again7 = w('b7', 'stores the copy');
const runsIn = w('d6', 'runs in'), commit = w('e3', 'First commit'), thenD = w('e3', 'then delete'), ifD = w('e3', 'If you'), noAns = w('e5', "doesn't answer");
const newIn = w('h7', "That's stale", -0.1), grow = w('i2', 'traffic grows'), stillR = w('j1', 'still read'), zb = w('k4', 'zero becomes');
const sold = w('d1', 'Ben buys'), stale = w('d2', 'stale'), ttl = w('d3', 'Here ten'), exp1 = w('d4', 'the key expires'), new1 = w('d4', 'brings the new');
const buyA = w('d6', 'clicks buy'), soldOut = w('d7', 'sold out');
const nine = w('e1', "nine o'clock"), del1 = w('e2', 'deletes the key'), load9 = w('e2', 'loads the new');
const delF = w('e3', 'delete first', 0.35), oldRow = w('e3', 'read the old'), again = w('e3', 'store it again');
const raceMiss = w('e4', 'has a miss'), race8 = w('e4', 'reads eight'), race9 = w('e4', 'commits nine'), raceDel = w('e4', 'deletes the key'), raceIn = w('e4', 'the copy arrive');
const failDel = w('e5', 'the delete itself'), keep = w('e6'), tLim = w('e6', 'The TTL limits');
const every = w('e7', 'many times'), enough = w('e7', 'the short');
const rtMiss = w('f1', 'the cache itself'), wt = w('f2', 'the database and'), wtHit = w('f2', 'the next read'), wtSlow = w('f2', 'slower writes');
const wb = w('f3', 'goes to the cache'), wbLater = w('f3', 'gets it later'), wbFail = w('f3', 'the cache fails'), wbLost = w('f3', 'is lost'), never = w('f4', 'Never');
const full = w('g1', 'is full'), evict = w('g1', 'remove keys'), lru = w('g2', 'remove a key'), stays = w('g2', 'event seven stays'), goes = w('g2', 'an old concert');
const eTime = w('g3', 'Expiry'), eSpace = w('g3', 'Eviction'), gone = w('g3', 'can disappear'), ready = w('g3', 'ready for');
const sess = w('g4', 'the sessions'), sRem = w('g4', "remove Ana's"), sOut = w('g4', "she's logged"), sSep = w('g4', 'a separate');
const exp2 = w('h1', 'expires'), f400 = w('h2', 'about four hundred'), same = w('h2', 'each one runs'), stamp = w('h3', 'a cache stampede');
const oneR = w('h4', 'only one'), lockIn = w('h4', 'takes a lock'), waitM = w('h4', 'The others wait'), askAg = w('h4', 'ask the cache');
const lk = w('h5'), crash = w('h5', 'its server crashes'), lkExp = w('h5', 'the lock expires'), another = w('h5', 'another server');
const serve = w('h6', 'serve the old'), fresh = w('h6', 'counts as fresh'), fif = w('h6', 'keeps it for'), last5 = w('h7'), takes = w('h7', 'takes the lock'), brings = w('h7', 'brings the new'), others = w('h7', 'All the others');
const load5 = w('h8', 'you load'), all5 = w('h8', 'Then they all'), rnd = w('h9', 'add a random'), tenP = w('h9', 'ten seconds'), spread = w('h9', 'It spreads'), notFix = w('h9', 'It doesnt fix');
const hot = w('i1', 'a hot key'), oneS = w('i1', 'they all go'), moreR = w('i2', "don't help", -0.9), split = w('i2', 'They split'), oneK = w('i2', 'this is one'), copies = w('i3', 'make more'), own = w('i3', 'A B and C'), once = w('i3', 'each server asks');
const down = w('j1', 'goes down'), all4 = w('j1', 'all four thousand'), cold = w('j2', 'After a restart'), empty = w('j2', "it's empty"), pre = w('j3', 'Load the popular'), limit = w('j3', 'limit how'), err = w('j4', 'a quick error'), still = w('j4', 'the purchases'), n999 = w('j5', 'event 999'), noRow = w('j5', "There's no row"), miss9 = w('j5', 'is a miss'), st9 = w('j5', 'store the answer');
const inBr = w('k2', "In Ana's"), cdnIn = w('k3', 'In the CDN'), cdnHit = w('k3', 'A hit there'), inMem = w('k4', 'In the memory'), diff = w('k4', 'A B and C'), reload = w('k4', 'Ana loads'), becomes = w('k4', 'one ticket becomes'), inRed = w('k5', 'Or in'), oneDel = w('k5', 'one delete'), comb = w('k6', 'a CDN can store'), tenOld = w('k6', 'already ten');
const shared = w('l1', 'a shared cache'), stOrd = w('l1', 'If it stores'), benGets = w('l1', 'Ben can get'), hdr = w('l2', 'cache control'), notSt = w('l2', 'must not store'), brMay = w('l2', "Ana's browser may"), redDif = w('l3'), inKey = w('l3', 'put the user'), benNo = w('l3', "Ben's request");
const mA = w('m2', 'I use cache'), mT = w('m2', 'I keep a TTL'), mD = w('m2', 'I delete the key'), mOne = w('m3', 'one request rebuilds'), mOth = w('m3', 'the others'), mFail = w('m3', 'fails'), mLim = w('m3', 'I limit'), mCost = w('m4', 'stale data'), mDb = w('m4', 'decided in');
const nAns = w('n2'), nTtl = w('n2', 'the TTL limits'), nDb = w('n2', 'the database decides');
const redIn = w('b2', 'the cache is'), rowIn = w('b5', 'stores a copy'), m0 = w('b4', 'gets'), noth = w('b4', 'Nothing there'), rd0 = w('b5', 'reads the row'), ben0 = w('b6', 'Ben is next'), ask0 = w('b6', 'It asks'), there = w('b6', "Now it's there");

/* a: every request is a query */
for (let i = 0; i < 9; i++) { S.C.push(ask(w('a3') + i * 0.9)); S.P.push(ask(w('a3') + 0.45 + i * 0.9)); }
S.A.push(ask(w('a4', 'the purchases')), ans(w('a4', 'get slow') + 0.9, RED)); S.P.push(ask(w('a4', 'use the same'), BLUE), ans(w('a4', 'get slow'), RED));
for (let i = 0; i < 4; i++) S.P.push(ask(w('a5', 'the same query') + i * 0.75, RED));
S.P.push(ans(b1Keep)); S.R.push(ask(w('b3', 'give it')), ans(w('b3', 'returns the')));
/* b: a miss, then a hit */
S.A.push(ask(m0), ans(w('b5', 'answers Ana'))); S.R.push(ask(w('b4', 'It asks')), ans(noth, RED)); query(rd0); store(rowIn);
S.B.push(ask(ben0 + 0.7), ans(there + 1.5, GREEN)); S.R.push(ask(ask0), ans(there, GREEN));
S.R.push(ask(w('b7', 'checks the cache')), ans(w('b7', 'On a miss'), RED)); query(w('b7', 'reads the database')); store(w('b7', 'stores the copy'));
/* c */
hit(w('c1', 'Ninety-five hits')); hit(w('c1', 'is a hit')); S.R.push(ask(w('c2', 'the server asks', 0.5))); query(w('c2', 'still reach'));
hit(w('c3', 'many requests')); hit(w('c3', 'event seven')); S.A.push(ask(w('c3', 'only Ana'))); S.R.push(ask(w('c3', 'only Ana') + 0.45), ans(w('c3', 'only Ana') + 0.95));
/* d */
buy(sold + 0.1, 'B', GREEN); hit(w('d1', 'The copy in')); hit(w('d5', 'fewer')); S.R.push(ask(w('d4', 'The next')), ans(w('d4', 'is a miss'), RED)); query(new1 - 0.3); store(new1 + 0.7);
hit(w('d6', 'Ana still') - 0.8, 'A'); S.A.push(ask(buyA), ans(soldOut - 0.45, RED)); S.P.push(ask(runsIn), ans(soldOut - 1.0, RED));
bg(w('d3') + 0.6, ttl - 2); bg(w('d5', 'So ask'), w('d6') - 2.2);
/* e */
S.P.push(ask(nine - 0.2, SAND)); S.R.push(ask(del1, RED), ask(w('e2', 'The next read')), ans(w('e2', 'is a miss'), RED)); query(load9 - 0.4); store(load9 + 0.6);
S.P.push(ask(w('e3', 'First commit'), SAND)); S.R.push(ask(thenD, RED), ask(delF, RED)); query(oldRow, RED); store(again, RED);
S.A.push(ask(raceMiss - 0.7)); S.R.push(ask(raceMiss - 0.2), ans(raceMiss + 0.4, RED)); query(race8 - 0.1); S.P.push(ask(race9, SAND)); S.R.push(ask(raceDel, RED)); store(raceIn + 0.2, RED);
S.R.push({at: failDel, d: 0.6, c: RED, stop: 0.6}); S.R.push(ask(every, RED), ask(every + 2.0, RED)); query(every + 0.7); query(every + 2.7); hit(enough);
/* f */
S.R.push(ask(rtMiss - 0.5), ans(rtMiss + 2.3)); S.V.push(ask(rtMiss + 0.5), ans(rtMiss + 1.2));
S.P.push(ask(wt, SAND)); S.R.push(ask(wt + 0.5, SAND)); hit(wtHit); S.P.push(ask(wtSlow, SAND)); S.R.push(ask(wtSlow + 0.5, SAND));
S.R.push(ask(wb, SAND)); S.V.push(ask(wbLater, SAND)); S.R.push(ask(wbFail - 0.9, SAND)); S.V.push({at: wbLost - 0.2, d: 0.6, c: RED, stop: 0.5});
S.A.push(ask(w('f4', 'a counter'))); S.R.push(ask(w('f4', 'a counter') + 0.45, SAND)); buy(never, 'A', GREEN);
/* g */
hit(w('g1')); store(full - 0.6); bg(w('g2') + 0.5, stays - 3); hit(stays - 0.8); hit(eTime); S.R.push(ask(ready - 0.7), ans(ready - 0.1, RED)); query(ready + 0.4); store(ready + 1.4);
S.A.push(ask(sRem + 0.4), ans(sOut + 0.2, RED)); S.E.push(ask(sSep + 0.5), ans(sSep + 1.0, GREEN)); S.A.push(ans(sSep + 1.4, GREEN));
/* h */
hit(w('h1')); for (let i = 0; i < 8; i++) { S.C.push(ask(exp2 + 0.3 + i * 1.15)); S.R.push(ask(exp2 + 0.7 + i * 1.15), ans(exp2 + 1.25 + i * 1.15, RED)); } S.P.push(ask(exp2 + 1.8));
for (let x = f400; x < oneR - 0.6; x += 0.7) S.P.push(ask(x, RED));
S.R.push(ask(lockIn, SAND)); query(lockIn + 1.4); store(waitM + 0.8); S.R.push(ask(askAg), ans(askAg + 0.6, GREEN)); S.C.push(ans(askAg + 1.05, GREEN));
S.R.push(ask(another + 0.3, SAND)); query(another + 0.8); store(another + 1.7);
hit(serve); hit(fresh); hit(last5 + 0.2); S.R.push(ask(takes, SAND)); S.P.push(ask(brings - 0.3), ans(newIn - 0.6)); store(newIn); hit(others); hit(others + 1.7); hit(w('h7', 'The cost'));
for (let i = 0; i < 4; i++) S.R.push(ask(load5 + 0.2 + i * 0.5, SAND)); for (let i = 0; i < 4; i++) S.P.push(ask(all5 + 1.2 + i * 0.6, RED));
for (let i = 0; i < 4; i++) S.R.push(ask(rnd + i * 0.5, SAND)); for (let i = 0; i < 4; i++) query(spread + 0.5 + i * 0.9);
/* i */
for (let x = hot - 0.8; x < split; x += 1.9) hit(x); hit(oneK); for (let i = 0; i < 3; i++) S.R.push(ask(once + i * 0.9), ans(once + 0.5 + i * 0.9)); S.C.push(ask(copies), ans(own + 2.5, GREEN));
/* j */
S.C.push(ask(stillR - 0.45)); query(stillR); for (let x = all4 - 0.6; x < limit; x += 0.9) { S.C.push(ask(x)); S.P.push(ask(x + 0.4, RED)); }
S.R.push(ask(cold + 0.8), ans(empty, RED)); for (let i = 0; i < 3; i++) S.R.push(ask(pre + i * 0.5, SAND)); query(limit + 0.6); query(limit + 2.0);
S.C.push(ask(err - 0.9), ans(err, RED), ans(err + 0.9, RED)); buy(still, 'A', GREEN);
S.B.push(ask(n999)); S.R.push(ask(n999 + 0.45), ans(n999 + 0.95, RED)); query(noRow, RED); S.R.push(ask(miss9 - 0.8), ans(miss9 - 0.2, RED)); query(miss9 + 0.4, RED); store(st9);
/* k, l */
S.A.push(ask(cdnHit), ans(cdnHit + 0.6, GREEN)); S.C.push(ask(cdnHit + 1.2), ans(cdnHit + 1.8, GREEN)); bg(w('k1') + 0.3, w('k2') - 2.2);
S.A.push(ask(reload), ans(becomes, RED), ask(becomes + 1.1), ans(zb + 0.55)); S.D.push(ask(reload + 0.45), ans(becomes - 0.45, RED), ask(becomes + 1.5), ans(zb + 0.1));
farHit(inRed + 0.3); S.R.push(ask(oneDel, RED)); query(oneDel + 0.9); store(oneDel + 2.0); farHit(w('k5', 'each read')); S.R.push(ans(comb)); S.D.push(ans(comb + 0.45));
S.C.push(ask(shared), ans(shared + 0.6, GREEN)); S.D.push(ans(stOrd + 0.6), ans(hdr)); S.A.push(ans(stOrd + 1.4)); S.B.push(ask(benGets - 0.6), ans(benGets, RED)); S.A.push(ans(brMay, GREEN)); S.A.push(ask(inKey)); store(inKey + 0.6); S.B.push(ask(benNo)); S.R.push(ask(benNo + 0.45), ans(benNo + 1.0, RED));
/* m, n */
hit(mA); hit(w('m2', 'many people')); hit(mT); S.P.push(ask(mD - 0.5, SAND)); S.R.push(ask(mD, RED)); query(mOne); store(mOne + 1.0); hit(mOth); S.P.push(ask(mFail + 0.3, RED), ask(mLim)); hit(mCost); buy(mDb, 'B', SAND);
hit(nAns); hit(nAns + 1.6, 'A'); hit(nTtl); buy(nDb, 'A', GREEN);

/* ── local pieces ── */
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number; fo?: number}> = ({p0, p1, draw, sigs = [], flow = 0, fo = 0}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {fo > 0.01 && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g3} strokeWidth={3} strokeOpacity={fo} strokeDasharray="30 50" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.5, lim = g.stop ?? 1;
      if (t < g.at || t > g.at + 2 * d + 0.4) return null;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={4} strokeLinecap="round" />;
    })}
  </svg>;
};
/** Like `Roll`, but pinned to the right edge: a value that gets shorter never leaves its box while it rolls. */
const RollR: React.FC<{steps: Steps; size: number; color?: string}> = ({steps, size, color = D.text}) => {
  const t = useT(); const k = useK();
  let j = 0; for (let i = 0; i < steps.length; i++) if (t >= steps[i][0]) j = i;
  const [tj, now] = steps[j], prev = j > 0 ? steps[j - 1][1] : '', p = j > 0 ? k(tj, 0.35 + Math.max(now.length, prev.length) * 0.03) : 1;
  const layer = (s: string, isNew: boolean) => <span style={{position: 'absolute', right: 0, top: 0, whiteSpace: 'pre'}}>{[...s].map((c, i) => {
    const q = j === 0 ? 1 : k(tj + i * 0.03, 0.35);
    return <span key={i} style={{display: 'inline-block', transform: `translateY(${isNew ? (1 - q) * 0.7 : -q * 0.7}em)`, opacity: isNew ? q : 1 - q, filter: `blur(${(isNew ? 1 - q : q) * 4}px)`}}>{c === ' ' ? '\u00a0' : c}</span>; })}</span>;
  return <span style={{display: 'inline-block', position: 'relative', flexShrink: 0, width: mix(est(prev || now, size), est(now, size), p), height: '1em', fontFamily: FONT, fontWeight: 600, fontSize: size, color, letterSpacing: `${letterSpacing(size)}em`, lineHeight: 1}}>
    {prev && p < 1 && layer(prev, false)}{layer(now, true)}</span>;
};
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
const hotOf = (t: number, l: Hot[]) => { let h = 0, c: string = SAND; l.forEach(([x, y, col]) => { const v = env(t, x, y); if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
const land = (l: LSig[], back: boolean, len = 0.4): Hot[] => l.filter((s) => !!s.back === back && !s.stop).map((s) => [s.at + 0.35, s.at + 0.35 + len, s.c]);
/** Framed row inside a box: grows with `p`; `bar` = how much of the TTL is left (0..1), `cut` = the part that is no longer fresh. */
const Row: React.FC<{p: number; h: number; w: number; hot: {hot: number; hc: string}; bar?: number; cut?: number; between?: boolean; children: React.ReactNode}> = ({p, h, w: rw, hot: x, bar = 0, cut = 0, between, children}) => {
  if (p < 0.02) return null;
  return <div style={{height: h * p, opacity: Math.max(0, (p - 0.62) / 0.38), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
    <div style={{marginTop: 5, flexShrink: 0, position: 'relative', width: rw, height: h - 10, boxSizing: 'border-box', padding: '0 18px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: between ? 'space-between' : 'center', gap: 12, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}
      {bar > 0.004 && <div style={{position: 'absolute', left: 0, bottom: 0, height: 5, width: `${100 * bar}%`, background: SAND}} />}
      {cut > 0.004 && <div style={{position: 'absolute', left: 0, bottom: 0, height: 5, width: `${100 * Math.min(cut, bar)}%`, background: RED}} />}
    </div></div>;
};

/* ── what each row of Redis holds, and when ── */
type KeyRow = {k: string; icon?: 'lock'; on: Win[]; v: Steps; hot: Hot[]};
const ROWS: KeyRow[] = [
  {k: 'event:7', on: [[rowIn + 0.3, w('b7') + 0.6], [again7 + 0.3, exp1 + 0.3], [new1 + 1.0, del1 + 0.4], [load9 + 0.9, thenD + 0.4], [ifD + 0.1, delF + 0.4], [again + 0.3, w('e4')], [raceIn + 0.5, w('e6', 'can live') + 0.6], [w('e7') + 0.3, every + 0.4], [every + 1.5, every + 2.4], [every + 3.5, w('f1') + 0.3], [rtMiss + 1.6, gone], [ready + 1.7, exp2 + 0.1], [waitM + 1.1, lk], [another + 2.0, w('h8') + 0.3], [notFix + 0.2, down + 0.3], [pre + 0.4, oneDel + 0.4], [oneDel + 2.3, mD + 0.4], [mOne + 1.3, END + 9]],
    v: [[0, '1 ticket left'], [new1 + 0.6, '0 tickets left'], [w('d6') + 0.2, '1 ticket left'], [w('e1') + 0.3, 'Starts at 8'], [load9 + 0.6, 'Starts at 9'], [w('e3') + 0.2, 'Starts at 8'], [w('e7'), '40 tickets left'], [every + 1.0, '39 tickets left'], [every + 3.0, '38 tickets left'], [w('f1') + 0.8, 'Starts at 9'], [wt + 0.9, 'Starts at 10'], [wtSlow + 0.9, 'Starts at 11'], [w('g1'), 'Used just now'], [w('h1'), 'Page of event 7'], [serve + 0.2, 'Fresh copy'], [fresh, 'Fresh for 10 s'], [fif, 'Kept for 15 s'], [last5, 'Old copy'], [newIn + 0.4, 'New copy'], [w('h7', 'a page can'), 'Up to 15 s old'], [w('h8') + 0.9, 'Page of event 7'], [hot - 0.4, '4,000 reads / s'], [grow, 'Far more reads'], [once, '3 reads / s'], [cold, 'Page of event 7'], [inRed, 'One copy for all'], [redDif, 'Same for everyone'], [w('m1'), 'Page of event 7']],
    hot: [[rowIn + 0.3, rowIn + 1.6, SAND], [there, there + 1.2, GREEN], [w('c3', 'event seven'), w('c3', 'The page with'), GREEN], [w('d1', 'The copy in'), ttl - 0.4, RED], [ttl, ttl + 1.0, SAND], [new1 + 1.2, new1 + 2.2, GREEN], [load9 + 1.1, load9 + 2.2, GREEN], [again + 0.6, w('e4') - 0.3, RED], [raceIn + 0.7, w('e6', 'can live') + 0.3, RED], [enough, enough + 1.2, SAND], [wt + 0.9, wt + 2.0, SAND], [w('d6', 'Ana still'), buyA, SAND], [stays, stays + 1.4, GREEN], [eTime, eSpace - 0.3, SAND], [hot, w('i2') - 0.3, RED], [w('i2', 'is fine'), grow - 0.4, GREEN], [grow, moreR, RED], [oneK, copies - 0.2, RED], [notFix + 0.6, notFix + 2.0, RED], [inRed + 0.4, comb - 0.4, GREEN], [nTtl, nDb - 0.4, SAND]]},
  {k: 'lock:event:7', icon: 'lock', on: [[lockIn + 0.3, waitM + 1.3], [lk + 0.3, lkExp + 0.4], [another + 0.6, serve - 0.4], [takes + 0.3, newIn + 0.7]], v: [[0, 'Held by one'], [lk, 'Server A'], [another, 'Server B'], [takes - 0.5, 'Held by one']], hot: [[lockIn + 0.4, waitM + 0.8, SAND], [crash, lkExp + 0.2, RED], [another + 0.7, another + 2.0, SAND], [takes + 0.3, newIn, SAND]]},
  {k: 'orders:ana', on: [[w('c3', "Ana's orders"), w('c4') + 0.6], [inKey + 0.9, w('m1')]], v: [[0, 'One reader'], [inKey, "Ana's orders"]], hot: [[w('c3', 'few hits') - 0.6, w('c4'), RED], [inKey + 1.0, benNo - 0.3, SAND]]},
  {k: 'views:7', on: [[wb - 0.2, w('g1')]], v: [[0, '1,204'], [wb + 0.4, '1,205'], [wbFail - 0.5, '1,206'], [wbLost + 0.4, '1,205'], [w('f4', 'a counter') + 0.9, '1,206']], hot: [[wb + 0.3, wbLater, SAND], [wbFail, w('f4') - 0.2, RED]]},
  {k: 'session:ana', on: [[full - 0.9, sRem + 0.3]], v: [[0, 'Logged in']], hot: [[sess, sRem + 0.2, SAND]]},
  {k: 'event:3', on: [[full - 0.6, goes + 0.7]], v: [[0, 'Unused for hours']], hot: [[evict, evict + 1.0, RED], [lru, goes + 0.6, RED]]},
  ...[1, 2, 3, 500].map((n, i): KeyRow => ({k: `event:${n}`, on: [[load5 + 0.5 + i * 0.12, all5 + 1.0], [rnd + 0.4 + i * 0.12, spread + 0.9 + i * 0.8], ...(i < 2 ? [[pre + 0.7 + i * 0.4, n999 - 0.3] as Win] : [])], v: [[0, '10 s'], [tenP + 0.3 + i * 0.15, ['10.4 s', '11.7 s', '10.9 s', '12 s'][i]], [pre - 0.5, 'Loaded early']], hot: [[all5, all5 + 0.8, RED], [tenP + 0.3 + i * 0.15, tenP + 1.6, SAND]]})),
  {k: 'event:999', on: [[st9 + 0.4, w('k1')]], v: [[0, 'Not found']], hot: [[st9 + 0.5, st9 + 2.2, GREEN]]},
];
const BARS: Record<string, [number, number][]> = {
  'event:7': [[ttl - 0.1, 0], [ttl + 0.4, 1], [exp1 - 0.1, 0.02], [new1 + 0.6, 0.02], [new1 + 0.9, 1], [w('e1'), 0.4], [del1 + 0.5, 0.3], [load9 + 0.4, 0.3], [load9 + 0.7, 1], [w('e3'), 0.9], [thenD + 0.6, 0.75], [ifD, 0.75], [delF + 0.5, 0.65], [again, 0.65], [again + 0.3, 1], [w('e4') + 0.2, 0.85], [raceIn + 0.2, 0.85], [raceIn + 0.5, 1], [tLim, 0.75], [w('e6', 'can live') + 0.4, 0.01], [w('e7') - 0.1, 0.9], [every, 0.8], [every + 1.2, 0.75], [every + 1.5, 1], [every + 2.6, 0.9], [every + 3.3, 0.9], [every + 3.6, 1], [w('f1'), 0.5], [rtMiss + 1.2, 0.5], [rtMiss + 1.4, 1], [eTime, 0.85], [eSpace, 0.45], [gone + 0.2, 0.4], [ready + 1.4, 1], [w('h1'), 0.35], [exp2, 0.01], [waitM + 1, 1], [lk, 0.8], [another + 1.9, 1], [serve + 0.5, 1], [last5, 0.34], [newIn + 0.2, 0.08], [newIn + 0.5, 1], [w('h8'), 0.7], [notFix, 1], [down, 0.4], [pre, 1], [oneDel, 0.6], [oneDel + 1.9, 0.55], [oneDel + 2.2, 1], [w('l1'), 0.6], [mT, 0.3], [mT + 0.5, 1], [mD, 0.6], [mOne + 1.2, 1], [nTtl, 0.9], [END, 0.1]],
};

/* ── texts that change ── */
const TITLE: Steps = [[0, ''], [keyIs, 'Key: event:7'], [rowIn, ''], [w('b7', 'cache aside'), 'Cache-aside'], [w('c1', 'a hit ratio'), 'Hit ratio: 95%'], [w('c3'), 'What to cache'], [w('d1'), ''], [stale, 'Stale copy'], [w('d3', 'a TTL'), 'TTL: time to live'], [ttl + 0.9, 'TTL: 10 seconds'], [w('d6'), ''], [w('d6', 'only if'), 'Only if above zero'], [w('e1'), ''], [w('e2', "That's invalidation"), 'Invalidation'], [commit, '1. Commit'], [thenD, '1. Commit, 2. Delete'], [ifD, '1. Delete, 2. Commit'], [w('e4'), '1. Commit, 2. Delete'], [w('e4', 'a small race'), 'The race that remains'], [keep, 'Delete and TTL'], [w('e7'), ''], [w('f1', "that's read-through"), 'Read-through'], [w('f2'), 'Write-through'], [w('f3'), 'Write-behind'], [w('g1'), ''], [w('g1', "That's eviction"), 'Eviction'], [w('g2', 'LRU'), 'LRU: least recently used'], [eTime, 'Expiry: time'], [eSpace, 'Eviction: space'], [w('g4'), ''], [stamp, 'Cache stampede'], [oneR, '1. One request rebuilds'], [serve, '2. Serve the old copy'], [w('h7', "That's stale"), 'Stale-while-revalidate'], [w('h8'), 'Many keys, one moment'], [w('h9', "That's jitter"), '3. Jitter'], [w('i1'), ''], [hot, 'Hot key'], [w('j1'), ''], [w('j2', 'a cold'), 'Cold cache'], [w('j3'), ''], [w('k1', 'four places'), 'Four places for a copy'], [w('k2'), '1. Browser'], [w('k3'), '2. CDN'], [w('k4'), '3. Server memory'], [w('k5'), '4. Redis'], [w('k6'), 'The delays add up'], [shared, 'Shared cache'], [hdr, 'Cache-Control: private'], [redDif, ''], [inKey, 'The user in the key'], [w('m1'), '']];
const PGV: Steps = [[0, '1 ticket left'], [sold + 1.0, '0 tickets left'], [w('e1') + 0.3, 'Starts at 8'], [nine + 0.3, 'Starts at 9'], [w('e3') + 0.2, 'Starts at 8'], [commit + 0.4, 'Starts at 9'], [ifD + 0.1, 'Starts at 8'], [again + 1.0, 'Starts at 9'], [w('e4') + 0.2, 'Starts at 8'], [race9 + 0.4, 'Starts at 9'], [w('e7'), '40 tickets left'], [every - 0.3, '39 tickets left'], [every + 1.7, '38 tickets left'], [w('f1'), 'Starts at 9'], [wt + 0.4, 'Starts at 10'], [wtSlow + 0.4, 'Starts at 11'], [w('g1'), '1 ticket left'], [w('k1') - 0.4, '1 ticket left'], [w('k4'), '0 tickets left'], [w('m1'), '1 ticket left'], [mDb + 0.9, '0 tickets left'], [w('n1'), '1 ticket left'], [nDb + 0.9, '0 tickets left']];
const LOADTXT: Steps = [[0, '0'], [w('a3', 'query in') + 0.2, '4,000 / s'], [w('b4'), '0'], [rd0 + 0.4, '1'], [ben0, '0'], [w('b7', 'reads the database') + 0.4, '1'], [w('c1', 'in one hundred'), '5 of 100'], [w('d1'), '0'], [sold + 0.9, '1'], [exp1, '0'], [new1, '1'], [w('d5'), '1 every 10 s'], [w('d6'), '0'], [runsIn + 0.4, '1'], [w('e1'), '0'], [nine + 0.2, '1'], [w('e2', 'The next read'), '0'], [load9, '1'],
  [w('e3'), '0'], [commit + 0.4, '1'], [ifD, '0'], [oldRow + 0.4, '1'], [again + 1.0, '2'], [w('e4'), '0'], [race8 + 0.3, '1'], [race9 + 0.4, '2'], [w('e6'), '0'], [every + 0.6, 'Almost every read'], [enough, '1 every 10 s'], [w('f1'), '0'], [rtMiss + 0.9, '1'], [w('f2'), '0'], [wt + 0.4, '1'], [w('f2', 'So the next'), '0'], [wtSlow + 0.4, '1'], [w('f3'), '0'], [wbLater + 0.4, '1'], [wbFail - 0.8, '0'], [never + 0.9, '1'], [w('g1'), '0'],
  [ready + 0.8, '1'], [w('g4'), '0'], [exp2 + 2.2, '1'], [f400, '400 at once'], [oneR + 0.4, '1'], [w('h8'), '0'], [all5 + 1.2, '500 at once'], [rnd, '0'], [spread + 0.8, 'A few at a time'], [w('i1'), '1 every 10 s'], [stillR + 0.4, '1'], [all4, '4,000 / s'], [limit + 0.4, 'Limited'], [w('j5'), '0'], [noRow + 0.3, '1'], [miss9 + 0.6, '1 per request'], [st9 + 0.8, '0'], [w('k1'), '1 every 10 s'], [mFail + 0.3, 'Limited'], [w('m4'), '1 every 10 s']];
const LOAD: [number, number][] = [[w('a3', 'query in') + 0.2, 0.02], [w('a3', 'query in') + 1.1, 0.97], [w('b4') - 0.2, 0.97], [w('b4') + 0.4, 0.02], [w('c1'), 0.02], [w('c1', 'in one hundred') + 0.6, 0.06], [sold, 0.06], [sold + 0.6, 0.02], [every, 0.02], [every + 1.4, 0.8], [enough, 0.8], [enough + 0.8, 0.04], [f400, 0.03], [f400 + 0.6, 1], [oneR, 1], [oneR + 0.8, 0.03], [all5 + 1.0, 0.03], [all5 + 1.8, 1], [rnd, 1], [rnd + 0.8, 0.03], [spread + 0.6, 0.03], [spread + 1.4, 0.3], [w('i1'), 0.3], [w('i1') + 0.8, 0.04], [all4 - 0.4, 0.04], [all4 + 0.4, 1], [limit, 1], [limit + 0.9, 0.55], [w('j5'), 0.55], [w('j5') + 0.7, 0.03], [miss9, 0.05], [miss9 + 0.8, 0.5], [st9 + 0.6, 0.5], [st9 + 1.3, 0.03], [mFail, 0.03], [mFail + 0.8, 0.55], [w('m4'), 0.55], [w('m4') + 0.8, 0.04]];
const ANA: Steps = [[0, 'Ticket shop'], [w('a1', 'event seven'), 'Page of event 7'], [w('a4', 'the purchases'), 'Buying'], [w('a4', 'get slow'), 'Waiting'], [w('b1'), 'Page of event 7'], [m0, 'Waiting'], [w('b5', 'answers Ana') + 0.4, 'Has the page'], [w('c3', "Ana's orders"), 'Her orders'], [w('d1'), 'Page of event 7'], [w('d6', 'Ana still'), 'Sees 1 ticket'], [buyA, 'Buying'], [soldOut, 'Sold out'], [w('e1'), 'Page of event 7'], [never, 'Buying'], [w('g1'), 'Logged in'], [sOut, 'Logged out'], [sSep + 1.5, 'Logged in'], [w('h1') + 0.6, 'Page of event 7'], [still, 'Buying'], [still + 2.1, 'Has a ticket'], [w('k1'), 'Page of event 7'], [inBr, 'Keeps a copy'], [w('k3'), 'Page of event 7'], [diff, 'Sees 1 ticket'], [becomes + 0.6, 'Sees 0 tickets'], [zb + 1.0, 'Sees 1 ticket'], [w('k5'), 'Page of event 7'], [stOrd, 'Her orders'], [brMay, 'Keeps a copy'], [redDif, 'Her orders'], [w('m1'), 'Page of event 7'], [nDb, 'Buying'], [nDb + 2.0, 'Has the ticket']];
const BEN: Steps = [[0, 'Page of event 7'], [ben0 + 0.6, 'Waiting'], [there + 1.9, 'Has the page'], [sold, 'Buying'], [sold + 1.9, 'Has the ticket'], [w('e1'), 'Page of event 7'], [n999, 'Page of event 999'], [w('k1'), 'Page of event 7'], [benGets, "Gets Ana's orders"], [w('l2'), 'Page of event 7'], [benNo + 0.2, 'His own orders'], [w('m1'), 'Page of event 7'], [mDb, 'Buying'], [mDb + 1.9, 'Has the ticket'], [w('n1'), 'Page of event 7']];
const CROWD: Steps = [[0, '5,000 requests / s'], [w('a2', 'four thousand'), '4,000 requests / s'], [w('c1', 'Ninety-five hits'), '95 hits of 100'], [w('c3'), '4,000 requests / s'], [f400, '400 misses'], [oneR, 'One rebuilds'], [w('h5'), '4,000 requests / s'], [others, 'All served'], [w('h8'), '4,000 requests / s'], [grow, 'Far more requests'], [w('j1'), '4,000 requests / s'], [err, 'Some get an error'], [w('j5'), '4,000 requests / s']];
/** colour mode of the 100 dots */
const MODE: Steps = [[0, 'ask'], [w('a2', 'four thousand'), 'same'], [w('a3'), 'ask'], [w('a4'), 'bad'], [w('b1'), 'ask'], [w('c1', 'Ninety-five hits'), 'ratio'], [w('d1'), 'ok'], [exp2, 'ask'], [f400, 'bad'], [oneR, 'one'], [askAg + 1, 'ok'], [lk, 'one'], [another + 2.4, 'ok'], [last5, 'one'], [others, 'okone'], [w('h8'), 'ok'], [hot, 'ask'], [own + 2, 'ok'], [down + 0.6, 'ask'], [all4 - 0.4, 'bad'], [limit + 0.6, 'half'], [w('j5'), 'ok'], [mFail, 'half'], [w('m4'), 'ok']];
const dotC = (m: string, i: number) => m === 'ask' ? BLUE : m === 'same' ? (i % 5 === 4 ? G.g3 : BLUE) : m === 'bad' ? RED : m === 'ok' ? GREEN : m === 'ratio' ? ([13, 38, 52, 77, 91].includes(i) ? RED : GREEN) : m === 'one' ? (i === 44 ? SAND : G.g3) : m === 'okone' ? (i === 44 ? SAND : GREEN) : (i * 7) % 10 < 4 ? RED : GREEN;

/* copies in the memory of A, B, C */
const MEM: {on: Win[]; v: Steps; hot: Hot[]}[] = [
  {on: [[race8 + 0.5, raceIn + 0.6], [own + 0.3, w('j1')], [inMem + 0.4, w('l1')]], v: [[0, 'Starts at 8'], [w('h8'), 'Copy for 1 s'], [w('k1'), '1 ticket left'], [comb - 0.5, 'Copy for 1 s']], hot: [[race8 + 0.6, raceIn + 0.5, RED], [own + 0.4, own + 1.5, SAND], [diff, w('k5') - 0.3, SAND]]},
  {on: [[own + 0.7, w('j1')], [inMem + 0.6, w('l1')]], v: [[0, 'Copy for 1 s'], [w('k1'), '0 tickets left'], [comb - 0.5, 'Copy for 1 s']], hot: [[own + 0.8, own + 1.9, SAND], [diff + 0.2, w('k5') - 0.3, RED]]},
  {on: [[own + 1.1, w('j1')], [inMem + 0.8, w('l1')]], v: [[0, 'Copy for 1 s'], [w('k1'), '1 ticket left'], [comb - 0.5, 'Copy for 1 s']], hot: [[own + 1.2, own + 2.3, SAND], [diff + 0.4, w('k5') - 0.3, SAND]]},
];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const go = (x: number, d = 0.6) => X([[x - d * 0.5, 0], [x + d * 0.5, 1]]);
  const on = (l: Win[], d = 0.5) => Math.max(0, ...l.map(([x, y]) => Math.min(go(x, d), 1 - go(y, d))));
  const CY = 580;

  /* ── phases ── */
  const inA = k(w('a1'), 0.6), srvIn = go(w('a3', 'an API server') - 0.1, 0.8), pgIn = go(w('a3', 'runs the same', 0.7) - 0.1, 0.8);
  const crowd = go(grow5 + 0.2, 0.8), ben = go(ben0, 0.8), red = go(redIn, 0.9);
  const cdn = go(cdnIn, 0.9) * (1 - go(redDif + 0.2, 0.9));
  const e1 = Math.max(on([[sSep, w('h1', 'sale day')]], 0.9), on([[moreR, w('j1') - 0.2]], 0.9)), e2 = on([[moreR + 0.2, w('j1') - 0.2]], 0.9);

  /* ── left column ── */
  const BH = 124, CH = 316, GAPL = 60;
  const lh = BH + crowd * (CH + GAPL) + ben * (BH + GAPL), lt = CY - lh / 2;
  const lx = mix(960, 290, srvIn);
  const AN: Obj = {x: lx, y: lt + BH / 2, w: 330 * mix(0.7, 1, inA), h: BH * mix(0.7, 1, inA), o: inA};
  const BE: Obj = {x: lx, y: mix(AN.y, lt + BH + GAPL + BH / 2, ben), w: 330, h: BH, o: ben > 0.02 ? 1 : 0};
  const CR: Obj = {x: lx, y: mix(AN.y, lt + lh - CH / 2, crowd), w: 330, h: mix(BH - 8, CH, crowd), o: crowd > 0.02 ? 1 : 0};

  /* ── middle: the servers ── */
  const mem = MEM.map((m) => on(m.on));
  const SR = 78, MR = 52, GH = 100 + 3 * SR + MR * mem.reduce((s, x) => s + x, 0);
  const gx = mix(mix(lx, mix(1010, 890, pgIn), srvIn), 1046, cdn);
  const GR: Obj = {x: gx, y: CY, w: 320, h: mix(100, GH, srvIn), o: srvIn > 0.02 ? 1 : 0};
  const rowY = [0, 1, 2].map((i) => CY - GH / 2 + 86 + SR * (i + 0.5) + MR * mem.slice(0, i).reduce((s, x) => s + x, 0));
  const CD: Obj = {x: mix(gx, 671, cdn), y: CY, w: 264, h: mix(190, 250, cdn), o: cdn > 0.02 ? 1 : 0};

  /* ── right column: Redis over PostgreSQL ── */
  const isDown = on([[down, cold], [mFail, w('m4') - 0.2], [noAns, keep - 0.2], [wbFail, w('f4') - 0.3]], 0.4), wiped = on([[down, cold]], 0.4);
  const rp = ROWS.map((r) => on(r.on) * (1 - wiped));
  const sumR = rp.reduce((s, x) => s + x, 0), emptyP = Math.max(0, 1 - sumR);
  const memP = on([[w('g1', 'memory has'), w('h1') - 0.2]]), views = on([[wb - 0.4, w('g1')]]);
  const KR = 66, RH = 96 + KR * (sumR + emptyP) + 44 * memP, PH = 246 + 58 * views, EH = mix(92, 82, e2), GAPR = mix(74, 62, e2);
  const rh = PH + red * (RH + GAPR) + e1 * (EH + GAPR) + e2 * (EH + GAPR), rt = CY - rh / 2;
  const rx = mix(mix(960, 1540, srvIn), 1540, pgIn), RW = 500;
  const PG: Obj = {x: rx, y: rt + rh - PH / 2, w: RW * mix(0.6, 1, pgIn), h: PH * mix(0.6, 1, pgIn), o: pgIn};
  const RD: Obj = {x: rx, y: mix(PG.y, rt + RH / 2, red), w: RW - 8 * (1 - red), h: mix(PH - 12, RH, red), o: red > 0.02 ? 1 : 0};
  const E1: Obj = {x: rx, y: mix(RD.y, rt + RH + GAPR + EH / 2, e1), w: RW - 8 * (1 - e1), h: mix(Math.min(RH - 8, EH), EH, e1), o: e1 > 0.02 ? 1 : 0};
  const E2: Obj = {x: rx, y: mix(RD.y, rt + RH + 2 * GAPR + 1.5 * EH, e2), w: RW - 8 * (1 - e2), h: mix(Math.min(RH - 8, EH), EH, e2), o: e2 > 0.02 ? 1 : 0};

  /* ── light ── */
  const load = X(LOAD), over = Math.min(1, Math.max(0, (load - 0.65) / 0.25));
  const bigger = (x: {hot: number; hc: string}, h: number, c: string) => (h > x.hot ? {hot: h, hc: c} : x);
  Object.assign(AN, hotOf(t, [...land(S.A, true, 0.8), [w('a1'), w('a1') + 1.6, SAND], [w('a1', 'go on sale'), w('a1', 'go on sale') + 0.8, BLUE], [buyA, buyA + 0.6, BLUE], [soldOut, w('e1') - 0.4, RED], [sOut, sSep, RED], [inBr, w('k3') - 0.3, GREEN], [brMay, brMay + 1.8, GREEN]]));
  Object.assign(BE, hotOf(t, [...land(S.B, true, 0.8), [benGets, w('l2') - 0.2, RED]]));
  Object.assign(CR, hotOf(t, [[grow5 + 0.4, grow5 + 1.8, BLUE], [w('a2', 'four thousand'), w('a2', 'same page') + 0.6, BLUE], [f400, oneR - 0.3, RED], [err, still - 0.2, RED]]));
  Object.assign(GR, hotOf(t, [[w('a5'), w('a5') + 1.6, SAND], [inMem, diff - 0.3, SAND]]));
  Object.assign(CD, hotOf(t, [[cdnIn + 0.6, cdnHit, SAND], [cdnHit + 0.2, cdnHit + 2.4, GREEN], [comb, w('l1') - 0.3, SAND], [stOrd, w('l2') - 0.3, RED], [notSt, brMay, SAND]]));
  Object.assign(RD, bigger(hotOf(t, [...land(S.R, false), [redIn + 0.5, redIn + 2.0, SAND], [w('g4'), sess, SAND], [oneS, w('i2') - 0.2, RED], [grow, moreR - 0.2, RED]]), isDown, RED));
  Object.assign(PG, bigger(hotOf(t, [...land(S.P, false), ...land(S.V, false), [mDb, w('n1') - 0.3, SAND], [nDb, END + 5, SAND]]), over, RED));
  Object.assign(E1, hotOf(t, [...land(S.E, false), [split, split + 1.2, SAND]])); Object.assign(E2, hotOf(t, [[split + 0.3, split + 1.5, SAND]]));
  const srvHot = (i: number) => hotOf(t, [...[S.A, S.B, S.C][i].filter((s) => !s.back && (t < cdnIn || t > redDif)).map((s): Hot => [s.at + 0.35, s.at + 0.85, BLUE]),
    [w('b2', 'A B') + i * 0.35, w('b2', 'A B') + 1.4 + i * 0.35, SAND], [w('a5') + i * 0.3, w('a5') + 1.6, SAND], ...(i === 0 ? [[lk + 0.2, crash - 0.2, SAND], [crash, serve - 0.6, RED], [raceMiss, race9 - 0.3, SAND]] as Hot[] : []), ...(i === 1 ? [[race9 - 0.6, raceIn - 0.3, SAND], [another, another + 2.0, SAND], [reload + 0.5, becomes + 0.9, SAND]] as Hot[] : []), ...(i === 2 ? [[becomes + 1.6, w('k5') - 0.3, SAND]] as Hot[] : [])]);
  const crashed = t > crash && t < serve - 0.5;

  /* ── wires ── */
  const FL = 90 * t;
  const gl = GR.x - GR.w / 2, gr = GR.x + GR.w / 2, cl = CD.x - CD.w / 2, cr = CD.x + CD.w / 2;
  const el = cdn > 0.02 ? Math.min(gl, cl) : gl;                       // the left wires end at the first box they meet
  const lEnd = (i: number): Pt => [el, mix(rowY[i], CY + (i - 1) * 60, cdn)];
  const wL = [X([[w('a3') + 0.9, 0], [w('a3') + 1.3, 1]]), X([[ben0 + 0.5, 0], [ben0 + 0.9, 1]]), X([[w('a3') + 0.9, 0], [w('a3') + 1.3, 1]])];
  const wP = X([[w('a3', 'runs the same', 0.7) + 0.3, 0], [w('a3', 'runs the same', 0.7) + 0.7, 1]]), wR = X([[redIn + 0.6, 0], [redIn + 1.0, 1]]);
  const wV = X([[w('f1') + 0.2, 0], [w('f1') + 0.6, 1]]) * (1 - X([[w('g1'), 0], [w('g1') + 0.4, 1]]));
  const wE = (e: number) => Math.max(0, (e - 0.9) / 0.1);
  const wC = X([[cdnIn + 0.5, 0], [cdnIn + 0.9, 1]]) * (1 - X([[redDif - 0.5, 0], [redDif - 0.2, 1]]));
  const fR = red * (1 - isDown) * 0.9, fP = Math.max(0.12, load);

  const keyIcon = (r: KeyRow) => (r.icon ? <Lock size={24} color={G.g1} strokeWidth={1.8} style={{flexShrink: 0}} /> : <Key size={24} color={G.g2} strokeWidth={1.8} style={{flexShrink: 0}} />);
  const jitterEnd = (i: number) => spread + 0.9 + i * 0.8;
  const barOf = (r: KeyRow, i: number) => {
    if (BARS[r.k]) return X(BARS[r.k]);
    if (r.k === 'lock:event:7') return X([[lockIn, 1], [waitM + 1.2, 0.5], [lk, 1], [crash, 0.7], [lkExp + 0.2, 0.01], [another, 1], [serve, 0.6], [takes, 1], [newIn + 0.6, 0.4]]);
    const j = [1, 2, 3, 500].findIndex((n) => r.k === `event:${n}`);
    if (j >= 0) return X([[load5 + 0.4, 1], [all5 + 0.8, 0.01], [rnd, 0.01], [rnd + 0.3, 1], [tenP, 0.95], [jitterEnd(j), 0.01], [pre, 0.9], [n999, 0.6]]);
    return r.k === 'event:999' ? X([[st9, 1], [w('k1'), 0.6]]) : 0;
  };
  const cutP = X([[fresh - 0.1, 0], [fresh + 0.3, 0.333], [newIn + 0.2, 0.333], [newIn + 0.5, 0]]);
  const memFill = X([[w('g1', 'memory has'), 0.3], [full, 1], [goes, 1], [goes + 0.8, 0.7], [eSpace, 0.75], [eSpace + 0.6, 1], [gone, 1], [gone + 0.6, 0.6]]);

  return (<AbsoluteFill>
    {/* title of the current idea */}
    <div style={{position: 'absolute', left: 0, width: W, top: 64, textAlign: 'center'}}><Roll size={48} steps={TITLE} color={SAND} /></div>

    {/* wires */}
    {srvIn > 0.98 && <>
      <Line p0={[AN.x + AN.w / 2, AN.y]} p1={lEnd(0)} draw={wL[0]} flow={FL} fo={0.5} sigs={S.A} />
      <Line p0={[BE.x + BE.w / 2, BE.y]} p1={lEnd(1)} draw={wL[1]} flow={FL} fo={0.5} sigs={S.B} />
      <Line p0={[CR.x + CR.w / 2, CR.y]} p1={lEnd(2)} draw={wL[2]} flow={FL * 2} fo={1} sigs={S.C} />
      <Line p0={[cr, CY]} p1={[gl, CY]} draw={wC} flow={FL} fo={0.6} sigs={S.D} />
    </>}
    <Line p0={[gr, CY - 66]} p1={[RD.x - RD.w / 2, RD.y]} draw={wR} flow={FL * 1.6} fo={fR} sigs={S.R} />
    <Line p0={[gr, CY - 22]} p1={[E1.x - E1.w / 2, E1.y]} draw={wE(e1)} flow={FL} fo={0.5} sigs={S.E} />
    <Line p0={[gr, CY + 22]} p1={[E2.x - E2.w / 2, E2.y]} draw={wE(e2)} flow={FL} fo={0.5} />
    <Line p0={[gr, CY + mix(0, 66, red)]} p1={[PG.x - PG.w / 2, PG.y]} draw={wP} flow={FL * 2} fo={fP} sigs={S.P} />
    <Line p0={[RD.x, RD.y + RD.h / 2]} p1={[PG.x, PG.y - PG.h / 2]} draw={wV} flow={FL} fo={0.5} sigs={S.V} />

    {/* other Redis servers, from under Redis */}
    {[E2, E1].map((e, i) => { const p = i ? e1 : e2; const ses = t < w('h8'); return (e.o ?? 0) > 0 && <Box key={i} s={e} name={`E${2 - i}`}>
      <div style={{display: 'flex', alignItems: 'center', gap: 18, opacity: Math.max(0, (p - 0.75) / 0.25)}}><MemoryStick size={32} color={G.g1} strokeWidth={1.7} />
        <Glyphs text={i ? (ses ? 'Redis for sessions' : 'Redis 2: event:8') : 'Redis 3: event:9'} at={0} size={34} /></div></Box>; })}

    {/* Redis */}
    {(RD.o ?? 0) > 0 && <Box s={RD} name="RD"><div style={{alignSelf: 'flex-start', marginTop: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (red - 0.7) / 0.3)}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 18}}>{isDown > 0.5 ? <XIcon size={34} color={RED} strokeWidth={2.2} /> : <MemoryStick size={34} color={G.g1} strokeWidth={1.7} />}<Glyphs text="Redis" at={0} size={38} /></div>
      {ROWS.map((r, i) => <Row key={r.k} p={rp[i]} h={KR} w={456} between hot={hotOf(t, r.hot)} bar={barOf(r, i)} cut={r.k === 'event:7' ? cutP : 0}>
        <div style={{display: 'flex', alignItems: 'center', gap: 12}}>{keyIcon(r)}<Roll size={27} steps={[[0, r.k]]} /></div><RollR size={25} steps={r.v} color={G.g1} /></Row>)}
      <Row p={emptyP} h={KR} w={456} hot={hotOf(t, [[noth, noth + 1.2, RED], [w('b7', 'On a miss'), w('b7', 'On a miss') + 1.2, RED], [empty, empty + 1.6, RED]])}><Key size={24} color={G.g3} strokeWidth={1.8} /><Roll size={27} steps={[[0, 'Empty'], [down, 'No answer'], [cold, 'Empty']]} color={G.g2} /></Row>
      {memP > 0.02 && <div style={{height: 44 * memP, width: 456, display: 'flex', alignItems: 'center', justifyContent: 'space-between', opacity: Math.max(0, (memP - 0.7) / 0.3), overflow: 'hidden'}}>
        <Glyphs text="Memory" at={0} size={26} color={G.g2} /><div style={{width: 310, height: 14, border: `1.5px solid ${G.g3}`, boxSizing: 'border-box'}}><div style={{height: '100%', width: `${100 * memFill}%`, background: memFill > 0.92 ? RED : SAND}} /></div></div>}
    </div></Box>}

    {/* PostgreSQL */}
    {(PG.o ?? 0) > 0 && <Box s={PG} name="PG"><div style={{alignSelf: 'flex-start', marginTop: 16, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (pgIn - 0.8) / 0.2)}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 18}}><Database size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text="PostgreSQL" at={0} size={38} /></div>
      <Row p={1} h={KR} w={456} between hot={hotOf(t, [[b1Keep, w('b1', 'use it') + 1.2, SAND], [w('d2', 'the original'), w('d2', 'the original') + 1.4, SAND], [w('d6', 'lower'), w('d7') - 0.3, SAND], [commit + 0.4, thenD, SAND], [sold + 1.0, w('d2') - 0.2, RED], [nine, del1 - 0.4, SAND], [race9 + 0.4, raceIn, SAND], [wt + 0.4, wt + 1.6, SAND], [w('d7'), w('e1') - 0.4, RED], [w('c4', 'decide'), w('d1') - 0.2, SAND], [mDb + 0.4, w('n1') - 0.3, SAND], [nDb + 0.3, END + 5, SAND]])}><Roll size={27} steps={[[0, 'Event 7'], [noRow, 'Event 999'], [w('k1') - 0.4, 'Event 7']]} /><RollR size={25} steps={[...PGV.filter(([x]) => x < noRow), [noRow, 'No row'], ...PGV.filter(([x]) => x > noRow)] as Steps} color={G.g1} /></Row>
      <Row p={views} h={58} w={456} between hot={hotOf(t, [[wbLater + 0.3, wbLater + 1.5, SAND], [wbLost, w('f4') - 0.2, RED]])}><Roll size={27} steps={[[0, 'Views']]} /><RollR size={25} steps={[[0, '1,204'], [wbLater + 0.4, '1,205']]} color={G.g1} /></Row>
      <div style={{height: 56, width: 456, display: 'flex', alignItems: 'center', justifyContent: 'space-between'}}><Glyphs text="Queries" at={0} size={28} color={G.g2} /><RollR size={32} steps={LOADTXT} color={over > 0.5 ? RED : D.text} /></div>
      <div style={{width: 456, height: 14, border: `1.5px solid ${G.g3}`, boxSizing: 'border-box', position: 'relative'}}><div style={{height: '100%', width: `${100 * load}%`, background: `color-mix(in srgb, ${RED} ${Math.round(100 * over)}%, ${BLUE})`}} /></div>
    </div></Box>}

    {/* CDN slides out from under the servers */}
    {(CD.o ?? 0) > 0 && <Box s={CD} name="CD"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (cdn - 0.8) / 0.2)}}>
      <div style={{height: 60, display: 'flex', alignItems: 'center', gap: 18}}><Cloud size={34} color={G.g1} strokeWidth={1.7} /><Glyphs text="CDN" at={0} size={38} /></div>
      <Row p={1} h={KR} w={232} hot={hotOf(t, [[stOrd + 0.3, w('l2') - 0.2, RED], [tenOld, w('l1') - 0.3, RED]])}><Roll size={22} steps={[[0, 'Page of event 7'], [w('k4'), 'No copy here'], [comb, '10 s old already'], [w('l1'), 'Page of event 7'], [stOrd + 0.2, "Ana's orders"], [notSt, 'Not stored']]} /></Row>
    </div></Box>}

    {/* servers */}
    {(GR.o ?? 0) > 0 && <Box s={GR} name="GR"><div style={{alignSelf: 'flex-start', marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (srvIn - 0.8) / 0.2)}}>
      <div style={{height: 66, display: 'flex', alignItems: 'center'}}><Glyphs text="API servers" at={0} size={34} color={G.g2} /></div>
      {['Server A', 'Server B', 'Server C'].map((n, i) => <React.Fragment key={n}>
        <Row p={1} h={SR} w={282} hot={srvHot(i)}>{i === 0 && crashed ? <XIcon size={28} color={RED} strokeWidth={2.2} /> : <Server size={28} color={G.g1} strokeWidth={1.7} />}<Roll size={32} steps={[[0, n]]} /></Row>
        <Row p={mem[i]} h={MR} w={250} hot={hotOf(t, MEM[i].hot)}><Roll size={24} steps={MEM[i].v} color={G.g1} /></Row>
      </React.Fragment>)}
    </div></Box>}

    {/* the crowd: 100 dots stand for the requests */}
    {(CR.o ?? 0) > 0 && <Box s={CR} name="CR"><div style={{width: 300, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, opacity: Math.max(0, (crowd - 0.85) / 0.15)}}>
      <svg width={222} height={212} viewBox="0 0 222 212">{Array.from({length: 100}).map((_, i) => <rect key={i} x={(i % 10) * 22 + 5} y={Math.floor(i / 10) * 21 + 4} width={13} height={13} rx={2} fill={dotC(cur(t - i * 0.006, MODE), i)} opacity={0.62 + 0.38 * Math.sin(t * 2.6 + i * 2.4)} />)}</svg>
      <div style={{height: 36, display: 'flex', alignItems: 'center', gap: 12}}><Users size={28} color={G.g1} strokeWidth={1.7} /><Roll size={25} steps={CROWD} /></div>
    </div></Box>}
    {/* Ben slides out from under Ana */}
    {(BE.o ?? 0) > 0 && <Box s={BE} name="BE"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (ben - 0.75) / 0.25)}}>
      <div style={{height: 50, display: 'flex', alignItems: 'center', gap: 18}}><User size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Ben" at={0} size={38} /></div>
      <div style={{height: 44, display: 'flex', alignItems: 'center'}}><Roll size={28} steps={BEN} color={G.g2} /></div></div></Box>}
    <Box s={AN} name="AN"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 50, display: 'flex', alignItems: 'center', gap: 18}}><User size={32} color={G.g1} strokeWidth={1.7} /><Glyphs text="Ana" at={w('a1')} size={38} /></div>
      <div style={{height: 44, display: 'flex', alignItems: 'center', opacity: k(w('a1', 'website'), 0.4)}}><Roll size={28} steps={ANA} color={G.g2} /></div></div></Box>
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Caching', 'Keep the answer, limit its age, decide in the database');
