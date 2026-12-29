export type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER' | 'VICTORY';

export type GameMode = 'NORMAL' | 'HARDCORE';

export type UserRole = 'player' | 'moderator' | 'admin';

export type AppTab = 'PLAY' | 'LEVELS' | 'RANKS' | 'PROFILE' | 'OPS';

export type WorldId = 1 | 2 | 3 | 4 | 5;

export interface WorldMeta {
  id: WorldId;
  name: string;
  range: [number, number];
  accent: string;
  tagline: string;
}

export interface StageMeta {
  id: number;
  world: WorldId;
  title: string;
  subtitle: string;
  hint: string;
  tag: string;
  penalty: number;
}

export interface StageProps {
  levelId: number;
  onPass: (customToast?: string) => void;
  onFail: (reason: string, penalty?: number) => void;
  onToast: (message: string, tone?: 'info' | 'warn' | 'good') => void;
  soundEnabled: boolean;
  failCount: number;
}

export interface SavedProgress {
  bestIq: number | null;
  bestTimeSec: number | null;
  totalBamboozles: number;
  completedRuns: number;
  unlockedStage: number;
  clearedStages: number[];
  muted: boolean;
  haptics: boolean;
  displayName: string;
}

export interface CloudUserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  banned: boolean;
}

export interface LeaderboardEntry {
  ownerId: string;
  displayName: string;
  bestIq: number;
  levelsCleared: number;
  highestLevel: number;
  totalBamboozles: number;
  bestTimeSec: number;
  diagnosis: string;
  isFlagged: boolean;
}

export interface LevelReportRecord {
  id: string;
  authorId: string;
  authorName: string;
  levelId: number;
  category: 'bug' | 'unfair' | 'idea' | 'typo';
  message: string;
  status: 'open' | 'reviewing' | 'resolved' | 'dismissed';
  resolutionNote?: string;
}

export interface LevelConfigRecord {
  levelId: number;
  enabled: boolean;
  bonusHint: string;
  note: string;
  updatedBy: string;
}

export interface AuditLogRecord {
  id: string;
  actorId: string;
  actorRole: 'moderator' | 'admin';
  action: string;
  targetId: string;
  summary: string;
}

export const TOTAL_LEVELS = 67;

export const WORLDS: WorldMeta[] = [
  { id: 1, name: 'Warmup Traps', range: [1, 14], accent: '#1D4ED8', tagline: 'Trust nothing. Not even the wording.' },
  { id: 2, name: 'Reflex & Physics', range: [15, 28], accent: '#0F766E', tagline: 'Fast thumbs, slippery physics, pure chaos.' },
  { id: 3, name: 'Gaslight Logic', range: [29, 42], accent: '#B45309', tagline: 'Your brain insists it knows. It does not.' },
  { id: 4, name: 'Cursed UI', range: [43, 56], accent: '#9333EA', tagline: 'Every annoying dark pattern ever invented.' },
  { id: 5, name: '67th Dimension', range: [57, 67], accent: '#DC2626', tagline: 'Final gauntlet ending at Level 67 Boss.' },
];
