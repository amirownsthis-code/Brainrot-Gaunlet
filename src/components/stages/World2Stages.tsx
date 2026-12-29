import { useEffect, useRef, useState } from 'react';
import { BatteryCharging, Crosshair, Flame, Lock, Sparkles, Zap } from 'lucide-react';
import { soundEngine } from '../../lib/audio';
import type { StageProps } from '../../lib/types';

/* 15. Shrinking Target */
export function Stage15ShrinkingTarget({ onPass }: StageProps) {
  const [hits, setHits] = useState(0);
  const [spot, setSpot] = useState({ x: 50, y: 50 });
  const size = Math.max(40, 74 - hits * 7);

  const hit = () => {
    soundEngine.playPop(420 + hits * 80);
    const next = hits + 1;
    if (next >= 5) {
      onPass('Clean mobile aim!');
      return;
    }
    setHits(next);
    setSpot({ x: 18 + Math.random() * 64, y: 20 + Math.random() * 60 });
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="font-display text-xl font-extrabold">Tap 5 shrinking targets.</p>
      <div className="relative h-60 w-full overflow-hidden rounded-2xl border-2 border-[#111318] bg-[#F1F5F9]">
        <button
          type="button"
          onClick={hit}
          aria-label="Target"
          style={{ left: `${spot.x}%`, top: `${spot.y}%`, width: `${size}px`, height: `${size}px`, transform: 'translate(-50%, -50%)' }}
          className="ink-btn absolute flex items-center justify-center rounded-full bg-[#DC2626] text-white"
        >
          <Crosshair className="h-5 w-5" />
        </button>
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">Hits: {hits}/5</p>
    </div>
  );
}

/* 16. Reaction Fakeout */
export function Stage16ReactionFakeout({ onPass, onFail }: StageProps) {
  const [color, setColor] = useState<'wait' | 'yellow' | 'blue' | 'green'>('wait');
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const seq = () => {
      setColor('wait');
      const delay1 = 800 + Math.random() * 600;
      timerRef.current = window.setTimeout(() => {
        setColor(Math.random() < 0.5 ? 'yellow' : 'blue');
        timerRef.current = window.setTimeout(() => {
          setColor('green');
          soundEngine.playPop(700);
          timerRef.current = window.setTimeout(seq, 1100);
        }, 700 + Math.random() * 600);
      }, delay1);
    };
    seq();
    return () => { if (timerRef.current) window.clearTimeout(timerRef.current); };
  }, []);

  const tap = () => {
    if (color === 'green') {
      if (timerRef.current) window.clearTimeout(timerRef.current);
      onPass('Lightning thumbs!');
    } else {
      onFail(color === 'wait' ? 'Too early! Wait for GREEN.' : `Baited by ${color.toUpperCase()}! Only tap GREEN.`, 8);
    }
  };

  const bg =
    color === 'green' ? 'bg-[#16A34A] text-white' :
    color === 'yellow' ? 'bg-[#F59E0B] text-[#111318]' :
    color === 'blue' ? 'bg-[#1D4ED8] text-white' : 'bg-[#E2E8F0] text-[#111318]';

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Tap ONLY when the box turns GREEN.</p>
      <button type="button" onClick={tap} className={`ink-btn flex h-44 w-full max-w-sm items-center justify-center rounded-2xl font-display text-3xl font-extrabold ${bg}`}>
        {color === 'green' ? 'TAP NOW!' : color === 'wait' ? 'WAIT...' : 'NOT YET!'}
      </button>
    </div>
  );
}

/* 17. Inverted Slider */
export function Stage17InvertedSlider({ onPass, onFail }: StageProps) {
  const [raw, setRaw] = useState(50);
  const shown = 100 - raw;
  return (
    <div className="flex flex-col items-center gap-5 py-2 text-center">
      <p className="font-display text-xl font-extrabold">Set the readout to <span className="font-mono text-[#1D4ED8]">75%</span>.</p>
      <div className="w-full max-w-sm space-y-3 rounded-2xl border-2 border-[#111318] bg-white p-5">
        <div className="font-mono text-4xl font-bold tabular-nums">{shown}%</div>
        <input type="range" min={0} max={100} value={raw} onChange={(e) => setRaw(Number(e.target.value))} className="h-4 w-full accent-[#1D4ED8]" aria-label="Inverted slider" />
      </div>
      <button
        type="button"
        onClick={() => (Math.abs(shown - 75) <= 2 ? onPass(`Dialed to ${shown}%!`) : onFail(`Reads ${shown}%. Drag the opposite way!`, 6))}
        className="ink-btn min-h-[48px] rounded-xl bg-[#A3E635] px-8 font-display text-lg font-extrabold"
      >
        Confirm
      </button>
    </div>
  );
}

/* 18. Mosquito Slap */
export function Stage18MosquitoSlap({ onPass, onFail }: StageProps) {
  const [hits, setHits] = useState(0);
  const [bug, setBug] = useState({ x: 30, y: 35 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setBug({ x: 18 + Math.random() * 64, y: 20 + Math.random() * 60 });
    }, 900);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4">
      <p className="font-display text-xl font-extrabold">Slap the bug 3×. Ignore the lamp.</p>
      <div className="relative h-56 w-full overflow-hidden rounded-2xl border-2 border-[#111318] bg-[#0F172A]">
        <button
          type="button"
          onClick={() => onFail('That is the glowing lamp, not the bug.', 7)}
          style={{ left: '50%', top: '16%', transform: 'translate(-50%, -50%)' }}
          className="absolute flex h-12 w-12 items-center justify-center rounded-full border-2 border-[#F59E0B] bg-[#FEF3C7] text-[#B45309]"
          aria-label="Lamp decoy"
        >
          <Sparkles className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => {
            soundEngine.playPop(300);
            const next = hits + 1;
            if (next >= 3) onPass('Bzzzz silenced!');
            else setHits(next);
          }}
          style={{ left: `${bug.x}%`, top: `${bug.y}%`, transform: 'translate(-50%, -50%)' }}
          className="ink-btn absolute flex h-12 w-12 items-center justify-center rounded-full bg-[#DC2626] font-mono text-xs font-bold text-white transition-[left,top] duration-300"
        >
          BZZ
        </button>
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">Slaps: {hits}/3</p>
    </div>
  );
}

/* 19. Exactly Seven Taps */
export function Stage19SevenTaps({ onPass, onFail }: StageProps) {
  const [count, setCount] = useState(0);
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Tap <span className="font-mono text-[#1D4ED8]">7</span> times exactly, then Verify.</p>
      <button
        type="button"
        onClick={() => { soundEngine.playPop(320 + count * 35); setCount((c) => c + 1); }}
        className="ink-btn flex h-28 w-44 flex-col items-center justify-center rounded-2xl bg-[#1D4ED8] font-display text-white"
      >
        <span className="font-mono text-3xl font-bold tabular-nums">{count <= 4 ? count : '?'}</span>
        <span className="text-xs font-bold opacity-90">TAP ME</span>
      </button>
      <div className="flex gap-3">
        <button type="button" onClick={() => setCount(0)} className="ink-btn min-h-[44px] rounded-xl bg-white px-4 text-sm font-bold">Reset</button>
        <button
          type="button"
          onClick={() => {
            if (count === 7) onPass('Counted in your head like a pro!');
            else { setCount(0); onFail(`You tapped ${count} times, not 7. Counter reset!`, 7); }
          }}
          className="ink-btn min-h-[44px] rounded-xl bg-[#A3E635] px-6 font-display text-base font-extrabold"
        >
          Verify
        </button>
      </div>
    </div>
  );
}

/* 20. Corner Hit Myth */
export function Stage20CornerHit({ onPass, onFail }: StageProps) {
  const [pos, setPos] = useState({ x: 40, y: 40 });
  const velRef = useRef({ vx: 38, vy: 31 });
  const posRef = useRef({ x: 40, y: 40 });

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      let { x, y } = posRef.current;
      let { vx, vy } = velRef.current;
      x += vx * dt; y += vy * dt;
      if (x <= 10 || x >= 90) { vx = -vx; x = Math.max(10, Math.min(90, x)); }
      if (y <= 15 || y >= 85) { vy = -vy; y = Math.max(15, Math.min(85, y)); }
      posRef.current = { x, y };
      velRef.current = { vx, vy };
      setPos({ x, y });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const nearCorner = (pos.x < 28 || pos.x > 72) && (pos.y < 32 || pos.y > 68);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Tap when the box hits a gold corner zone.</p>
      <div className="relative h-48 w-full overflow-hidden rounded-2xl border-2 border-[#111318] bg-[#111318]">
        {['left-0 top-0', 'right-0 top-0', 'left-0 bottom-0', 'right-0 bottom-0'].map((c) => (
          <div key={c} className={`absolute ${c} h-14 w-14 border-2 border-dashed border-[#F59E0B]/60 bg-[#F59E0B]/15`} />
        ))}
        <div
          style={{ left: `${pos.x}%`, top: `${pos.y}%`, transform: 'translate(-50%, -50%)' }}
          className={`absolute rounded-lg border-2 border-white px-3 py-1.5 font-mono text-xs font-bold text-white ${nearCorner ? 'bg-[#F59E0B] text-[#111318]' : 'bg-[#1D4ED8]'}`}
        >
          DVD
        </div>
      </div>
      <button
        type="button"
        onClick={() => (nearCorner ? onPass('Legendary corner hit!') : onFail('Not in a corner zone yet!', 6))}
        className="ink-btn min-h-[48px] rounded-xl bg-[#A3E635] px-8 font-display text-lg font-extrabold"
      >
        Corner Hit!
      </button>
    </div>
  );
}

/* 21. Slippery Ice Lock */
export function Stage21IceLock({ onPass, onFail }: StageProps) {
  const [x, setX] = useState(10);
  const xRef = useRef(10);
  const dirRef = useRef(1);

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const step = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      xRef.current += dirRef.current * 88 * dt;
      if (xRef.current >= 94) { xRef.current = 94; dirRef.current = -1; }
      if (xRef.current <= 6) { xRef.current = 6; dirRef.current = 1; }
      setX(xRef.current);
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="flex flex-col items-center gap-6 py-2 text-center">
      <p className="font-display text-xl font-extrabold">Lock the sliding puck inside the green gate.</p>
      <div className="relative h-14 w-full max-w-md overflow-hidden rounded-xl border-2 border-[#111318] bg-[#E0F2FE]">
        <div className="absolute inset-y-0 left-[41%] w-[18%] border-x-2 border-[#16A34A] bg-[#A3E635]/50" />
        <div
          style={{ left: `${x}%`, transform: 'translate(-50%, -50%)' }}
          className="absolute top-1/2 h-9 w-9 rounded-full border-2 border-[#111318] bg-[#1D4ED8]"
        />
      </div>
      <button
        type="button"
        onClick={() => (xRef.current >= 41 && xRef.current <= 59 ? onPass('Silky smooth lock!') : onFail('Missed the green gate!', 6))}
        className="ink-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-[#A3E635] px-8 font-display text-lg font-extrabold"
      >
        <Lock className="h-4 w-4" />Lock
      </button>
    </div>
  );
}

/* 22. Battery Panic */
export function Stage22BatteryPanic({ onPass }: StageProps) {
  const [pct, setPct] = useState(18);
  const doneRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setPct((p) => (p >= 100 ? 100 : Math.max(0, p - 3)));
    }, 180);
    return () => window.clearInterval(id);
  }, []);

  const charge = () => {
    soundEngine.playPop(340 + pct * 3);
    setPct((p) => {
      const next = Math.min(100, p + 12);
      if (next >= 100 && !doneRef.current) {
        doneRef.current = true;
        window.setTimeout(() => onPass('100% charged before shutdown!'), 80);
      }
      return next;
    });
  };

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Spam Charge to hit <span className="font-mono text-[#16A34A]">100%</span>!</p>
      <div className="relative h-12 w-full max-w-sm overflow-hidden rounded-xl border-2 border-[#111318] bg-[#E2E8F0]">
        <div className={`h-full origin-left ${pct < 25 ? 'bg-[#DC2626]' : 'bg-[#16A34A]'}`} style={{ transform: `scaleX(${pct / 100})` }} />
        <span className="absolute inset-0 flex items-center justify-center font-mono text-lg font-bold tabular-nums">{pct}%</span>
      </div>
      <button type="button" onClick={charge} className="ink-btn flex min-h-[64px] items-center gap-2 rounded-2xl bg-[#F59E0B] px-10 font-display text-xl font-extrabold">
        <BatteryCharging className="h-6 w-6" />CHARGE
      </button>
    </div>
  );
}

/* 23. Seesaw Balance */
export function Stage23SeesawBalance({ onPass }: StageProps) {
  const [angle, setAngle] = useState(14);
  const [hold, setHold] = useState(0);
  const angleRef = useRef(14);
  const doneRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      const gust = (Math.random() - 0.5) * 8;
      angleRef.current = Math.max(-35, Math.min(35, angleRef.current + gust + (angleRef.current > 0 ? 1.5 : -1.5)));
      setAngle(Math.round(angleRef.current));
      if (Math.abs(angleRef.current) <= 14) {
        setHold((h) => {
          const next = Math.min(2, h + 0.12);
          if (next >= 2 && !doneRef.current) { doneRef.current = true; onPass('Zen balance achieved!'); }
          return next;
        });
      } else {
        setHold((h) => Math.max(0, h - 0.18));
      }
    }, 120);
    return () => window.clearInterval(id);
  }, [onPass]);

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Keep angle inside ±14° for 2.0s.</p>
      <div className="flex h-24 w-full max-w-sm items-center justify-center">
        <div
          className={`flex h-4 w-64 items-center justify-center rounded-full border-2 border-[#111318] transition-transform duration-100 ${Math.abs(angle) <= 14 ? 'bg-[#A3E635]' : 'bg-[#FCA5A5]'}`}
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <div className="h-8 w-8 rounded-full border-2 border-[#111318] bg-[#1D4ED8]" />
        </div>
      </div>
      <div className="font-mono text-sm font-bold tabular-nums">Angle: {angle}° · Hold: {hold.toFixed(1)}s / 2.0s</div>
      <div className="flex gap-4">
        <button type="button" onClick={() => { angleRef.current = Math.max(-35, angleRef.current - 9); soundEngine.playClick(); }} className="ink-btn min-h-[52px] w-28 rounded-xl bg-white font-display text-lg font-extrabold">Tilt L</button>
        <button type="button" onClick={() => { angleRef.current = Math.min(35, angleRef.current + 9); soundEngine.playClick(); }} className="ink-btn min-h-[52px] w-28 rounded-xl bg-white font-display text-lg font-extrabold">Tilt R</button>
      </div>
    </div>
  );
}

/* 24. Blinking Tile Hunt */
export function Stage24BlinkingTile({ onPass }: StageProps) {
  const [lit, setLit] = useState(4);
  const [score, setScore] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setLit((prev) => {
        let n = Math.floor(Math.random() * 9);
        if (n === prev) n = (n + 1) % 9;
        return n;
      });
    }, 850);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Catch 5 green tile flashes.</p>
      <div className="grid w-full max-w-[260px] grid-cols-3 gap-2.5">
        {Array.from({ length: 9 }).map((_, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => {
              if (idx === lit) {
                soundEngine.playPop(460 + score * 65);
                const next = score + 1;
                if (next >= 5) onPass('Fastest thumb alive!');
                else { setScore(next); setLit((idx + 2) % 9); }
              }
            }}
            className={`ink-btn aspect-square rounded-xl ${idx === lit ? 'bg-[#A3E635]' : 'bg-white'}`}
            aria-label={`Tile ${idx + 1}`}
          />
        ))}
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">Caught: {score}/5</p>
    </div>
  );
}

/* 25. Safe Dial Lock */
const SAFE_CODE = [3, 8, 5];
export function Stage25SafeDial({ onPass, onFail }: StageProps) {
  const [dial, setDial] = useState(0);
  const [step, setStep] = useState(0);

  const unlock = () => {
    if (dial === SAFE_CODE[step]) {
      soundEngine.playPop(520 + step * 120);
      if (step + 1 === SAFE_CODE.length) onPass('Safe cracked wide open!');
      else setStep((s) => s + 1);
    } else {
      setStep(0);
      onFail(`Need ${SAFE_CODE[step]}, not ${dial}. Back to step 1!`, 6);
    }
  };

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Combo: <span className="font-mono text-[#1D4ED8]">3 · 8 · 5</span></p>
      <div className="flex h-24 w-24 items-center justify-center rounded-full border-4 border-[#111318] bg-[#FEF3C7] font-mono text-4xl font-bold tabular-nums">
        {dial}
      </div>
      <div className="font-mono text-xs text-slate-600 tabular-nums">Target #{step + 1}: {SAFE_CODE[step]}</div>
      <div className="flex gap-3">
        <button type="button" onClick={() => { soundEngine.playClick(); setDial((d) => (d + 9) % 10); }} className="ink-btn min-h-[48px] w-16 rounded-xl bg-white font-mono text-xl font-bold">-1</button>
        <button type="button" onClick={unlock} className="ink-btn min-h-[48px] rounded-xl bg-[#A3E635] px-6 font-display text-base font-extrabold">Set</button>
        <button type="button" onClick={() => { soundEngine.playClick(); setDial((d) => (d + 1) % 10); }} className="ink-btn min-h-[48px] w-16 rounded-xl bg-white font-mono text-xl font-bold">+1</button>
      </div>
    </div>
  );
}

/* 26. Whack-a-Lag */
export function Stage26WhackALag({ onPass, onFail }: StageProps) {
  const [hits, setHits] = useState(0);
  const [goodIdx, setGoodIdx] = useState(1);
  const [badIdx, setBadIdx] = useState(4);

  useEffect(() => {
    const id = window.setInterval(() => {
      const g = Math.floor(Math.random() * 6);
      setGoodIdx(g);
      setBadIdx((g + 2 + Math.floor(Math.random() * 3)) % 6);
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Tap 4 <span className="text-[#16A34A]">FPS</span> chips. Avoid <span className="text-[#DC2626]">999 PING</span>.</p>
      <div className="grid w-full max-w-sm grid-cols-3 gap-2.5">
        {Array.from({ length: 6 }).map((_, i) => (
          <button
            key={i}
            type="button"
            onClick={() => {
              if (i === goodIdx) {
                soundEngine.playPop(540);
                const next = hits + 1;
                if (next >= 4) onPass('Lag eliminated!');
                else setHits(next);
              } else if (i === badIdx) {
                onFail('Tapped 999 PING! Rubberbanded.', 8);
              }
            }}
            className={`ink-btn flex h-20 flex-col items-center justify-center rounded-xl font-mono text-xs font-bold ${
              i === goodIdx ? 'bg-[#A3E635] text-[#111318]' : i === badIdx ? 'bg-[#DC2626] text-white' : 'bg-white text-slate-300'
            }`}
          >
            {i === goodIdx ? <><Zap className="h-4 w-4" /><span>120 FPS</span></> : i === badIdx ? '999 PING' : '—'}
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">FPS grabbed: {hits}/4</p>
    </div>
  );
}

/* 27. Speed Limit Trap */
export function Stage27SpeedLimit({ onPass, onFail }: StageProps) {
  const [mph, setMph] = useState(25);
  const [hold, setHold] = useState(0);
  const gasRef = useRef(false);
  const mphRef = useRef(25);
  const doneRef = useRef(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      mphRef.current = gasRef.current ? Math.min(95, mphRef.current + 4.5) : Math.max(0, mphRef.current - 3);
      const cur = Math.round(mphRef.current);
      setMph(cur);
      if (cur >= 74) {
        gasRef.current = false;
        mphRef.current = 25;
        setHold(0);
        onFail(`Clocked at ${cur} MPH! Speeding ticket issued.`, 7);
        return;
      }
      if (cur >= 55 && cur <= 65) {
        setHold((h) => {
          const next = Math.min(2, h + 0.1);
          if (next >= 2 && !doneRef.current) { doneRef.current = true; onPass('Smooth highway cruise!'); }
          return next;
        });
      }
    }, 100);
    return () => window.clearInterval(id);
  }, [onPass, onFail]);

  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Cruise at <span className="font-mono text-[#16A34A]">55–65 MPH</span> for 2.0s.</p>
      <div className={`font-mono text-5xl font-bold tabular-nums ${mph >= 55 && mph <= 65 ? 'text-[#16A34A]' : mph >= 70 ? 'text-[#DC2626]' : 'text-[#111318]'}`}>
        {mph} <span className="text-base">MPH</span>
      </div>
      <div className="font-mono text-xs text-slate-500 tabular-nums">Held in zone: {hold.toFixed(1)}s / 2.0s</div>
      <button
        type="button"
        onPointerDown={() => { gasRef.current = true; }}
        onPointerUp={() => { gasRef.current = false; }}
        onPointerCancel={() => { gasRef.current = false; }}
        onPointerLeave={() => { gasRef.current = false; }}
        className="ink-btn min-h-[60px] w-52 touch-none select-none rounded-2xl bg-[#1D4ED8] font-display text-xl font-extrabold text-white"
      >
        HOLD GAS
      </button>
    </div>
  );
}

/* 28. Toast Catcher */
export function Stage28ToastCatcher({ onPass, onFail }: StageProps) {
  const [lane, setLane] = useState(1);
  const [caught, setCaught] = useState(0);
  const [drop, setDrop] = useState({ lane: 0, y: 0, burnt: false });
  const laneRef = useRef(1);
  laneRef.current = lane;

  useEffect(() => {
    const id = window.setInterval(() => {
      setDrop((prev) => {
        const nextY = prev.y + 18;
        if (nextY >= 100) {
          if (prev.lane === laneRef.current) {
            if (prev.burnt) {
              window.setTimeout(() => onFail('Caught burnt toast! Eww.', 7), 0);
            } else {
              soundEngine.playPop(560);
              setCaught((c) => {
                const nc = c + 1;
                if (nc >= 4) window.setTimeout(() => onPass('Golden breakfast secured!'), 50);
                return nc;
              });
            }
          }
          return { lane: Math.floor(Math.random() * 3), y: 0, burnt: Math.random() < 0.35 };
        }
        return { ...prev, y: nextY };
      });
    }, 150);
    return () => window.clearInterval(id);
  }, [onPass, onFail]);

  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Catch 4 golden slices. Dodge burnt.</p>
      <div className="relative grid h-48 w-full max-w-sm grid-cols-3 overflow-hidden rounded-2xl border-2 border-[#111318] bg-[#F8FAFC]">
        {[0, 1, 2].map((l) => (
          <div key={l} className="relative border-r border-dashed border-slate-300 last:border-r-0">
            {drop.lane === l && (
              <div
                style={{ top: `${drop.y}%`, transform: 'translate(-50%, -50%)' }}
                className={`absolute left-1/2 flex h-10 w-10 items-center justify-center rounded-lg border-2 border-[#111318] text-xs font-bold ${drop.burnt ? 'bg-[#451A03] text-white' : 'bg-[#F59E0B] text-[#111318]'}`}
              >
                {drop.burnt ? <Flame className="h-4 w-4" /> : 'GOLD'}
              </div>
            )}
            {lane === l && (
              <div className="absolute bottom-2 left-1/2 h-5 w-16 -translate-x-1/2 rounded-md border-2 border-[#111318] bg-[#1D4ED8]" />
            )}
          </div>
        ))}
      </div>
      <div className="grid w-full max-w-sm grid-cols-3 gap-2">
        {[0, 1, 2].map((l) => (
          <button key={l} type="button" onClick={() => setLane(l)} className={`ink-btn min-h-[48px] rounded-xl font-mono text-xs font-bold ${lane === l ? 'bg-[#1D4ED8] text-white' : 'bg-white'}`}>
            Lane {l + 1}
          </button>
        ))}
      </div>
      <p className="font-mono text-xs text-slate-500 tabular-nums">Golden toast: {caught}/4</p>
    </div>
  );
}
