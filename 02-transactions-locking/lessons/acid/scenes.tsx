/**
 * ACID (narrator am_michael, ~9 min). One continuous scene: four letter tiles on top, and under them a grid of two rows.
 *   Top row: Ana → her transaction (two writes and a command) → the database (rows, declared rules).
 *   Bottom row, three objects that slide out from under the top row when they are needed, and change role:
 *     left: Ben, or the email. Middle: Ben's session, the card company, a backup, another service. Right: the log, the replica, another database.
 *   Each letter: what breaks, then the mechanism. Then the limits (disk, other systems), C of ACID and C of CAP, BASE, the interview answer.
 */
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {Archive, Check, CreditCard, Database, Equal, EyeOff, HardDrive, History, KeyRound, Layers, Link, ListChecks, Mail, PowerOff, Receipt, RefreshCw, Reply, ScrollText, Server, ShieldCheck, Terminal, Ticket, UserRound, X as XIcon} from 'lucide-react';
import {D, makePoster, makeStage, measure, Scene, useFontsReady, useT, W} from '../ds';
import {BLUE, Box, ease, env, G, kf, lay, makeAt, mix, Obj, Roll, useK} from '../kit';
import A from './current.anchors.json';
import WORDS from './current.words.json';

const a = A as Record<string, number>;
const at = makeAt(WORDS as any);
const RED = '#E5736B', GREEN = '#7ED3A0', SAND = D.sand;
const END = a.end;
type Steps = [number, string][];
type Win = [number, number];
type Hot = [number, number, string][];

/* every time comes from speech */
const T = {
  inter: at('An interviewer'), asks: at('asks:'), acid: at('acid mean'), wA: at('atomicity, consistency'), wC: at('consistency, isolation'), wI: at('isolation, and'), wD: at('durability.'), breaks: at('what breaks'), prevents: at('prevents it'),
  take: at('Take the ticket'), shop: at('ticket shop,'), one: at('One ticket left.'), ana: at("Ana's purchase"), two: at('two writes:'), low: at('lower tickets left,'), ins: at('insert her'), tx: at('Both go in'), txw: at('one transaction.'), com: at('A commit keeps'), all: at('all of its'), rb: at('A rollback'), undo: at('undoes'),
  b1: at('First, atomicity'), bA: at('atomicity.', a.b1), bLow: at('lowers tickets left', a.b2), bZero: at('to zero.', a.b2), bCrash: at('crashes,'), bBefore: at('before the order'), bWithout: at('Without atomicity'), bStays: at('stays.', a.b3), bNoOrd: at('and no order.', a.b3), bNobody: at('Nobody has'),
  b4: at('Atomicity means'), bEvery: at('Every write'), bNone: at('or none'), bHow: at('How does'), bChg: at('changes a row'), bOld: at('the old version'), bNew: at('The new version'), bIf: at('only if the transaction'), bStarts: at('starts again', a.b6), bFinds: at('finds no commit'), bHalf: at('The half purchase'), bOne: at('One ticket left,', a.b6), bAgain: at('Ana can try'), bErr: at('An error in'), bSend: at('or a rollback'), bNoth: at('nothing is kept', a.b7),
  c1: at('Next, consistency'), cC: at('consistency.', a.c1), cRules: at('the rules that'), cCons: at('called a constraint'), cAsks: at('Ana asks'), cOnly: at('only one is'), cBug: at('A bug'), cNo: at('With no rule'), cStores: at('stores'), cMinus: at('minus one.'),
  cDecl: at('So declare one'), cRule: at('A check'), cCant: at("can't go below"), cSame: at('The same bug'), cFails: at('fails with'), cCan: at('the transaction can'), cRoll: at('roll back.', a.c5), cLeft: at('One ticket left.', a.c5),
  cMore: at('There are more'), cSeats: at('numbered seats'), cUq: at('A unique constraint'), cSeat: at('the same seat'), cTwoO: at('in two orders'), cFk: at('a foreign key'), cPoint: at('must point'), cEv99: at('An order for event'), cF99: at('fails,', a.c7), cBec: at('because there is'),
  cBut: at('But the database only'), cL1: at('In lesson one'), cNn: at('every order needs a'), cTake: at('Take that rule'), cOrder: at('an order with no'), cSaved: at('is saved,'), cNoErr: at('with no error'), cEvery: at('So declare every'), cCheck: at('can check.', a.c9), cSome: at('Some rules'), cCard: at('Did the card'), cAcc: at('accept'), cKnow: at("doesn't know."), cApp: at("your application's"),
  d1: at('Third, isolation'), dI: at('isolation.', a.d1), dBen: at('Ben use'), dTwo: at('in two sessions'), dEach: at('Each session'), dLow: at('lowers tickets left', a.d2), dNot: at('It has not'), dWithout: at('Without isolation'), dReads: at('Ben reads'), dSold: at('Sold out.'), dRoll: at('transaction rolls back.', a.d4), dOneT: at('There is one ticket'), dBenLeft: at('And Ben left'),
  dWith: at('With isolation'), dUnf: at("Ana's unfinished"), dHid: at('hidden from Ben'), dGives: at('gives him'), dLast: at('last committed'), dVal: at('one.', at('last committed')), dSnap: at('a snapshot'), dTime: at('each time Ben'), dSees: at('he sees only'), dMix: at("Don't mix"), dAt: at('Atomicity is about'), dIs: at('Isolation is about'), dHide: at('And hiding'), dTwoB: at('Two buyers'), dLev: at('Isolation has'),
  e1: at('Last, durability'), eD: at('durability.', a.e1), eCom: at('transaction commits,', a.e1), eShop: at('the shop tells'), eYours: at('the ticket is yours'), eSec: at('One second'), ePow: at('loses power'), eMem: at('Everything in its'), eWithout: at('Without durability'), eOrd: at('her order is', a.e3), eConf0: at('Ana has a'), eNo: at('has no order'),
  ePrev: at('prevents that with'), eFile: at('a file on'), eLog: at('the write-ahead'), eDesc: at('It describes'), eWr: at("it's written before"), eOs: at('But the operating'), eKeep: at('can keep'), eSync: at('F-sync:'), eForce: at('forces the data'), eOnly: at('only after that'), eConf: at('confirm the commit'), ePow2: at('the power fails'), eRest: at('restarts,'), eReads: at('reads the log'), eApp: at('applies'), eZero: at('Zero tickets left,', a.e7), eThere: at("Ana's order is", a.e7),
  eWhy: at('Why not write'), eAdd: at('adding to'), eUpd: at('updating every'), ePrice: at('There is still'), eWaits: at('commit waits', a.e9), eOff: at('You can turn'), eFast: at('Commits get'), eLose: at('can lose'),
  f1: at('Two of the'), fCrash: at('a crash.', a.f1), fAsk: at('So ask'), fA: at("it's atomicity"), fNot: at('nothing is kept.', a.f2), fAft: at('After the commit'), fD: at("it's durability"), fEv: at('everything is kept'),
  g1: at('But that log'), gDest: at('is destroyed,'), gToo: at("Ana's order is destroyed"), g2: at('So keep the'), gBack: at('A backup is'), gRep: at('A replica is'), gKeeps: at('which keeps'), gWatch: at('Watch the'), gAsync: at('asynchronous:'), gNoWait: at("doesn't wait for the replica"), gConf: at("Ana's commit is"), gDies: at('server dies'), gTakes: at('takes over,'), gMiss: at('is missing'), gWith: at('With synchronous'), gUntil: at('waits until'), gDisk: at('on its disk'), gSafer: at("That's safer"),
  h1: at('Next, what'), hOne: at('one transaction,', a.h1), hIn: at('inside one'), hCode: at('Say your code'), hCard: at('the card company,', a.h2), hMail: at('sends her an'), hRoll: at('rolls back.', a.h2), hStill: at('The card is still'), hStill2: at('the email is still'), hTwo: at('two services'), hOwn: at('with its own', a.h3), hNorm: at('A normal'), hCant: at("can't undo"), hSaga: at('That problem'),
  i1: at('Now a classic'), iC: at('the letter C'), iCap: at('the cap theorem'), iCop: at('copied to'), i2: at('Go back to'), iZero: at('the first server says'), iNot: at("The replica doesn't"), iSays: at('so it says one'), i3: at('No declared'), iAll: at('One is an'), iCa: at('the C of acid'), i4: at('But the C of'), iLate: at('gives the latest'), iOne: at('only one copy'), iBrk: at("that's broken"),
  iCatch: at('catches up'), iEven: at("That's eventual"), iSameV: at('the same value', a.i5), i6: at('Systems designed'), iBase: at('called base'), iBas: at('Basically available:'), iAv: at('available: they'), iAns: at('they keep answering'), iSoft: at('Soft state:'), iLose: at('losing it'), iEc: at('And eventually'), i7: at('One more trap'), iRel: at('A relational database'), iTab: at('data in tables'), iNoS: at('is the name for'), iOther: at('in other ways'), i8: at('So does'), iNoo: at('No.', a.i8), iMon: at('Mongo'), iDoc: at('several documents'), iDyn: at('Dynamo'), iItems: at('several items'), iLim: at('Each one has'),
  j1: at('So here is'), j2: at('For the purchase'), jHas: at('that has acid'), jCnt: at('The ticket count'), jTog: at('must change', a.j2), jSurv: at('a confirmed order'), jCost: at('The cost:'), jWait: at('commit waits', a.j3), jBoth: at('both tables'), jTwo: at('how to handle'), jNum: at('For the number'), jAcc: at('I accept'), jSecs: at('a few seconds'), jChk: at('the purchase checks'), j5: at('In one sentence'), sA: at('all or nothing,', a.j6), sC: at('declared rules', a.j6), sI: at('unfinished work', a.j6), sD: at('committed data', a.j6), sEnd: at('survives'),
};

/* ── local pieces (same as the multi-DNS lesson) ── */
type LSig = {at: number; d?: number; c: string; back?: boolean; stop?: number};
type Pt = [number, number];
const Line: React.FC<{p0: Pt; p1: Pt; draw: number; sigs?: LSig[]; flow?: number}> = ({p0, p1, draw, sigs = [], flow}) => {
  const t = useT();
  if (draw < 0.005) return null;
  const P = (f: number): Pt => [mix(p0[0], p1[0], f), mix(p0[1], p1[1], f)];
  return <svg style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}} width={W} height={1080}>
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
const Ring: React.FC<{c: string}> = ({c}) => { const t = useT(); return <svg width={30} height={30} viewBox="0 0 26 26" style={{flexShrink: 0, display: 'block', transform: `rotate(${(t * 200) % 360}deg)`}}>
  <circle cx={13} cy={13} r={9} fill="none" stroke={G.g4} strokeWidth={3} /><path d="M13 4 a9 9 0 0 1 9 9" fill="none" stroke={c} strokeWidth={3} strokeLinecap="round" /></svg>; };
const cur = <V,>(t: number, s: [number, V][]): V => s.reduce((c, [x, v]) => (t >= x ? v : c), s[0][1]);
type Pk = {hot: number; hc: string};
const peak = (t: number, l: Hot): Pk => { let hot = 0, hc: string = SAND; l.forEach(([x, y, c]) => { const v = env(t, x, y); if (v > hot) { hot = v; hc = c; } }); return {hot, hc}; };
/** Small framed row inside a box: grows with `p`, content only when it is almost open. */
const Row: React.FC<{p: number; h: number; w: number; hot: Pk; children: React.ReactNode}> = ({p, h, w, hot: x, children}) => {
  if (p < 0.02) return null; const th = h > 80 ? 0.76 : 0.62;
  return <div style={{height: h * p, opacity: Math.max(0, (p - th) / (1 - th)), overflow: 'hidden', display: 'flex', alignItems: 'flex-start', justifyContent: 'center'}}>
    <div style={{marginTop: 5, flexShrink: 0, width: w, height: h - 10, boxSizing: 'border-box', padding: '0 16px', borderRadius: 4, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, overflow: 'hidden',
      border: `1.5px solid color-mix(in srgb, ${x.hc} ${Math.round(100 * x.hot)}%, ${G.g4})`, background: `color-mix(in srgb, ${x.hc} ${Math.round(20 * x.hot)}%, ${G.g5})`}}>{children}</div></div>;
};
/** The row's own icon, or a check or a cross while the row is green or red. */
const Mark: React.FC<{x: Pk; I: any}> = ({x, I}) => x.hot > 0.5 && x.hc === RED ? <XIcon size={26} color={RED} strokeWidth={2.4} style={{flexShrink: 0}} /> : x.hot > 0.5 && x.hc === GREEN ? <Check size={26} color={GREEN} strokeWidth={2.4} style={{flexShrink: 0}} /> : <I size={26} color={G.g2} strokeWidth={1.7} style={{flexShrink: 0}} />;

/* ── the four tiles: letter ↔ word, and A C I D ↔ B A S E ── */
const BE = T.i7 - 0.6, FULL = END + 9;
const TILES: {I: any; I2: any; s: Steps}[] = [
  {I: Layers, I2: Server, s: [[0, 'A'], [T.wA, 'Atomicity'], [T.take - 0.6, 'A'], [T.bA, 'Atomicity'], [T.c1 - 0.7, 'A'], [T.dAt, 'Atomicity'], [T.dIs - 0.3, 'A'], [T.fA, 'Atomicity'], [T.fAft - 0.4, 'A'], [T.iBase, 'B'], [T.iBas, 'Basically'], [BE, 'A'], [T.sA, 'Atomicity']]},
  {I: ListChecks, I2: Reply, s: [[0, 'C'], [T.wC, 'Consistency'], [T.take - 0.6, 'C'], [T.cC, 'Consistency'], [T.d1 - 0.7, 'C'], [T.iC, 'Consistency'], [T.iCa, 'C in ACID'], [T.i4 + 0.2, 'C in CAP'], [T.iCatch, 'C'], [T.iBase + 0.08, 'A'], [T.iAv, 'Available'], [BE, 'C'], [T.sC, 'Consistency']]},
  {I: EyeOff, I2: RefreshCw, s: [[0, 'I'], [T.wI, 'Isolation'], [T.take - 0.6, 'I'], [T.dI, 'Isolation'], [T.e1 - 0.7, 'I'], [T.iBase + 0.16, 'S'], [T.iSoft, 'Soft state'], [BE, 'I'], [T.sI, 'Isolation']]},
  {I: HardDrive, I2: Equal, s: [[0, 'D'], [T.wD, 'Durability'], [T.take - 0.6, 'D'], [T.eD, 'Durability'], [T.f1 - 0.7, 'D'], [T.fD, 'Durability'], [T.g1 - 0.4, 'D'], [T.iBase + 0.24, 'E'], [T.iEc, 'Eventually consistent'], [BE, 'D'], [T.sD, 'Durability']]},
];
const all4 = (i: number): Hot => [[T.breaks + i * 0.3, T.breaks + 0.4 + i * 0.3, RED], [T.prevents + i * 0.12, T.prevents + 0.5 + i * 0.12, GREEN], [T.h1 + 0.6 + i * 0.15, T.hOne + 0.4, SAND], [T.iBase + i * 0.08, T.iBase + 0.9, SAND], [T.i8 + 0.2 + i * 0.12, T.iNoo + 0.6, SAND], [T.iMon + 1.0 + i * 0.1, T.iLim - 0.4, GREEN], [T.jHas + i * 0.1, T.jCnt - 0.3, GREEN]];
const THOT: Hot[] = [
  [...all4(0), [T.wA, T.wC, SAND], [T.bA, T.bWithout - 0.5, SAND], [T.bWithout, T.b4 - 0.4, RED], [T.b4, T.c1 - 0.6, GREEN], [T.dAt, T.dIs - 0.4, SAND], [T.fA, T.fAft - 0.4, SAND], [T.iBas, T.iSoft - 0.4, SAND], [T.sA, T.sC, SAND]],
  [...all4(1), [T.wC, T.wI, SAND], [T.cC, T.cNo - 0.5, SAND], [T.cNo, T.cDecl - 0.4, RED], [T.cDecl, T.cBut - 0.4, GREEN], [T.cBut, T.d1 - 0.6, SAND], [T.iC, T.i3 - 0.3, SAND], [T.i3, T.i4 - 0.3, GREEN], [T.i4 + 0.2, T.iCatch - 0.4, RED], [T.iAv, T.iSoft - 0.4, SAND], [T.sC, T.sI, SAND]],
  [...all4(2), [T.wI, T.wD, SAND], [T.dI, T.dWithout - 0.5, SAND], [T.dWithout, T.dWith - 0.4, RED], [T.dWith, T.dMix - 0.4, GREEN], [T.dIs, T.e1 - 0.6, SAND], [T.iSoft, T.iEc - 0.3, SAND], [T.sI, T.sD, SAND]],
  [...all4(3), [T.wD, T.breaks - 0.6, SAND], [T.eD, T.ePow - 0.4, SAND], [T.ePow, T.ePrev - 0.4, RED], [T.ePrev, T.f1 - 0.6, GREEN], [T.fD, T.g1 - 0.4, SAND], [T.gDest, T.g2 - 0.4, RED], [T.gConf, T.gDies - 0.4, SAND], [T.gDies, T.gWith - 0.4, RED], [T.gWith, T.h1 - 0.5, GREEN], [T.iEc, T.i7 - 0.6, SAND], [T.jSurv, T.jCost - 0.4, GREEN], [T.sD, END + 5, SAND]],
];

/* ── windows: when each bottom object is out ── */
const LEFT: Win[] = [[T.dBen, T.e1], [T.hMail, T.hTwo - 0.2], [T.iNot, T.i7], [T.jTwo, T.j5]];
const MID: Win[] = [[T.cCard, T.d1 - 0.4], [T.dBen, T.e1], [T.gBack, T.gWatch], [T.hCode + 0.5, T.i1], [T.iNot, T.i7], [T.iDyn, T.j1], [T.jTwo, T.j5]];
const LOW: Win[] = [[T.eFile, T.f1 - 0.1], [T.g1 + 0.3, T.g2], [T.gRep, T.h1], [T.hOwn, T.i1], [T.iCop, T.i7], [T.iNoS, T.j1], [T.jNum, T.j5]];

/* ── when the database server is down ── */
const DEAD: Win[] = [[T.bCrash, T.bWithout], [T.b4, T.bHow], [a.b6 - 0.9, T.bStarts], [T.ePow, T.eWithout], [T.ePow2 + 0.3, T.eRest], [T.fCrash, T.fNot], [T.fAft + 0.7, T.fEv], [T.gDest, T.g2], [T.gDies, T.gWith]];
const POWER: Win[] = [[T.ePow, T.eWithout], [T.ePow2 + 0.3, T.eRest]];
const inside = (t: number, l: Win[]) => l.some(([x, y]) => t >= x && t < y);

/* ── signals: blue goes, sand comes back, red fails ── */
const ask = (x: number, d = 0.45): LSig => ({at: x, d, c: BLUE}), ans = (x: number, c: string = SAND): LSig => ({at: x, d: 0.45, c, back: true}), lost = (x: number): LSig => ({at: x, d: 0.6, c: RED, stop: 0.62});
const TX_SIG: LSig[] = [ask(T.com + 0.6), ask(T.undo), ask(T.bLow + 0.2), lost(T.bBefore + 0.1), ask(T.bChg), lost(T.bErr + 0.3), ask(T.bSend + 0.4), ask(T.cStores - 0.1), ask(T.cSame + 1.0), ans(T.cFails, RED), ask(T.cRoll - 0.1), ask(T.cSeats + 0.4), ask(T.cSeat + 0.3), ans(T.cTwoO + 0.2, RED), ask(T.cEv99 + 0.5), ans(T.cF99 - 0.1, RED), ask(T.cOrder + 0.6), ans(T.cNoErr), ask(T.cEvery + 1.2), ans(T.cCheck - 0.1, RED),
  ask(T.dLow + 0.2), ask(T.dRoll + 0.1), ask(T.dWith + 0.2), ask(T.dAt + 1.0), ask(T.eCom), ans(T.eCom + 0.7), ask(T.eDesc + 0.2), ans(T.eConf + 0.1), ask(T.eWhy + 0.5), ask(T.eWaits - 0.3), ans(T.eOff + 0.9), ask(T.eFast), ans(T.eFast + 0.55), ask(T.f1 + 0.8), ask(T.fAft - 0.1), ans(T.fEv + 0.5), ask(T.gConf - 0.3), ans(T.gConf + 0.6), ask(T.gWith + 0.5), ans(T.gSafer),
  ask(T.hOne), ans(T.hIn), ask(T.hCode + 0.2), ask(T.hRoll - 0.1), ask(T.hNorm + 0.3), ans(T.hNorm + 1.0), ask(T.i2 + 1.0), ans(T.iZero), ask(T.iRel + 0.4), ans(T.iTab), ask(T.j2 + 0.6), ask(T.jTog - 0.1), ans(T.jSurv), ask(T.jWait - 0.2), ans(T.jWait + 1.0), ask(T.jBoth), ask(T.jChk), ans(T.jChk + 0.7), ask(T.sD - 0.2), ans(T.sEnd)];
const ANA_SIG: LSig[] = [ask(T.tx + 0.2), ask(T.bA + 0.4), ans(T.bNobody - 0.1, RED), ask(T.bAgain + 0.3), ans(T.bNoth, RED), ask(T.cAsks + 0.5), ask(T.cSame + 0.3), ans(T.cCan, RED), ask(T.cMore + 0.6), ask(T.cPoint - 0.5), ask(T.cL1 + 0.3), ans(T.cNoErr + 0.7), ask(T.cApp), ask(T.d1 + 1.5), ans(T.dRoll + 0.9, RED), ask(T.dWith - 0.4), ask(T.eD + 0.3), ans(T.eShop), ask(T.ePrev + 0.6), ans(T.eConf + 0.7), ask(T.eOnly - 1.5), ask(T.f1 + 0.3), ans(T.fNot + 0.4, RED), ans(T.fEv + 1.1), ask(T.gWatch + 0.3), ans(T.gConf + 1.1), ans(T.gMiss, RED), ask(T.gWith), ans(T.gSafer + 0.6), ask(T.h1 + 1.0), ask(T.i2 + 0.4), ans(T.iZero + 0.6), ask(T.j2), ans(T.jSurv + 0.6), ask(T.jCost), ans(T.jWait + 1.6), ask(T.jChk - 0.5), ask(T.sA), ans(T.sEnd + 0.4)];
const BEN_SIG: LSig[] = [ask(T.dTwo), ask(T.dReads - 0.6), ans(T.dSold - 0.4, RED), ask(T.dHid - 0.5), ans(T.dVal + 0.4), ask(T.dTime), ans(T.dSees + 1.2), ask(T.dTwoB), ask(T.iNot + 0.8), ans(T.iSays + 0.1), ask(T.i4 + 0.4), ans(T.iBrk - 0.2, RED), ask(T.iEven), ans(T.iSameV), ask(T.iAns - 0.4), ans(T.iAns + 0.8), ask(T.jTwo + 0.5), ask(T.jNum + 0.7), ans(T.jAcc + 0.3), ask(T.jSecs - 0.3), ans(T.jSecs + 0.8)];
const SD_SIG: LSig[] = [ask(T.dReads - 0.1), ans(T.dReads + 0.5, RED), ask(T.dHid + 0.1), ans(T.dLast + 0.1), ask(T.dTime + 0.5), ans(T.dSees + 0.6), ask(T.dTwoB + 0.5), ans(T.dTwoB + 1.1), ask(T.dLev), ans(T.dLev + 0.7), ask(T.jTwo + 1.0), ans(T.jTwo + 1.6)];
const SL_SIG: LSig[] = [ask(T.hNorm + 0.3), ans(T.hNorm + 1.0), ask(T.hSaga), ans(T.hSaga + 0.7), ask(T.iNot + 1.3), ans(T.iSays - 0.4), ask(T.i4 + 0.9), ans(T.iLate + 0.6, RED), ask(T.iEven + 0.5), ans(T.iSameV - 0.5), ask(T.iAns), ans(T.iAns + 0.3), ans(T.iEc + 0.5), ask(T.jNum + 1.2), ans(T.jAcc - 0.2), ask(T.jSecs), ans(T.jSecs + 0.4)];
const DL_SIG: LSig[] = [ask(T.eDesc + 0.8), ask(T.eWr), ask(T.eForce, 0.7), ans(T.eReads + 0.1), ans(T.eApp + 0.1), ans(T.eThere - 0.2), ask(T.eWhy + 1.1), ask(T.eAdd), ask(T.eAdd + 1.2), ask(T.eWaits), ask(T.eFast + 0.5), ask(T.gKeeps), ask(T.gKeeps + 1.0), lost(T.gDies - 0.4), ask(T.gUntil - 0.3), ans(T.gDisk + 0.4), ask(T.iCop + 0.8), ask(T.iCatch), ask(T.iEven + 1.2), ask(T.iEc), ask(T.jSecs + 1.0)];
/** no signal for a while: one every 2.4 s, there and back in turns */
const idle = (l: LSig[], from: number, to: number): LSig[] => { const ts = [from, ...l.map((x) => x.at).filter((x) => x > from && x < to).sort((x, y) => x - y), to]; const out: LSig[] = []; let n = 0;
  for (let i = 1; i < ts.length; i++) for (let x = ts[i - 1] + 1.7; x < ts[i] - 1.3; x += 2.4) if (!inside(x, DEAD)) out.push(n++ % 2 ? ans(x) : ask(x));
  return [...l, ...out]; };
const ANA_ALL = idle(ANA_SIG, T.tx + 0.2, END);
const TC_SIG: LSig[] = [ask(T.cAcc - 0.3), ans(T.cAcc + 0.6), ask(T.hCard - 0.5), ans(T.hCard + 0.3), lost(T.hStill - 0.5)];

const TL = 'tickets_left = ';
const Main = () => {
  useFontsReady();
  const t = useT(); const k = useK();
  const X = (f: [number, number][]) => kf(t, f);
  const go = (x: number, d = 0.6) => X([[x - d * 0.5, 0], [x + d * 0.5, 1]]);
  const wins = (l: Win[], d = 0.7) => Math.max(...l.map(([x, y]) => go(x, d) * (1 - go(y, d))));
  /** wire: drawn once its objects are in place, retracted before they leave */
  const wire = (l: Win[]) => Math.max(...l.map(([x, y]) => X([[x, 0], [x + 0.4, 1], [y - 0.35, 1], [y - 0.05, 0]])));

  /* ── phases ── */
  const top = go(T.take, 0.9), pair = go(T.shop, 0.8), three = go(T.two - 0.1, 0.8);
  const bl = wins(LEFT, 0.8), bm = wins(MID, 0.8), lo = wins(LOW, 0.8), up = Math.max(bl, bm);

  /* ── tiles ── */
  const inT = TILES.map((_, i) => k(T.acid - 0.1 + i * 0.09, 0.5));
  const tw = TILES.map(({s}) => {
    const m = (x: string) => Math.max(30, measure(x, 36)) + (x.length > 1 ? 4 : 0);
    const f: [number, number][] = [[0, m(s[0][1])]];
    for (let j = 1; j < s.length; j++) { const p = m(s[j - 1][1]), n = m(s[j][1]); const [u, v] = n >= p ? [s[j][0] - 0.4, s[j][0]] : [s[j][0] + 0.5, s[j][0] + 0.9]; f.push([Math.max(u, f[f.length - 1][0] + 0.01), p], [Math.max(v, f[f.length - 1][0] + 0.02), n]); }
    return 2 * 26 + 34 + 16 + X(f);
  });
  const tx = lay(960, tw, [60, 60, 60]), ty = mix(400, 167, top), base = t >= T.iBase && t < BE;

  /* ── Ana, and the object under her ── */
  const CY = 616, inP = k(T.inter, 0.6), askRow = go(T.asks, 0.5);
  const uy = mix(CY, 440, up);
  const AN: Obj = {x: mix(mix(960, 620, pair), 333, three), y: mix(mix(540, 660, go(T.acid, 0.7)), uy, top), w: 340 * mix(0.7, 1, inP), h: (100 + 72 * askRow) * mix(0.7, 1, inP), o: inP};
  const BN: Obj = {x: AN.x, y: mix(AN.y, 830, bl), w: 332, h: 164, o: bl > 0.02 ? 1 : 0};

  /* ── transaction, and the object under it ── */
  const RH = 56, RW = 392, inX = go(T.two, 0.6);
  const rows = [T.low, T.ins, T.com].map((x) => go(x, 0.5)), stat = go(T.txw, 0.5);
  const TX: Obj = {x: 893, y: uy, w: 440 * mix(0.7, 1, inX), h: (100 + 56 * stat + RH * (rows[0] + rows[1] + rows[2])) * mix(0.7, 1, inX), o: inX};
  const r2 = go(T.iDyn - 0.5, 0.2) * (1 - go(T.j1 + 0.6, 0.2));
  const SB: Obj = {x: 893, y: mix(TX.y, 830, bm), w: 432, h: 160 + RH * r2, o: bm > 0.02 ? 1 : 0};

  /* ── database, and the object under it ── */
  const inD = k(T.shop, 0.6), CELL = 96;
  const evt = go(T.one, 0.5), ordr = go(T.ins + 0.4, 0.5), run0 = go(T.txw + 0.3, 0.5);
  const rules = [wins([[T.cRule, T.d1 - 0.2], [T.i3, T.iCatch], [T.sC - 0.2, FULL]], 0.6), wins([[T.cUq, T.d1 - 0.1]], 0.6), wins([[T.cFk, T.d1]], 0.6), wins([[T.cNn, T.cTake + 0.4], [T.cEvery + 0.5, T.d1 + 0.1]], 0.6)];
  const run = run0 * (1 - rules[0] * lo);
  const old = wins([[T.bOld, T.bHalf + 0.5], [T.dUnf, T.e1]], 0.6);
  const lrow = [T.eDesc + 0.9, T.eDesc + 1.6].map((x) => go(x, 0.5));
  const DH = 100 + 56 * run + CELL * (evt + ordr) + RH * (rules.reduce((x, y) => x + y, 0) + old), LH = 100 + RH * (lrow[0] + lrow[1]), GAP = 64;
  const y0 = CY - (DH + (GAP + LH) * lo) / 2;
  const DB: Obj = {x: mix(1270, 1503, three), y: y0 + DH / 2, w: 500 * mix(0.7, 1, inD), h: DH * mix(0.7, 1, inD), o: inD};
  const LG: Obj = {x: DB.x, y: mix(DB.y, y0 + DH + GAP + LH / 2, lo), w: 480, h: LH, o: lo > 0.02 ? 1 : 0};

  /* ── what each row holds ── */
  const w1: Steps = [[0, TL + '0'], [T.cBug, TL + '-1'], [T.cMore + 0.6, TL + '0'], [T.cApp, 'Card accepted?'], [T.d1, TL + '0']];
  const w2: Steps = [[0, 'New order: Ana'], [T.cSeats, 'New order: seat 12'], [T.cEv99, 'New order: event 99'], [T.cL1, 'New order: Ana'], [T.cOrder, 'New order: no buyer'], [T.cApp + 0.1, 'Your code checks'], [T.d1, 'New order: Ana']];
  const cmd: Steps = [[0, 'COMMIT'], [T.rb, 'ROLLBACK'], [T.b1, 'COMMIT'], [T.bSend, 'ROLLBACK'], [T.c1, 'COMMIT'], [T.cCan + 0.2, 'ROLLBACK'], [T.cMore, 'COMMIT'], [T.dRoll, 'ROLLBACK'], [T.dWith, 'COMMIT'], [T.hRoll, 'ROLLBACK'], [T.hTwo, 'COMMIT']];
  const xStat: Steps = [[0, 'Open'], [T.com + 0.5, 'Committed'], [T.rb - 0.3, 'Open'], [T.undo, 'Rolled back'], [T.b1, 'Open'], [T.bCrash + 0.2, 'Cut off'], [T.bHow, 'Open'], [a.b6 - 0.7, 'Cut off'], [T.bAgain + 0.3, 'Open'], [T.bErr + 0.4, 'Failed'], [T.bSend + 0.8, 'Rolled back'], [T.c1, 'Open'], [T.cFails + 0.4, 'Failed'], [T.cRoll, 'Rolled back'], [T.cMore, 'Open'], [T.cSeats + 0.9, 'Committed'], [T.cSeat - 0.1, 'Open'], [T.cTwoO + 0.5, 'Failed'], [T.cFk, 'Open'], [T.cF99 + 0.3, 'Failed'], [T.cBut, 'Open'], [T.cSaved, 'Committed'], [T.cEvery, 'Open'], [T.cCheck + 0.3, 'Failed'], [T.cSome, 'Open'],
    [T.dNot, 'Not committed'], [T.dRoll + 0.2, 'Rolled back'], [T.dWith, 'Not committed'], [T.eCom, 'Committed'], [T.ePrev, 'Open'], [T.eDesc + 0.4, 'Waiting for the disk'], [T.eConf + 0.4, 'Committed'], [T.eWhy, 'Open'], [T.eWaits, 'Waiting for the disk'], [T.eFast + 0.6, 'Committed'], [T.f1 + 0.2, 'Open'], [T.fCrash + 0.2, 'Cut off'], [T.fAft, 'Committed'], [T.g2, 'Open'], [T.gConf + 0.8, 'Committed'], [T.gWith, 'Open'], [T.gUntil - 0.3, 'Waiting for the replica'], [T.gSafer + 0.3, 'Committed'],
    [T.hCode, 'Open'], [T.hRoll + 0.1, 'Rolled back'], [T.hTwo, 'Running'], [T.hNorm + 0.9, 'Committed'], [T.j1, 'Open'], [T.jTog, 'Committed'], [T.jCost, 'Waiting for the disk'], [T.jBoth, 'Committed'], [T.j5 + 0.3, 'Open'], [T.sI, 'Not committed'], [T.sD, 'Committed']];
  const xName: Steps = [[0, 'Two writes'], [T.txw, 'Transaction'], [T.cApp, 'Your application'], [T.d1, 'Transaction'], [T.dBen, "Ana's transaction"], [T.e1, 'Transaction'], [T.hTwo, 'Orders service'], [T.i1, "Ana's transaction"]];
  const evCap: Steps = [[0, 'events, id = 7'], [T.bZero, 'Not committed'], [T.bStays, 'events, id = 7'], [T.b4 + 0.2, 'Not committed'], [T.bHow, 'events, id = 7'], [T.bChg + 0.6, 'Not committed'], [T.bNew, 'New version'], [T.bHalf + 0.2, 'events, id = 7'], [T.dLow + 0.9, 'Not committed'], [T.dRoll + 0.6, 'events, id = 7'], [T.dWith + 0.8, 'Not committed'], [T.e1, 'events, id = 7']];
  const evVal: Steps = [[0, TL + '1'], [T.com + 1.0, TL + '0'], [T.rb - 0.3, TL + '1'], [T.bLow + 0.7, TL + '0'], [T.bHow, TL + '1'], [T.bChg + 0.5, TL + '0'], [T.bHalf + 0.2, TL + '1'], [T.cMinus, TL + '-1'], [T.cDecl, TL + '1'], [T.cSeats + 0.8, TL + '0'], [T.cBut, TL + '1'], [T.cSaved, TL + '0'], [T.cEvery, TL + '1'], [T.dLow + 0.8, TL + '0'], [T.dRoll + 0.6, TL + '1'], [T.dWith + 0.7, TL + '0'], [T.e1, TL + '1'], [T.eCom + 0.5, TL + '0'], [T.eMem + 0.2, '?'], [T.eWithout + 0.2, TL + '1'], [T.eConf + 0.2, TL + '0'], [T.ePow2 + 0.6, '?'], [T.eZero, TL + '0'], [T.f1 + 0.2, TL + '1'], [T.fAft + 0.3, TL + '0'], [T.gDest + 0.2, '?'], [T.g2, TL + '1'], [T.gConf + 0.2, TL + '0'], [T.gDies + 0.2, '?'], [T.gWith, TL + '1'], [T.gUntil, TL + '0'], [T.hCode, TL + '1'], [T.hNorm + 0.7, TL + '0'], [T.j1, TL + '1'], [T.jTog + 0.5, TL + '0'], [T.j5 + 0.3, TL + '1'], [T.sD + 0.5, TL + '0']];
  const orVal: Steps = [[0, 'No orders'], [T.com + 1.1, "Ana's order"], [T.rb - 0.2, 'No orders'], [T.cSeats + 0.8, 'Seat 12: Ana'], [T.cBut, 'No orders'], [T.cSaved, 'No buyer'], [T.cEvery, 'No orders'], [T.eCom + 0.6, "Ana's order"], [T.eMem + 0.3, '?'], [T.eOrd, 'No orders'], [T.eConf + 0.3, "Ana's order"], [T.ePow2 + 0.7, '?'], [T.eThere, "Ana's order"], [T.f1 + 0.3, 'No orders'], [T.fAft + 0.4, "Ana's order"], [T.gDest + 0.3, '?'], [T.g2 + 0.1, 'No orders'], [T.gConf + 0.3, "Ana's order"], [T.gDies + 0.3, '?'], [T.gWith + 0.1, 'No orders'], [T.gUntil + 0.1, "Ana's order"], [T.hCode + 0.1, 'No orders'], [T.hNorm + 0.8, "Ana's order"], [T.j1 + 0.1, 'No orders'], [T.jTog + 0.6, "Ana's order"], [T.j5 + 0.4, 'No orders'], [T.sD + 0.6, "Ana's order"]];
  const dStat: Steps = [[0, 'Running'], [T.bCrash, 'Crashed'], [T.bWithout, 'Restarted'], [T.b4, 'Crashed'], [T.bHow, 'Running'], [a.b6 - 0.9, 'Crashed'], [T.bStarts, 'Restarted'], [T.bErr, 'Running'], [T.ePow, 'No power'], [T.eWithout, 'Restarted'], [T.ePrev, 'Running'], [T.ePow2 + 0.3, 'No power'], [T.eRest, 'Restarted'], [T.eWhy, 'Running'], [T.fCrash, 'Crashed'], [T.fNot, 'Restarted'], [T.fAft, 'Running'], [T.fAft + 0.7, 'Crashed'], [T.fEv, 'Restarted'], [T.g1, 'Running'], [T.gDest, 'Disk destroyed'], [T.g2, 'Running'], [T.gDies, 'Down'], [T.gWith, 'Running']];
  const dName: Steps = [[0, 'PostgreSQL'], [T.bWithout, 'No atomicity'], [T.b4, 'PostgreSQL'], [T.dWithout, 'No isolation'], [T.dWith, 'PostgreSQL'], [T.eWithout, 'No durability'], [T.ePrev, 'PostgreSQL'], [T.hTwo + 0.2, 'Orders database'], [T.i1, 'PostgreSQL']];
  const aName: Steps = [[0, 'Interviewer'], [T.ana, 'Ana'], [T.j1, 'Interviewer'], [T.j2, 'Ana']];
  const aStat: Steps = [[0, 'What is ACID?'], [T.ana + 0.1, 'Buying 1 ticket'], [T.bNobody, 'No ticket'], [T.b4, 'Waiting'], [T.bAgain, 'Buying 1 ticket'], [T.bNoth + 0.4, 'Purchase failed'], [T.c1, 'Buying 1 ticket'], [T.cAsks + 0.4, 'Buying 2 tickets'], [T.cCan + 0.4, 'Error'], [T.cMore, 'Buying seat 12'], [T.cFk, 'Buying 1 ticket'], [T.dRoll + 1.2, 'Purchase failed'], [T.dWith, 'Buying 1 ticket'], [T.eYours, 'The ticket is yours'], [T.ePrev, 'Buying 1 ticket'], [T.eConf + 1.1, 'The ticket is yours'], [T.f1 + 0.2, 'Buying 1 ticket'], [T.fEv + 1.4, 'The ticket is yours'], [T.g2, 'Buying 1 ticket'], [T.gConf + 1.4, 'The ticket is yours'], [T.gMiss + 0.3, 'Order not found'], [T.gWith, 'Buying 1 ticket'], [T.gSafer + 0.9, 'The ticket is yours'],
    [T.hCode, 'Buying 1 ticket'], [T.hStill + 0.4, 'Card charged'], [T.hTwo, 'Buying 1 ticket'], [T.hNorm + 1.4, 'The ticket is yours'], [T.j1 + 0.2, 'Why ACID?'], [T.j2, 'Buying 1 ticket'], [T.jSurv + 0.9, 'The ticket is yours'], [T.j5 + 0.3, 'Buying 1 ticket'], [T.sEnd + 0.8, 'The ticket is yours']];
  const bName: Steps = [[0, 'Ben'], [T.hCode, 'Email'], [T.iCap, 'Ben']];
  const bStat: Steps = [[0, 'Opening the shop'], [T.dSold, 'Sold out'], [T.dWith, 'Opening the shop'], [T.dVal + 0.7, 'Sees 1 ticket'], [T.dTwoB + 0.3, 'Buying 1 ticket'], [T.hCode, 'Sent to Ana'], [T.iCap, 'Opening the shop'], [T.iSays + 0.4, 'Sees 1 ticket'], [T.iEven, 'Asking again'], [T.iSameV + 0.4, 'Sold out'], [T.i6 + 0.4, 'Opening the shop'], [T.iAns + 1.1, 'Sees 1 ticket'], [T.iEc + 1.2, 'Sold out'], [T.j1, 'Buying 1 ticket'], [T.jNum + 0.3, 'On the event page'], [T.jAcc + 0.7, 'Sees 1 ticket']];
  const sName: Steps = [[0, 'Card company'], [T.d1 + 0.3, "Ben's session"], [T.f1, 'Backup'], [T.h1, 'Card company'], [T.hTwo + 0.4, 'Payments service'], [T.iCap, "Ben's session"], [T.i8, 'DynamoDB'], [T.jCnt, "Ben's session"]];
  const sVal: Steps = [[0, 'Checking the card'], [T.cAcc + 0.5, 'Card accepted'], [T.d1 + 0.3, 'Reads tickets_left'], [T.dReads + 0.8, TL + '0'], [T.dWith, 'Reads tickets_left'], [T.dVal - 0.1, TL + '1'], [T.dSnap, 'Snapshot: 1 ticket'], [T.f1, "Yesterday's copy"], [T.h1, 'Charge Ana'], [T.hCard + 0.3, 'Ana charged'], [T.hTwo + 0.4, 'New payment'], [T.iCap, 'Reads tickets_left'], [T.iSays, TL + '1'], [T.iEven, 'Reads tickets_left'], [T.iSameV, TL + '0'], [T.i6 + 0.4, 'Reads tickets_left'], [T.iAns + 0.5, TL + '1'], [T.iEc + 0.8, TL + '0'], [T.i8, 'Item: event 7'], [T.jCnt, 'Reads tickets_left'], [T.jAcc, TL + '1']];
  const gName: Steps = [[0, 'File on disk'], [T.eLog + 0.1, 'Write-ahead log'], [T.eKeep, 'Log, in memory'], [T.eForce + 0.4, 'Log, on disk'], [T.ePow2, 'Write-ahead log'], [T.gDest, 'Log destroyed'], [T.gBack, 'Replica'], [T.hCode, 'Payments database'], [T.iCap, 'Replica'], [T.iTab, 'NoSQL database'], [T.iMon, 'MongoDB'], [T.jCnt, 'Replica']];
  const l1: Steps = [[0, TL + '0'], [T.gBack, TL + '1'], [T.gUntil + 0.4, TL + '0'], [T.hCode, 'No payments'], [T.hNorm + 0.8, 'Payment: Ana'], [T.iCap, TL + '1'], [T.iCatch + 0.4, TL + '0'], [T.i6 + 0.4, TL + '1'], [T.iEc + 0.3, TL + '0'], [T.iTab, 'Document: event 7'], [T.jCnt, TL + '1'], [T.jSecs + 1.5, TL + '0']];
  const l2: Steps = [[0, 'New order: Ana'], [T.gBack, 'No orders'], [T.gUntil + 0.5, "Ana's order"], [T.hCode, 'No charges'], [T.hNorm + 0.9, 'Card charged'], [T.iCap, 'No orders'], [T.iCatch + 0.5, "Ana's order"], [T.i6 + 0.5, 'No orders'], [T.iEc + 0.4, "Ana's order"], [T.iTab, 'Document: order'], [T.jCnt, 'No orders'], [T.jSecs + 1.6, "Ana's order"]];
  const tone = (s: string) => (['Committed', 'Restarted', 'Running', 'The ticket is yours', 'Sees 1 ticket', 'Sent to Ana'].includes(s) ? GREEN : ['Cut off', 'Crashed', 'No power', 'Disk destroyed', 'Down', 'Error', 'Failed', 'Rolled back', 'No ticket', 'Purchase failed', 'Order not found', 'Card charged', 'Sold out'].includes(s) ? RED : SAND);

  /* ── highlights ── */
  const h1 = peak(t, [[T.low, T.ins - 0.4, SAND], [T.all, T.rb - 0.4, GREEN], [T.undo, T.b1 - 0.6, RED], [T.bLow, T.bNobody + 1.0, BLUE], [T.bEvery, T.bNone - 0.4, GREEN], [T.bNone, T.bHow - 0.4, RED], [T.bChg, T.bOld, BLUE], [T.bErr, T.bSend - 0.4, BLUE], [T.bNoth, T.c1 - 0.5, RED], [T.cBug, T.cFails - 0.4, BLUE], [T.cFails, T.cMore - 0.5, RED], [T.cApp + 0.3, T.d1 - 0.5, SAND], [T.dLow, T.dRoll - 0.4, BLUE], [T.dRoll, T.dWith - 0.4, RED], [T.dUnf, T.dSnap - 0.4, BLUE], [T.dAt + 0.4, T.dIs - 0.4, SAND], [T.eCom, T.ePow - 0.2, GREEN], [T.eDesc, T.eConf - 0.3, BLUE], [T.eConf + 0.3, T.eWhy - 0.4, GREEN], [T.fAsk, T.fNot - 0.4, SAND], [T.fNot, T.fAft - 0.4, RED], [T.fEv, T.g1 - 0.4, GREEN], [T.hOne, T.hCode - 0.4, SAND], [T.hRoll, T.hTwo - 0.4, RED], [T.hNorm + 0.8, T.hSaga, GREEN], [T.j2 + 0.4, T.jTog - 0.3, SAND], [T.jTog, T.jCost - 0.4, GREEN], [T.sA, T.sC - 0.3, SAND], [T.sI, T.sD - 0.3, BLUE]]);
  const h2 = peak(t, [[T.ins, T.tx - 0.4, SAND], [T.all + 0.15, T.rb - 0.4, GREEN], [T.undo + 0.15, T.b1 - 0.6, RED], [T.bBefore, T.b4 - 0.3, RED], [T.bEvery + 0.15, T.bNone - 0.4, GREEN], [T.bNone + 0.15, T.bHow - 0.4, RED], [T.bErr + 0.4, T.c1 - 0.5, RED], [T.cSeats + 0.3, T.cSeat - 0.4, GREEN], [T.cSeat, T.cTwoO - 0.2, BLUE], [T.cTwoO + 0.4, T.cFk - 0.4, RED], [T.cEv99, T.cF99 - 0.3, BLUE], [T.cF99 + 0.1, T.cBut - 0.4, RED], [T.cOrder, T.cSaved - 0.3, SAND], [T.cSaved, T.cEvery - 0.4, GREEN], [T.cCheck, T.cSome - 0.4, RED], [T.cApp + 0.4, T.d1 - 0.5, SAND], [T.dAt + 0.5, T.dIs - 0.4, SAND], [T.eCom + 0.1, T.ePow - 0.2, GREEN], [T.eDesc + 0.1, T.eConf - 0.3, BLUE], [T.eConf + 0.4, T.eWhy - 0.4, GREEN], [T.fAsk + 0.1, T.fNot - 0.4, SAND], [T.fNot + 0.1, T.fAft - 0.4, RED], [T.fEv + 0.1, T.g1 - 0.4, GREEN], [T.hOne + 0.1, T.hCode - 0.4, SAND], [T.hRoll + 0.1, T.hTwo - 0.4, RED], [T.hNorm + 0.9, T.hSaga, GREEN], [T.j2 + 0.5, T.jTog - 0.3, SAND], [T.jTog, T.jCost - 0.4, GREEN], [T.sA + 0.1, T.sC, SAND], [T.sI + 0.1, T.sD - 0.3, BLUE]]);
  const h3 = peak(t, [[T.com, T.rb - 0.4, GREEN], [T.rb, T.b1 - 0.6, SAND], [T.bIf, a.b6 - 1.0, SAND], [T.bFinds, T.bHalf - 0.2, RED], [T.bSend, T.c1 - 0.5, SAND], [T.cCan, T.cMore - 0.5, SAND], [T.cSeats + 0.8, T.cSeat - 0.4, GREEN], [T.cSaved, T.cEvery - 0.4, GREEN], [T.dNot, T.dWithout - 0.4, SAND], [T.dRoll, T.dWith - 0.5, SAND], [T.eCom, T.ePow - 0.2, GREEN], [T.eOnly, T.eConf - 0.2, SAND], [T.eConf + 0.3, T.eWhy - 0.4, GREEN], [T.eWaits, T.eOff - 0.3, SAND], [T.eFast, T.f1 - 0.5, GREEN], [T.fAft, T.g1 - 0.4, GREEN], [T.gAsync - 0.2, T.gConf - 0.5, SAND], [T.gConf + 0.3, T.gWith - 0.5, GREEN], [T.gUntil - 0.3, T.gDisk + 0.4, SAND], [T.gSafer, T.h1 - 0.5, GREEN], [T.hRoll, T.hTwo - 0.4, SAND], [T.hNorm + 0.8, T.hSaga, GREEN], [T.jTog, T.jCost - 0.4, GREEN], [T.jWait - 0.1, T.jBoth - 0.3, SAND], [T.sD, END + 5, GREEN]]);
  const hEv = peak(t, [[T.one, T.ana - 0.4, SAND], [T.bLow + 0.7, T.bCrash - 0.2, BLUE], [T.bStays - 0.4, T.b4 - 0.4, RED], [T.bChg + 0.5, T.bOld - 0.2, BLUE], [T.bNew, a.b6 - 1.0, BLUE], [T.bFinds, T.bHalf - 0.1, RED], [T.bHalf + 0.3, T.bErr - 0.4, GREEN], [T.cOnly, T.cBug - 0.2, SAND], [T.cMinus, T.cDecl - 0.4, RED], [T.cLeft, T.cMore - 0.4, GREEN], [T.cPoint, T.cBut - 0.4, SAND], [T.dLow + 0.8, T.dWithout - 0.3, BLUE], [T.dWithout + 0.3, T.dRoll, RED], [T.dOneT, T.dWith - 0.5, SAND], [T.dWith + 0.7, T.dSnap - 0.4, BLUE], [T.dHide, T.dTwoB - 0.3, BLUE], [T.eCom + 0.5, T.eSec, GREEN], [T.eWithout + 0.2, T.ePrev - 0.4, RED], [T.eConf + 0.2, T.ePow2 - 0.4, GREEN], [T.eZero, T.eWhy - 0.4, GREEN], [T.eWhy + 0.5, T.eAdd - 0.4, SAND], [T.eUpd, T.ePrice - 0.4, SAND], [T.fNot, T.fAft - 0.4, SAND], [T.fEv, T.g1 - 0.4, GREEN], [T.iZero, T.iSays, GREEN], [T.iCatch + 0.5, T.i6 - 0.3, GREEN], [T.iOne, T.iBrk - 0.3, SAND], [T.iEc + 0.4, T.i7 - 0.6, GREEN], [T.iTab, T.iNoS - 0.4, SAND], [T.jTog + 0.5, T.jCost - 0.4, GREEN], [T.jBoth, T.jTwo - 0.6, SAND], [T.jChk, T.j5 - 0.4, SAND], [T.sD + 0.5, END + 5, GREEN]]);
  const hOr = peak(t, [[T.ins + 0.3, T.tx + 0.2, SAND], [T.bNoOrd, T.b4 - 0.4, RED], [T.bOne + 0.6, T.bErr - 0.4, GREEN], [T.cSeats + 0.8, T.cSeat - 0.3, GREEN], [T.cSeat, T.cFk - 0.4, SAND], [T.cSaved, T.cEvery - 0.4, RED], [T.eCom + 0.6, T.eSec, GREEN], [T.eOrd, T.ePrev - 0.4, RED], [T.eConf + 0.3, T.ePow2 - 0.4, GREEN], [T.eThere, T.eWhy - 0.4, GREEN], [T.eWhy + 0.7, T.eAdd - 0.4, SAND], [T.eUpd + 0.3, T.ePrice - 0.4, SAND], [T.fNot + 0.1, T.fAft - 0.4, SAND], [T.fEv + 0.1, T.g1 - 0.4, GREEN], [T.gConf + 0.3, T.gDies - 0.2, GREEN], [T.gUntil + 0.2, T.h1 - 0.5, GREEN], [T.iTab + 0.2, T.iNoS - 0.4, SAND], [T.jTog + 0.6, T.jCost - 0.4, GREEN], [T.jBoth + 0.1, T.jTwo - 0.6, SAND], [T.sD + 0.6, END + 5, GREEN]]);
  const hOld = peak(t, [[T.bOld, T.bNew - 0.3, SAND], [T.bFinds + 0.3, T.bHalf + 0.6, GREEN], [T.dGives, T.dSnap - 0.3, GREEN], [T.dSees, T.dMix - 0.4, SAND], [T.dIs + 0.8, T.dHide - 0.4, SAND]]);
  const allR: Hot = [[T.cEvery + 0.9, T.cSome - 0.3, GREEN]];
  const hR = [
    peak(t, [...allR, [T.cRule, T.cSame - 0.4, SAND], [T.cFails - 0.3, T.cLeft - 0.3, GREEN], [T.i3 + 0.3, T.i4 - 0.3, GREEN], [T.sC, T.sI - 0.3, SAND]]),
    peak(t, [...allR, [T.cUq, T.cSeat, SAND], [T.cTwoO, T.cFk - 0.4, GREEN]]),
    peak(t, [...allR, [T.cFk, T.cEv99 - 0.3, SAND], [T.cF99 - 0.1, T.cBut - 0.4, GREEN]]),
    peak(t, [...allR, [T.cNn, T.cTake - 0.2, SAND], [T.cTake, T.cTake + 0.6, RED]]),
  ];
  const hSb = peak(t, [[T.cAcc + 0.5, T.cKnow, SAND], [T.dReads + 0.7, T.dWith - 0.5, RED], [T.dVal - 0.1, T.dSnap - 0.3, GREEN], [T.dSnap, T.dMix - 0.4, SAND], [T.dIs + 0.8, T.dHide - 0.4, SAND], [T.gBack + 0.3, T.gRep - 0.4, SAND], [T.hCard + 0.3, T.hRoll - 0.3, GREEN], [T.hStill, T.hTwo - 0.4, RED], [T.hNorm + 0.8, T.hSaga, GREEN], [T.iSays, T.i3 - 0.4, SAND], [T.iBrk - 0.2, T.iCatch - 0.4, RED], [T.iSameV, T.i6 - 0.3, GREEN], [T.iAns, T.iSoft - 0.3, SAND], [T.iItems, T.iLim - 0.3, GREEN], [T.iLim + 0.4, T.j1 - 0.5, SAND], [T.jAcc, T.jSecs + 1.0, SAND]]);
  const hLg = (i: number): Pk => peak(t, [[T.eDesc + 0.9 + i * 0.7, T.eOs - 0.4, BLUE], [T.eKeep, T.eSync - 0.3, SAND], [T.eForce + 0.6, T.ePow2 - 0.4, GREEN], [T.eReads + i * 0.5, T.eWhy - 0.4, SAND], [T.eAdd + i * 0.8, T.eUpd, BLUE], [T.eLose, T.f1 - 0.4, RED], [T.gDest, T.g2 - 0.1, RED], ...(i ? [[T.gMiss - 0.2, T.gWith - 0.4, RED]] as Hot : []), [T.gKeeps + 0.6 + i * 0.3, T.gWatch - 0.4, SAND], [T.gDisk - 0.2, T.h1 - 0.5, GREEN], [T.hNorm + 0.9, T.hSaga, GREEN], ...(i ? [] : [[T.iNot + 0.4, T.i3 - 0.4, SAND], [T.iAll, T.iCa + 0.4, GREEN]] as Hot), [T.iBrk - 0.4, T.iCatch - 0.2, RED], [T.iCatch + 0.5, T.i6 - 0.3, GREEN], [T.iLose - 0.6, T.iEc - 0.3, SAND], [T.iEc + 0.4, T.i7 - 0.6, GREEN], [T.iDoc + i * 0.1, T.iLim - 0.3, GREEN], [T.iLim + 0.2, T.j1 - 0.5, SAND], ...(i ? [] : [[T.jSecs, T.jSecs + 1.2, SAND]] as Hot), [T.jSecs + 1.6, T.j5 - 0.4, GREEN]]);

  const dead = inside(t, DEAD), power = inside(t, POWER), noFsync = env(t, T.eOff + 0.8, T.f1 - 0.6);
  const down: Hot = DEAD.map(([x, y]) => [x, y - 0.25, RED]);
  Object.assign(AN, peak(t, [[T.asks, T.acid + 0.5, SAND], [T.ana, T.two - 0.3, SAND], [T.bNobody, T.b4 - 0.4, RED], [T.bAgain, T.bErr - 0.4, SAND], [T.bNoth + 0.4, T.c1 - 0.5, RED], [T.cAsks, T.cOnly - 0.2, SAND], [T.cCan + 0.4, T.cMore - 0.5, RED], [T.dBen - 0.7, T.dBen, SAND], [T.dRoll + 1.2, T.dWith - 0.5, RED], [T.dTwoB, T.dLev - 0.4, SAND], [T.eYours, T.eSec - 0.3, GREEN], [T.eConf0, T.ePrev - 0.4, RED], [T.eConf + 1.1, T.ePow2 - 0.5, GREEN], [T.fEv + 1.4, T.g1 - 0.4, GREEN], [T.gConf + 1.4, T.gTakes, GREEN], [T.gMiss + 0.3, T.gWith - 0.4, RED], [T.gSafer + 0.9, T.h1 - 0.4, GREEN], [T.hStill + 0.4, T.hTwo - 0.4, RED], [T.iZero + 0.9, T.iNot, GREEN], [T.j1, T.j2 - 0.3, SAND], [T.jSurv + 0.9, T.jCost - 0.4, GREEN], [T.jTwo, T.jNum - 0.5, SAND]]));
  Object.assign(BN, peak(t, [[T.dBen, T.dTwo + 0.8, SAND], [T.dSold, T.dRoll - 0.4, RED], [T.dBenLeft, T.dWith - 0.5, RED], [T.dVal + 0.7, T.dSnap - 0.3, GREEN], [T.dTwoB, T.dLev - 0.4, SAND], [T.hMail, T.hRoll - 0.3, GREEN], [T.hStill2, T.hTwo - 0.4, RED], [T.iBrk, T.iCatch - 0.4, RED], [T.iAns + 0.8, T.iSoft - 0.3, SAND], [T.jTwo, T.jNum - 0.5, SAND], [T.jAcc + 0.6, T.jChk - 0.3, SAND]]));
  Object.assign(TX, peak(t, [[T.tx, T.com - 0.4, SAND], [T.cBec, T.cBut - 0.4, RED], [T.bBefore, T.bWithout - 0.3, RED], [T.cApp, T.d1 - 0.5, SAND], [T.dTwoB, T.dLev - 0.4, SAND], [T.hTwo, T.hNorm - 0.3, SAND], [T.hCant, T.hSaga + 0.5, SAND], [T.sA, T.sC - 0.3, SAND]]));
  Object.assign(SB, peak(t, [[T.cCard + 0.3, T.cAcc + 0.4, SAND], [T.dTwo, T.dEach + 1.6, SAND], [T.gBack, T.gRep - 0.5, SAND], [T.hTwo + 0.3, T.hNorm - 0.3, SAND], [T.iDyn, T.iItems - 0.2, SAND]]));
  Object.assign(DB, peak(t, [...down, [T.eNo, T.ePrev - 0.4, RED], [T.shop, T.one - 0.2, SAND], [T.cRules, T.cCons + 0.7, SAND], [T.cBut, T.cL1 - 0.4, SAND], [T.cKnow - 0.6, T.cApp - 0.3, SAND], [T.g1, T.gDest - 0.2, SAND], [T.g2 + 0.3, T.gBack - 0.4, SAND], [T.hIn, T.hCode - 0.4, SAND], [T.hOwn, T.hNorm - 0.4, SAND], [T.iCop, T.i2, SAND], [T.iLate, T.iOne - 0.2, SAND], [T.iRel, T.iTab, SAND], [T.jWait, T.jBoth - 0.4, SAND], [T.sD, END + 5, GREEN]]));
  Object.assign(LG, peak(t, [[T.eFile, T.eDesc - 0.3, SAND], [T.eOs, T.eSync - 0.3, SAND], [T.eForce, T.eOnly - 0.2, GREEN], [T.eReads, T.eApp + 0.6, SAND], [T.g1 + 0.3, T.gDest - 0.3, SAND], [T.gDest, T.g2 - 0.1, RED], [T.gRep, T.gWatch - 0.4, SAND], [T.gTakes, T.gMiss - 0.2, SAND], [T.gDisk, T.h1 - 0.6, GREEN], [T.hOwn, T.hNorm - 0.4, SAND], [T.iCop + 0.3, T.i2 + 0.6, SAND], [T.iNoS, T.i8 - 0.3, SAND], [T.iMon, T.iDoc - 0.2, SAND], [T.jNum, T.jAcc - 0.2, SAND]]));

  /* ── wires ── */
  const FL = 90 * t, dl = DB.x - DB.w / 2, gl = LG.x - LG.w / 2, xr = TX.x + TX.w / 2, tb = TX.y + TX.h / 2;
  const wA = X([[T.tx, 0], [T.tx + 0.4, 1]]), wX = X([[T.txw, 0], [T.txw + 0.4, 1]]);
  const wB = wire([[T.dTwo - 0.5, T.e1 - 0.4], [T.iNot + 0.4, T.i7 - 0.4], [T.jTwo + 0.4, T.j5 - 0.4]]);
  const wSD = wire([[T.dTwo - 0.4, T.e1 - 0.4], [T.jTwo + 0.5, T.jNum]]);
  const wSL = wire([[T.hOwn + 0.4, T.i1 - 0.4], [T.iNot + 0.5, T.i7 - 0.4], [T.jNum + 0.6, T.j5 - 0.4]]);
  const wDL = wire([[T.eLog - 0.1, T.f1 - 0.5], [T.g1 + 0.8, T.g2 - 0.4], [T.gRep + 0.4, T.h1 - 0.4], [T.iCop + 0.4, T.i7 - 0.4], [T.jNum + 0.5, T.j5 - 0.4]]);
  const wTL = wire([[T.gTakes, T.gWith]]);
  const wTC = wire([[T.cCard + 0.4, T.d1 - 0.8], [T.hCode + 0.9, T.hTwo - 0.2]]);
  const wTE = wire([[T.hMail + 0.4, T.hTwo - 0.5]]);
  const col: React.CSSProperties = {alignSelf: 'flex-start', marginTop: 18, display: 'flex', flexDirection: 'column', alignItems: 'center'};
  const head: React.CSSProperties = {height: 64, display: 'flex', alignItems: 'center', gap: 18};
  const line2: React.CSSProperties = {display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14};
  const late = (p: number) => Math.max(0, (p - 0.75) / 0.25);
  const cap = (s: Steps) => <Roll size={24} steps={s} color={G.g2} />;
  const Ic: React.FC<{s: [number, any][]; z?: number}> = ({s, z = 32}) => { const I = cur(t, s); return <I size={z} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />; };
  const RULES: [string, any][] = [['CHECK (tickets_left >= 0)', ShieldCheck], ['UNIQUE (event_id, seat)', KeyRound], ['FOREIGN KEY (event_id)', Link], ['buyer NOT NULL', UserRound]];

  return (<AbsoluteFill>
    <Line p0={[AN.x + AN.w / 2, AN.y]} p1={[TX.x - TX.w / 2, TX.y]} draw={wA} flow={FL} sigs={ANA_ALL} />
    <Line p0={[xr, TX.y]} p1={[dl, DB.y - 60 * wSD]} draw={wX} flow={dead ? undefined : FL} sigs={TX_SIG} />
    <Line p0={[BN.x + BN.w / 2, BN.y]} p1={[SB.x - SB.w / 2, SB.y]} draw={wB} flow={FL} sigs={BEN_SIG} />
    <Line p0={[SB.x + SB.w / 2, SB.y]} p1={[dl, DB.y + 100]} draw={wSD} flow={FL} sigs={SD_SIG} />
    <Line p0={[SB.x + SB.w / 2, SB.y]} p1={[gl, LG.y]} draw={wSL} flow={FL} sigs={SL_SIG} />
    <Line p0={[DB.x, DB.y + DB.h / 2]} p1={[LG.x, LG.y - LG.h / 2]} draw={wDL} flow={dead || noFsync > 0.5 ? undefined : FL} sigs={DL_SIG} />
    <Line p0={[xr, TX.y + 60]} p1={[gl, LG.y]} draw={wTL} flow={FL} sigs={[ask(T.gTakes + 0.5), ans(T.gMiss - 0.4, RED)]} />
    <Line p0={[TX.x, tb]} p1={[SB.x, SB.y - SB.h / 2]} draw={wTC} flow={FL} sigs={TC_SIG} />
    <Line p0={[TX.x - TX.w / 2 + 50, tb]} p1={[BN.x + BN.w / 2, BN.y]} draw={wTE} flow={FL} sigs={[ask(T.hMail + 0.7), lost(T.hStill2 - 0.5)]} />

    {/* four tiles */}
    {TILES.map((x, i) => <Box key={i} name={`tile${i}`} s={{x: tx[i], y: ty + (1 - inT[i]) * 30, w: tw[i], h: 94, o: inT[i], ...peak(t, THOT[i])}}><div style={{display: 'flex', alignItems: 'center', gap: 16}}>
      {base ? <x.I2 size={34} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} /> : <x.I size={34} color={G.g1} strokeWidth={1.7} style={{flexShrink: 0}} />}<div style={{width: tw[i] - 102, display: 'flex', justifyContent: 'center'}}><Roll size={36} steps={x.s} /></div></div></Box>)}

    {/* log, replica or another database: from under the database */}
    {(LG.o ?? 0) > 0 && <Box s={LG} name="LG"><div style={{...col, opacity: late(lo)}}>
      <div style={head}><Ic s={[[0, ScrollText], [T.gBack, Database]]} /><Roll size={36} steps={gName} /></div>
      {[l1, l2].map((s, i) => { const x = hLg(i); return <Row key={i} p={lrow[i]} h={RH} w={432} hot={x}><Mark x={x} I={i ? Receipt : Ticket} /><Roll size={28} steps={s} /></Row>; })}
    </div></Box>}

    {/* database */}
    {(DB.o ?? 0) > 0 && <Box s={DB} name="DB"><div style={col}>
      <div style={{...head, opacity: k(T.shop + 0.1, 0.4)}}>{power ? <PowerOff size={34} color={RED} strokeWidth={2.2} /> : dead ? <XIcon size={34} color={RED} strokeWidth={2.2} /> : <Database size={34} color={G.g1} strokeWidth={1.7} />}<Roll size={38} steps={dName} /></div>
      <div style={{height: 56 * run, opacity: Math.max(0, (run - 0.7) / 0.3), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14}}><Ring c={tone(cur(t, dStat))} /><Roll size={28} steps={dStat} color={G.g1} /></div>
      <Row p={evt} h={CELL} w={452} hot={hEv}><Mark x={hEv} I={Ticket} /><div style={line2}>{cap(evCap)}<Roll size={30} steps={evVal} /></div></Row>
      <Row p={old} h={RH} w={452} hot={hOld}><Mark x={hOld} I={History} /><Roll size={28} steps={[[0, 'Old version: 1'], [T.d1, 'Last committed: 1']]} /></Row>
      <Row p={ordr} h={CELL} w={452} hot={hOr}><Mark x={hOr} I={Receipt} /><div style={line2}>{cap([[0, 'orders']])}<Roll size={30} steps={orVal} /></div></Row>
      {RULES.map(([s, I], i) => <Row key={s} p={rules[i]} h={RH} w={452} hot={hR[i]}><I size={26} color={hR[i].hot > 0.5 && hR[i].hc !== SAND ? hR[i].hc : G.g2} strokeWidth={1.7} style={{flexShrink: 0}} /><Roll size={25} steps={[[0, s]]} /></Row>)}
    </div></Box>}

    {/* session, card company, backup or another service: from under the transaction */}
    {(SB.o ?? 0) > 0 && <Box s={SB} name="SB"><div style={{...col, opacity: late(bm)}}>
      <div style={head}><Ic s={[[0, CreditCard], [T.d1 + 0.3, Terminal], [T.f1, Archive], [T.h1, CreditCard], [T.hTwo + 0.4, Server], [T.iCap, Terminal], [T.i8, Database], [T.jCnt, Terminal]]} /><Roll size={34} steps={sName} /></div>
      <Row p={1} h={RH} w={RW} hot={hSb}><Mark x={hSb} I={cur<any>(t, [[0, CreditCard], [T.d1 + 0.3, Ticket], [T.h1, CreditCard], [T.iCap, Ticket]])} /><Roll size={28} steps={sVal} /></Row>
      <Row p={r2} h={RH} w={RW} hot={hSb}><Mark x={hSb} I={Receipt} /><Roll size={28} steps={[[0, 'Item: order']]} /></Row>
    </div></Box>}
    {(TX.o ?? 0) > 0.01 && <Box s={TX} name="TX"><div style={col}>
      <div style={{...head, opacity: k(T.two + 0.1, 0.3)}}><Ic s={[[0, Layers], [T.cApp, Terminal], [T.d1, Layers], [T.hTwo, Server], [T.i1, Layers]]} /><Roll size={34} steps={xName} /></div>
      <div style={{height: 56 * stat, opacity: Math.max(0, (stat - 0.7) / 0.3), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14}}><Ring c={tone(cur(t, xStat))} /><Roll size={28} steps={xStat} color={G.g1} /></div>
      <Row p={rows[0]} h={RH} w={RW} hot={h1}><Mark x={h1} I={Ticket} /><Roll size={28} steps={w1} /></Row>
      <Row p={rows[1]} h={RH} w={RW} hot={h2}><Mark x={h2} I={Receipt} /><Roll size={28} steps={w2} /></Row>
      <Row p={rows[2]} h={RH} w={RW} hot={h3}><Mark x={h3} I={Terminal} /><Roll size={28} steps={cmd} /></Row>
    </div></Box>}

    {/* Ben, or the email: from under Ana */}
    {(BN.o ?? 0) > 0 && <Box s={BN} name="BN"><div style={{...col, opacity: late(bl)}}>
      <div style={head}><Ic s={[[0, UserRound], [T.hCode, Mail], [T.iCap, UserRound]]} z={34} /><Roll size={38} steps={bName} /></div>
      <div style={{height: 64, display: 'flex', alignItems: 'center', gap: 14}}><Ring c={tone(cur(t, bStat))} /><Roll size={28} steps={bStat} color={G.g1} /></div>
    </div></Box>}
    <Box s={AN} name="AN"><div style={{...col, opacity: k(T.inter + 0.15, 0.4)}}>
      <div style={head}><UserRound size={34} color={G.g1} strokeWidth={1.7} /><Roll size={38} steps={aName} /></div>
      <div style={{height: 64 * askRow, opacity: Math.max(0, (askRow - 0.7) / 0.3), overflow: 'hidden', display: 'flex', alignItems: 'center', gap: 14}}><Ring c={tone(cur(t, aStat))} /><Roll size={28} steps={aStat} color={G.g1} /></div>
    </div></Box>
  </AbsoluteFill>);
};

export const SCENES: Scene[] = [{from: 0, to: END, C: Main}];
export const DUR = END;
export const Stage = makeStage('current.mp3', SCENES);
export const Poster = makePoster('LESSON', 'ACID', 'Four guarantees, one failure for each');
