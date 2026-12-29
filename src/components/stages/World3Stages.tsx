import { useEffect, useMemo, useState } from 'react';
import { KeyRound } from 'lucide-react';
import { soundEngine } from '../../lib/audio';
import type { StageProps } from '../../lib/types';

/* 29. Three Liars */
export function Stage29ThreeLiars({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Only one tells the truth. Who?</p>
      <div className="grid w-full max-w-md gap-3">
        <button type="button" onClick={() => onFail('If A is right, C is wrong too—contradiction!', 8)} className="ink-btn rounded-xl bg-white p-3.5 text-left text-sm font-bold">
          A: &ldquo;B is lying.&rdquo;
        </button>
        <button type="button" onClick={() => onPass('Clean deduction! Only B fits.')} className="ink-btn rounded-xl bg-white p-3.5 text-left text-sm font-bold">
          B: &ldquo;C is lying.&rdquo;
        </button>
        <button type="button" onClick={() => onFail('If C tells the truth, A and B both conflict.', 8)} className="ink-btn rounded-xl bg-white p-3.5 text-left text-sm font-bold">
          C: &ldquo;I am the honest one.&rdquo;
        </button>
      </div>
    </div>
  );
}

/* 30. Sequence Distraction */
export function Stage30SequenceDistraction({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-mono text-2xl font-bold tracking-widest text-[#1D4ED8]">2, 4, 8, 16, ?</p>
      <p className="font-display text-xl font-extrabold">What is the FIRST number above?</p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {[32, 2, 64, 16].map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => (n === 2 ? onPass('Read the actual prompt!') : onFail('You solved the pattern, not the question.', 8))}
            className="ink-btn h-16 rounded-xl bg-white font-mono text-2xl font-bold"
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 31. Memory Flip Deck */
const PAIR_GLYPHS = ['A', 'A', 'B', 'B', 'C', 'C', 'D', 'D'];
export function Stage31MemoryFlip({ onPass, onFail }: StageProps) {
  const deck = useMemo(() => [...PAIR_GLYPHS].sort(() => Math.random() - 0.5), []);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);

  const flip = (idx: number) => {
    if (open.includes(idx) || matched.includes(idx) || open.length === 2) return;
    soundEngine.playClick();
    const next = [...open, idx];
    setOpen(next);
    if (next.length === 2) {
      if (deck[next[0]] === deck[next[1]]) {
        soundEngine.playPop(600);
        const nm = [...matched, next[0], next[1]];
        setMatched(nm);
        setOpen([]);
        if (nm.length === deck.length) onPass('Memory locked in!');
      } else {
        window.setTimeout(() => { setOpen([]); onFail('Not a match!', 5); }, 550);
      }
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Match all 4 pairs.</p>
      <div className="grid w-full max-w-xs grid-cols-4 gap-2.5">
        {deck.map((g, idx) => {
          const show = open.includes(idx) || matched.includes(idx);
          return (
            <button key={idx} type="button" onClick={() => flip(idx)} className={`ink-btn flex aspect-square items-center justify-center rounded-xl font-display text-2xl font-extrabold ${matched.includes(idx) ? 'bg-[#A3E635]' : show ? 'bg-[#E0E7FF]' : 'bg-[#1D4ED8] text-white'}`}>
              {show ? g : '?'}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 32. Roman Trap */
export function Stage32RomanTrap({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Pick the Roman numeral equal to 10.</p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {[
          { lbl: 'IX', ok: false, rot: '0deg' },
          { lbl: 'XI', ok: false, rot: '0deg' },
          { lbl: 'X', ok: true, rot: '-18deg' },
          { lbl: 'VX', ok: false, rot: '0deg' },
        ].map((item) => (
          <button
            key={item.lbl}
            type="button"
            onClick={() => (item.ok ? onPass('X marks the spot!') : onFail(`${item.lbl} is not 10.`, 7))}
            className="ink-btn h-20 rounded-xl bg-white font-display text-3xl font-extrabold"
          >
            <span className="inline-block" style={{ transform: `rotate(${item.rot})` }}>{item.lbl}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

/* 33. Border Stroop */
export function Stage33BorderStroop({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Tap the card with a <span className="text-[#1D4ED8]">BLUE</span> border.</p>
      <div className="grid w-full max-w-md grid-cols-2 gap-3.5">
        <button type="button" onClick={() => onFail('That border is RED!', 8)} className="h-20 rounded-2xl border-[6px] border-[#DC2626] bg-[#DBEAFE] font-display text-xl font-extrabold text-[#1D4ED8]">BLUE</button>
        <button type="button" onClick={() => onPass('Ignored the word AND fill!')} className="h-20 rounded-2xl border-[6px] border-[#1D4ED8] bg-[#FEE2E2] font-display text-xl font-extrabold text-[#DC2626]">RED</button>
        <button type="button" onClick={() => onFail('That border is GREEN!', 8)} className="h-20 rounded-2xl border-[6px] border-[#16A34A] bg-white font-display text-xl font-extrabold text-[#1D4ED8]">BLUE</button>
        <button type="button" onClick={() => onFail('That border is AMBER!', 8)} className="h-20 rounded-2xl border-[6px] border-[#F59E0B] bg-[#DCFCE7] font-display text-xl font-extrabold text-[#16A34A]">GREEN</button>
      </div>
    </div>
  );
}

/* 34. Alphabetical Ambush */
const ALPHA = ['Apricot', 'Ant', 'Avocado', 'Apple'];
const ALPHA_SORTED = ['Ant', 'Apple', 'Apricot', 'Avocado'];
export function Stage34Alphabetical({ onPass, onFail }: StageProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const choose = (w: string) => {
    if (picked.includes(w)) return;
    if (ALPHA_SORTED[picked.length] !== w) {
      setPicked([]);
      onFail('Wrong alphabetical order! Reset.', 7);
      return;
    }
    soundEngine.playPop(420 + picked.length * 90);
    const next = [...picked, w];
    setPicked(next);
    if (next.length === 4) onPass('Dictionary certified!');
  };
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Tap in alphabetical order.</p>
      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        {ALPHA.map((w) => (
          <button key={w} type="button" onClick={() => choose(w)} className={`ink-btn h-16 rounded-xl font-display text-lg font-bold ${picked.includes(w) ? 'bg-[#A3E635]' : 'bg-white'}`}>{w}</button>
        ))}
      </div>
    </div>
  );
}

/* 35. Clock Angle */
export function Stage35ClockAngle({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Angle between hands at 3:00?</p>
      <svg viewBox="0 0 120 120" className="h-28 w-28" aria-hidden="true">
        <circle cx="60" cy="60" r="52" fill="#FFF" stroke="#111318" strokeWidth="4" />
        <line x1="60" y1="60" x2="60" y2="20" stroke="#111318" strokeWidth="4" strokeLinecap="round" />
        <line x1="60" y1="60" x2="94" y2="60" stroke="#1D4ED8" strokeWidth="5" strokeLinecap="round" />
        <circle cx="60" cy="60" r="4" fill="#111318" />
      </svg>
      <div className="grid w-full max-w-sm grid-cols-4 gap-2">
        {['45°', '60°', '90°', '120°'].map((a) => (
          <button key={a} type="button" onClick={() => (a === '90°' ? onPass('Right angle nailed!') : onFail(`Not ${a}. Quarter turn!`, 7))} className="ink-btn min-h-[48px] rounded-xl bg-white font-mono text-base font-bold">{a}</button>
        ))}
      </div>
    </div>
  );
}

/* 36. Mirror Word */
export function Stage36MirrorWord({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Read this mirrored word backwards:</p>
      <div className="rounded-xl border-2 border-[#111318] bg-[#FEF9C3] px-8 py-4 font-display text-4xl font-extrabold tracking-widest" style={{ transform: 'scaleX(-1)' }}>
        LIVE
      </div>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {['EVIL', 'LIVE', 'VILE', 'LOVE'].map((w) => (
          <button key={w} type="button" onClick={() => (w === 'LIVE' ? onPass('Mirror vision unlocked!') : onFail('Flip horizontally, not in reverse order!', 7))} className="ink-btn h-14 rounded-xl bg-white font-display text-lg font-extrabold">{w}</button>
        ))}
      </div>
    </div>
  );
}

/* 37. Shuffling Answer */
export function Stage37ShufflingAnswer({ onPass, onFail }: StageProps) {
  const [order, setOrder] = useState([5, 7, 9, 4]);
  useEffect(() => {
    const id = window.setInterval(() => {
      setOrder((prev) => [...prev].sort(() => Math.random() - 0.5));
    }, 1400);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-2xl font-extrabold">10 − 3 = ?</p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {order.map((n) => (
          <button key={n} type="button" onClick={() => (n === 7 ? onPass('Caught 7 mid-shuffle!') : onFail(`Tapped ${n}! Watch the shuffle.`, 6))} className="ink-btn h-16 rounded-xl bg-white font-mono text-2xl font-bold">{n}</button>
        ))}
      </div>
    </div>
  );
}

/* 38. Secret Door */
export function Stage38SecretDoor({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="flex flex-wrap items-center justify-center gap-2 font-display text-xl font-extrabold">
        <span>Unlock the real exit</span>
        <button type="button" onClick={() => onPass('Found the hidden key!')} aria-label="Hidden key" className="inline-flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#111318] bg-[#F59E0B] text-[#111318]">
          <KeyRound className="h-5 w-5" />
        </button>
      </p>
      <div className="grid w-full max-w-md grid-cols-2 gap-3">
        {['Door 1: Bees', 'Door 2: Taxes', 'Door 3: Lag', 'Door 4: Homework'].map((d) => (
          <button key={d} type="button" onClick={() => onFail(`Opened ${d}. All doors are traps!`, 8)} className="ink-btn h-20 rounded-xl bg-[#92400E] px-3 font-display text-sm font-bold text-white">{d}</button>
        ))}
      </div>
    </div>
  );
}

/* 39. Calendar Lie */
export function Stage39CalendarLie({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-2xl font-extrabold">How many months have 28 days?</p>
      <div className="grid w-full max-w-sm grid-cols-4 gap-2.5">
        {[1, 2, 11, 12].map((n) => (
          <button key={n} type="button" onClick={() => (n === 12 ? onPass('Every single month has 28 days!') : onFail('Wait—does March not have a 28th?', 8))} className="ink-btn h-16 rounded-xl bg-white font-mono text-2xl font-bold">{n}</button>
        ))}
      </div>
    </div>
  );
}

/* 40. Knight Jump (4x4 board, Knight at (0,0), Crown at (2,1)) */
export function Stage40KnightJump({ onPass, onFail }: StageProps) {
  const star = 1 * 4 + 2; // row 1 col 2
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Tap the valid Knight L-move square to reach the Star.</p>
      <div className="grid w-full max-w-[260px] grid-cols-4 gap-1.5 rounded-xl border-2 border-[#111318] bg-[#111318] p-1.5">
        {Array.from({ length: 16 }).map((_, idx) => {
          const r = Math.floor(idx / 4);
          const c = idx % 4;
          const dark = (r + c) % 2 === 1;
          const isKnight = idx === 0;
          const isStar = idx === star;
          return (
            <button
              key={idx}
              type="button"
              onClick={() => (isStar ? onPass('Checkmate energy!') : onFail('Knights move 2 over, 1 down!', 7))}
              className={`flex aspect-square items-center justify-center rounded-md font-display text-lg font-extrabold ${dark ? 'bg-[#CBD5E1]' : 'bg-white'} ${isStar ? 'text-[#D97706]' : ''}`}
            >
              {isKnight ? 'N' : isStar ? '★' : ''}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/* 41. Color Mixer */
export function Stage41ColorMixer({ onPass, onFail }: StageProps) {
  const [picked, setPicked] = useState<string[]>([]);
  const toggle = (c: string) => {
    soundEngine.playClick();
    const next = picked.includes(c) ? picked.filter((x) => x !== c) : [...picked, c];
    if (next.length === 2) {
      if (next.includes('Red') && next.includes('Blue')) onPass('Red + Blue = Purple!');
      else { setPicked([]); onFail(`${next[0]} + ${next[1]} is not Purple!`, 7); }
    } else setPicked(next);
  };
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Pick 2 colors that mix into <span className="text-[#7E22CE]">PURPLE</span>.</p>
      <div className="grid w-full max-w-sm grid-cols-2 gap-3">
        {[
          { name: 'Red', cls: 'bg-[#DC2626] text-white' },
          { name: 'Yellow', cls: 'bg-[#FACC15] text-[#111318]' },
          { name: 'Blue', cls: 'bg-[#1D4ED8] text-white' },
          { name: 'Green', cls: 'bg-[#16A34A] text-white' },
        ].map((c) => (
          <button key={c.name} type="button" onClick={() => toggle(c.name)} className={`ink-btn h-16 rounded-xl font-display text-lg font-extrabold ${c.cls} ${picked.includes(c.name) ? 'ring-4 ring-[#111318]' : ''}`}>
            {c.name}
          </button>
        ))}
      </div>
    </div>
  );
}

/* 42. Silent Rhythm */
const PATTERN = [0, 2, 1, 3];
export function Stage42SilentRhythm({ onPass, onFail }: StageProps) {
  const [active, setActive] = useState<number | null>(null);
  const [input, setInput] = useState<number[]>([]);
  const [showing, setShowing] = useState(true);
  const [round, setRound] = useState(0);

  useEffect(() => {
    setShowing(true);
    const timers: number[] = [];
    PATTERN.forEach((pad, idx) => {
      timers.push(window.setTimeout(() => setActive(pad), 400 + idx * 520));
      timers.push(window.setTimeout(() => setActive(null), 700 + idx * 520));
    });
    timers.push(window.setTimeout(() => setShowing(false), 400 + PATTERN.length * 520 + 100));
    return () => timers.forEach((t) => window.clearTimeout(t));
  }, [round]);

  const tap = (pad: number) => {
    if (showing) return;
    soundEngine.playPop(360 + pad * 90);
    if (PATTERN[input.length] !== pad) {
      setInput([]);
      setRound((r) => r + 1);
      onFail('Wrong rhythm! Watching again.', 6);
      return;
    }
    const next = [...input, pad];
    setInput(next);
    if (next.length === PATTERN.length) onPass('Rhythm locked in!');
  };

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">{showing ? 'Watch the 4-pad pattern...' : 'Repeat the pattern!'}</p>
      <div className="grid w-full max-w-xs grid-cols-2 gap-3">
        {['A', 'B', 'C', 'D'].map((lbl, idx) => (
          <button key={lbl} type="button" onClick={() => tap(idx)} className={`ink-btn h-24 rounded-2xl font-display text-3xl font-extrabold ${active === idx ? 'bg-[#A3E635]' : 'bg-white'}`}>
            {lbl}
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">Progress: {input.length}/4</p>
    </div>
  );
}
