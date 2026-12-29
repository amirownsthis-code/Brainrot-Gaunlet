import type { SavedProgress } from './types';
import { TOTAL_LEVELS } from './types';

const STORAGE_KEY = 'brainrot-gauntlet-progress-v2';

const DEFAULT_PROGRESS: SavedProgress = {
  bestIq: null,
  bestTimeSec: null,
  totalBamboozles: 0,
  completedRuns: 0,
  unlockedStage: 1,
  clearedStages: [],
  muted: false,
  haptics: true,
  displayName: 'Player',
};

export function loadProgress(): SavedProgress {
  if (typeof window === 'undefined') return DEFAULT_PROGRESS;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY) || window.localStorage.getItem('brainrot-gauntlet-progress-v1');
    if (!raw) return DEFAULT_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<SavedProgress>;
    return {
      bestIq: typeof parsed.bestIq === 'number' ? Math.max(-9999, Math.min(100, Math.trunc(parsed.bestIq))) : null,
      bestTimeSec: typeof parsed.bestTimeSec === 'number' ? Math.max(0, Math.trunc(parsed.bestTimeSec)) : null,
      totalBamboozles: typeof parsed.totalBamboozles === 'number' ? Math.max(0, Math.trunc(parsed.totalBamboozles)) : 0,
      completedRuns: typeof parsed.completedRuns === 'number' ? Math.max(0, Math.trunc(parsed.completedRuns)) : 0,
      unlockedStage:
        typeof parsed.unlockedStage === 'number'
          ? Math.max(1, Math.min(TOTAL_LEVELS, Math.trunc(parsed.unlockedStage)))
          : 1,
      clearedStages: Array.isArray(parsed.clearedStages)
        ? Array.from(
            new Set(
              parsed.clearedStages.filter(
                (n): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= TOTAL_LEVELS
              )
            )
          ).slice(0, TOTAL_LEVELS)
        : [],
      muted: Boolean(parsed.muted),
      haptics: parsed.haptics !== false,
      displayName: typeof parsed.displayName === 'string' && parsed.displayName.trim() ? parsed.displayName.trim().slice(0, 32) : 'Player',
    };
  } catch {
    return DEFAULT_PROGRESS;
  }
}

export function saveProgress(progress: SavedProgress): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota issues
  }
}
