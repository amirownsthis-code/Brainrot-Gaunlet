import { useState } from 'react';
import { Check, Lock, Play, Search } from 'lucide-react';
import { LEVEL_CATALOG } from '../../data/levels';
import { WORLDS } from '../../lib/types';
import type { LevelConfigRecord, WorldId } from '../../lib/types';

interface LevelsViewProps {
  currentLevel: number;
  unlockedLevel: number;
  clearedLevels: number[];
  levelConfigs: Record<number, LevelConfigRecord>;
  isAdmin: boolean;
  onSelectLevel: (levelId: number) => void;
}

export function LevelsView({
  currentLevel,
  unlockedLevel,
  clearedLevels,
  levelConfigs,
  isAdmin,
  onSelectLevel,
}: LevelsViewProps) {
  const [selectedWorld, setSelectedWorld] = useState<WorldId | 'ALL'>('ALL');
  const [search, setSearch] = useState('');

  const filtered = LEVEL_CATALOG.filter((lvl) => {
    if (selectedWorld !== 'ALL' && lvl.world !== selectedWorld) return false;
    if (search.trim()) {
      const q = search.trim().toLowerCase();
      return (
        lvl.title.toLowerCase().includes(q) ||
        lvl.tag.toLowerCase().includes(q) ||
        String(lvl.id) === q
      );
    }
    return true;
  });

  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-extrabold tracking-tight">All 67 Levels</h1>
          <p className="mt-1 text-sm text-slate-600 tabular-nums">
            {clearedLevels.length} of 67 cleared · 5 worlds · Unique twist on every stage
          </p>
        </div>

        <label className="relative block w-full sm:w-60">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Find level or tag..."
            className="w-full rounded-xl border-2 border-[#111318] bg-white py-2.5 pl-9 pr-3 text-sm focus-visible:outline-2 focus-visible:outline-[#1D4ED8]"
          />
        </label>
      </div>

      {/* World filter tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedWorld('ALL')}
          className={`min-h-[40px] shrink-0 cursor-pointer rounded-xl border-2 border-[#111318] px-3.5 text-xs font-bold whitespace-nowrap ${
            selectedWorld === 'ALL' ? 'bg-[#111318] text-white' : 'bg-white text-[#111318]'
          }`}
        >
          All (67)
        </button>
        {WORLDS.map((w) => (
          <button
            key={w.id}
            type="button"
            onClick={() => setSelectedWorld(w.id)}
            className={`min-h-[40px] shrink-0 cursor-pointer rounded-xl border-2 border-[#111318] px-3.5 text-xs font-bold whitespace-nowrap ${
              selectedWorld === w.id ? 'bg-[#1D4ED8] text-white' : 'bg-white text-[#111318]'
            }`}
          >
            W{w.id}: {w.name}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="ink-card rounded-2xl p-8 text-center text-sm text-slate-600">
          No levels matched &ldquo;{search}&rdquo;.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((lvl) => {
            const cleared = clearedLevels.includes(lvl.id);
            const cfg = levelConfigs[lvl.id];
            const disabledByAdmin = cfg ? !cfg.enabled : false;
            // All levels unlocked for easy testing? Keep progression honest, but Admin can jump anywhere!
            const unlocked = isAdmin || cleared || lvl.id <= Math.max(unlockedLevel, 14);
            const isCurrent = lvl.id === currentLevel;

            return (
              <button
                key={lvl.id}
                type="button"
                disabled={(!unlocked || disabledByAdmin) && !isAdmin}
                onClick={() => onSelectLevel(lvl.id)}
                className={`ink-btn flex min-h-[76px] items-start justify-between gap-3 rounded-2xl p-4 text-left ${
                  disabledByAdmin
                    ? 'bg-slate-200 text-slate-500'
                    : isCurrent
                      ? 'bg-[#1D4ED8] text-white'
                      : cleared
                        ? 'bg-[#ECFCCB] text-[#111318]'
                        : 'bg-white text-[#111318]'
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold tabular-nums opacity-75">
                    <span>#{lvl.id.toString().padStart(2, '0')}</span>
                    <span aria-hidden="true">·</span>
                    <span>W{lvl.world}</span>
                    <span aria-hidden="true">·</span>
                    <span className="truncate">{lvl.tag}</span>
                  </div>
                  <div className="mt-0.5 truncate font-display text-base font-extrabold">{lvl.title}</div>
                  {disabledByAdmin && (
                    <div className="mt-0.5 text-[11px] font-bold text-[#DC2626]">Temporarily disabled</div>
                  )}
                </div>
                <span className="mt-1 shrink-0" aria-hidden="true">
                  {cleared ? (
                    <Check className="h-5 w-5 stroke-[3]" />
                  ) : !unlocked ? (
                    <Lock className="h-4 w-4 opacity-50" />
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </span>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
