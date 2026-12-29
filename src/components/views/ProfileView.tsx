import { useEffect, useState } from 'react';
import { Download, LogIn, LogOut, Save, Smartphone, Vibrate, Volume2, VolumeX, WifiOff } from 'lucide-react';
import { fetchReports } from '../../lib/db';
import { useOnlineStatus, usePWAInstall } from '../../hooks/usePWA';
import type { CloudUserProfile, GameMode, LevelReportRecord, SavedProgress } from '../../lib/types';

interface ProfileViewProps {
  profile: CloudUserProfile | null;
  progress: SavedProgress;
  mode: GameMode;
  onModeChange: (next: GameMode) => void;
  onToggleSound: () => void;
  onToggleHaptics: () => void;
  onSaveName: (name: string) => Promise<void>;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenReport: () => void;
  onManualSync: () => Promise<void>;
}

export function ProfileView({
  profile,
  progress,
  mode,
  onModeChange,
  onToggleSound,
  onToggleHaptics,
  onSaveName,
  onSignIn,
  onSignOut,
  onOpenReport,
  onManualSync,
}: ProfileViewProps) {
  const [nameInput, setNameInput] = useState(progress.displayName);
  const [savingName, setSavingName] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [myReports, setMyReports] = useState<LevelReportRecord[]>([]);
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const isOnline = useOnlineStatus();
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  useEffect(() => {
    setNameInput(progress.displayName);
  }, [progress.displayName]);

  useEffect(() => {
    if (!profile) return;
    fetchReports(false, profile.uid)
      .then(setMyReports)
      .catch(() => setMyReports([]));
  }, [profile]);

  const handleSaveName = async () => {
    setSavingName(true);
    try {
      await onSaveName(nameInput);
    } finally {
      setSavingName(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl space-y-5">
      <div>
        <h1 className="font-display text-3xl font-extrabold tracking-tight">Player Profile</h1>
        <p className="mt-1 text-sm text-slate-600">
          Cloud sync, Android install, game preferences, and submitted reports
        </p>
      </div>

      {/* Account Card */}
      <div className="ink-card rounded-2xl p-5 space-y-4">
        {profile ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="font-display text-xl font-extrabold">{profile.displayName}</div>
                <div className="text-xs text-slate-500">
                  {profile.email} · Role: <strong className="uppercase text-[#1D4ED8]">{profile.role}</strong>
                </div>
                {profile.banned && (
                  <div className="mt-1 text-xs font-bold text-[#DC2626]">
                    Account restricted from cloud leaderboard updates.
                  </div>
                )}
              </div>
              <button type="button" onClick={onSignOut} className="ink-btn flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold">
                <LogOut className="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 border-t border-slate-100 pt-4">
              <input
                type="text"
                maxLength={32}
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                aria-label="Player display name"
                className="min-h-[44px] flex-1 rounded-xl border-2 border-[#111318] bg-white px-3 text-sm font-bold"
              />
              <button
                type="button"
                disabled={savingName}
                onClick={() => void handleSaveName()}
                className="ink-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-[#A3E635] px-4 text-xs font-extrabold"
              >
                <Save className="h-4 w-4" />
                <span>{savingName ? 'Saving...' : 'Save Name'}</span>
              </button>
              <button
                type="button"
                disabled={syncing || !isOnline}
                onClick={async () => {
                  setSyncing(true);
                  try { await onManualSync(); } finally { setSyncing(false); }
                }}
                className="ink-btn flex min-h-[44px] items-center gap-1.5 rounded-xl bg-white px-4 text-xs font-bold"
              >
                <span>{syncing ? 'Syncing...' : 'Sync Cloud'}</span>
              </button>
            </div>
          </>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-extrabold">Playing as Guest (Local Save)</h2>
              <p className="mt-1 text-xs text-slate-600">
                Sign in with Google to back up all 67 levels across devices and join global rankings.
              </p>
            </div>
            <button type="button" onClick={onSignIn} className="ink-btn flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 text-xs font-extrabold text-white">
              <LogIn className="h-4 w-4" />
              <span>Sign in</span>
            </button>
          </div>
        )}
      </div>

      {/* Android Install Card */}
      <div className="ink-card rounded-2xl p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Smartphone className="mt-0.5 h-5 w-5 shrink-0 text-[#1D4ED8]" />
            <div>
              <h2 className="font-display text-base font-extrabold">Install as Android Mobile Game</h2>
              <p className="mt-0.5 text-xs text-slate-600">
                {isInstalled
                  ? 'Running in standalone mobile app mode with offline cache enabled.'
                  : 'Install to your home screen for fullscreen portrait gameplay and offline play.'}
              </p>
            </div>
          </div>
          {!isOnline && (
            <span className="flex items-center gap-1 text-xs font-bold text-[#B45309]">
              <WifiOff className="h-4 w-4" />Offline
            </span>
          )}
        </div>

        {!isInstalled && isInstallable && (
          <button type="button" onClick={() => void install()} className="ink-btn flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-5 text-xs font-extrabold text-white">
            <Download className="h-4 w-4" />
            <span>Install on Android</span>
          </button>
        )}

        {!isInstalled && isIOS && (
          <button type="button" onClick={() => setShowIOSGuide((v) => !v)} className="ink-btn min-h-[44px] rounded-xl bg-white px-4 text-xs font-bold">
            How to install on iOS
          </button>
        )}

        {showIOSGuide && (
          <p className="rounded-lg bg-[#FEF9C3] p-3 text-xs text-[#111318]">
            Tap Safari&rsquo;s <strong>Share</strong> icon, then choose <strong>Add to Home Screen</strong>.
          </p>
        )}

        <p className="border-t border-slate-100 pt-3 text-xs text-slate-500">
          Native APK packaging: a <code className="font-mono">capacitor.config.json</code> is included so you can wrap the built <code className="font-mono">dist/</code> folder into an Android Studio APK/AAB anytime.
        </p>
      </div>

      {/* Controls & Preferences */}
      <div className="ink-card rounded-2xl p-5 space-y-4">
        <h2 className="font-display text-base font-extrabold">Preferences</h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button type="button" onClick={onToggleSound} className="ink-btn flex min-h-[48px] items-center justify-between rounded-xl bg-white px-4 text-sm font-bold">
            <span className="flex items-center gap-2">
              {progress.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
              Sound Effects
            </span>
            <span className="font-mono text-xs">{progress.muted ? 'OFF' : 'ON'}</span>
          </button>
          <button type="button" onClick={onToggleHaptics} className="ink-btn flex min-h-[48px] items-center justify-between rounded-xl bg-white px-4 text-sm font-bold">
            <span className="flex items-center gap-2">
              <Vibrate className="h-4 w-4" />
              Haptics (Android)
            </span>
            <span className="font-mono text-xs">{progress.haptics ? 'ON' : 'OFF'}</span>
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <span className="text-sm font-bold">Game Mode</span>
          <div className="inline-flex rounded-xl border-2 border-[#111318] bg-white p-1">
            <button type="button" onClick={() => onModeChange('NORMAL')} className={`min-h-[36px] rounded-lg px-3 text-xs font-bold ${mode === 'NORMAL' ? 'bg-[#111318] text-white' : 'text-slate-600'}`}>Normal</button>
            <button type="button" onClick={() => onModeChange('HARDCORE')} className={`min-h-[36px] rounded-lg px-3 text-xs font-bold ${mode === 'HARDCORE' ? 'bg-[#DC2626] text-white' : 'text-slate-600'}`}>Hardcore (3 Lives)</button>
          </div>
        </div>
      </div>

      {/* Reports Summary */}
      {profile && (
        <div className="ink-card rounded-2xl p-5 space-y-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-base font-extrabold">My Level Reports</h2>
            <button type="button" onClick={onOpenReport} className="ink-btn min-h-[40px] rounded-xl bg-white px-3.5 text-xs font-bold">
              New Report
            </button>
          </div>
          {myReports.length === 0 ? (
            <p className="text-xs text-slate-500">No reports submitted yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-xs">
              {myReports.map((r) => (
                <li key={r.id} className="py-2.5">
                  <div className="flex items-center justify-between font-bold">
                    <span>Level #{r.levelId} · {r.category}</span>
                    <span className="font-mono uppercase text-[#1D4ED8]">{r.status}</span>
                  </div>
                  <p className="mt-0.5 text-slate-600">{r.message}</p>
                  {r.resolutionNote && <p className="mt-1 font-medium text-[#16A34A]">Reply: {r.resolutionNote}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
