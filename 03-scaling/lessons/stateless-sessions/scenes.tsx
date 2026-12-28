/**
 * Stateless servers and sessions (narrator am_michael, ~9:27). One continuous scene, left to right:
 *   browser → load balancer → servers A, B, C → one panel on the right.
 *   The servers never change place. Only the place of the session changes: server memory (sticky), Redis (panel), browser (token).
 *   The panel morphs: costs → Redis → token store → blocked tokens → Amazon S3 → shared lock → Redis.
 *   A second box slides out from under the panel (replica, then PostgreSQL) and one from under the browser (stranger).
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {AlertTriangle, Ban, Clock, Cookie, Database, FileImage, Gauge, Globe, HardDrive, Hourglass, KeyRound, Lock, MemoryStick, Network, PenLine, Plug, RefreshCw, Server, ShieldCheck, Split, User, UserX, X as XIcon} from 'lucide-react';
import {D, makePoster, makeStage, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, Glyphs, kf, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
/** second at which a phrase starts, searched from the start of a script line */
const o = (line: string, phrase: string) => at(phrase, a[line] - 0.05);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Win = [number, number];
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
type Pt = [number, number];

/* ── signals: one trip = browser → load balancer → server (→ store → server) → load balancer → browser ── */
const HOP = 0.42;
const wB: LSig[] = [], wX: LSig[] = [], wS: LSig[][] = [[], [], []], wP: LSig[][] = [[], [], []];
const go1 = (l: LSig[], x: number) => l.push({at: x, d: HOP, c: BLUE});
const back1 = (l: LSig[], x: number, c: string) => l.push({at: x, d: HOP, c, back: true});
const trip = (x: number, s: number, p: {store?: number | true; sback?: number; ret?: number; c?: string; x?: boolean; lost?: boolean} = {}) => {
  const c = p.c ?? SAND, src = p.x ? wX : wB;
  go1(src, x); go1(wS[s], x + HOP);
  let end = x + 2 * HOP + 0.25;
  if (p.store !== undefined) {
    const st = p.store === true ? x + 2 * HOP : p.store;
    if (p.lost) { wP[s].push({at: st, d: 0.55, c: RED, stop: 0.62}); end = st + 0.7; }
    else { go1(wP[s], st); const b = p.sback ?? st + HOP + 0.1; back1(wP[s], b, c); end = b + HOP; }
  }
  const r = p.ret ?? end; back1(wS[s], r, c); back1(src, r + HOP, c);
};
trip(o('a1', 'each request'), 0); trip(o('a1', 'each request') + 0.6, 1); trip(o('a1', 'each request') + 1.2, 2);
trip(o('a2', 'The request'), 0);
trip(o('a3', 'load balancer picks'), 1, {ret: o('a3', 'please'), c: RED});
trip(o('b1', 'each request'), 0); trip(o('b1', 'nothing links'), 2); trip(o('b1', 'So after'), 0); trip(o('b1', 'next request') - 0.5, 1);
trip(o('b2', 'between'), 0);
trip(o('b3', 'database lessons'), 2); trip(o('b3', 'This is a') - 0.3, 1);
trip(o('b4', 'logs in'), 0, {ret: o('b5', 'goes to')});
trip(o('b5', 'sends back'), 0);
trip(o('b7', 'The cookie arrives'), 1, {ret: o('b7', 'nothing.'), c: RED});
trip(o('b8', 'next request'), 1, {c: RED});
trip(o('b9', 'it travels'), 0); trip(o('b9', 'limits sending'), 0);
trip(o('c1', 'send Ana') - 0.3, 0); trip(o('c1', 'same server'), 0);
trip(o('c2', 'sends her'), 0, {ret: o('c2', 'adds a cookie')}); trip(o('c2', 'next requests'), 0); trip(o('c2', 'they all go'), 0);
trip(o('c3', 'the request comes'), 0); trip(o('c3', 'same server') - 0.2, 0);
trip(o('c4', 'the login works'), 0);
trip(o('c5', 'sends Ana') - 0.2, 1, {ret: o('c5', 'she must'), c: RED}); trip(o('c5', 'other users'), 2, {c: RED});
trip(o('c6', 'putting a'), 0); trip(o('c6', 'empty again') + 0.4, 0, {c: RED});
trip(o('c7', 'buyers on'), 0); trip(o('c7', 'buyers on') + 0.7, 1); trip(o('c7', 'new buyers'), 2);
trip(o('c8', 'can share'), 0); trip(o('c8', 'all its people'), 0); trip(o('c8', 'all its people') + 0.6, 0); trip(o('c8', 'all its people') + 1.2, 0);
go1(wP[0], o('d1', 'the session out') + 0.9); [0, 1, 2].forEach((i) => go1(wP[i], o('d1', 'all of them') + i * 0.15));
trip(o('d2', 'a data store'), 2, {store: true}); go1(wP[1], o('d2', 'give it')); back1(wP[1], o('d2', 'returns'), SAND);
trip(o('d3', 'the login'), 0, {store: o('d3', 'writes it'), ret: o('d3', 'Her cookie')});
trip(o('d4', 'server B') - 0.5, 1, {store: o('d4', 'asks') - 0.1, sback: o('d4', 'gets Ana') - 0.35, ret: o('d4', 'gets Ana') + 0.35});
trip(o('d5', 'any other'), 1, {store: true});
trip(o('d6', 'between'), 2, {store: true});
trip(o('d7', 'each request'), 0, {store: true});
trip(o('d8', 'every server') - 0.3, 1, {store: true, c: RED});
trip(o('d9', 'Each request'), 0, {store: o('d9', 'one more network')}); trip(o('d9', 'the call is'), 2, {store: true});
trip(o('d10', 'but none'), 1, {store: true, lost: true, c: RED}); trip(o('d10', 'recognize'), 2, {store: true, lost: true, c: RED});
trip(o('d11', 'takes its'), 1, {store: true}); trip(o('d11', 'needs a tool'), 2, {store: true});
trip(o('d12', 'By default'), 0, {store: true}); trip(o('d12', 'those users'), 1, {store: true, c: RED}); trip(o('d12', 'Orders stay') - 0.4, 0, {store: true});
const wR: LSig[] = []; go1(wR, o('d11', 'copy of')); go1(wR, o('d11', 'change.') + 0.3); go1(wR, o('h3', 'a replica') + 0.8);
[0, 1, 2].forEach((i) => go1(wP[i], o('d13', 'every server') + 0.5 + i * 0.2));
for (let j = 0; j < 12; j++) go1(wP[j % 3], o('d13', 'five thousand') + 0.25 * j + (j > 5 ? 1.0 : 0));
trip(o('e1', 'store the'), 0, {ret: o('e1', 'the data to')});
trip(o('e1', 'common format'), 2);
trip(o('e2', 'At login'), 0, {ret: o('e2', 'All three')});
trip(o('e3', 'clicks buy') + 0.2, 1, {ret: o('e3', 'fifteen?') + 0.05});
trip(o('e4', 'the text,') + 0.2, 1, {ret: o('e4', 'refuses'), c: RED});
trip(o('e5', 'needs no session'), 1);
trip(o('e6', 'The big'), 1); go1(wP[0], o('e6', 'delete the key') - 0.35); trip(o('e6', 'Here,') - 0.2, 1, {x: true}); trip(o('e6', 'copy works'), 1, {x: true}); trip(o('e6', 'fifteen.') - 0.2, 1, {x: true, c: RED});
trip(o('e7', 'browser sends'), 0);
trip(o('e8', 'checks'), 0, {store: true}); trip(o('e8', 'not one for'), 1); trip(o('e8', 'nobody can') - 0.2, 1, {store: true, c: RED});
trip(o('e9', 'check a list') - 0.3, 1, {store: true, x: true, c: RED}); trip(o('e9', 'then the lookup'), 0, {store: true});
trip(o('f2', 'uploads'), 0); trip(o('f2', 'server A saves') + 1.2, 1, {ret: o('f2', 'find it'), c: RED}); go1(wP[0], o('f2', 'put files')); back1(wP[1], o('f2', 'such as'), SAND);
[0, 1, 2].forEach((i) => { back1(wS[i], o('f3', 'at nine') + i * 0.15, SAND); back1(wB, o('f3', 'at nine') + HOP + i * 0.15, SAND); go1(wP[i], o('f3', 'a shared lock') + i * 0.12); });
back1(wP[0], o('f3', 'gets it'), GREEN); back1(wS[0], o('f3', 'runs'), SAND); back1(wB, o('f3', 'runs') + HOP, SAND);
back1(wS[0], o('f4', 'send messages'), SAND); back1(wB, o('f4', 'send messages') + HOP, SAND);
go1(wP[1], o('f4', 'must pass')); back1(wP[0], o('f4', 'to A') - 0.1, SAND); back1(wS[0], o('f4', 'for example'), SAND); back1(wB, o('f4', 'for example') + HOP, SAND);
trip(o('g1', 'start with'), 1, {store: true}); trip(o('g1', 'and no session') + 0.2, 1, {store: true});
[0, 1, 2].forEach((i) => trip(o('g2', 'many services') + i * 0.35, i)); trip(o('g2', 'is hard'), 1, {c: RED});
trip(o('g3', 'sticky'), 0); trip(o('g3', 'an old'), 0); trip(o('g3', 'lose sessions') + 0.2, 1, {c: RED});
trip(o('h1', 'you could'), 1, {store: true}); trip(o('h1', 'My API'), 0, {store: true}); trip(o('h1', 'the session is'), 2, {store: true});
trip(o('h2', 'and nobody'), 1, {store: true}); trip(o('h3', 'one more'), 1, {store: true}); trip(o('h3', 'I want'), 0, {store: true});
trip(o('i2', 'keep the'), 0, {store: true}); trip(o('i2', 'any server'), 1, {store: true}); trip(o('i2', 'losing one'), 2, {store: true});

/* ── local pieces ── */
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number}> = ({p0, p1, draw, sigs = [], flow}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
    <line x1={p0[0]} y1={p0[1]} x2={P(draw)[0]} y2={P(draw)[1]} stroke={G.g4} strokeWidth={2} />
    {flow !== undefined && draw > 0.98 && <line x1={p0[0]} y1={p0[1]} x2={p1[0]} y2={p1[1]} stroke={G.g3} strokeWidth={3} strokeDasharray="22 38" strokeDashoffset={-flow} />}
    {draw > 0.98 && sigs.map((g, i) => {
      const d = g.d ?? 0.5, lim = g.stop ?? 1;
      const h = lim * ease(Math.min(1, Math.max(0, (t - g.at) / d))), tl = lim * ease(Math.min(1, Math.max(0, (t - g.at - d * 0.65) / (d * 0.65 + 0.12))));
      if (h <= 0.001 || tl >= lim - 0.001) return null;
      const [f0, f1] = g.back ? [1 - h, 1 - tl] : [tl, h]; const u = P(f0), v = P(f1);
      return <line key={i} x1={u[0]} y1={u[1]} x2={v[0]} y2={v[1]} stroke={g.c} strokeWidth={5} strokeLinecap="round" />;
    })}
  </svg>;
};
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={30} height={30} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const cur = (t: number, s: Steps) => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
const max2 = (l: [number, string][]) => { let h = 0, c: string = SAND; l.forEach(([v, col]) => { if (v > h) { h = v; c = col; } }); return {hot: h, hc: c}; };
type Hot = [number, string][];
const Row: React.FC<{p: number; h: number; w: number; hot?: Hot; children: React.ReactNode}> = ({p, h, w, hot = [], children}) => {
  if (p < 0.02) return null; const x = max2(hot), th = 0.85;
  return <div style={{height: h * p, opacity: Math.max(0, (p - th) / (1 - th)), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
    <div style={{marginTop: 5, flexShrink: 0, width: w, height: h - 10, boxSizing: 'border-box', padding: '0 14px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}</div></div>;
};
const Ico: React.FC<{I: any; s?: number; c?: string}> = ({I, s = 26, c = G.g1}) => <I size={s} color={c} strokeWidth={1.7} style={{flexShrink: 0}} />;

const inside = (t: number, l: Win[]) => l.some(([x, y]) => t >= x && t < y);
const DOWN_A: Win[] = [[o('c5', 'goes down'), a.c6 - 0.4], [o('d5', 'goes down'), a.d6 - 0.3], [o('g1', 'and no session'), a.g2 - 0.4], [o('g3', 'lose sessions'), a.h1 - 0.4], [o('i2', 'losing one'), END + 9]];
const DOWN_P: Win[] = [[o('d10', 'it stops'), a.d11 - 0.4], [o('d11', 'one fails'), a.d12 - 0.3], [o('d12', 'can be lost') - 0.3, o('d12', 'For a session') + 1.5]];

/* ── labels ── */
const ID = 's-7f3', SES = 's-7f3: Ana', NO = 'No session', KEY = '••••••';
const WITH = o('e6', 'With Reddiss') - 0.1, HERE = o('e6', 'Here,') - 0.1, BACK = a.e7 + 0.6;
const SUB: Steps = [[0, 'Memory'], [o('c7', 'are full') - 0.3, 'Load'], [a.d1 - 0.2, 'Memory'], [o('e2', 'secret key'), 'Secret key'], [a.f1, 'Memory'], [a.f2, 'Disk'], [a.f3, 'Timer'], [o('f4', 'WebSockets'), 'WebSocket'], [a.g1, 'Memory'], [a.g2, 'Secret key'], [a.g3, 'Memory']];
/** server B also shows what it checks for the current request */
const SUBB = ([...SUB, [o('d4', 'gets Ana'), 'This request'], [a.d5, 'Memory'], [o('e3', 'Does the'), 'Check'], [a.e4 - 0.3, 'Secret key'], [o('e4', "doesn't match") - 0.2, 'Check'], [a.e5 - 0.3, 'Secret key'], [o('e6', 'Here,'), 'Check'], [BACK, 'Secret key']] as Steps).sort((x, y) => x[0] - y[0]);
const SUBS = [SUB, SUBB, SUB];
const restart = o('c6', 'restarts'), empty = o('c6', 'empty again'), full = o('c7', 'are full') - 0.3;
const VAL: Steps[] = [
  [[0, 'Session'], [o('b2', 'this user'), 'Session: Ana'], [o('b3', 'a login session'), 'Login session'], [o('b4', 'a session ID'), SES], [o('c5', 'goes down'), 'Lost'], [a.c6 - 0.4, SES], [restart, 'Restarting'], [empty, 'Empty'], [full, 'Full'], [a.d1 - 0.2, SES], [o('d1', 'out of') + 0.6, NO], [o('d3', 'creates'), SES], [o('d3', 'The key'), NO],
    [o('e2', 'All three'), KEY], [a.f1, NO], [a.f2, 'Empty'], [o('f2', 'saves'), 'photo.jpg'], [a.f3, 'Email at 9:00'], [o('f3', 'gets it'), 'Runs the job'], [o('f4', 'WebSockets'), 'Open'], [o('f4', "Ana's connection"), 'Open: Ana'], [a.g1, NO], [a.g2, KEY], [a.g3, SES], [o('g3', 'lose sessions'), 'Lost'], [a.h1 - 0.4, NO]],
  [[0, 'Empty'], [o('b7', 'finds'), `No ${ID}`], [a.b8, 'Empty'], [o('c5', 'sends Ana') + 0.9, `No ${ID}`], [a.c6 - 0.4, 'Empty'], [restart, 'Restarting'], [empty, 'Empty'], [full, 'Full'], [a.d1 - 0.2, NO], [o('d4', 'gets Ana'), 'This is Ana'], [a.d5, NO],
    [o('e2', 'All three'), KEY], [o('e3', 'Does the'), 'Signature ok'], [o('e3', 'is it still'), 'Time ok'], [a.e4 - 0.3, KEY], [o('e4', "doesn't match") - 0.2, 'No match'], [a.e5 - 0.3, KEY], [o('e6', 'Here,'), '10:01, valid'], [o('e6', 'until ten') - 0.2, '10:14, valid'], [o('e6', 'fifteen.'), '10:15, refused'], [BACK, KEY], [a.f1, NO], [a.f2, 'Empty'], [o('f2', "can't find"), 'No photo'], [o('f2', 'such as') + 0.4, 'Empty'], [a.f3, 'Email at 9:00'], [o('f3', 'gets it') + 0.2, 'Skips it'], [o('f4', 'WebSockets'), 'Open'], [o('f4', 'has news'), 'News for Ana'], [a.g1, NO], [a.g2, KEY], [a.g3, 'Empty'], [a.h1 - 0.4, NO]],
  [[0, 'Empty'], [restart, 'Restarting'], [empty, 'Empty'], [a.d1 - 0.2, NO], [o('e2', 'All three'), KEY], [a.f1, NO], [a.f2, 'Empty'], [a.f3, 'Email at 9:00'], [o('f3', 'gets it') + 0.3, 'Skips it'], [o('f4', 'WebSockets'), 'Open'], [a.g1, NO], [a.g2, KEY], [a.g3, 'Empty'], [a.h1 - 0.4, NO]],
];
const STAT: Steps = [[0, 'On the website'], [o('a2', 'logs in'), 'Logging in'], [o('a2', 'authentication'), 'I am Ana'], [o('a2', 'it works'), 'Logged in'], [o('a3', 'clicks buy'), 'Buying'], [o('a3', 'please') + 0.8, 'Please log in'], [o('a4', 'was right') - 0.2, 'Password ok'], [a.b1, 'Next request'], [a.b2, 'Logged in'], [o('b4', 'logs in'), 'Logging in'], [o('b5', 'goes to') + 0.8, 'Logged in'], [o('b7', 'the click'), 'Buying'], [o('b7', 'nothing.') + 0.8, 'Please log in'], [a.b9 - 0.3, 'Logged in'],
  [o('c5', 'she must') + 0.7, 'Please log in'], [a.c6 - 0.4, 'Logged in'], [o('c6', 'sessions are'), 'Please log in'], [o('c7', 'The buyers'), 'Buying'], [o('c7', 'new buyers') - 0.2, 'New buyer'], [o('c8', 'a whole'), 'Many people'], [a.d1 - 0.2, 'Logged in'], [o('d3', 'the login'), 'Logging in'], [o('d3', 'Her cookie') + 0.8, 'Logged in'], [o('d4', 'clicks buy'), 'Buying'], [o('d4', 'second login') - 0.2, 'Logged in'], [o('d7', 'If she'), 'Away'], [a.d8 - 0.2, 'Logged in'], [o('d8', 'log her'), 'Logging out'], [o('d8', 'refuses'), 'Please log in'], [a.d9 - 0.2, 'Logged in'], [o('d10', 'recognize'), 'Not recognized'], [a.d11 - 0.3, 'Logged in'],
  [a.d12 - 0.2, 'Logging in'], [a.d12 + 2.3, 'Logged in'], [o('d12', 'those users') + 1.4, 'Please log in'], [o('d12', 'a paid') - 0.3, 'Order paid'], [a.d13 - 0.2, 'Logged in'], [o('e1', 'the JWT'), 'Holds a JWT'], [a.e2, 'Logging in'], [o('e2', 'All three') + 0.8, 'Logged in'], [o('e3', 'clicks buy'), 'Buying'], [o('e3', 'fifteen?') + 0.9, 'Logged in'], [o('e4', 'refuses') + 0.8, 'Refused'], [a.e5 - 0.3, 'Logged in'], [o('e6', 'clicks log'), 'Logging out'], [o('e6', 'deletes it'), 'Logged out'], [BACK, 'Logged in'], [o('e8', 'nobody can') + 1.4, 'No new token'], [a.e9 - 0.3, 'Logged in'], [o('f2', 'uploads'), 'Uploading'], [o('f2', "can't find") + 0.9, 'No photo'], [o('f2', 'such as') + 0.6, 'Has the photo'], [a.f3, 'Logged in'], [o('f3', 'three emails'), '3 emails'], [o('f3', 'runs') + 0.8, '1 email'], [o('f4', 'WebSockets'), 'Connected'], [o('f4', 'for example') + 0.8, 'Gets the news'], [a.g1, 'Logged in'], [o('g1', 'end one') + 0.3, 'Please log in'], [o('g1', 'and no session'), 'Logged in'], [o('g3', 'lose sessions') + 1.9, 'Please log in'], [a.h1 - 0.4, 'Logged in']];
const TONE = (s: string) => (['Please log in', 'Not recognized', 'Refused', 'No new token', 'No photo', '3 emails', 'Logged out'].includes(s) ? RED : ['Logged in', 'Has the photo', '1 email', 'Gets the news', 'Order paid', 'Password ok'].includes(s) ? GREEN : SAND);
const VTONE = (s: string): string | null => (['Lost', `No ${ID}`, 'No match', '10:15, refused', 'No photo'].includes(s) ? RED : ['This is Ana', 'Signature ok', 'Time ok', 'Runs the job'].includes(s) ? GREEN : ['Restarting', 'Full'].includes(s) ? SAND : null);
const OWNER: Steps = [[0, 'Browser'], [o('a2', 'Ana logs'), "Ana's browser"], [o('c7', 'The buyers'), 'Buyers'], [o('c8', 'a whole'), 'One office'], [a.d1 - 0.2, "Ana's browser"], [a.d12 - 0.2, "Ben's browser"], [o('d12', 'a paid') - 0.4, "Ana's browser"], [o('e4', 'Ben'), "Ben's browser"], [a.e5 - 0.3, "Ana's browser"]];
const TITLE: Steps = [[0, '1. Sticky sessions'], [o('d1', 'out of') - 0.4, '2. Shared store'], [o('e1', "don't store"), '3. No store'], [o('e1', 'signed token'), '3. Signed tokens'], [a.f1, 'Also in one server'], [o('g1', 'start with'), 'Shared store'], [o('g2', 'signed tokens'), 'Signed tokens'], [o('g3', 'sticky'), 'Sticky sessions'], [a.h1, 'In an interview'], [a.i1, 'Stateless servers']];
const LBR: Steps = [[0, 'By cookie'], [o('c3', 'source IP'), 'By source IP'], [a.c4, 'By cookie'], [o('c8', 'source IP'), 'By source IP'], [o('d1', 'all of them'), 'Any server'], [a.g3, 'By cookie'], [a.h1 - 0.4, 'Any server']];
const PH: Steps = [[0, 'Costs'], [o('d1', 'out of') - 0.4, 'Shared store'], [o('d1', 'choice is') + 0.7, 'Redis'], [a.e8, 'Token store'], [o('e9', 'blocked'), 'Blocked tokens'], [a.f1, 'Redis'], [o('f2', 'shared storage'), 'Shared storage'], [o('f2', 'Amazon'), 'Amazon S3'], [o('f3', 'a shared lock'), 'Shared lock'], [a.f4, 'Redis']];
const PR1: Steps = [[0, SES], [o('d2', 'a key,'), 'Key: value'], [o('d3', 'writes it'), `${ID}: ...`], [o('d3', 'says:'), SES], [o('d7', 'deletes'), 'Deleted'], [a.d8 - 0.2, SES], [o('d8', 'delete the'), 'Deleted'], [a.d9 - 0.2, SES], [o('e6', 'delete the key'), 'Deleted'], [a.e7, SES], [a.e8, 'Refresh: Ana'], [o('e8', 'delete it'), 'Deleted'], [o('e9', 'blocked'), "Ana's token"], [a.f1 - 0.2, SES], [o('f2', 'put files'), 'photo.jpg'], [o('f3', 'a shared lock'), 'Free'], [o('f3', 'gets it'), 'Held by A'], [a.f4 - 0.2, SES], [o('f4', 'must pass') + 0.4, 'News for Ana'], [a.g1, SES], [o('g1', 'end one'), 'Deleted'], [o('g1', 'and no session'), SES], [a.g2 - 0.3, SES]];
const PR2: Steps = [[0, 'TTL: 30 min'], [o('d7', 'With each') - 0.3, 'TTL: 21 min'], [o('d7', 'back to'), 'TTL: 30 min'], [o('d7', 'goes away'), 'TTL: 12 min'], [o('d7', 'the key expires'), 'TTL: 0 min'], [a.d8 - 0.2, 'TTL: 30 min'], [o('d9', 'can answer'), 'Under 1 ms'], [a.d10, 'TTL: 30 min'], [a.d12 + 1.4, 's-9b2: Ben'], [a.d13 + 0.5, 'TTL: 30 min']];
const QH: Steps = [[0, 'Replica'], [o('d12', 'a paid'), 'PostgreSQL'], [a.f1, 'Replica']];
const Q1: Steps = [[0, SES], [o('d12', 'a paid'), 'Orders'], [a.f1, SES]];
const Q2: Steps = [[0, 'Sentinel'], [a.d12, 'No copy of Ben'], [a.d13, 'Sessions'], [o('d13', 'five thousand more'), '+5,000 reads/s']];

const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const go = (x: number, d = 0.6) => X([[x - d * 0.5, 0], [x + d * 0.5, 1]]);
  const on = (l: Win[], d = 0.5) => Math.max(0, ...l.map(([x, y]) => go(x, d) * (1 - go(y, d))));
  const hi = (x: number, y: number, c: string = SAND): [number, string] => [env(t, x, y), c];

  /* ── places ── */
  const pS = go(o('a1', 'three API'), 0.8), pL = go(o('a1', 'load balancer') - 0.1, 0.8), pP = go(o('c4', 'three costs') - 0.1, 0.9);
  const cy = mix(540, 590, go(a.c1, 0.8));
  const bx = mix(mix(mix(960, 660, pS), 490, pL), 315, pP), sx = mix(mix(1260, 1450, pL), 1161, pP), lx = mix(mix(bx, 980, pL), 748, pP), px = mix(sx, 1624, pP);
  const sum = (l: number[]) => l.reduce((s, x) => s + x, 0);

  /* browser and its rows */
  const strange = on([[o('e6', 'someone') - 0.1, BACK], [a.e9 - 0.1, a.f1 - 0.2]], 0.7);
  const token = on([[o('e1', 'the data to') + 0.2, o('e6', 'deletes it')], [BACK, a.f1 - 0.3], [a.g2 - 0.1, a.g3 - 0.3]]);
  const isTok = inside(t, [[o('e1', 'the data to') + 0.5, a.f1 - 0.2], [a.g2 + 0.1, a.g3 - 0.3]]);
  const idRow = on([[o('b5', 'in a cookie') + 0.2, o('c7', 'The buyers')], [a.d1 - 0.1, o('e1', 'store the') + 0.2], [a.f1 + 0.3, a.g2 - 0.4], [a.g3 + 0.1, END + 9]]);
  const flags = ['HttpOnly:', 'Secure:', 'SameSite:'].map((f) => on([[o('b9', f), a.c1 - 0.3]]));
  const lbRow = on([[o('c2', 'adds a cookie') + 0.8, o('c7', 'The buyers')], [o('c8', 'source IP'), a.d1 - 0.2], [o('g3', 'sticky') + 0.4, a.h1 - 0.5]]);
  const until = on([[o('e2', 'valid until'), o('e6', 'deletes it')], [BACK + 0.1, a.f1 - 0.3], [a.g2, a.g3 - 0.3]]);
  const sign = on([[o('e1', 'sign it'), o('e6', 'deletes it')], [BACK + 0.2, a.f1 - 0.3], [a.g2 + 0.1, a.g3 - 0.3]]);
  const refr = on([[o('e7', 'refresh token'), a.e9 - 0.3]]);
  const bRows = [idRow, token, until, sign, refr, lbRow, ...flags], RH = 60;
  const inB = k(0.15, 0.6), stat = go(1.4, 0.5);
  const BR: Obj = {x: bx, y: cy - 175 * strange, w: 390 * mix(0.7, 1, inB), h: (92 + 60 * stat + RH * sum(bRows)) * mix(0.7, 1, inB), o: inB};
  const XB: Obj = {x: bx, y: mix(BR.y, 845, strange), w: 370, h: 172, o: strange > 0.02 ? 1 : 0};

  /* load balancer */
  const lRow = on([[o('c2', 'can remember'), a.e1 - 0.2], [a.g3, END + 9]]);
  const LB: Obj = {x: lx, y: cy, w: 250, h: 136 + 58 * lRow, o: pL > 0.02 ? 1 : 0};

  /* servers */
  const mem = [go(o('b2', 'a session')), go(o('b7', 'its own')), go(o('b7', 'its own') + 0.12)];
  const cGone = on([[o('c7', 'Say A') - 0.2, o('c7', 'add server') + 0.1], [o('h2', 'remove'), o('h2', 'and nobody') + 0.1]], 0.7);
  const seen = [o('a1', 'A, B'), o('a1', 'B and'), o('a1', 'B and') + 0.4];
  const inS = [0, 1, 2].map((i) => k(o('a1', 'three API') + i * 0.12, 0.6));
  const SV: Obj[] = [0, 1, 2].map((i) => ({x: sx, y: cy + (i - 1) * mix(mix(180, 200, pL), 245, go(a.b1)) * (i === 2 ? 1 - cGone : 1), w: 350 - (i === 2 ? 8 * cGone : 0), h: (88 + 92 * mem[i]) * mix(0.7, 1, inS[i]) - (i === 2 ? 6 * cGone : 0), o: inS[i]}));

  /* panel and the box under it */
  const costs = [o('c5', 'server A'), o('c6', 'a deploy'), o('c7', 'uneven')].map((x) => on([[x, a.d1 - 0.1]]));
  const p1 = on([[o('d1', 'out of') + 0.7, a.d13 + 9e3]]) * (1 - on([[a.e1, WITH], [HERE, a.e8 - 0.2], [a.g2, a.h1 - 0.5]]));
  const p2 = on([[o('d7', 'a TTL'), o('d8', 'delete the') + 0.4], [a.d9 - 0.2, a.d13], [o('h1', 'a TTL'), END + 9]]);
  const rep = on([[o('d11', 'a replica'), a.e1 - 0.1], [o('h3', 'needs a'), END + 9]], 0.8);
  const q2 = on([[o('d11', 'such as'), a.d12 - 0.4], [o('d12', 'can be lost') - 0.2, o('d12', 'For a session') + 1.4], [o('d13', 'Yes'), a.e1 - 0.3]]);
  const inP = pP > 0.02 ? 1 : 0;
  const PN: Obj = {x: px, y: cy - 185 * rep, w: 350, h: 88 + 66 * (sum(costs) + p1 + p2), o: inP};
  const QB: Obj = {x: px, y: mix(PN.y, 815, rep), w: 350 - 6 * (1 - rep), h: mix(PN.h - 6, 154 + 66 * q2, rep), o: rep > 0.02 ? 1 : 0};
  const pDim = on([[a.e1, WITH], [HERE, a.e8 - 0.2], [a.g2 - 0.2, a.h1 - 0.5]], 0.7);

  /* ── highlights ── */
  const down = (l: Win[]) => Math.max(0, ...l.map(([x, y]) => env(t, x, y - 0.3, 0.35, 0.4)));
  const redA = down(DOWN_A), redP = down(DOWN_P), deadA = inside(t, DOWN_A), deadP = inside(t, DOWN_P);
  const land = (l: LSig[], back: boolean, c?: string) => Math.max(0, ...l.filter((s) => !!s.back === back && !s.stop && (!c || s.c === c)).map((s) => env(t, s.at + HOP * 0.7, s.at + HOP + 0.35)));
  const stC = TONE(cur(t, STAT));
  Object.assign(BR, max2([[0.85 * land(wB, true, SAND), SAND], [0.9 * land(wB, true, RED), RED], hi(0.6, 2.0), hi(o('a2', 'authentication'), o('a2', 'who you') + 0.6), hi(o('a4', 'password'), o('a4', 'right') + 0.3, GREEN), hi(o('e6', 'clicks log'), o('e6', 'deletes it') + 0.4), hi(o('f3', 'three emails') + 0.1, a.f3 + 8, RED)]));
  Object.assign(XB, {hot: 0.75 * strange, hc: RED});
  Object.assign(LB, max2([[0.8 * land(wB, false), BLUE], [0.8 * land(wX, false), RED], [0.7 * Math.max(...wS.map((l) => land(l, true))), SAND], hi(o('a1', 'load balancer'), o('a1', 'sends each') + 0.5), hi(o('c2', 'remember her'), o('c2', 'own cookie') + 0.6), hi(o('c3', 'source IP'), o('c3', 'network address') + 0.6)]));
  SV.forEach((s, i) => Object.assign(s, max2([[0.9 * land(wS[i], false), BLUE], [0.8 * land(wP[i], true), SAND], [i === 0 ? redA : 0, RED], hi(seen[i], seen[i] + 0.6), hi(o('a4', 'every server') + i * 0.15, o('a4', 'healthy') + 0.6, GREEN), [i === 1 ? env(t, o('a4', "doesn't B"), a.b1 - 0.4) : 0, RED], hi(restart + i * 0.1, o('c6', 'sessions are') + 0.8), hi(o('d6', 'stateless'), o('d6', 'means') + 0.8, GREEN), hi(o('d10', 'A, B') + i * 0.35, o('d10', 'healthy') + 0.3, GREEN), hi(o('e2', 'All three') + i * 0.15, o('e2', 'have the') + 0.6), hi(o('f1', 'three more') + i * 0.2, a.f2 - 0.2), hi(o('h1', 'servers are') + i * 0.12, o('h1', 'stateless') + 0.6, GREEN)])));
  const useQ = go(o('d11', 'takes its') - 0.2) * (1 - go(a.d12 - 0.2)) + go(o('d12', 'those users') - 0.3) * (1 - go(a.e1));
  Object.assign(PN, max2([[0.85 * Math.max(...wP.map((l) => land(l, false))) * (1 - Math.min(1, useQ)) * (rep > 0.5 && deadP ? 0 : 1), BLUE], [redP, RED], hi(o('c4', 'three costs'), a.c5 - 0.3), hi(o('d1', 'choice is'), a.d2 + 0.8), hi(o('d6', 'The state still'), o('d6', 'in') + 1.0), hi(o('d9', 'can answer') - 0.4, o('d9', 'millisecond') + 0.2), hi(o('e8', 'one lookup'), o('e8', 'not one') - 0.2), hi(o('i2', 'out of'), o('i2', 'the servers') + 0.7)]));
  Object.assign(QB, max2([[0.85 * Math.max(...wP.map((l) => land(l, false))) * useQ, BLUE], [0.85 * land(wR, false), BLUE], hi(o('d11', 'a replica'), o('d11', 'every change')), hi(o('d11', 'takes its'), o('d11', 'takes its') + 1.4, GREEN), hi(o('d12', 'a paid'), a.d13 - 0.4), [env(t, o('d13', 'five thousand more'), a.e1 - 0.4), RED], hi(o('h3', 'a replica') - 0.3, o('h3', "I don't") + 0.4)]));

  /* ── wires ── */
  const FL = 90 * t;
  const dB = X([[o('a1', 'sends each') - 0.3, 0], [o('a1', 'sends each') + 0.1, 1]]);
  const dS = [0, 1, 2].map((i) => dB * (i === 2 ? 1 - Math.min(1, cGone * 6) : 1));
  const wOn = (l: Win[]) => Math.max(0, ...l.map(([x, y]) => X([[x, 0], [x + 0.4, 1]]) * (1 - X([[y - 0.3, 0], [y, 1]]))));
  const dP = wOn([[o('d1', 'out of') - 0.5, a.e1 - 0.1], [WITH, HERE], [a.e8 - 0.3, a.g2 - 0.1], [a.h1 - 0.3, END + 9]]);
  const dX = wOn([[o('e6', 'copies') + 0.2, BACK - 0.25], [a.e9 + 0.4, a.f1 - 0.5]]);
  const ty = mix(PN.y, QB.y, Math.min(1, useQ));
  const dR = wOn([[o('d11', 'that receives') - 0.2, o('d12', 'can be lost') - 0.3], [o('h3', 'a replica') + 0.2, END + 9]]);

  /* ── row content ── */
  const val = VAL.map((v) => cur(t, v)), st = cur(t, STAT), ph = cur(t, PH);
  const subI = (sub: string) => sub === 'Load' ? Gauge : sub === 'Check' ? ShieldCheck : sub === 'This request' ? User : sub === 'Memory' ? MemoryStick : sub === 'Disk' ? HardDrive : sub === 'Timer' ? Clock : sub === 'WebSocket' ? Plug : KeyRound;
  const PI = ph === 'Costs' ? AlertTriangle : ph === 'Amazon S3' || ph === 'Shared storage' ? HardDrive : ph === 'Shared lock' ? Lock : ph === 'Blocked tokens' ? Ban : Database;
  const ses1: Hot = [hi(o('b6', 'session itself'), o('b6', 'memory') + 0.8), hi(o('b8', 'session lives'), o('b8', 'one server') + 0.6), hi(o('c4', 'session still'), o('c4', 'one server') + 0.6), hi(o('b2', 'this user'), o('b2', 'Ana') + 0.8), hi(o('b3', 'a login session'), a.b4 - 0.3), hi(o('b4', 'a session ID'), o('b4', 'random string') + 0.6), hi(o('f4', "Ana's connection"), o('f4', 'server A') + 0.6)];
  const pr1 = cur(t, PR1), hitP = Math.max(...wP.map((l) => land(l, false)));
  const idHot: Hot = [hi(o('b5', 'a small'), o('b5', 'sends once') + 0.5), hi(o('b6', 'holds only'), o('b6', 'the ID') + 0.7), hi(o('b7', 'the right ID'), o('b7', 'the right ID') + 0.9), [env(t, o('b9', 'whoever'), o('b9', 'as Ana') + 0.5), RED], hi(o('d3', 'the session ID'), o('d3', 'the session ID') + 0.6), hi(o('d3', 'Her cookie'), o('d3', 'as before') + 0.4), hi(o('h1', 'a session ID'), o('h1', 'a cookie') + 0.4)];
  const secret = env(t, o('e5', 'secret'), o('e5', 'read it') + 0.6);
  const ben = env(t, o('e4', 'the text,') - 0.3, a.e5 - 0.5);
  const line = (I: any, steps: Steps, size = 28, c = G.g1) => <><Ico I={I} s={24} c={c} /><Roll size={size} steps={steps} /></>;
  const bRow = (i: number, hot: Hot, child: React.ReactNode) => <Row key={i} p={bRows[i]} h={RH} w={350} hot={hot}>{child}</Row>;
  const tIn = k(o('c1', 'sticky sessions'), 0.5);
  const spof = on([[o('d10', 'a single'), a.d11 - 0.3]]);

  return (<AbsoluteFill>
    {/* wires */}
    <Line p0={[BR.x + BR.w / 2, BR.y]} p1={[LB.x - LB.w / 2, LB.y - 20 * strange]} draw={dB} flow={FL} sigs={wB} />
    <Line p0={[XB.x + XB.w / 2, XB.y]} p1={[LB.x - LB.w / 2, LB.y + 30]} draw={dX} flow={FL} sigs={wX} />
    {[0, 1, 2].map((i) => <Line key={i} p0={[LB.x + LB.w / 2, LB.y + (i - 1) * 26]} p1={[SV[i].x - SV[i].w / 2, SV[i].y]} draw={dS[i]} flow={i === 0 && deadA ? undefined : FL} sigs={wS[i]} />)}
    {[0, 1, 2].map((i) => <Line key={i} p0={[SV[i].x + SV[i].w / 2, SV[i].y]} p1={[px - 175, ty + (i - 1) * 26]} draw={dP * (i === 2 ? 1 - Math.min(1, cGone * 6) : 1)} flow={(i === 0 && deadA) || (deadP && useQ < 0.5) ? undefined : FL} sigs={wP[i]} />)}
    <Line p0={[px, PN.y + PN.h / 2]} p1={[px, QB.y - QB.h / 2]} draw={dR} flow={deadP ? undefined : FL} sigs={wR} />

    {/* replica, then PostgreSQL */}
    {(QB.o ?? 0) > 0 && <Box s={QB} name="QB"><div style={{alignSelf: 'flex-start', marginTop: 12, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (rep - 0.7) / 0.3)}}>
      <div style={{height: 62, display: 'flex', alignItems: 'center', gap: 16}}><Ico I={Database} s={32} /><Roll size={34} steps={QH} /></div>
      <Row p={1} h={66} w={314}>{line(cur(t, Q1) === 'Orders' ? Lock : User, Q1)}</Row>
      <Row p={q2} h={66} w={314} hot={[[env(t, o('d12', 'can be lost'), o('d12', 'For a session') + 1), RED], [env(t, o('d13', 'five thousand more'), a.e1 - 0.4), RED]]}>{line(cur(t, Q2) === 'Sentinel' ? RefreshCw : User, Q2)}</Row>
    </div></Box>}

    {/* panel: costs, then the shared store */}
    {(PN.o ?? 0) > 0 && <Box s={PN} name="PN" dim={pDim}><div style={{alignSelf: 'flex-start', marginTop: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (pP - 0.7) / 0.3)}}>
      <div style={{height: 62, display: 'flex', alignItems: 'center', gap: 16}}>{deadP ? <Ico I={XIcon} s={32} c={RED} /> : <Ico I={PI} s={32} />}<Roll size={34} steps={PH} /></div>
      {([[Server, 'Server goes down', a.c6], [RefreshCw, 'Deploy', a.c7], [Network, 'Uneven load', a.d1]] as [any, string, number][]).map(([I, s, e], i) => <Row key={s} p={costs[i]} h={66} w={314} hot={[hi([o('c5', 'server A'), o('c6', 'a deploy'), o('c7', 'uneven')][i], e - 0.5, RED)]}>{line(I, [[0, s]], 27)}</Row>)}
      <Row p={p1} h={66} w={314} hot={[[pr1 === 'Deleted' ? 0.8 : 0, RED], [0.8 * hitP * (1 - Math.min(1, useQ)), BLUE], hi(o('d3', 'the session ID'), o('d3', 'Ana.') + 0.6), hi(o('d2', 'a key,'), o('d2', 'the value') + 0.6)]}>{line(ph === 'Amazon S3' || ph === 'Shared storage' ? FileImage : ph === 'Shared lock' ? Lock : User, PR1)}</Row>
      <Row p={p2} h={66} w={314} hot={[hi(o('d7', 'a TTL'), o('d7', 'minutes') + 0.4), hi(o('d7', 'back to'), o('d7', 'back to') + 0.9, GREEN), [env(t, o('d7', 'goes away'), a.d8 - 0.5), RED], hi(o('d9', 'can answer'), o('d9', 'millisecond') + 0.4), hi(o('d12', 'the newest'), o('d12', 'can be'), SAND), hi(o('h1', 'a TTL'), a.h2 - 0.4)]}>{line(cur(t, PR2).includes('Ben') ? User : Hourglass, PR2)}</Row>
    </div></Box>}
    {spof > 0.01 && <div style={{position: 'absolute', left: px - 300, width: 600, top: PN.y - PN.h / 2 - 62, textAlign: 'center', opacity: spof, transform: `translateY(${(1 - spof) * 12}px)`}}><Glyphs text="Single point of failure" at={o('d10', 'a single')} size={30} color={RED} /></div>}

    {/* servers: C first, so that it can slide under B */}
    {[2, 1, 0].map((i) => <Box key={i} s={SV[i]} name={`S${i}`}><div style={{alignSelf: 'flex-start', marginTop: 13, display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: k(o('a1', 'three API') + i * 0.12 + 0.3, 0.3)}}>
      <div style={{height: 62, display: 'flex', alignItems: 'center', gap: 16}}>{i === 0 && deadA ? <Ico I={XIcon} s={34} c={RED} /> : <Ico I={Server} s={34} />}<Roll size={36} steps={[[0, 'API server'], [seen[i], `Server ${'ABC'[i]}`]]} /></div>
      <Row p={mem[i]} h={92} w={314} hot={[...(i === 0 ? ses1 : []), [VTONE(val[i]) ? 0.75 : 0, VTONE(val[i]) ?? SAND], hi(o('b7', 'its own'), o('b7', 'finds') - 0.1), hi(o('d6', 'keeps no'), o('d6', 'session data') + 0.8)]}>
        <Ico I={subI(cur(t, SUBS[i]))} s={30} c={G.g2} /><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10}}><Roll size={22} steps={SUBS[i]} color={G.g2} /><Roll size={27} steps={VAL[i]} /></div></Row>
    </div></Box>)}

    {/* load balancer slides out from under the browser */}
    {(LB.o ?? 0) > 0 && <Box s={LB} name="LB"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (pL - 0.7) / 0.3)}}>
      <div style={{height: 52, display: 'flex', alignItems: 'center'}}><Ico I={Split} s={36} /></div>
      <div style={{height: 50, display: 'flex', alignItems: 'center'}}><Glyphs text="Load balancer" at={0} size={30} /></div>
      <Row p={lRow} h={58} w={214} hot={[hi(o('c2', 'remember her'), o('c2', 'own cookie') + 0.6), hi(o('c3', 'source IP'), o('c3', 'network address') + 0.6), hi(o('d5', 'any other'), o('d5', 'continue') + 0.3, GREEN)]}><Roll size={26} steps={LBR} /></Row>
    </div></Box>}

    {/* the stranger with a copy of the token */}
    {(XB.o ?? 0) > 0 && <Box s={XB} name="XB"><div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', opacity: Math.max(0, (strange - 0.7) / 0.3)}}>
      <div style={{height: 66, display: 'flex', alignItems: 'center', gap: 16}}><Ico I={UserX} s={34} c={RED} /><Glyphs text="Stranger" at={0} size={36} color={RED} /></div>
      <Row p={1} h={RH} w={330} hot={[[0.6, RED]]}>{line(KeyRound, [[0, "Copy of Ana's token"]], 26, RED)}</Row>
    </div></Box>}

    {/* browser */}
    <Box s={BR} name="BR"><div style={{alignSelf: 'flex-start', marginTop: 14, display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
      <div style={{height: 62, display: 'flex', alignItems: 'center', gap: 16, opacity: k(0.5, 0.3)}}><Ico I={Globe} s={34} /><Roll size={36} steps={OWNER} /></div>
      <div style={{height: 60 * stat, opacity: Math.max(0, (stat - 0.7) / 0.3), display: 'flex', alignItems: 'center', gap: 14}}><Ring c={stC} /><Roll size={30} steps={STAT} color={G.g1} /></div>
      {bRow(0, idHot, line(Cookie, [[0, ID], [a.d12 - 0.2, 's-9b2'], [o('d12', 'a paid') - 0.4, ID]]))}
      {bRow(1, [hi(o('e1', 'the data to'), o('e1', 'the browser') + 0.8), hi(o('e2', 'user Ana'), o('e2', 'valid') + 0.1), [ben, RED], [secret, RED]], line(User, [[0, 'User: Ana'], [o('e4', 'Ben'), 'User: Ben'], [o('e4', 'the text,') - 0.2, 'User: Ana']]))}
      {bRow(2, [hi(o('e2', 'valid until'), o('e2', 'fifteen.') + 0.5), hi(o('e3', 'is it still'), o('e3', 'fifteen?') + 0.5), [secret, RED], hi(o('e7', 'a short life'), o('e7', 'minutes') + 0.6), [env(t, o('g2', 'is hard'), a.g3 - 0.6), RED]], line(Hourglass, [[0, 'Until 10:15']]))}
      {bRow(3, [hi(o('e1', 'sign it'), o('e1', 'signed token') + 0.8), hi(o('e2', 'a signature'), o('e2', 'that text') + 0.6), hi(o('e3', 'the signature'), o('e3', 'the text') + 0.5), [env(t, o('e4', 'the signature'), a.e5 - 0.5), RED]], line(PenLine, [[0, 'Signature']]))}
      {bRow(4, [hi(o('e7', 'refresh token'), o('e7', 'longer life') + 0.6), hi(o('e8', 'checks'), o('e8', 'refresh token') + 0.6)], line(RefreshCw, [[0, 'Refresh token']]))}
      {bRow(5, [hi(o('c2', 'that says'), o('c2', 'says so') + 0.6), hi(o('c2', 'bring the'), o('c2', 'cookie back') + 0.5), hi(o('c3', 'source IP'), o('c3', 'comes from') + 0.4), hi(o('c8', 'one address'), a.d1 - 0.6)], line(inside(t, [[o('c3', 'source IP') + 0.1, a.c4 + 0.1], [o('c8', 'source IP') - 0.8, a.d1 + 0.3]]) ? Network : Cookie, [[0, 'Go to server A'], [o('c3', 'source IP'), 'IP: 203.0.113.7'], [a.c4, 'Go to server A'], [o('c8', 'source IP') - 0.8, 'IP: 203.0.113.7'], [a.d1 + 0.3, 'Go to server A']]))}
      {['HttpOnly', 'Secure', 'SameSite'].map((f, i) => bRow(6 + i, [hi(o('b9', `${f}:`), o('b9', ["can't read", 'over HTTPS', 'other sites'][i]) + 0.6)], line(ShieldCheck, [[0, f]])))}
    </div></Box>

    {/* title: the current fix */}
    {tIn > 0.01 && <div style={{position: 'absolute', left: 0, width: W, top: 118, textAlign: 'center', opacity: tIn, transform: `translateY(${(1 - tIn) * 12}px)`, filter: `blur(${(1 - tIn) * 6}px)`}}><Roll size={54} steps={TITLE} color={SAND} /></div>}
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'Stateless servers', 'Why logins break with several servers, and three fixes');
