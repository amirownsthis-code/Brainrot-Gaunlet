import { useEffect, useState } from 'react';
import { Flag, LogIn, RefreshCw, Trophy } from 'lucide-react';
import { fetchLeaderboard, flagLeaderboardPlayer } from '../../lib/db';
import { formatTime } from '../../lib/roasts';
import type { CloudUserProfile, LeaderboardEntry } from '../../lib/types';

interface RanksViewProps {
  profile: CloudUserProfile | null;
  onSignIn: () => void;
  onToast: (message: string, tone?: 'info' | 'warn' | 'good') => void;
}

export function RanksView({ profile, onSignIn, onToast }: RanksViewProps) {
  const [rows, setRows] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isMod = profile?.role === 'moderator' || profile?.role === 'admin';

  const load = async () => {
    if (!profile) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchLeaderboard(isMod);
      setRows(data);
    } catch {
      setError('Could not load leaderboard right now. Check connection and try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (profile) void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.uid, isMod]);

  const toggleFlag = async (entry: LeaderboardEntry) => {
    if (!profile || !isMod) return;
    try {
      await flagLeaderboardPlayer(profile.uid, profile.role === 'admin' ? 'admin' : 'moderator', entry.ownerId, !entry.isFlagged);
      onToast(entry.isFlagged ? 'Entry restored.' : 'Entry flagged from public board.', 'info');
      void load();
    } catch {
      onToast('Could not update flag.', 'warn');
    }
  };

  if (!profile) {
    return (
      <section className="mx-auto max-w-lg py-6 text-center">
        <div className="ink-card rounded-2xl p-8">
          <Trophy className="mx-auto h-12 w-12 text-[#F59E0B]" />
          <h1 className="mt-3 font-display text-3xl font-extrabold">Global Rankings</h1>
          <p className="mt-2 text-sm text-slate-600">
            Sign in with Google to sync your 67-level progress and compete on the live cloud leaderboard.
          </p>
          <button
            type="button"
            onClick={onSignIn}
            className="ink-btn mx-auto mt-6 flex min-h-[48px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-6 font-display text-base font-extrabold text-white"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign in with Google</span>
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">Global Rankings</h1>
          <p className="mt-1 text-sm text-slate-600">
            Top 50 verified players · Ordered by levels cleared, then best IQ
          </p>
        </div>
        <button
          type="button"
          onClick={() => void load()}
          disabled={loading}
          className="ink-btn flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {error && (
        <div className="rounded-xl border-2 border-[#111318] bg-[#FEE2E2] p-4 text-sm font-bold text-[#991B1B]">
          {error}
        </div>
      )}

      {loading && rows.length === 0 ? (
        <div className="ink-card rounded-2xl p-8 text-center text-sm text-slate-500">Loading rankings...</div>
      ) : rows.length === 0 ? (
        <div className="ink-card rounded-2xl p-8 text-center text-sm text-slate-600">
          No ranked runs yet. Beat a few levels to claim the top spot!
        </div>
      ) : (
        <div className="ink-card overflow-hidden rounded-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b-2 border-[#111318] bg-[#F1F5F9] text-xs font-bold text-slate-600">
                <tr>
                  <th className="px-4 py-3">Rank</th>
                  <th className="px-4 py-3">Player</th>
                  <th className="px-4 py-3 text-right">Cleared</th>
                  <th className="px-4 py-3 text-right">Best IQ</th>
                  <th className="hidden px-4 py-3 text-right sm:table-cell">Best Time</th>
                  {isMod && <th className="px-4 py-3 text-right">Mod</th>}
                </tr>
              </thead>
              <tbody>
                {rows.map((row, idx) => {
                  const isMe = row.ownerId === profile.uid;
                  return (
                    <tr
                      key={row.ownerId}
                      className={`border-b border-slate-100 last:border-b-0 ${isMe ? 'bg-[#EFF6FF]' : ''} ${row.isFlagged ? 'opacity-60' : ''}`}
                    >
                      <td className="px-4 py-3 font-mono font-bold tabular-nums">#{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-[#111318]">
                          {row.displayName} {isMe && <span className="text-xs text-[#1D4ED8]">(You)</span>}
                          {row.isFlagged && <span className="ml-2 text-xs text-[#DC2626]">Flagged</span>}
                        </div>
                        <div className="text-xs text-slate-500">{row.diagnosis}</div>
                      </td>
                      <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">{row.levelsCleared}/67</td>
                      <td className="px-4 py-3 text-right font-mono font-bold tabular-nums">{row.bestIq}</td>
                      <td className="hidden px-4 py-3 text-right font-mono text-slate-600 tabular-nums sm:table-cell">
                        {row.bestTimeSec > 0 ? formatTime(row.bestTimeSec) : '—'}
                      </td>
                      {isMod && (
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => void toggleFlag(row)}
                            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg border-2 border-[#111318] bg-white px-2.5 text-xs font-bold hover:bg-[#FEE2E2]"
                          >
                            <Flag className="h-3.5 w-3.5" />
                            <span>{row.isFlagged ? 'Unflag' : 'Flag'}</span>
                          </button>
                        </td>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </section>
  );
}
