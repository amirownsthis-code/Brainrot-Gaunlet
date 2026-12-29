import { useEffect, useMemo, useRef, useState } from 'react';
import { Crown, Radar, ShieldAlert, Trophy } from 'lucide-react';
import { soundEngine } from '../../lib/audio';
import { haptics } from '../../lib/haptics';
import type { StageProps } from '../../lib/types';

/* 57. Triple Stroop Blitz */
const STROOP_ROUNDS = [
  { ask: 'Tap WORD "RED"', opts: [{ word: 'RED', color: 'text-[#1D4ED8]', ok: true }, { word: 'BLUE', color: 'text-[#DC2626]', ok: false }] },
  { ask: 'Tap TEXT COLOR GREEN', opts: [{ word: 'GREEN', color: 'text-[#F59E0B]', ok: false }, { word: 'YELLOW', color: 'text-[#16A34A]', ok: true }] },
  { ask: 'Tap BG COLOR BLUE', opts: [{ word: 'BLUE', bg: 'bg-[#FEE2E2]', ok: false }, { word: 'RED', bg: 'bg-[#DBEAFE]', ok: true }] },
];

export function Stage57TripleStroop({ onPass, onFail }: StageProps) {
  const [round, setRound] = useState(0);
  const cur = STROOP_ROUNDS[round];
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-mono text-xs text-slate-500">Round {round + 1}/3</p>
      <p className="font-display text-2xl font-extrabold">{cur.ask}</p>
      <div className="grid w-full max-w-md grid-cols-2 gap-3.5">
        {cur.opts.map((o) => (
          <button
            key={o.word}
            type="button"
            onClick={() => {
              if (!o.ok) { setRound(0); onFail('Triple Stroop caught you! Restarted.', 8); return; }
              soundEngine.playPop(520 + round * 90);
              if (round + 1 === 3) onPass('Stroop grandmaster!');
              else setRound((r) => r + 1);
            }}
            className={`ink-btn h-20 rounded-2xl font-display text-2xl font-extrabold ${'bg' in o && o.bg ? o.bg : 'bg-white'} ${'color' in o && o.color ? o.color : 'text-[#111318]'}`}
          >
            {o.word}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 58. Invisible Sonar */
export function Stage58InvisibleSonar({ onPass, onToast }: StageProps) {
  const target = useMemo(() => Math.floor(Math.random() * 16), []);
  const [pings, setPings] = useState<Record<number, string>>({});

  const ping = (idx: number) => {
    const r1 = Math.floor(idx / 4), c1 = idx % 4;
    const r2 = Math.floor(target / 4), c2 = target % 4;
    const dist = Math.abs(r1 - r2) + Math.abs(c1 - c2);
    if (dist === 0) { onPass('Radar locked right on!'); return; }
    const heat = dist === 1 ? 'HOT' : dist === 2 ? 'WARM' : 'COLD';
    soundEngine.playPop(dist === 1 ? 740 : dist === 2 ? 480 : 260);
    setPings((p) => ({ ...p, [idx]: heat }));
    onToast(`${heat}!`, dist === 1 ? 'good' : 'info');
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="flex items-center gap-2 font-display text-xl font-extrabold"><Radar className="h-5 w-5 text-[#1D4ED8]" />Find the invisible button.</p>
      <div className="grid w-full max-w-[260px] grid-cols-4 gap-2">
        {Array.from({ length: 16 }).map((_, i) => {
          const st = pings[i];
          return (
            <button key={i} type="button" onClick={() => ping(i)} className={`ink-btn flex aspect-square items-center justify-center rounded-xl font-mono text-[10px] font-bold ${st === 'HOT' ? 'bg-[#FCA5A5]' : st === 'WARM' ? 'bg-[#FEF3C7]' : st === 'COLD' ? 'bg-[#DBEAFE]' : 'bg-[#0F172A] text-white'}`}>
              {st ?? '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 59. Reverse Simon */
const REV_SEQ = [0, 3, 1, 2];
const REV_ANSWER = [...REV_SEQ].reverse();
export function Stage59ReverseSimon({ onPass, onFail }: StageProps) {
  const [lit, setLit] = useState<number | null>(null);
  const [showing, setShowing] = useState(true);
  const [entered, setEntered] = useState<number[]>([]);
  const [replay, setReplay] = useState(0);

  useEffect(() => {
    setShowing(true);
    const ts: number[] = [];
    REV_SEQ.forEach((p, i) => {
      ts.push(window.setTimeout(() => setLit(p), 350 + i * 500));
      ts.push(window.setTimeout(() => setLit(null), 650 + i * 500));
    });
    ts.push(window.setTimeout(() => setShowing(false), 350 + REV_SEQ.length * 500));
    return () => ts.forEach((t) => window.clearTimeout(t));
  }, [replay]);

  const colors = ['bg-[#DC2626]', 'bg-[#1D4ED8]', 'bg-[#16A34A]', 'bg-[#F59E0B]'];
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">{showing ? 'Watch carefully...' : 'Enter the order BACKWARDS!'}</p>
      <div className="grid w-full max-w-[260px] grid-cols-2 gap-3">
        {colors.map((cls, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              if (showing) return;
              soundEngine.playPop(340 + i * 90);
              if (REV_ANSWER[entered.length] !== i) {
                setEntered([]);
                setReplay((r) => r + 1);
                onFail('Remember: BACKWARDS order!', 7);
                return;
              }
              const next = [...entered, i];
              setEntered(next);
              if (next.length === 4) onPass('Reverse memory beast!');
            }}
            className={`ink-btn h-24 rounded-2xl text-white ${cls} ${lit === i ? 'scale-105 ring-4 ring-[#111318]' : 'opacity-85'}`}
          />
        ))}
      </div>
      <p className="font-mono text-xs text-slate-500">Entered: {entered.length}/4</p>
    </div>
  );
}

/* 60. Dual Thumb Sync */
export function Stage60DualThumb({ onPass }: StageProps) {
  const [lHeld, setLHeld] = useState(false);
  const [rHeld, setRHeld] = useState(false);
  const [secs, setSecs] = useState(0);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!(lHeld && rHeld)) { setSecs(0); return; }
    const id = window.setInterval(() => {
      setSecs((s) => {
        const next = Math.min(2, s + 0.1);
        if (next >= 2 && !doneRef.current) { doneRef.current = true; onPass('Both thumbs synced!'); }
        return next;
      });
    }, 100);
    return () => window.clearInterval(id);
  }, [lHeld, rHeld, onPass]);

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Hold L and R together for 2.0s.</p>
      <p className="text-xs text-slate-500">Tap to lock on desktop, or hold both thumbs on Android!</p>
      <div className="font-mono text-2xl font-bold tabular-nums">{secs.toFixed(1)}s / 2.0s</div>
      <div className="grid w-full max-w-md grid-cols-2 gap-4">
        <button type="button" onClick={() => setLHeld((v) => !v)} onPointerDown={() => setLHeld(true)} className={`ink-btn h-28 touch-none rounded-2xl font-display text-2xl font-extrabold ${lHeld ? 'bg-[#A3E635]' : 'bg-white'}`}>
          {lHeld ? 'L LOCKED' : 'HOLD L'}
        </button>
        <button type="button" onClick={() => setRHeld((v) => !v)} onPointerDown={() => setRHeld(true)} className={`ink-btn h-28 touch-none rounded-2xl font-display text-2xl font-extrabold ${rHeld ? 'bg-[#A3E635]' : 'bg-white'}`}>
          {rHeld ? 'R LOCKED' : 'HOLD R'}
        </button>
      </div>
    </div>
  );
}

/* 61. Three-Question Blitz */
const BLITZ = [
  { q: '1 + 1 = ?', opts: ['2', '11'], ans: '2' },
  { q: 'Do NOT tap Red', opts: ['RED', 'BLUE'], ans: 'BLUE' },
  { q: 'Which word is BIGGER?', opts: ['ant', 'GIANT'], ans: 'GIANT' },
];
export function Stage61Blitz({ onPass, onFail }: StageProps) {
  const [i, setI] = useState(0);
  const cur = BLITZ[i];
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-mono text-xs text-slate-500">Blitz {i + 1}/3</p>
      <p className="font-display text-2xl font-extrabold">{cur.q}</p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {cur.opts.map((o) => (
          <button
            key={o}
            type="button"
            onClick={() => {
              if (o !== cur.ans) { setI(0); onFail('Blitz reset!', 7); return; }
              soundEngine.playPop(540 + i * 100);
              if (i + 1 === 3) onPass('3/3 Blitz clean sweep!');
              else setI((x) => x + 1);
            }}
            className={`ink-btn h-16 rounded-xl font-display font-extrabold ${o === 'RED' ? 'bg-[#DC2626] text-white' : o === 'GIANT' ? 'bg-white text-2xl' : o === 'ant' ? 'bg-white text-xs' : 'bg-white text-lg'}`}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 62. Schrodinger Checkbox */
export function Stage62Schrodinger({ onPass, onFail }: StageProps) {
  const [ready, setReady] = useState(false);
  const [checked, setChecked] = useState(false);
  useEffect(() => {
    const id = window.setInterval(() => {
      setReady(Math.random() < 0.55);
      setChecked(Math.random() < 0.55);
    }, 620);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Tap Submit when READY and CHECKED.</p>
      <div className="flex items-center gap-4 rounded-2xl border-2 border-[#111318] bg-white px-6 py-4">
        <span className={`font-mono text-sm font-bold ${ready ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>{ready ? 'READY' : 'WAIT'}</span>
        <span className={`flex h-7 w-7 items-center justify-center rounded border-2 border-[#111318] font-bold ${checked ? 'bg-[#1D4ED8] text-white' : 'bg-white'}`}>
          {checked ? '✓' : ''}
        </span>
      </div>
      <button type="button" onClick={() => (ready && checked ? onPass('Collapsed the wave function!') : onFail('Must be BOTH READY and CHECKED!', 7))} className="ink-btn min-h-[48px] rounded-xl bg-[#A3E635] px-8 font-display text-lg font-extrabold">
        Submit
      </button>
    </div>
  );
}

/* 63. Cursed Clock Stop */
export function Stage63ClockStop({ onPass, onFail }: StageProps) {
  const [deg, setDeg] = useState(90);
  const degRef = useRef(90);
  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      degRef.current = (degRef.current + 210 * dt) % 360;
      setDeg(degRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const stop = () => {
    const d = degRef.current;
    if (d >= 335 || d <= 25) onPass('Stopped dead at 12 o\'clock!');
    else onFail(`Stopped at ${Math.round(d)}°! Aim for top wedge.`, 7);
  };

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Stop the clock hand at 12 o&rsquo;clock.</p>
      <svg viewBox="0 0 140 140" className="h-36 w-36" aria-hidden="true">
        <circle cx="70" cy="70" r="60" fill="#FFF" stroke="#111318" strokeWidth="4" />
        <path d="M70 70 L50 14 A60 60 0 0 1 90 14 Z" fill="#A3E635" opacity="0.7" />
        <g transform={`rotate(${deg} 70 70)`}>
          <line x1="70" y1="70" x2="70" y2="20" stroke="#DC2626" strokeWidth="5" strokeLinecap="round" />
        </g>
        <circle cx="70" cy="70" r="5" fill="#111318" />
      </svg>
      <button type="button" onClick={stop} className="ink-btn min-h-[48px] rounded-xl bg-[#1D4ED8] px-8 font-display text-lg font-extrabold text-white">STOP</button>
    </div>
  );
}

/* 64. Ego Check */
export function Stage64EgoCheck({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <Crown className="h-10 w-10 text-[#F59E0B]" />
      <p className="font-display text-2xl font-extrabold">#1 Worldwide Champion?</p>
      <button type="button" onClick={() => onFail('Ego trap! Three levels left—stay humble.', 9)} className="ink-btn min-h-[52px] rounded-xl bg-[#F59E0B] px-7 font-display text-lg font-extrabold">
        Claim Crown
      </button>
      <button type="button" onClick={() => onPass('Humility beats ego!')} className="cursor-pointer text-sm font-bold text-slate-600 underline underline-offset-4">
        Train Harder
      </button>
    </div>
  );
}

/* 65. Final Vault Pattern */
const VAULT = ['▲', '■', '●', '◆'];
export function Stage65FinalVault({ onPass, onFail }: StageProps) {
  const [show, setShow] = useState(true);
  const [input, setInput] = useState<string[]>([]);
  const [round, setRound] = useState(0);

  useEffect(() => {
    setShow(true);
    const id = window.setTimeout(() => setShow(false), 1800);
    return () => window.clearTimeout(id);
  }, [round]);

  const tap = (s: string) => {
    soundEngine.playClick();
    if (VAULT[input.length] !== s) {
      setInput([]);
      setRound((r) => r + 1);
      onFail('Wrong shape order! Flashing again.', 7);
      return;
    }
    const next = [...input, s];
    setInput(next);
    if (next.length === 4) onPass('Vault unlocked!');
  };

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">{show ? 'Memorize the 4 vault shapes!' : 'Enter the vault order.'}</p>
      {show ? (
        <div className="flex gap-4 rounded-xl border-2 border-[#111318] bg-[#FEF3C7] px-6 py-4 text-3xl">
          {VAULT.map((s) => <span key={s}>{s}</span>)}
        </div>
      ) : (
        <div className="grid w-full max-w-xs grid-cols-4 gap-2">
          {['●', '▲', '◆', '■'].map((s) => (
            <button key={s} type="button" onClick={() => tap(s)} className="ink-btn h-16 rounded-xl bg-white text-2xl">{s}</button>
          ))}
        </div>
      )}
      <p className="font-mono text-xs text-slate-500">Entered: {input.join(' ') || '—'}</p>
    </div>
  );
}

/* 66. Credits Escape */
export function Stage66CreditsEscape({ onPass }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Wait — find the escape inside the credits!</p>
      <div className="flex h-48 w-full max-w-md flex-col items-center gap-3 overflow-y-auto rounded-2xl border-2 border-[#111318] bg-[#111318] p-5 text-sm text-white">
        <p className="opacity-70">Directed by: Your Poor Choices</p>
        <p className="opacity-70">Starring: Two Tired Thumbs</p>
        <p className="opacity-70">Music: Vine Boom Symphony</p>
        <p className="opacity-70">QA Lead: Certified Toaster</p>
        <p className="opacity-70">Sponsored by: 1% Battery</p>
        <button type="button" onClick={() => onPass('Escaped the credits into Level 67!')} className="ink-btn rounded-xl bg-[#A3E635] px-5 py-2.5 font-display text-base font-extrabold text-[#111318]">
          Still Playing → Level 67
        </button>
        <p className="opacity-70">Thanks for scrolling!</p>
      </div>
    </div>
  );
}

/* 67. THE 67TH DIMENSION — 4-Phase Final Boss */
export function Stage67FinalBoss({ onPass, onFail, onToast }: StageProps) {
  const [phase, setPhase] = useState<1 | 2 | 3 | 4>(1);
  const [shield, setShield] = useState(67);
  const [waitSecs, setWaitSecs] = useState(3);
  const [meter, setMeter] = useState(10);
  const dirRef = useRef(1);
  const mRef = useRef(10);

  useEffect(() => {
    if (phase !== 2) return;
    if (waitSecs <= 0) {
      soundEngine.playPass();
      haptics.win();
      setPhase(3);
      return;
    }
    const id = window.setTimeout(() => { soundEngine.playTick(true); setWaitSecs((s) => s - 1); }, 1000);
    return () => window.clearTimeout(id);
  }, [phase, waitSecs]);

  useEffect(() => {
    if (phase !== 3) return;
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      mRef.current += dirRef.current * 82 * dt;
      if (mRef.current >= 100) { mRef.current = 100; dirRef.current = -1; }
      if (mRef.current <= 0) { mRef.current = 0; dirRef.current = 1; }
      setMeter(Math.round(mRef.current));
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <div className="font-mono text-xs font-bold text-[#DC2626]">FINAL BOSS · PHASE {phase}/4</div>

      {phase === 1 && (
        <>
          <p className="font-display text-2xl font-extrabold">Break the 67% Shield!</p>
          <div className="h-5 w-full max-w-sm overflow-hidden rounded-full border-2 border-[#111318] bg-[#E2E8F0]">
            <div className="h-full origin-left bg-[#DC2626]" style={{ transform: `scaleX(${shield / 67})` }} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <button type="button" onClick={() => onFail('Hit the decoy red armor!', 8)} className="ink-btn flex min-h-[56px] items-center gap-1.5 rounded-xl bg-[#DC2626] px-4 text-sm font-extrabold text-white">
              <ShieldAlert className="h-4 w-4" />Armor
            </button>
            <button
              type="button"
              onClick={() => {
                soundEngine.playPop(460);
                haptics.tap();
                setShield((s) => {
                  const n = Math.max(0, s - 17);
                  if (n === 0) { onToast('Shield broken! Incoming laser!', 'good'); setPhase(2); }
                  return n;
                });
              }}
              className="ink-btn min-h-[56px] rounded-xl bg-[#F59E0B] px-5 font-display text-base font-extrabold"
            >
              Weak Spot ({shield}%)
            </button>
          </div>
        </>
      )}

      {phase === 2 && (
        <>
          <p className="font-display text-2xl font-extrabold">DON&rsquo;T TOUCH the Laser!</p>
          <button type="button" onClick={() => { soundEngine.playVineBoom(); setWaitSecs(3); onFail('Touched the laser! Timer reset.', 10); }} className="ink-btn animate-wiggle h-28 w-28 rounded-full bg-[#DC2626] font-display text-sm font-extrabold text-white">
            LASER
          </button>
          <div className="font-mono text-2xl font-bold tabular-nums">{waitSecs}s</div>
        </>
      )}

      {phase === 3 && (
        <>
          <p className="font-display text-2xl font-extrabold">Hit 67% (62–72% counts!)</p>
          <div className="relative h-12 w-full max-w-sm overflow-hidden rounded-xl border-2 border-[#111318] bg-[#E2E8F0]">
            <div className="absolute inset-y-0 left-[62%] w-[10%] border-x-2 border-dashed border-[#111318]/50 bg-[#A3E635]/50" />
            <div className="h-full origin-left bg-[#1D4ED8]" style={{ transform: `scaleX(${meter / 100})` }} />
            <span className="absolute inset-0 flex items-center justify-center font-mono font-bold tabular-nums"><span className="rounded bg-white/90 px-2">{meter}%</span></span>
          </div>
          <button type="button" onClick={() => {
            const m = Math.round(mRef.current);
            if (m >= 62 && m <= 72) { haptics.boss(); soundEngine.playAirhorn(); setPhase(4); }
            else onFail(`Missed at ${m}%! Aim 62–72%.`, 8);
          }} className="ink-btn min-h-[52px] rounded-xl bg-[#A3E635] px-8 font-display text-lg font-extrabold">
            STRIKE
          </button>
        </>
      )}

      {phase === 4 && (
        <>
          <Trophy className="h-12 w-12 text-[#F59E0B]" />
          <p className="font-display text-2xl font-extrabold">All 67 levels conquered!</p>
          <button type="button" onClick={() => { haptics.boss(); onPass('ALL 67 LEVELS DEFEATED!'); }} className="ink-btn min-h-[60px] rounded-2xl bg-[#A3E635] px-10 font-display text-2xl font-extrabold">
            Claim Victory
          </button>
        </>
      )}
    </div>
  );
}
