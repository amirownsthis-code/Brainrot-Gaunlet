import { useEffect, useState } from 'react';
import { Check, Star, Wifi, Wrench, X } from 'lucide-react';
import { soundEngine } from '../../lib/audio';
import type { StageProps } from '../../lib/types';

/* 43. Cancel Subscription */
export function Stage43CancelSub({ onPass, onFail }: StageProps) {
  const [step, setStep] = useState(1);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="w-full max-w-md rounded-2xl border-2 border-[#111318] bg-white p-5">
        <p className="font-display text-xl font-extrabold">
          {step === 1 && 'Wait! Keep your plan for 99% off?'}
          {step === 2 && 'Are you REALLY really sure?'}
          {step === 3 && 'Final warning: you will lose fake badges!'}
        </p>
        <button type="button" onClick={() => onFail('Trapped in the subscription forever!', 7)} className="ink-btn mt-4 w-full min-h-[48px] rounded-xl bg-[#1D4ED8] font-display text-base font-extrabold text-white">
          Keep My Plan Forever
        </button>
        <div className="mt-4 text-right">
          <button
            type="button"
            onClick={() => {
              soundEngine.playClick();
              if (step < 3) setStep((s) => s + 1);
              else onPass('Escaped dark-pattern prison!');
            }}
            className="cursor-pointer text-xs text-slate-400 underline hover:text-[#111318]"
          >
            {step === 1 ? 'No thanks, continue' : step === 2 ? 'Still want to leave' : 'Actually cancel'}
          </button>
        </div>
      </div>
    </div>
  );
}

/* 44. Cookie Banner Boss */
export function Stage44CookieBanner({ onPass, onFail }: StageProps) {
  const [tracking, setTracking] = useState(true);
  const [snacks, setSnacks] = useState(true);
  const [vibes, setVibes] = useState(true);
  return (
    <div className="flex flex-col gap-3">
      <p className="text-center font-display text-xl font-extrabold">Reject all non-essential cookies.</p>
      <div className="space-y-2 rounded-2xl border-2 border-[#111318] bg-white p-4 text-sm">
        <div className="flex items-center justify-between"><span className="font-bold">Essential</span><span className="font-mono text-xs text-slate-500">Locked ON</span></div>
        {[
          { lbl: 'Ad Tracking', val: tracking, set: setTracking },
          { lbl: 'Snack History', val: snacks, set: setSnacks },
          { lbl: 'Vibe Analytics', val: vibes, set: setVibes },
        ].map((item) => (
          <div key={item.lbl} className="flex items-center justify-between border-t border-slate-100 pt-2">
            <span>{item.lbl}</span>
            <button type="button" onClick={() => item.set((v) => !v)} className={`min-h-[36px] min-w-[68px] rounded-lg border-2 border-[#111318] text-xs font-bold ${item.val ? 'bg-[#FCA5A5]' : 'bg-[#A3E635]'}`}>
              {item.val ? 'ON' : 'OFF'}
            </button>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <button type="button" onClick={() => (!tracking && !snacks && !vibes ? onPass('Privacy defended!') : onFail('Turn OFF all 3 trackers first!', 7))} className="ink-btn min-h-[48px] rounded-xl bg-white text-sm font-bold">
          Save Choices
        </button>
        <button type="button" onClick={() => onFail('That accepted EVERY cookie!', 7)} className="ink-btn min-h-[48px] rounded-xl bg-[#1D4ED8] text-sm font-extrabold text-white">
          ACCEPT ALL
        </button>
      </div>
    </div>
  );
}

/* 45. Not a Robot Captcha */
const CAPTCHA = [
  { label: 'Reply-All', good: false },
  { label: 'Good Sleep', good: true },
  { label: 'Pop-Up Ads', good: false },
  { label: 'Cold Water', good: true },
  { label: 'Buffering', good: false },
  { label: '1% Battery', good: false },
  { label: 'Clean Sheets', good: true },
  { label: 'Spoilers', good: false },
  { label: 'Lag Spike', good: false },
];

export function Stage45Captcha({ onPass, onFail }: StageProps) {
  const [picked, setPicked] = useState<number[]>([]);
  const toggle = (i: number) => {
    soundEngine.playClick();
    setPicked((p) => (p.includes(i) ? p.filter((x) => x !== i) : [...p, i]));
  };
  const verify = () => {
    const goods = [1, 3, 6];
    const ok = picked.length === 3 && goods.every((g) => picked.includes(g));
    if (ok) onPass('Verified human taste.');
    else onFail('Pick Good Sleep, Cold Water, and Clean Sheets!', 7);
  };
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="font-display text-lg font-extrabold">Tap the 3 wholesome squares.</p>
      <div className="grid w-full max-w-sm grid-cols-3 gap-2">
        {CAPTCHA.map((c, idx) => (
          <button key={c.label} type="button" onClick={() => toggle(idx)} className={`ink-btn flex min-h-[60px] items-center justify-center rounded-xl p-2 text-xs font-bold ${picked.includes(idx) ? 'bg-[#A3E635]' : 'bg-white'}`}>
            {c.label}
          </button>
        ))}
      </div>
      <button type="button" onClick={verify} className="ink-btn min-h-[44px] rounded-xl bg-[#1D4ED8] px-6 text-sm font-extrabold text-white">Verify</button>
    </div>
  );
}

/* 46. Fake Ad Close Swarm */
export function Stage46FakeAds({ onPass, onFail }: StageProps) {
  const [closed, setClosed] = useState<number[]>([]);
  const ads = ['FREE WIFI 10GB', 'HOT SINGLES (CHAIRS)', 'WIN A TOASTER', 'DOWNLOAD RAM'];
  const closeReal = (i: number) => {
    soundEngine.playPop(520);
    const next = [...closed, i];
    setClosed(next);
    if (next.length === 4) onPass('Adblocker energy!');
  };
  return (
    <div className="flex flex-col gap-2.5 text-center">
      <p className="font-display text-lg font-extrabold">Close all 4 popups using their top-right X.</p>
      <div className="grid gap-2">
        {ads.map((a, i) => !closed.includes(i) && (
          <div key={a} className="flex items-center justify-between rounded-xl border-2 border-[#111318] bg-[#FEF3C7] px-3 py-2 text-xs font-bold">
            <button type="button" onClick={() => onFail('Clicked the decoy banner text!', 7)} className="cursor-pointer text-left">
              [X] {a}
            </button>
            <button type="button" onClick={() => closeReal(i)} aria-label={`Close ad ${i + 1}`} className="flex h-8 w-8 items-center justify-center rounded-md border-2 border-[#111318] bg-white">
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

/* 47. Autofill Liar */
export function Stage47AutofillLiar({ onPass, onFail }: StageProps) {
  const [cleared, setCleared] = useState(false);
  const [species, setSpecies] = useState('Toaster');
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Clear the cursed form and pick Human.</p>
      <div className="w-full max-w-sm space-y-3 rounded-2xl border-2 border-[#111318] bg-white p-4 text-left text-sm">
        <div>
          <span className="text-xs text-slate-500">Name</span>
          <div className="mt-1 rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 font-mono">{cleared ? 'Verified User' : 'Sir Beef III'}</div>
        </div>
        <div>
          <span className="text-xs text-slate-500">Species</span>
          <select value={species} onChange={(e) => setSpecies(e.target.value)} className="mt-1 w-full rounded-lg border-2 border-[#111318] bg-white px-3 py-2 font-bold">
            <option value="Toaster">Toaster</option>
            <option value="Refrigerator">Refrigerator</option>
            <option value="Human">Human</option>
          </select>
        </div>
      </div>
      <div className="flex gap-3">
        <button type="button" onClick={() => { soundEngine.playPop(460); setCleared(true); }} className="ink-btn min-h-[44px] rounded-xl bg-white px-4 text-sm font-bold">Clear Form</button>
        <button type="button" onClick={() => (cleared && species === 'Human' ? onPass('Identity rescued!') : onFail('Clear Form AND choose Human!', 6))} className="ink-btn min-h-[44px] rounded-xl bg-[#1D4ED8] px-6 text-sm font-extrabold text-white">Submit</button>
      </div>
    </div>
  );
}

/* 48. Password From Hell */
export function Stage48PasswordHell({ onPass, onFail }: StageProps) {
  const [pw, setPw] = useState('');
  const digitSum = (pw.match(/\d/g) || []).reduce((acc, d) => acc + Number(d), 0);
  const rules = [
    { lbl: 'At least 6 characters', ok: pw.length >= 6 },
    { lbl: 'Contains "yo"', ok: pw.toLowerCase().includes('yo') },
    { lbl: 'Digits add up to 7', ok: digitSum === 7 },
  ];
  const allOk = rules.every((r) => r.ok);
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      <p className="font-display text-xl font-extrabold">Create an absurdly compliant password.</p>
      <input
        type="text"
        value={pw}
        onChange={(e) => setPw(e.target.value)}
        placeholder="e.g. yooo34"
        className="w-full max-w-sm rounded-xl border-2 border-[#111318] bg-white px-4 py-3 font-mono text-lg"
      />
      <div className="w-full max-w-sm space-y-1 text-left text-xs">
        {rules.map((r) => (
          <div key={r.lbl} className={`flex items-center gap-2 font-bold ${r.ok ? 'text-[#16A34A]' : 'text-slate-500'}`}>
            <Check className={`h-3.5 w-3.5 ${r.ok ? 'opacity-100' : 'opacity-20'}`} />
            <span>{r.lbl}</span>
          </div>
        ))}
      </div>
      <button type="button" onClick={() => (allOk ? onPass('Security theater defeated!') : onFail('Not all password rules passed!', 5))} className="ink-btn min-h-[44px] rounded-xl bg-[#A3E635] px-7 font-display text-base font-extrabold">
        Save Password
      </button>
    </div>
  );
}

/* 49. Wi-Fi Signal Catcher */
export function Stage49WifiCatcher({ onPass, onFail }: StageProps) {
  const [bars, setBars] = useState(1);
  useEffect(() => {
    const id = window.setInterval(() => setBars((b) => (b % 4) + 1), 420);
    return () => window.clearInterval(id);
  }, []);
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Tap Connect at <span className="text-[#16A34A]">4 bars</span>!</p>
      <div className="flex items-end gap-2">
        {[1, 2, 3, 4].map((b) => (
          <div key={b} className={`w-6 rounded-md border-2 border-[#111318] ${b <= bars ? (bars === 4 ? 'bg-[#A3E635]' : 'bg-[#1D4ED8]') : 'bg-slate-200'}`} style={{ height: `${b * 18}px` }} />
        ))}
      </div>
      <button type="button" onClick={() => (bars === 4 ? onPass('Full bars achieved!') : onFail(`Connected on ${bars} bar(s)! Wait for 4.`, 6))} className="ink-btn flex min-h-[48px] items-center gap-2 rounded-xl bg-white px-7 font-display text-lg font-extrabold">
        <Wifi className="h-5 w-5" />Connect
      </button>
    </div>
  );
}

/* 50. Stuck Zipper */
export function Stage50StuckZipper({ onPass }: StageProps) {
  const [val, setVal] = useState(0);
  const [unjammed, setUnjammed] = useState(false);

  const change = (n: number) => {
    if (!unjammed && n > 50) {
      setVal(50);
      soundEngine.playBoing();
      return;
    }
    setVal(n);
    if (n >= 100 && unjammed) onPass('Zipper fully cleared!');
  };

  return (
    <div className="flex flex-col items-center gap-5 py-2 text-center">
      <p className="font-display text-xl font-extrabold">{val === 50 && !unjammed ? 'Jammed at 50%! Tap Unjam first.' : 'Slide the zipper to 100%.'}</p>
      <input type="range" min={0} max={100} value={val} onChange={(e) => change(Number(e.target.value))} className="h-4 w-full max-w-sm accent-[#1D4ED8]" aria-label="Zipper slider" />
      <div className="font-mono text-sm font-bold tabular-nums">{val}%</div>
      {val >= 50 && !unjammed && (
        <button type="button" onClick={() => { soundEngine.playPop(540); setUnjammed(true); }} className="ink-btn min-h-[44px] rounded-xl bg-[#F59E0B] px-6 font-display text-base font-extrabold">
          Unjam Zipper
        </button>
      )}
    </div>
  );
}

/* 51. Fake OS Update */
export function Stage51FakeUpdate({ onPass, onFail }: StageProps) {
  const [details, setDetails] = useState(false);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <div className="w-full max-w-sm rounded-2xl border-2 border-[#111318] bg-[#1E3A8A] p-6 text-white">
        <p className="font-display text-xl font-extrabold">Updating System... 99%</p>
        <p className="mt-1 font-mono text-xs opacity-80">Estimated time: 3h 42m</p>
        <div className="mt-4 flex justify-center gap-3">
          <button type="button" onClick={() => onFail('That delayed it another century.', 7)} className="rounded-lg bg-white/15 px-3 py-2 text-xs font-bold">Wait</button>
          <button type="button" onClick={() => setDetails(true)} className="rounded-lg bg-white px-3 py-2 text-xs font-bold text-[#111318]">Details</button>
        </div>
        {details && (
          <button type="button" onClick={() => onPass('Force finished that fake update!')} className="ink-btn mt-4 w-full rounded-xl bg-[#A3E635] py-2.5 text-sm font-extrabold text-[#111318]">
            Force Finish
          </button>
        )}
      </div>
    </div>
  );
}

/* 52. Rating Trap */
export function Stage52RatingTrap({ onPass, onFail }: StageProps) {
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Rate us 5 stars right now!</p>
      <div className="flex gap-2">
        {[1, 2, 3, 4, 5].map((s) => (
          <button key={s} type="button" onClick={() => onFail(`Star ${s} is rigged to beg for reviews! Skip below.`, 7)} className="ink-btn flex h-12 w-12 items-center justify-center rounded-xl bg-[#FEF3C7] text-[#D97706]">
            <Star className="h-6 w-6 fill-current" />
          </button>
        ))}
      </div>
      <button type="button" onClick={() => onPass('Refused the dark-pattern rating!')} className="cursor-pointer text-sm font-bold text-slate-500 underline underline-offset-4 hover:text-[#111318]">
        Skip Rating
      </button>
    </div>
  );
}

/* 53. Broken Calculator */
export function Stage53BrokenCalc({ onPass, onFail }: StageProps) {
  const [fixed, setFixed] = useState(false);
  const [out, setOut] = useState('4 + 3');
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Solve 4 + 3 correctly.</p>
      <div className="w-full max-w-xs rounded-2xl border-2 border-[#111318] bg-white p-4">
        <div className="mb-3 rounded-lg border-2 border-[#111318] bg-[#F1F5F9] py-3 font-mono text-2xl font-bold">{out}</div>
        <button
          type="button"
          onClick={() => {
            if (!fixed) { setOut('67'); onFail('Calculator stuck outputting 67! Flip Repair Mode.', 6); }
            else { setOut('7'); onPass('Repaired and solved!'); }
          }}
          className="ink-btn w-full min-h-[48px] rounded-xl bg-[#1D4ED8] font-mono text-xl font-bold text-white"
        >
          =
        </button>
      </div>
      <button type="button" onClick={() => { soundEngine.playPop(500); setFixed(true); setOut('4 + 3'); }} className={`ink-btn flex min-h-[44px] items-center gap-2 rounded-xl px-4 text-xs font-bold ${fixed ? 'bg-[#A3E635]' : 'bg-white'}`}>
        <Wrench className="h-4 w-4" />{fixed ? 'Repair Mode: ON' : 'Enable Repair Mode'}
      </button>
    </div>
  );
}

/* 54. Autocorrect Chaos */
export function Stage54Autocorrect({ onPass, onFail }: StageProps) {
  const [word, setWord] = useState('HAT');
  const [undos, setUndos] = useState(0);
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Submit the exact word <span className="font-mono text-[#1D4ED8]">CAT</span>.</p>
      <div className="rounded-xl border-2 border-[#111318] bg-[#F8FAFC] px-8 py-4 font-mono text-3xl font-bold tracking-widest">{word}</div>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={() => {
            soundEngine.playPop(460);
            if (undos === 0) { setUndos(1); setWord('BAT'); }
            else { setUndos(2); setWord('CAT'); }
          }}
          className="ink-btn min-h-[44px] rounded-xl bg-[#FEF3C7] px-4 text-sm font-bold"
        >
          Undo Autocorrect
        </button>
        <button type="button" onClick={() => (word === 'CAT' ? onPass('Beat autocorrect!') : onFail(`Submitted "${word}" instead of CAT!`, 6))} className="ink-btn min-h-[44px] rounded-xl bg-[#1D4ED8] px-6 text-sm font-extrabold text-white">
          Send
        </button>
      </div>
    </div>
  );
}

/* 55. Tab Hoarder */
const JUNK_TABS = ['Homework', 'Meme 1', 'Meme 2', 'Recipe', 'Idle'];
export function Stage55TabHoarder({ onPass, onFail }: StageProps) {
  const [tabs, setTabs] = useState([...JUNK_TABS, 'Exit']);
  const closeTab = (t: string) => {
    if (t === 'Exit') { onFail('Closed the Exit tab! Restoring tabs.', 8); setTabs([...JUNK_TABS, 'Exit']); return; }
    soundEngine.playClick();
    setTabs((p) => p.filter((x) => x !== t));
  };
  return (
    <div className="flex flex-col items-center gap-4 text-center">
      <p className="font-display text-xl font-extrabold">Close the 5 junk tabs, keep <span className="text-[#16A34A]">Exit</span>.</p>
      <div className="flex max-w-md flex-wrap justify-center gap-2">
        {tabs.map((t) => (
          <div key={t} className="flex items-center gap-1.5 rounded-lg border-2 border-[#111318] bg-white px-3 py-2 text-xs font-bold">
            <span>{t}</span>
            <button type="button" onClick={() => closeTab(t)} aria-label={`Close ${t}`} className="text-slate-500 hover:text-[#DC2626]">
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
      {tabs.length === 1 && tabs[0] === 'Exit' && (
        <button type="button" onClick={() => onPass('Tab sanity restored!')} className="ink-btn min-h-[48px] rounded-xl bg-[#A3E635] px-7 font-display text-lg font-extrabold">
          Enter Exit
        </button>
      )}
    </div>
  );
}

/* 56. Infinite Dropdown */
const PLACES = ['Ohio', 'Atlantis', 'Narnia', 'Bikini Bottom', 'Gotham', 'Hogwarts', 'Wakanda', 'Hyrule', 'Moon', 'Mars', 'Pluto', 'Area 51', 'Backrooms', 'IKEA', 'DMV'];
export function Stage56InfiniteDropdown({ onPass, onFail }: StageProps) {
  const [val, setVal] = useState('Ohio');
  return (
    <div className="flex flex-col items-center gap-5 text-center">
      <p className="font-display text-xl font-extrabold">Pick destination: <span className="text-[#1D4ED8]">Mars</span>.</p>
      <select value={val} onChange={(e) => setVal(e.target.value)} className="w-full max-w-xs rounded-xl border-2 border-[#111318] bg-white px-4 py-3 font-bold">
        {PLACES.map((p) => <option key={p} value={p}>{p}</option>)}
      </select>
      <button type="button" onClick={() => (val === 'Mars' ? onPass('Ticket to Mars booked!') : onFail(`Not ${val}! Select Mars.`, 6))} className="ink-btn min-h-[48px] rounded-xl bg-[#A3E635] px-8 font-display text-lg font-extrabold">
        Book Flight
      </button>
    </div>
  );
}
