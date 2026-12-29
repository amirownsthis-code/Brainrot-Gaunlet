import { useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Check, Hand, AlertTriangle, KeyRound, AlertCircle, X } from 'lucide-react';
import { soundEngine } from '../../lib/audio';
import type { StageProps } from '../../lib/types';

/* 1. Color Blindness Check */
export function Stage01ColorTrap({ onPass, onFail, failCount }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-6 py-2 text-center">
      <p className="max-w-lg font-display text-2xl font-extrabold leading-snug sm:text-3xl">
        Press the{' '}
        <button
          type="button"
          onClick={() => onPass('Big brain reading skills.')}
          className="cursor-pointer rounded px-1 font-extrabold text-[#16A34A] underline decoration-[#16A34A]/50 decoration-2 underline-offset-4 transition-transform hover:scale-105 hover:bg-[#DCFCE7]"
        >
          GREEN
        </button>{' '}
        button right now.
      </p>
      <div className="grid w-full max-w-md grid-cols-2 gap-3.5">
        <button type="button" onClick={() => onFail('That button is RED, genius.', 7)} className="ink-btn min-h-[84px] rounded-2xl bg-[#DC2626] font-display text-2xl font-extrabold text-white sm:text-3xl">
          GREEN
        </button>
        <button type="button" onClick={() => onFail('That button literally says RED.', 7)} className="ink-btn min-h-[84px] rounded-2xl bg-[#16A34A] font-display text-2xl font-extrabold text-white sm:text-3xl">
          RED
        </button>
      </div>
      <p className="text-xs text-slate-500">{failCount >= 1 ? 'Try reading the sentence itself.' : 'Pass rate among rushers: 4%.'}</p>
    </div>
  );
}

/* 2. Catch the Button */
const DODGE_TAUNTS = ['Too slow lol', 'Juked into orbit', 'Stretch first', 'Cardio check failed'];
const DODGE_SPOTS = [
  { x: 74, y: 24 },
  { x: 24, y: 74 },
  { x: 74, y: 74 },
  { x: 24, y: 26 },
];

export function Stage02RunawayButton({ onPass, onToast }: StageProps) {
  const [dodges, setDodges] = useState(0);
  const [pos, setPos] = useState({ x: 50, y: 50 });
  const tired = dodges >= 4;

  const evade = () => {
    if (tired) return;
    soundEngine.playBoing();
    setPos(DODGE_SPOTS[dodges % DODGE_SPOTS.length]);
    onToast(DODGE_TAUNTS[dodges % DODGE_TAUNTS.length], 'warn');
    setDodges((d) => d + 1);
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="text-center font-display text-xl font-bold">
        {tired ? 'It pulled a hamstring. Tap it now.' : 'Tap "Next Level" to move on.'}
      </p>
      <div className="relative h-60 w-full overflow-hidden rounded-2xl border-2 border-[#111318] bg-[#F1F5F9]">
        <button
          type="button"
          onMouseEnter={() => { if (!tired) evade(); }}
          onClick={() => { if (!tired) evade(); else onPass('Button cardio defeated.'); }}
          style={{ left: `${tired ? 50 : pos.x}%`, top: `${tired ? 50 : pos.y}%`, transform: 'translate(-50%, -50%)' }}
          className={`ink-btn absolute min-h-[48px] whitespace-nowrap rounded-xl px-5 py-3 font-display text-base font-extrabold transition-[left,top] duration-200 ${tired ? 'bg-[#A3E635] text-[#111318]' : 'bg-[#1D4ED8] text-white'}`}
        >
          {tired ? 'Okay take it' : 'Next Level'}
        </button>
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">Dodges: {dodges}/4</p>
    </div>
  );
}

/* 3. Size Matters */
const SIZE_ITEMS = [
  { id: '99', label: '99', order: 0, textClass: 'text-[13px]' },
  { id: '2', label: '2', order: 3, textClass: 'text-[58px] leading-none' },
  { id: '400', label: '400', order: 1, textClass: 'text-[22px]' },
  { id: '7', label: '7', order: 2, textClass: 'text-[38px] leading-none' },
];

export function Stage03SizeMatters({ onPass, onFail }: StageProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const handlePick = (item: (typeof SIZE_ITEMS)[number]) => {
    if (picked.includes(item.id)) return;
    if (item.order !== picked.length) {
      setPicked([]);
      onFail('Sort by physical SIZE, not math value.', 8);
      return;
    }
    soundEngine.playPop(380 + picked.length * 100);
    const next = [...picked, item.id];
    setPicked(next);
    if (next.length === SIZE_ITEMS.length) onPass('Eyes confirmed working.');
  };
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Tap from <span className="underline decoration-[#1D4ED8] decoration-2">smallest</span> to <span className="underline decoration-[#1D4ED8] decoration-2">largest</span>.</p>
      <div className="grid w-full max-w-md grid-cols-2 gap-3 sm:grid-cols-4">
        {SIZE_ITEMS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handlePick(item)}
            className={`ink-btn flex h-24 items-center justify-center rounded-2xl font-display font-extrabold tabular-nums ${picked.includes(item.id) ? 'bg-[#A3E635] text-[#111318]' : 'bg-white text-[#111318]'}`}
          >
            <span className={item.textClass}>{item.label}</span>
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">Selected: {picked.length}/4</p>
    </div>
  );
}

/* 4. Stop at 67% */
export function Stage04StopAt67({ onPass, onFail }: StageProps) {
  const [value, setValue] = useState(12);
  const [frozen, setFrozen] = useState(false);
  const dirRef = useRef(1);
  const valRef = useRef(12);
  const speedRef = useRef(62);
  const flipRef = useRef(0);

  useEffect(() => {
    if (frozen) return;
    let rafId = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      flipRef.current += dt;
      if (flipRef.current > 1.7) {
        flipRef.current = 0;
        speedRef.current = 54 + Math.random() * 48;
        if (Math.random() < 0.35) dirRef.current *= -1;
      }
      valRef.current += dirRef.current * speedRef.current * dt;
      if (valRef.current >= 100) { valRef.current = 100; dirRef.current = -1; }
      if (valRef.current <= 0) { valRef.current = 0; dirRef.current = 1; }
      setValue(Math.round(valRef.current));
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [frozen]);

  const stop = () => {
    const v = Math.round(valRef.current);
    if (v >= 64 && v <= 70) {
      setFrozen(true);
      onPass(v === 67 ? 'EXACT 67%!' : `Stopped at ${v}%. Close enough!`);
    } else {
      onFail(`Missed at ${v}%. Aim for 64–70%.`, 6);
    }
  };
  const lies = value >= 38 && value <= 48;
  return (
    <div className="flex flex-col items-center gap-6 py-2 text-center">
      <p className="font-display text-xl font-extrabold">Freeze the meter at <span className="font-mono text-[#1D4ED8] tabular-nums">67%</span>.</p>
      <div className="w-full max-w-md space-y-2">
        <div className="relative h-12 overflow-hidden rounded-xl border-2 border-[#111318] bg-[#E2E8F0]">
          <div className="absolute inset-y-0 border-x-2 border-dashed border-[#111318]/40 bg-[#A3E635]/40" style={{ left: '64%', width: '6%' }} aria-hidden="true" />
          <div className="h-full origin-left bg-[#1D4ED8]" style={{ transform: `scaleX(${value / 100})` }} />
          <span className="absolute inset-0 flex items-center justify-center font-mono text-lg font-bold tabular-nums">
            <span className="rounded bg-white/90 px-2 py-0.5">{value}%</span>
          </span>
        </div>
      </div>
      <button type="button" onClick={stop} className={`ink-btn min-h-[52px] rounded-2xl px-8 py-3 font-display text-xl font-extrabold ${lies ? 'bg-[#DC2626] text-white' : 'bg-[#F59E0B] text-[#111318]'}`}>
        {lies ? "DON'T PRESS" : 'FREEZE'}
      </button>
    </div>
  );
}

/* 5. Circle Audit */
const CIRCLE_TARGETS = [
  { id: 'c1', cx: 90, cy: 84, r: 30, fill: '#DC2626', stroke: '#111318', sw: 2.5 },
  { id: 'c2', cx: 262, cy: 70, r: 19, fill: '#F59E0B', stroke: '#111318', sw: 2.5 },
  { id: 'c3', cx: 230, cy: 96, r: 34, fill: '#1D4ED8', stroke: '#111318', sw: 2.5 },
  { id: 'c4', cx: 145, cy: 162, r: 22, fill: '#A3E635', stroke: '#111318', sw: 2.5 },
  { id: 'c5', cx: 346, cy: 140, r: 28, fill: 'transparent', stroke: '#111318', sw: 5 },
  { id: 'c6', cx: 38, cy: 176, r: 8, fill: '#111318', stroke: '#111318', sw: 1 },
  { id: 'c7', cx: 326, cy: 52, r: 15, fill: '#0EA5E9', stroke: '#111318', sw: 2.5 },
];

export function Stage05CircleAudit({ onPass, onFail }: StageProps) {
  const [marked, setMarked] = useState<string[]>([]);
  const toggle = (id: string) => {
    soundEngine.playPop(500);
    setMarked((p) => (p.includes(id) ? p.filter((i) => i !== id) : [...p, id]));
  };
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">How many circles are inside this box?</p>
      <div className="w-full max-w-md overflow-hidden rounded-xl border-2 border-[#111318] bg-[#F8FAFC] p-2">
        <svg viewBox="0 0 420 210" className="h-auto w-full select-none">
          <rect x="172" y="18" width="32" height="32" fill="#E2E8F0" stroke="#111318" strokeWidth="2.5" />
          <polygon points="262,178 296,178 279,144" fill="#CBD5E1" stroke="#111318" strokeWidth="2.5" />
          {CIRCLE_TARGETS.map((c) => {
            const m = marked.includes(c.id);
            return (
              <g key={c.id} className="cursor-pointer" onClick={() => toggle(c.id)}>
                <circle cx={c.cx} cy={c.cy} r={c.r} fill={c.fill} stroke={m ? '#16A34A' : c.stroke} strokeWidth={m ? 4 : c.sw} />
                {m && <circle cx={c.cx} cy={c.cy} r={Math.max(4, Math.min(7, c.r * 0.35))} fill="#FFFFFF" stroke="#111318" strokeWidth="2" />}
              </g>
            );
          })}
        </svg>
      </div>
      <div className="grid w-full max-w-md grid-cols-4 gap-2.5">
        {[5, 6, 7, 8].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => (n === 7 ? onPass('7 circles spotted!') : onFail(`Not ${n}. Check the ring, dot, and behind blue.`, 7))}
            className="ink-btn min-h-[52px] rounded-xl bg-white font-mono text-xl font-bold tabular-nums"
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 6. Terms of Service */
const TOS_CLAUSES = [
  '2016 was last year and no one may fact-check that.',
  'Your charger only works at a 37-degree angle.',
  'Stopping the microwave at 0:01 legally qualifies as bomb defusal.',
  'One random chorus will play in your head at 3:00 AM.',
  'Going to sleep early tonight is void after 11:02 PM.',
  'You may not blame lag for walking into a wall.',
  'Clause 7 went out for snacks.',
  'Screenshots saved for later will never be opened.',
  'Nod wisely during crypto talk even if hearing elevator music.',
  'Your left sock may vanish without notice.',
  'Keep scrolling. Almost half a thumb workout done.',
  'Opening the fridge three times lowers standards, not adds food.',
  'Saying "let me check one thing" equals 45 minutes.',
  'You swear you know why you walked into the kitchen.',
  'Do not press Accept below. Pure bait.',
  'Clause 16 appreciates your patience.',
  'Drink some water right after this level.',
  'The real exit is in the next clause.',
];

export function Stage06TermsOfService({ onPass, onFail, onToast }: StageProps) {
  const [checked, setChecked] = useState(false);
  const [escaped, setEscaped] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center font-display text-xl font-extrabold">Read &amp; agree to continue.</p>
      <div className="h-52 overflow-y-auto rounded-xl border-2 border-[#111318] bg-[#F8FAFC] p-3.5 text-sm leading-relaxed text-slate-700">
        {TOS_CLAUSES.map((c, i) => (
          <p key={i} className="mb-2.5"><span className="font-mono text-xs font-bold text-slate-500">Clause {i + 1}:</span> {c}</p>
        ))}
        <p className="mb-2 rounded-lg border border-dashed border-[#111318]/40 bg-white p-3 font-medium text-[#111318]">
          <span className="font-mono text-xs font-bold text-[#1D4ED8]">Clause 23:</span> Ignore Accept and tap{' '}
          <button type="button" onClick={() => onPass('You actually read the ToS!')} className="cursor-pointer font-bold text-[#1D4ED8] underline decoration-2 underline-offset-2">
            potato
          </button>{' '}
          to pass.
        </p>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={() => {
            if (!escaped) { setEscaped(true); soundEngine.playBoing(); onToast('Checkbox unchecked itself.', 'warn'); return; }
            setChecked((v) => !v);
          }}
          className="flex min-h-[44px] items-center gap-2 rounded-lg border-2 border-[#111318] bg-white px-3 text-xs font-bold"
        >
          <span className={`flex h-4 w-4 items-center justify-center rounded border-2 border-[#111318] ${checked ? 'bg-[#1D4ED8] text-white' : 'bg-white'}`}>
            {checked && <Check className="h-3 w-3 stroke-[3]" />}
          </span>
          <span>Read all of it</span>
        </button>
        <button type="button" onClick={() => onFail('Read Clause 23 first!', 8)} className="ink-btn min-h-[44px] rounded-xl bg-[#111318] px-5 text-sm font-bold text-white">
          Accept
        </button>
      </div>
    </div>
  );
}

/* 7. Hold Still */
export function Stage07HoldStill({ onPass, onFail }: StageProps) {
  const [holding, setHolding] = useState(false);
  const [elapsed, setElapsed] = useState(0);
  const startRef = useRef<number | null>(null);
  const doneRef = useRef(false);

  useEffect(() => {
    if (!holding) return;
    let rafId = 0;
    const step = (now: number) => {
      if (startRef.current === null) startRef.current = now;
      const secs = (now - startRef.current) / 1000;
      if (secs >= 3) {
        setElapsed(3);
        setHolding(false);
        if (!doneRef.current) { doneRef.current = true; onPass('Unshakeable nerves!'); }
        return;
      }
      setElapsed(secs);
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [holding, onPass]);

  const down = (e: ReactPointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture?.(e.pointerId);
    doneRef.current = false;
    startRef.current = performance.now();
    soundEngine.playClick();
    setElapsed(0);
    setHolding(true);
  };
  const up = () => {
    if (doneRef.current || !holding) return;
    const at = elapsed;
    setHolding(false);
    setElapsed(0);
    startRef.current = null;
    if (at > 0.2) onFail(`Let go at ${at.toFixed(1)}s. Hold all 3.0s!`, 7);
  };

  const pct = Math.min(100, (elapsed / 3) * 100);
  return (
    <div className="relative flex flex-col items-center gap-5 py-2 text-center">
      <p className="font-display text-xl font-extrabold">Hold for <span className="font-mono text-[#1D4ED8] tabular-nums">3.0s</span> straight.</p>
      <div className="w-full max-w-md space-y-1.5">
        <div className="h-5 overflow-hidden rounded-full border-2 border-[#111318] bg-[#E2E8F0]">
          <div className="h-full origin-left bg-[#16A34A]" style={{ transform: `scaleX(${pct / 100})` }} />
        </div>
        <div className="font-mono text-sm font-bold tabular-nums">{elapsed.toFixed(1)}s / 3.0s</div>
      </div>
      <div className="relative flex h-28 w-full items-center justify-center">
        {holding && elapsed >= 1.0 && elapsed < 2.1 && (
          <div className="pointer-events-none absolute -top-3 left-1 z-20 flex items-center gap-1.5 rounded-lg border-2 border-[#111318] bg-[#FEF3C7] px-2.5 py-1.5 text-xs font-bold shadow-[2px_2px_0px_#111318]">
            <AlertTriangle className="h-3.5 w-3.5 text-[#D97706]" />
            <span>Stove still on?</span>
          </div>
        )}
        {holding && elapsed >= 1.85 && elapsed < 2.75 && (
          <div className="pointer-events-none absolute -top-3 right-1 z-20 rounded-lg border-2 border-[#111318] bg-[#A3E635] px-2.5 py-1.5 text-xs font-extrabold shadow-[2px_2px_0px_#111318]">
            DONE! Let go!
          </div>
        )}
        <button
          type="button"
          onPointerDown={down}
          onPointerUp={up}
          onPointerCancel={up}
          className={`ink-btn flex h-24 w-56 touch-none select-none items-center justify-center gap-2 rounded-2xl font-display text-2xl font-extrabold ${holding ? 'translate-x-1 bg-[#1D4ED8] text-white' : 'bg-white text-[#111318]'}`}
        >
          <Hand className="h-6 w-6" />
          <span>{holding ? 'HOLDING' : 'HOLD ME'}</span>
        </button>
      </div>
    </div>
  );
}

/* 8. Odd One Out */
export function Stage08OddOneOut({ onPass, onFail }: StageProps) {
  const oddIndex = useMemo(() => Math.floor(Math.random() * 16), []);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Spot the suspicious face.</p>
      <div className="grid w-full max-w-xs grid-cols-4 gap-2">
        {Array.from({ length: 16 }).map((_, idx) => {
          const isOdd = idx === oddIndex;
          const off = isOdd ? -3.5 : 3.5;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => (isOdd ? onPass('Side-eye caught!') : onFail('That one looks right.', 7))}
              className="ink-btn flex aspect-square items-center justify-center rounded-xl bg-white p-1"
            >
              <svg viewBox="0 0 60 60" className="h-full w-full" aria-hidden="true">
                <circle cx="30" cy="30" r="24" fill={isOdd ? '#FEF9C3' : '#F8FAFC'} stroke="#111318" strokeWidth="3" />
                <circle cx="21" cy="24" r="6" fill="#FFF" stroke="#111318" strokeWidth="2.5" />
                <circle cx="39" cy="24" r="6" fill="#FFF" stroke="#111318" strokeWidth="2.5" />
                <circle cx={21 + off} cy="24" r="2.6" fill="#111318" />
                <circle cx={39 + off} cy="24" r="2.6" fill="#111318" />
                <line x1="21" y1="40" x2="39" y2="40" stroke="#111318" strokeWidth="3" strokeLinecap="round" />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 9. Cursed Keyboard */
export function Stage09CursedKeyboard({ onPass, onFail }: StageProps) {
  const [text, setText] = useState('');
  const add = (c: string) => {
    soundEngine.playClick();
    setText((p) => (p.length >= 6 ? p : c + p));
  };
  return (
    <div className="flex flex-col items-center gap-4 py-2 text-center">
      <p className="font-display text-xl font-extrabold">Make the box read <span className="font-mono text-[#1D4ED8]">BLUE</span>.</p>
      <div className="flex h-16 w-full max-w-xs items-center justify-center rounded-xl border-2 border-[#111318] bg-[#F8FAFC] font-mono text-3xl font-bold tracking-[0.26em]">
        {text || <span className="text-xs font-normal tracking-normal text-slate-400">tap letters</span>}
      </div>
      <div className="flex flex-wrap justify-center gap-2">
        {['B', 'L', 'U', 'E', 'R', 'O'].map((k) => (
          <button key={k} type="button" onClick={() => add(k)} className="ink-btn h-12 w-12 rounded-xl bg-white font-mono text-lg font-bold">
            {k}
          </button>
        ))}
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={() => setText('')} className="ink-btn min-h-[44px] rounded-xl bg-white px-4 text-sm font-bold">Clear</button>
        <button type="button" onClick={() => (text === 'BLUE' ? onPass('Backwards brain unlocked!') : onFail(`Box says "${text}". Try E-U-L-B.`, 7))} className="ink-btn min-h-[44px] rounded-xl bg-[#1D4ED8] px-6 font-display text-base font-extrabold text-white">
          Submit
        </button>
      </div>
    </div>
  );
}

/* 10. The Red Button */
const BAIT = ['Do NOT press it.', 'Seriously wait.', 'Nothing funny happens.', 'Why is it shaking?', 'Hands off!', 'Hold on...', 'HOLD!'];
export function Stage10RedButton({ onPass, onFail }: StageProps) {
  const [left, setLeft] = useState(7);
  const doneRef = useRef(false);

  useEffect(() => {
    if (left <= 0) {
      if (!doneRef.current) { doneRef.current = true; onPass('Self-control achieved.'); }
      return;
    }
    const id = window.setTimeout(() => { soundEngine.playTick(left <= 3); setLeft((s) => s - 1); }, 1000);
    return () => window.clearTimeout(id);
  }, [left, onPass]);

  return (
    <div className="flex flex-col items-center gap-5 py-2 text-center">
      <p className="font-display text-xl font-extrabold">{BAIT[Math.min(6, 7 - left)]}</p>
      <button
        type="button"
        onClick={() => { soundEngine.playVineBoom(); setLeft(7); onFail('You really pressed it. Reset!', 10); }}
        style={{ transform: `scale(${1 + (7 - left) * 0.03})` }}
        className={`ink-btn flex h-36 w-36 flex-col items-center justify-center rounded-full bg-[#DC2626] font-display text-lg font-extrabold text-white ${left <= 3 ? 'animate-wiggle' : ''}`}
      >
        <span>DO NOT</span>
        <span>PRESS</span>
      </button>
      <div className="font-mono text-2xl font-bold tabular-nums">00:0{left}</div>
    </div>
  );
}

/* 11. Gravity Volume */
export function Stage11GravityVolume({ onPass, onFail }: StageProps) {
  const [val, setVal] = useState(18);
  const draggingRef = useRef(false);
  const valRef = useRef(18);

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!draggingRef.current && valRef.current > 0) {
        valRef.current = Math.max(0, valRef.current - 26 * dt);
        setVal(Math.round(valRef.current));
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 py-2 text-center">
      <p className="font-display text-xl font-extrabold">Lock volume near <span className="font-mono text-[#1D4ED8]">50%</span>.</p>
      <div className="w-full max-w-sm rounded-xl border-2 border-[#111318] bg-[#F1F5F9] px-4 py-4 shadow-[3px_3px_0px_#111318]" style={{ transform: 'rotate(7deg)' }}>
        <input
          type="range"
          min={0}
          max={100}
          value={val}
          aria-label="Gravity slider"
          onPointerDown={() => { draggingRef.current = true; }}
          onPointerUp={() => { draggingRef.current = false; }}
          onPointerCancel={() => { draggingRef.current = false; }}
          onChange={(e) => { const n = Number(e.target.value); valRef.current = n; setVal(n); }}
          className="h-4 w-full accent-[#1D4ED8]"
        />
      </div>
      <div className="flex items-center gap-4">
        <span className="rounded-lg border-2 border-[#111318] bg-white px-4 py-2 font-mono text-xl font-bold tabular-nums">{val}%</span>
        <button
          type="button"
          onClick={() => {
            const c = Math.round(valRef.current);
            if (c >= 44 && c <= 56) onPass(`Locked at ${c}%!`);
            else onFail(`Locked at ${c}%. Aim for 44–56%.`, 6);
          }}
          className="ink-btn min-h-[48px] rounded-xl bg-[#A3E635] px-6 font-display text-lg font-extrabold"
        >
          Lock
        </button>
      </div>
    </div>
  );
}

/* 12. Shuffling Code */
function shuffleDigits(arr: number[]): number[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function Stage12ShufflingCode({ onPass, onFail }: StageProps) {
  const target = useMemo(() => Array.from({ length: 6 }, () => Math.floor(Math.random() * 10)).join(''), []);
  const [phase, setPhase] = useState<'SHOW' | 'ENTER'>('SHOW');
  const [entered, setEntered] = useState('');
  const [keypad, setKeypad] = useState([1, 2, 3, 4, 5, 6, 7, 8, 9, 0]);
  const [flash, setFlash] = useState(0);

  useEffect(() => {
    setPhase('SHOW');
    const id = window.setTimeout(() => setPhase('ENTER'), 2400);
    return () => window.clearTimeout(id);
  }, [flash]);

  const press = (d: number) => {
    soundEngine.playClick();
    const next = entered + String(d);
    setEntered(next);
    setKeypad((p) => shuffleDigits(p));
    if (next.length === 6) {
      if (next === target) onPass('Code cracked!');
      else { setEntered(''); setFlash((k) => k + 1); onFail(`Wrong code (${next}). Peek again!`, 7); }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">{phase === 'SHOW' ? 'Memorize this 6-digit code!' : 'Tap the code (keypad shuffles).'}</p>
      {phase === 'SHOW' ? (
        <div className="flex h-20 w-full max-w-xs items-center justify-center rounded-xl border-2 border-[#111318] bg-[#FEF3C7] font-mono text-3xl font-bold tracking-[0.26em] tabular-nums">
          {target}
        </div>
      ) : (
        <>
          <div className="flex h-12 w-full max-w-xs items-center justify-center gap-2 rounded-xl border-2 border-[#111318] bg-[#F8FAFC] font-mono text-xl font-bold tracking-[0.2em]">
            {Array.from({ length: 6 }).map((_, i) => <span key={i}>{entered[i] ?? '•'}</span>)}
          </div>
          <div className="grid w-full max-w-xs grid-cols-5 gap-2">
            {keypad.map((d) => (
              <button key={d} type="button" onClick={() => press(d)} className="ink-btn h-12 rounded-xl bg-white font-mono text-lg font-bold tabular-nums">{d}</button>
            ))}
          </div>
          <button type="button" onClick={() => { setEntered(''); setFlash((k) => k + 1); }} className="text-xs font-bold text-slate-600 underline">Peek again</button>
        </>
      )}
    </div>
  );
}

/* 13. Quick Math */
export function Stage13QuickMath({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-4xl font-extrabold">9 + 10 = ?</p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        <button type="button" onClick={() => onFail('Mathematically right, culturally wrong.', 7)} className="ink-btn h-16 rounded-2xl bg-white font-mono text-2xl font-bold">19</button>
        <button type="button" onClick={() => onPass('21 forever.')} className="ink-btn h-16 rounded-2xl bg-white font-mono text-2xl font-bold">21</button>
        <button type="button" onClick={() => onFail('Found the JS dev.', 7)} className="ink-btn h-16 rounded-2xl bg-white font-mono text-2xl font-bold">910</button>
        <button type="button" onClick={() => onFail('Vibes are not math.', 6)} className="ink-btn h-16 rounded-2xl bg-white font-display text-2xl font-bold">yes</button>
      </div>
    </div>
  );
}

/* 14. Fake Graduation (Mid-boss unlocking World 2!) */
const FAKE_POPUPS = ['Deleting browser history...', 'Downloading extra RAM...', 'Checking who asked...'];
export function Stage14FakeGraduation({ onPass, onToast }: StageProps) {
  const [phase, setPhase] = useState<'START' | 'POPUPS' | 'KEY' | 'READY'>('START');
  const [closed, setClosed] = useState<number[]>([]);
  const [warned, setWarned] = useState<number[]>([]);

  const closePopup = (idx: number) => {
    if (!warned.includes(idx)) { soundEngine.playBoing(); setWarned((p) => [...p, idx]); return; }
    soundEngine.playPop(540);
    const next = [...closed, idx];
    setClosed(next);
    if (next.length === 3) setPhase('KEY');
  };

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">
        {phase === 'START' && 'Finish Level 14 to graduate! (jk)'}
        {phase === 'POPUPS' && 'Haha you thought! Dismiss all 3 popups.'}
        {phase === 'KEY' && 'Grab the key to enter World 2.'}
        {phase === 'READY' && '53 more levels remain. Enter World 2!'}
      </p>
      {phase === 'START' && (
        <button type="button" onClick={() => { soundEngine.playVineBoom(); onToast('Psyche! Welcome to the real game.', 'warn'); setPhase('POPUPS'); }} className="ink-btn min-h-[54px] rounded-2xl bg-[#1D4ED8] px-8 font-display text-xl font-extrabold text-white">
          Finish Game
        </button>
      )}
      {phase === 'POPUPS' && (
        <div className="grid w-full max-w-md gap-2.5">
          {FAKE_POPUPS.map((t, i) => !closed.includes(i) && (
            <div key={i} className="flex items-center justify-between gap-2 rounded-xl border-2 border-[#111318] bg-[#FEF2F2] px-3.5 py-2.5 text-left text-xs font-bold shadow-[3px_3px_0px_#111318]">
              <span className="flex items-center gap-2"><AlertCircle className="h-4 w-4 shrink-0 text-[#DC2626]" />{t}</span>
              <button type="button" onClick={() => closePopup(i)} className={`ink-btn min-h-[36px] shrink-0 rounded-lg px-2.5 text-xs font-bold ${warned.includes(i) ? 'bg-[#A3E635]' : 'bg-white'}`}>
                {warned.includes(i) ? 'Close FR' : <span className="flex items-center gap-0.5"><X className="h-3.5 w-3.5" />Close</span>}
              </button>
            </div>
          ))}
        </div>
      )}
      {phase === 'KEY' && (
        <button type="button" onClick={() => { soundEngine.playPass(); setPhase('READY'); }} className="ink-btn animate-wiggle flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#F59E0B] px-7 font-display text-lg font-extrabold">
          <KeyRound className="h-5 w-5" />Grab World 2 Key
        </button>
      )}
      {phase === 'READY' && (
        <button type="button" onClick={() => onPass('World 1 cleared! 53 traps left.')} className="ink-btn min-h-[54px] rounded-2xl bg-[#A3E635] px-8 font-display text-xl font-extrabold">
          Enter World 2
        </button>
      )}
    </div>
  );
}
