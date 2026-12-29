import { useCallback, useEffect, useRef, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import {
  ArrowRight,
  Download,
  Flag,
  Gamepad2,
  Grid3X3,
  Heart,
  Lightbulb,
  RotateCcw,
  Shield,
  SkipForward,
  Trophy,
  UserCircle,
  Volume2,
  VolumeX,
  WifiOff,
} from 'lucide-react';
import { LEVEL_CATALOG } from './data/levels';
import { soundEngine } from './lib/audio';
import {
  bootstrapSignedInUser,
  fetchLevelConfigs,
  syncProgressMilestone,
  updateProfileDisplayName,
} from './lib/db';
import { auth, googleProvider } from './lib/firebase';
import { haptics } from './lib/haptics';
import { formatTime, getDiagnosis, randomFailPrefix } from './lib/roasts';
import { loadProgress, saveProgress } from './lib/storage';
import { TOTAL_LEVELS, WORLDS } from './lib/types';
import type {
  AppTab,
  CloudUserProfile,
  GameMode,
  GameState,
  LevelConfigRecord,
  SavedProgress,
  StageProps,
} from './lib/types';
import { useOnlineStatus, usePWAInstall } from './hooks/usePWA';
import { ConfettiBurst } from './components/ConfettiBurst';
import { MascotImage } from './components/MascotImage';
import { ReportSheet } from './components/ReportSheet';
import { StageRouter } from './components/stages/StageRouter';
import { LevelsView } from './components/views/LevelsView';
import { OpsConsoleView } from './components/views/OpsConsoleView';
import { ProfileView } from './components/views/ProfileView';
import { RanksView } from './components/views/RanksView';

const HERO_MASCOT_URL = '/src/assets/images/brainrot_hero_mascot_1797866847327.jpg';
const TROPHY_URL = '/src/assets/images/brainrot_trophy_goblet_1797866844683.jpg';
const TOASTER_URL = '/src/assets/images/brainrot_fail_stamp_1797866846301.jpg';

interface ToastState {
  message: string;
  tone: 'info' | 'warn' | 'good';
}

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => {
    const loaded = loadProgress();
    soundEngine.setEnabled(!loaded.muted);
    haptics.setEnabled(loaded.haptics);
    return loaded;
  });

  const [fbUser, setFbUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<CloudUserProfile | null>(null);
  const [levelConfigs, setLevelConfigs] = useState<Record<number, LevelConfigRecord>>({});

  const [activeTab, setActiveTab] = useState<AppTab>('PLAY');
  const [gameState, setGameState] = useState<GameState>('TITLE_MENU');
  const [mode, setMode] = useState<GameMode>('NORMAL');
  const [levelId, setLevelId] = useState<number>(1);
  const [stageNonce, setStageNonce] = useState<number>(0);
  const [iq, setIq] = useState<number>(100);
  const [lives, setLives] = useState<number>(3);
  const [bamboozles, setBamboozles] = useState<number>(0);
  const [stageFails, setStageFails] = useState<number>(0);
  const [hintOpen, setHintOpen] = useState<boolean>(false);
  const [elapsedSec, setElapsedSec] = useState<number>(0);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [shaking, setShaking] = useState<boolean>(false);
  const [confetti, setConfetti] = useState<boolean>(false);
  const [stagePassedBanner, setStagePassedBanner] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState<boolean>(false);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, install } = usePWAInstall();

  const toastTimerRef = useRef<number | null>(null);
  const shakeTimerRef = useRef<number | null>(null);
  const confettiTimerRef = useRef<number | null>(null);
  const advanceTimerRef = useRef<number | null>(null);

  const stateRef = useRef({
    levelId,
    iq,
    lives,
    bamboozles,
    mode,
    elapsedSec,
    progress,
    fbUser,
    profile,
    transitioning: false,
  });

  stateRef.current.levelId = levelId;
  stateRef.current.iq = iq;
  stateRef.current.lives = lives;
  stateRef.current.bamboozles = bamboozles;
  stateRef.current.mode = mode;
  stateRef.current.elapsedSec = elapsedSec;
  stateRef.current.progress = progress;
  stateRef.current.fbUser = fbUser;
  stateRef.current.profile = profile;

  const isMod = profile?.role === 'moderator' || profile?.role === 'admin';
  const isAdmin = profile?.role === 'admin';

  const updateProgress = useCallback((updater: (prev: SavedProgress) => SavedProgress) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgress(next);
      return next;
    });
  }, []);

  const clearTimers = useCallback(() => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    if (confettiTimerRef.current !== null) window.clearTimeout(confettiTimerRef.current);
    if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
    stateRef.current.transitioning = false;
  }, []);

  useEffect(() => () => clearTimers(), [clearTimers]);

  const showToast = useCallback((message: string, tone: 'info' | 'warn' | 'good' = 'info') => {
    if (toastTimerRef.current !== null) window.clearTimeout(toastTimerRef.current);
    setToast({ message, tone });
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  const refreshLevelConfigs = useCallback(async () => {
    const cfgs = await fetchLevelConfigs();
    setLevelConfigs(cfgs);
  }, []);

  // Firebase Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFbUser(user);
      if (!user) {
        setProfile(null);
        return;
      }
      try {
        const local = stateRef.current.progress;
        const diag = getDiagnosis(local.bestIq ?? 100).title;
        const res = await bootstrapSignedInUser(user, local, diag);
        setProfile(res.profile);
        updateProgress((prev) => ({
          ...prev,
          clearedStages: res.cloudCleared,
          unlockedStage: res.cloudUnlocked,
          bestIq: res.cloudBestIq,
          totalBamboozles: res.cloudBamboozles,
          displayName: res.profile.displayName,
        }));
        void refreshLevelConfigs();
      } catch {
        showToast('Signed in locally. Cloud sync will retry shortly.', 'warn');
      }
    });
    return () => unsub();
  }, [refreshLevelConfigs, showToast, updateProgress]);

  // Run clock
  useEffect(() => {
    if (gameState !== 'PLAYING' || activeTab !== 'PLAY') return;
    const id = window.setInterval(() => setElapsedSec((prev) => prev + 1), 1000);
    return () => window.clearInterval(id);
  }, [gameState, activeTab]);

  const handleSignIn = useCallback(async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      showToast('Signed in & synced!', 'good');
    } catch {
      showToast('Sign-in cancelled or blocked.', 'warn');
    }
  }, [showToast]);

  const handleSignOut = useCallback(async () => {
    try {
      await signOut(auth);
      setProfile(null);
      if (activeTab === 'OPS') setActiveTab('PLAY');
      showToast('Signed out. Local save stays safe.', 'info');
    } catch {
      showToast('Could not sign out.', 'warn');
    }
  }, [activeTab, showToast]);

  const triggerShake = useCallback(() => {
    if (shakeTimerRef.current !== null) window.clearTimeout(shakeTimerRef.current);
    setShaking(false);
    requestAnimationFrame(() => {
      setShaking(true);
      shakeTimerRef.current = window.setTimeout(() => setShaking(false), 400);
    });
  }, []);

  const triggerConfetti = useCallback((ms = 1200) => {
    if (confettiTimerRef.current !== null) window.clearTimeout(confettiTimerRef.current);
    setConfetti(true);
    confettiTimerRef.current = window.setTimeout(() => setConfetti(false), ms);
  }, []);

  const startRun = useCallback(
    (startLevelId = 1, nextMode?: GameMode) => {
      clearTimers();
      soundEngine.playClick();
      haptics.tap();
      if (nextMode) setMode(nextMode);
      setLevelId(startLevelId);
      setStageNonce((n) => n + 1);
      setIq(100);
      setLives(3);
      setBamboozles(0);
      setStageFails(0);
      setHintOpen(false);
      setElapsedSec(0);
      setStagePassedBanner(null);
      setToast(null);
      setConfetti(false);
      setActiveTab('PLAY');
      setGameState('PLAYING');
    },
    [clearTimers]
  );

  const toggleSound = useCallback(() => {
    const nextMuted = !progress.muted;
    soundEngine.setEnabled(!nextMuted);
    if (!nextMuted) soundEngine.playPop(520);
    updateProgress((prev) => ({ ...prev, muted: nextMuted }));
  }, [progress.muted, updateProgress]);

  const toggleHaptics = useCallback(() => {
    const nextH = !progress.haptics;
    haptics.setEnabled(nextH);
    if (nextH) haptics.tap();
    updateProgress((prev) => ({ ...prev, haptics: nextH }));
  }, [progress.haptics, updateProgress]);

  const syncMilestone = useCallback((nextProgress: SavedProgress, nextLvl: number, runIq: number) => {
    const user = stateRef.current.fbUser;
    const prof = stateRef.current.profile;
    if (!user || !prof || prof.banned) return;
    void syncProgressMilestone(user, nextProgress, nextLvl, stateRef.current.mode, getDiagnosis(runIq).title).catch(() => {
      // Non-blocking cloud sync failure keeps local save working cleanly offline
    });
  }, []);

  const handlePass = useCallback(
    (customToast?: string) => {
      if (stateRef.current.transitioning) return;
      stateRef.current.transitioning = true;

      const curId = stateRef.current.levelId;
      const isFinal = curId >= TOTAL_LEVELS;

      if (isFinal) {
        soundEngine.playAirhorn();
        haptics.boss();
      } else {
        soundEngine.playPass();
        haptics.win();
      }

      triggerConfetti(isFinal ? 2400 : 1000);
      setStagePassedBanner(customToast ?? `Level #${curId} cleared!`);
      showToast(customToast ?? `Level #${curId} cleared!`, 'good');

      const runIq = stateRef.current.iq;
      const runTime = stateRef.current.elapsedSec;
      let updatedSnapshot: SavedProgress = stateRef.current.progress;
      updateProgress((prev) => {
        const cleared = prev.clearedStages.includes(curId) ? prev.clearedStages : [...prev.clearedStages, curId];
        const unlocked = Math.max(prev.unlockedStage, Math.min(TOTAL_LEVELS, curId + 1));
        updatedSnapshot = {
          ...prev,
          clearedStages: cleared,
          unlockedStage: isFinal ? TOTAL_LEVELS : unlocked,
          completedRuns: isFinal ? prev.completedRuns + 1 : prev.completedRuns,
          bestIq: prev.bestIq === null ? runIq : Math.max(prev.bestIq, runIq),
          bestTimeSec: isFinal ? (prev.bestTimeSec === null ? runTime : Math.min(prev.bestTimeSec, runTime)) : prev.bestTimeSec,
        };
        return updatedSnapshot;
      });

      syncMilestone(updatedSnapshot, isFinal ? TOTAL_LEVELS : curId + 1, runIq);

      if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = window.setTimeout(() => {
        stateRef.current.transitioning = false;
        setStagePassedBanner(null);
        if (isFinal) {
          setGameState('VICTORY');
        } else {
          setLevelId(curId + 1);
          setStageNonce((n) => n + 1);
          setStageFails(0);
          setHintOpen(false);
        }
      }, isFinal ? 1200 : 750);
    },
    [showToast, syncMilestone, triggerConfetti, updateProgress]
  );

  const handleFail = useCallback(
    (reason: string, penalty = 7) => {
      if (stateRef.current.transitioning) return;
      soundEngine.playWrong();
      haptics.fail();
      triggerShake();

      setIq((prev) => prev - penalty);
      setBamboozles((b) => b + 1);
      setStageFails((f) => f + 1);
      updateProgress((prev) => ({ ...prev, totalBamboozles: prev.totalBamboozles + 1 }));
      showToast(`${randomFailPrefix()} ${reason}`, 'warn');

      if (stateRef.current.mode === 'HARDCORE') {
        const nextLives = stateRef.current.lives - 1;
        setLives(nextLives);
        if (nextLives <= 0) {
          stateRef.current.transitioning = true;
          soundEngine.playVineBoom();
          if (advanceTimerRef.current !== null) window.clearTimeout(advanceTimerRef.current);
          advanceTimerRef.current = window.setTimeout(() => {
            stateRef.current.transitioning = false;
            setGameState('GAME_OVER');
          }, 600);
        }
      }
    },
    [showToast, triggerShake, updateProgress]
  );

  const handleSkip = useCallback(() => {
    if (stateRef.current.transitioning) return;
    const curId = stateRef.current.levelId;
    if (curId >= TOTAL_LEVELS) {
      showToast('Cannot skip the Level 67 Final Boss!', 'warn');
      return;
    }
    soundEngine.playBoing();
    haptics.tap();
    setIq((p) => p - 15);
    setBamboozles((b) => b + 1);
    updateProgress((prev) => ({
      ...prev,
      unlockedStage: Math.max(prev.unlockedStage, Math.min(TOTAL_LEVELS, curId + 1)),
    }));
    setLevelId(curId + 1);
    setStageNonce((n) => n + 1);
    setStageFails(0);
    setHintOpen(false);
    showToast('Skipped for -15 IQ.', 'info');
  }, [showToast, updateProgress]);

  const currentLevel = LEVEL_CATALOG[Math.min(LEVEL_CATALOG.length - 1, Math.max(0, levelId - 1))];
  const currentWorld = WORLDS.find((w) => w.id === currentLevel.world) ?? WORLDS[0];
  const liveCfg = levelConfigs[levelId];
  const diagnosis = getDiagnosis(iq);

  const stageProps: StageProps = {
    levelId,
    onPass: handlePass,
    onFail: handleFail,
    onToast: showToast,
    soundEnabled: !progress.muted,
    failCount: stageFails,
  };

  const navItems: { id: AppTab; label: string; icon: typeof Gamepad2 }[] = [
    { id: 'PLAY', label: 'Play', icon: Gamepad2 },
    { id: 'LEVELS', label: 'Levels', icon: Grid3X3 },
    { id: 'RANKS', label: 'Ranks', icon: Trophy },
    { id: 'PROFILE', label: 'Profile', icon: UserCircle },
    ...(isMod ? [{ id: 'OPS' as AppTab, label: isAdmin ? 'Admin' : 'Mod', icon: Shield }] : []),
  ];

  return (
    <div className="paper-grid flex min-h-screen flex-col text-[#111318] lg:flex-row">
      <ConfettiBurst active={confetti} count={gameState === 'VICTORY' ? 40 : 20} />

      {/* Desktop Left Navigation Rail */}
      <aside className="hidden w-60 shrink-0 flex-col justify-between border-r-2 border-[#111318] bg-white p-5 lg:flex">
        <div>
          <button
            type="button"
            onClick={() => { setActiveTab('PLAY'); setGameState('TITLE_MENU'); }}
            className="font-display text-xl font-extrabold tracking-tight text-[#111318]"
          >
            Brainrot Gauntlet
          </button>
          <p className="mt-0.5 font-mono text-[11px] text-slate-500">67 levels · Android PWA</p>

          <nav className="mt-8 space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`flex min-h-[44px] w-full cursor-pointer items-center gap-3 rounded-xl px-3.5 text-sm font-bold transition-colors ${
                    active ? 'bg-[#1D4ED8] text-white' : 'text-slate-700 hover:bg-[#F1F5F9]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="space-y-3 border-t-2 border-[#111318]/10 pt-4 text-xs">
          <div className="flex items-center justify-between font-mono font-bold tabular-nums">
            <span>Cleared</span>
            <span>{progress.clearedStages.length}/67</span>
          </div>
          {!isInstalled && isInstallable && (
            <button type="button" onClick={() => void install()} className="ink-btn flex min-h-[40px] w-full items-center justify-center gap-2 rounded-xl bg-[#A3E635] text-xs font-extrabold">
              <Download className="h-3.5 w-3.5" />Install App
            </button>
          )}
          <button type="button" onClick={toggleSound} className="flex w-full cursor-pointer items-center justify-between rounded-lg px-1 py-1 text-slate-600 hover:text-[#111318]">
            <span className="flex items-center gap-1.5 font-bold">
              {progress.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              {progress.muted ? 'Muted' : 'Sound On'}
            </span>
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top App Bar (<= 52px) */}
      <header className="pt-safe sticky top-0 z-30 border-b-2 border-[#111318] bg-white/95 backdrop-blur-xs lg:hidden">
        <div className="flex h-[52px] items-center justify-between gap-3 px-4">
          <button
            type="button"
            onClick={() => { setActiveTab('PLAY'); setGameState('TITLE_MENU'); }}
            className="truncate font-display text-base font-extrabold tracking-tight"
          >
            Brainrot Gauntlet
          </button>
          <div className="flex items-center gap-2 shrink-0">
            {!isOnline && <WifiOff className="h-4 w-4 text-[#B45309]" aria-label="Offline mode" />}
            {activeTab === 'PLAY' && gameState === 'PLAYING' && (
              <span className="font-mono text-xs font-bold tabular-nums text-[#1D4ED8]">
                IQ {iq}
              </span>
            )}
            <button
              type="button"
              onClick={toggleSound}
              aria-label={progress.muted ? 'Unmute audio' : 'Mute audio'}
              className="flex h-10 w-10 items-center justify-center rounded-lg"
            >
              {progress.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content Scroll Area */}
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 pb-24 pt-5 sm:px-6 lg:py-8 lg:pb-10">
        {!isOnline && (
          <div className="mb-4 flex items-center gap-2 rounded-xl border-2 border-[#111318] bg-[#FEF3C7] px-3.5 py-2 text-xs font-bold text-[#92400E]">
            <WifiOff className="h-4 w-4 shrink-0" />
            <span>Offline Mode — Play all 67 levels locally; cloud sync resumes when online.</span>
          </div>
        )}

        {/* PLAY TAB */}
        {activeTab === 'PLAY' && (
          <>
            {gameState === 'TITLE_MENU' && (
              <section className="grid grid-cols-1 items-center gap-7 lg:grid-cols-12 lg:gap-10">
                <div className="lg:col-span-7">
                  <p className="text-xs font-bold text-slate-600">
                    67 unique levels · 5 worlds · Android touch &amp; offline ready
                  </p>
                  <h1 className="mt-2 font-display text-4xl font-extrabold tracking-tight sm:text-5xl" style={{ textWrap: 'balance' }}>
                    67 levels of pure brainrot chaos.
                  </h1>
                  <p className="mt-3 max-w-lg text-sm leading-relaxed text-slate-700 sm:text-base">
                    Fleeing buttons, backwards keyboards, cursed UI dark patterns, radar hunts, and a 4-phase Level 67 boss. Built for quick mobile sessions with cloud leaderboards.
                  </p>

                  <div className="mt-5 inline-flex rounded-xl border-2 border-[#111318] bg-white p-1 shadow-[3px_3px_0px_#111318]">
                    <button
                      type="button"
                      onClick={() => { soundEngine.playClick(); setMode('NORMAL'); }}
                      className={`min-h-[38px] cursor-pointer rounded-lg px-4 text-xs font-bold ${mode === 'NORMAL' ? 'bg-[#111318] text-white' : 'text-slate-700'}`}
                    >
                      Normal
                    </button>
                    <button
                      type="button"
                      onClick={() => { soundEngine.playClick(); setMode('HARDCORE'); }}
                      className={`min-h-[38px] cursor-pointer rounded-lg px-4 text-xs font-bold ${mode === 'HARDCORE' ? 'bg-[#DC2626] text-white' : 'text-slate-700'}`}
                    >
                      Hardcore (3 Lives)
                    </button>
                  </div>

                  <div className="mt-5 flex flex-wrap items-center gap-3">
                    <button
                      type="button"
                      onClick={() => startRun(progress.unlockedStage > 1 ? progress.unlockedStage : 1)}
                      className="ink-btn flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#1D4ED8] px-7 font-display text-lg font-extrabold text-white"
                    >
                      <span>{progress.unlockedStage > 1 ? `Continue Lv ${progress.unlockedStage}` : 'Start Game'}</span>
                      <ArrowRight className="h-5 w-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('LEVELS')}
                      className="ink-btn min-h-[52px] rounded-2xl bg-white px-5 font-display text-base font-bold"
                    >
                      Browse 67
                    </button>
                    {!isInstalled && isInstallable && (
                      <button
                        type="button"
                        onClick={() => void install()}
                        className="ink-btn flex min-h-[52px] items-center gap-2 rounded-2xl bg-[#A3E635] px-5 text-sm font-extrabold lg:hidden"
                      >
                        <Download className="h-4 w-4" />Install
                      </button>
                    )}
                  </div>

                  <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 border-t-2 border-[#111318]/15 pt-4 text-xs text-slate-600 tabular-nums">
                    <span>Best IQ: <strong className="font-mono text-[#111318]">{progress.bestIq ?? '—'}</strong></span>
                    <span>Cleared: <strong className="font-mono text-[#111318]">{progress.clearedStages.length}/67</strong></span>
                    <span>Bamboozles: <strong className="font-mono text-[#111318]">{progress.totalBamboozles}</strong></span>
                  </div>
                </div>

                <div className="flex justify-center lg:col-span-5 lg:justify-end">
                  <div className="ink-card w-full max-w-[300px] overflow-hidden rounded-2xl bg-[#C8D3DC] p-3">
                    <MascotImage
                      src={HERO_MASCOT_URL}
                      alt="Nervous cartoon brain wearing glasses with a red siren"
                      variant="brain"
                      className="aspect-square w-full rounded-xl border-2 border-[#111318]"
                    />
                  </div>
                </div>
              </section>
            )}

            {gameState === 'PLAYING' && (
              <section className="mx-auto max-w-2xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono font-bold tabular-nums">
                  <span>
                    Lv {levelId}/67 · W{currentWorld.id} {currentWorld.name}
                  </span>
                  <div className="flex items-center gap-3">
                    <span className={iq < 40 ? 'text-[#DC2626]' : ''}>IQ {iq}</span>
                    <span className="text-slate-500">{formatTime(elapsedSec)}</span>
                    {mode === 'HARDCORE' && (
                      <span className="flex items-center gap-0.5" aria-label={`${lives} lives`}>
                        {Array.from({ length: 3 }).map((_, idx) => (
                          <Heart key={idx} className={`h-4 w-4 ${idx < lives ? 'fill-[#DC2626] text-[#DC2626]' : 'text-slate-300'}`} />
                        ))}
                      </span>
                    )}
                  </div>
                </div>

                <div className="h-2.5 overflow-hidden rounded-full border-2 border-[#111318] bg-white">
                  <div className="h-full origin-left bg-[#1D4ED8] transition-transform duration-300" style={{ transform: `scaleX(${levelId / TOTAL_LEVELS})` }} />
                </div>

                <div key={`${levelId}-${stageNonce}`} className={`ink-card animate-pop-in rounded-2xl p-5 sm:p-7 ${shaking ? 'animate-shake' : ''}`}>
                  <div className="mb-5 flex items-start justify-between gap-3 border-b-2 border-[#111318]/10 pb-3.5">
                    <div>
                      <div className="text-xs font-medium text-slate-500">
                        Level #{currentLevel.id} · {currentLevel.tag}
                      </div>
                      <h2 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight">
                        {currentLevel.title}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReportOpen(true)}
                      aria-label="Report level"
                      className="flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-lg border-2 border-[#111318]/20 text-slate-500 hover:border-[#111318] hover:text-[#111318]"
                    >
                      <Flag className="h-4 w-4" />
                    </button>
                  </div>

                  {liveCfg && !liveCfg.enabled && !isAdmin ? (
                    <div className="py-10 text-center">
                      <p className="font-display text-xl font-extrabold">Level under quick maintenance</p>
                      <p className="mt-1 text-xs text-slate-600">{liveCfg.note || 'Skip ahead safely for free!'}</p>
                      <button
                        type="button"
                        onClick={() => { setLevelId((l) => Math.min(TOTAL_LEVELS, l + 1)); setStageNonce((n) => n + 1); }}
                        className="ink-btn mt-4 min-h-[44px] rounded-xl bg-[#A3E635] px-5 text-sm font-extrabold"
                      >
                        Next Level
                      </button>
                    </div>
                  ) : (
                    <div className="min-h-[240px] flex flex-col justify-center">
                      <StageRouter {...stageProps} />
                    </div>
                  )}

                  {stagePassedBanner && (
                    <div className="animate-pop-in mt-4 rounded-xl border-2 border-[#111318] bg-[#A3E635] px-4 py-2.5 text-center font-display text-base font-extrabold">
                      {stagePassedBanner}
                    </div>
                  )}

                  {toast && !stagePassedBanner && (
                    <div role="status" className={`animate-pop-in mt-4 rounded-xl border-2 border-[#111318] px-4 py-2.5 text-center text-xs font-bold ${toast.tone === 'warn' ? 'bg-[#FEE2E2] text-[#991B1B]' : toast.tone === 'good' ? 'bg-[#ECFCCB]' : 'bg-[#E0E7FF] text-[#1E3A8A]'}`}>
                      {toast.message}
                    </div>
                  )}

                  {hintOpen && (
                    <div className="mt-3.5 rounded-xl border-2 border-dashed border-[#111318]/40 bg-[#FEF9C3] px-4 py-2.5 text-xs text-[#111318]">
                      <strong>Hint:</strong> {liveCfg?.bonusHint || currentLevel.hint}
                    </div>
                  )}
                </div>

                {/* Ergonomic thumb-zone controls */}
                <div className="flex flex-wrap items-center justify-between gap-2.5">
                  <button
                    type="button"
                    onClick={() => { soundEngine.playPop(460); setHintOpen((h) => !h); }}
                    className="ink-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold"
                  >
                    <Lightbulb className="h-4 w-4 text-[#D97706]" />
                    <span>{hintOpen ? 'Hide Hint' : 'Hint'}</span>
                  </button>
                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => startRun(levelId)}
                      className="ink-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Reset</span>
                    </button>
                    {levelId < TOTAL_LEVELS && (
                      <button
                        type="button"
                        onClick={handleSkip}
                        className="ink-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-3.5 text-xs font-bold"
                      >
                        <SkipForward className="h-3.5 w-3.5" />
                        <span>Skip (-15)</span>
                      </button>
                    )}
                  </div>
                </div>
              </section>
            )}

            {gameState === 'VICTORY' && (
              <section className="mx-auto max-w-xl text-center">
                <div className="ink-card rounded-2xl p-6 sm:p-9">
                  <div className="mx-auto mb-4 w-36 overflow-hidden rounded-2xl border-2 border-[#111318] bg-[#EDF0F5] p-2">
                    <MascotImage src={TROPHY_URL} alt="Golden thumbs-up trophy wearing sunglasses" variant="trophy" className="aspect-square w-full rounded-xl" />
                  </div>
                  <p className="font-mono text-xs font-bold text-[#1D4ED8]">ALL 67 LEVELS CONQUERED</p>
                  <h1 className="mt-1 font-display text-3xl font-extrabold">{diagnosis.title}</h1>
                  <p className="mt-2 text-sm text-slate-600">{diagnosis.caption}</p>
                  <div className="mt-6 grid grid-cols-3 gap-2 border-y-2 border-[#111318] py-4 font-mono tabular-nums">
                    <div><div className="text-[11px] text-slate-500">IQ</div><div className="text-xl font-bold">{iq}</div></div>
                    <div><div className="text-[11px] text-slate-500">Fails</div><div className="text-xl font-bold">{bamboozles}</div></div>
                    <div><div className="text-[11px] text-slate-500">Time</div><div className="text-xl font-bold">{formatTime(elapsedSec)}</div></div>
                  </div>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => startRun(1)} className="ink-btn min-h-[48px] rounded-xl bg-[#1D4ED8] px-6 font-display text-base font-extrabold text-white">Play Again</button>
                    <button type="button" onClick={() => setActiveTab('RANKS')} className="ink-btn min-h-[48px] rounded-xl bg-white px-6 font-display text-base font-bold">Leaderboard</button>
                  </div>
                </div>
              </section>
            )}

            {gameState === 'GAME_OVER' && (
              <section className="mx-auto max-w-xl text-center">
                <div className="ink-card rounded-2xl p-6 sm:p-9">
                  <div className="mx-auto mb-4 w-36 overflow-hidden rounded-2xl border-2 border-[#111318] bg-[#EDF0F5] p-2">
                    <MascotImage src={TOASTER_URL} alt="Smoking confused toaster" variant="toaster" className="aspect-square w-full rounded-xl" />
                  </div>
                  <p className="font-mono text-xs font-bold text-[#DC2626]">HARDCORE RUN ENDED · LEVEL #{levelId}</p>
                  <h1 className="mt-1 font-display text-3xl font-extrabold">Officially Cooked.</h1>
                  <div className="mt-6 flex flex-wrap justify-center gap-3">
                    <button type="button" onClick={() => startRun(1, 'HARDCORE')} className="ink-btn min-h-[48px] rounded-xl bg-[#DC2626] px-6 font-display text-base font-extrabold text-white">Retry Hardcore</button>
                    <button type="button" onClick={() => startRun(levelId, 'NORMAL')} className="ink-btn min-h-[48px] rounded-xl bg-white px-6 font-display text-base font-bold">Continue Normal</button>
                  </div>
                </div>
              </section>
            )}
          </>
        )}

        {/* LEVELS TAB */}
        {activeTab === 'LEVELS' && (
          <LevelsView
            currentLevel={levelId}
            unlockedLevel={progress.unlockedStage}
            clearedLevels={progress.clearedStages}
            levelConfigs={levelConfigs}
            isAdmin={isAdmin}
            onSelectLevel={(id) => startRun(id)}
          />
        )}

        {/* RANKS TAB */}
        {activeTab === 'RANKS' && (
          <RanksView profile={profile} onSignIn={() => void handleSignIn()} onToast={showToast} />
        )}

        {/* PROFILE TAB */}
        {activeTab === 'PROFILE' && (
          <ProfileView
            profile={profile}
            progress={progress}
            mode={mode}
            onModeChange={(next) => { setMode(next); soundEngine.playClick(); }}
            onToggleSound={toggleSound}
            onToggleHaptics={toggleHaptics}
            onSaveName={async (nextName) => {
              const cleaned = nextName.trim().slice(0, 32) || 'Player';
              updateProgress((prev) => ({ ...prev, displayName: cleaned }));
              if (fbUser && profile) {
                const saved = await updateProfileDisplayName(fbUser, cleaned);
                setProfile((p) => (p ? { ...p, displayName: saved } : null));
              }
              showToast('Display name saved!', 'good');
            }}
            onSignIn={() => void handleSignIn()}
            onSignOut={() => void handleSignOut()}
            onOpenReport={() => setReportOpen(true)}
            onManualSync={async () => {
              if (!fbUser || !profile) return;
              await syncProgressMilestone(fbUser, progress, levelId, mode, getDiagnosis(progress.bestIq ?? 100).title);
              showToast('Synced to cloud!', 'good');
            }}
          />
        )}

        {/* OPS CONSOLE TAB (Moderator / Admin only) */}
        {activeTab === 'OPS' && isMod && profile && (
          <OpsConsoleView
            profile={profile}
            levelConfigs={levelConfigs}
            onRefreshConfigs={refreshLevelConfigs}
            onToast={showToast}
          />
        )}
      </main>

      {/* Mobile Bottom Tab Bar (Thumb Zone Anchor) */}
      <nav
        aria-label="Mobile navigation"
        className="pb-safe fixed inset-x-0 bottom-0 z-40 border-t-2 border-[#111318] bg-white/95 backdrop-blur-md lg:hidden"
      >
        <div className={`grid h-[60px] items-center ${isMod ? 'grid-cols-5' : 'grid-cols-4'}`}>
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => { soundEngine.playClick(); haptics.tap(); setActiveTab(item.id); }}
                className={`flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-bold ${
                  active ? 'text-[#1D4ED8]' : 'text-slate-500'
                }`}
              >
                <Icon className="h-5 w-5" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      <ReportSheet
        open={reportOpen}
        levelId={levelId}
        user={fbUser}
        displayName={progress.displayName}
        onClose={() => setReportOpen(false)}
        onSignIn={() => void handleSignIn()}
        onToast={showToast}
      />
    </div>
  );
}
