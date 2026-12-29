import { useEffect, useState } from 'react';
import { CheckCircle2, RefreshCw, Shield, Sliders, Users } from 'lucide-react';
import {
  adminSetUserBan,
  adminSetUserRole,
  fetchAdminUsers,
  fetchAuditLogs,
  fetchReports,
  triageReport,
  upsertLevelConfig,
} from '../../lib/db';
import type {
  AuditLogRecord,
  CloudUserProfile,
  LevelConfigRecord,
  LevelReportRecord,
  UserRole,
} from '../../lib/types';

interface OpsConsoleViewProps {
  profile: CloudUserProfile;
  levelConfigs: Record<number, LevelConfigRecord>;
  onRefreshConfigs: () => Promise<void>;
  onToast: (message: string, tone?: 'info' | 'warn' | 'good') => void;
}

type OpsSubTab = 'REPORTS' | 'USERS' | 'LEVELS' | 'AUDIT';

export function OpsConsoleView({ profile, levelConfigs, onRefreshConfigs, onToast }: OpsConsoleViewProps) {
  const isAdmin = profile.role === 'admin';
  const [subTab, setSubTab] = useState<OpsSubTab>('REPORTS');
  const [reports, setReports] = useState<LevelReportRecord[]>([]);
  const [users, setUsers] = useState<CloudUserProfile[]>([]);
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [loading, setLoading] = useState(false);

  // Live-ops level tuning state
  const [targetLvl, setTargetLvl] = useState(1);
  const [lvlEnabled, setLvlEnabled] = useState(true);
  const [lvlHint, setLvlHint] = useState('');
  const [lvlNote, setLvlNote] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const [reps, audit] = await Promise.all([
        fetchReports(true, profile.uid),
        fetchAuditLogs(),
      ]);
      setReports(reps);
      setLogs(audit);
      if (isAdmin) {
        const u = await fetchAdminUsers();
        setUsers(u);
      }
    } catch {
      onToast('Could not load ops data.', 'warn');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile.uid, isAdmin]);

  useEffect(() => {
    const cfg = levelConfigs[targetLvl];
    setLvlEnabled(cfg ? cfg.enabled : true);
    setLvlHint(cfg ? cfg.bonusHint : '');
    setLvlNote(cfg ? cfg.note : '');
  }, [targetLvl, levelConfigs]);

  const handleTriage = async (reportId: string, status: 'reviewing' | 'resolved' | 'dismissed') => {
    try {
      await triageReport(profile.uid, isAdmin ? 'admin' : 'moderator', reportId, status, `Marked ${status} by ${profile.role}.`);
      onToast(`Report marked ${status}.`, 'good');
      void loadAll();
    } catch {
      onToast('Failed to update report.', 'warn');
    }
  };

  const handleSaveLevelCfg = async () => {
    try {
      await upsertLevelConfig(profile.uid, targetLvl, lvlEnabled, lvlHint, lvlNote);
      await onRefreshConfigs();
      onToast(`Level #${targetLvl} live config saved.`, 'good');
      void loadAll();
    } catch {
      onToast('Could not save level config.', 'warn');
    }
  };

  const handleRole = async (targetUid: string, nextRole: UserRole) => {
    try {
      await adminSetUserRole(profile.uid, targetUid, nextRole);
      onToast(`Updated role to ${nextRole}.`, 'good');
      void loadAll();
    } catch {
      onToast('Role update failed.', 'warn');
    }
  };

  const handleBan = async (targetUid: string, banned: boolean) => {
    try {
      await adminSetUserBan(profile.uid, targetUid, banned);
      onToast(banned ? 'User banned.' : 'User unbanned.', 'info');
      void loadAll();
    } catch {
      onToast('Ban toggle failed.', 'warn');
    }
  };

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 font-display text-3xl font-extrabold tracking-tight">
            <Shield className="h-6 w-6 text-[#1D4ED8]" />
            <span>{isAdmin ? 'Admin Console' : 'Moderation Queue'}</span>
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Role-based access active · Signed in as <strong className="uppercase">{profile.role}</strong>
          </p>
        </div>
        <button type="button" onClick={() => void loadAll()} disabled={loading} className="ink-btn flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-4 text-xs font-bold">
          <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* Sub-navigation */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button type="button" onClick={() => setSubTab('REPORTS')} className={`min-h-[40px] shrink-0 rounded-xl border-2 border-[#111318] px-4 text-xs font-bold ${subTab === 'REPORTS' ? 'bg-[#111318] text-white' : 'bg-white'}`}>
          Reports ({reports.filter((r) => r.status === 'open').length} open)
        </button>
        {isAdmin && (
          <>
            <button type="button" onClick={() => setSubTab('USERS')} className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border-2 border-[#111318] px-4 text-xs font-bold ${subTab === 'USERS' ? 'bg-[#111318] text-white' : 'bg-white'}`}>
              <Users className="h-3.5 w-3.5" />Users &amp; Roles
            </button>
            <button type="button" onClick={() => setSubTab('LEVELS')} className={`flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-xl border-2 border-[#111318] px-4 text-xs font-bold ${subTab === 'LEVELS' ? 'bg-[#111318] text-white' : 'bg-white'}`}>
              <Sliders className="h-3.5 w-3.5" />Level Live-Ops
            </button>
          </>
        )}
        <button type="button" onClick={() => setSubTab('AUDIT')} className={`min-h-[40px] shrink-0 rounded-xl border-2 border-[#111318] px-4 text-xs font-bold ${subTab === 'AUDIT' ? 'bg-[#111318] text-white' : 'bg-white'}`}>
          Audit Log ({logs.length})
        </button>
      </div>

      {/* Reports */}
      {subTab === 'REPORTS' && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="ink-card rounded-2xl p-6 text-center text-sm text-slate-500">All clear. No reports queued.</div>
          ) : (
            reports.map((r) => {
              const locked = !isAdmin && (r.status === 'resolved' || r.status === 'dismissed');
              return (
                <div key={r.id} className="ink-card rounded-2xl p-4">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <div className="font-mono text-xs font-bold text-[#1D4ED8]">
                        Level #{r.levelId} · {r.category} · {r.status.toUpperCase()}
                      </div>
                      <p className="mt-1 text-sm font-bold text-[#111318]">{r.message}</p>
                      <p className="mt-0.5 text-xs text-slate-500">From {r.authorName}</p>
                    </div>
                    {!locked && (
                      <div className="flex gap-2">
                        <button type="button" onClick={() => void handleTriage(r.id, 'reviewing')} className="min-h-[36px] rounded-lg border-2 border-[#111318] bg-[#FEF3C7] px-3 text-xs font-bold">Review</button>
                        <button type="button" onClick={() => void handleTriage(r.id, 'resolved')} className="min-h-[36px] rounded-lg border-2 border-[#111318] bg-[#A3E635] px-3 text-xs font-bold">Resolve</button>
                        <button type="button" onClick={() => void handleTriage(r.id, 'dismissed')} className="min-h-[36px] rounded-lg border-2 border-[#111318] bg-white px-3 text-xs font-bold">Dismiss</button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Users & RBAC */}
      {subTab === 'USERS' && isAdmin && (
        <div className="ink-card overflow-x-auto rounded-2xl">
          <table className="w-full text-left text-xs">
            <thead className="border-b-2 border-[#111318] bg-[#F1F5F9]">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3 text-right">Status</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.uid} className="border-b border-slate-100 last:border-b-0">
                  <td className="px-4 py-3">
                    <div className="font-bold text-[#111318]">{u.displayName}</div>
                    <div className="text-slate-500">{u.email}</div>
                  </td>
                  <td className="px-4 py-3">
                    <select
                      value={u.role}
                      disabled={u.uid === profile.uid}
                      onChange={(e) => void handleRole(u.uid, e.target.value as UserRole)}
                      className="rounded-lg border-2 border-[#111318] bg-white px-2 py-1.5 font-bold"
                    >
                      <option value="player">player</option>
                      <option value="moderator">moderator</option>
                      <option value="admin">admin</option>
                    </select>
                  </td>
                  <td className="px-4 py-3 text-right">
                    {u.uid === profile.uid ? (
                      <span className="font-bold text-slate-400">You</span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => void handleBan(u.uid, !u.banned)}
                        className={`min-h-[34px] rounded-lg border-2 border-[#111318] px-3 font-bold ${u.banned ? 'bg-[#A3E635]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}
                      >
                        {u.banned ? 'Unban' : 'Ban'}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Live-Ops Level Tuning */}
      {subTab === 'LEVELS' && isAdmin && (
        <div className="ink-card rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="text-xs font-bold">
              Level Number (1–67)
              <input
                type="number"
                min={1}
                max={67}
                value={targetLvl}
                onChange={(e) => setTargetLvl(Math.max(1, Math.min(67, Number(e.target.value) || 1)))}
                className="mt-1 w-full rounded-xl border-2 border-[#111318] bg-white px-3 py-2 font-mono text-sm"
              />
            </label>
            <div className="flex items-end">
              <button type="button" onClick={() => setLvlEnabled((v) => !v)} className={`ink-btn min-h-[42px] w-full rounded-xl text-xs font-extrabold ${lvlEnabled ? 'bg-[#A3E635]' : 'bg-[#FEE2E2] text-[#991B1B]'}`}>
                {lvlEnabled ? 'Level Enabled' : 'Level Disabled (Maintenance)'}
              </button>
            </div>
          </div>
          <label className="block text-xs font-bold">
            Live Bonus Hint (shown to all players)
            <input
              type="text"
              maxLength={200}
              value={lvlHint}
              onChange={(e) => setLvlHint(e.target.value)}
              placeholder="Optional extra hint for tricky levels..."
              className="mt-1 w-full rounded-xl border-2 border-[#111318] bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <label className="block text-xs font-bold">
            Admin Note
            <input
              type="text"
              maxLength={160}
              value={lvlNote}
              onChange={(e) => setLvlNote(e.target.value)}
              placeholder="Internal reason for override..."
              className="mt-1 w-full rounded-xl border-2 border-[#111318] bg-white px-3 py-2 text-sm font-normal"
            />
          </label>
          <button type="button" onClick={() => void handleSaveLevelCfg()} className="ink-btn flex min-h-[46px] items-center gap-2 rounded-xl bg-[#1D4ED8] px-6 text-sm font-extrabold text-white">
            <CheckCircle2 className="h-4 w-4" />Save Live Override
          </button>
        </div>
      )}

      {/* Immutable Audit Log */}
      {subTab === 'AUDIT' && (
        <div className="ink-card rounded-2xl p-4">
          {logs.length === 0 ? (
            <p className="text-center text-xs text-slate-500">No moderation actions logged yet.</p>
          ) : (
            <ul className="divide-y divide-slate-100 text-xs">
              {logs.map((l) => (
                <li key={l.id} className="py-2.5">
                  <div className="font-mono font-bold text-[#1D4ED8]">
                    {l.actorRole.toUpperCase()} · {l.action}
                  </div>
                  <div className="mt-0.5 text-slate-700">{l.summary}</div>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
