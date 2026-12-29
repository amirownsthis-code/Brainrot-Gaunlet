import type { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import { BOOTSTRAPPED_ADMIN_EMAIL, db, handleFirestoreError, OperationType } from './firebase';
import type {
  AuditLogRecord,
  CloudUserProfile,
  GameMode,
  LeaderboardEntry,
  LevelConfigRecord,
  LevelReportRecord,
  SavedProgress,
  UserRole,
} from './types';
import { TOTAL_LEVELS } from './types';

const clampInt = (n: number, min: number, max: number) => Math.max(min, Math.min(max, Math.trunc(n)));
const sanitizeText = (raw: string, maxLen: number, fallback: string) => {
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  return (cleaned || fallback).slice(0, maxLen);
};

export async function resolveUserRole(user: User): Promise<UserRole> {
  if (user.emailVerified && user.email === BOOTSTRAPPED_ADMIN_EMAIL) {
    return 'admin';
  }
  const rolePath = `roles/${user.uid}`;
  try {
    const snap = await getDoc(doc(db, 'roles', user.uid));
    if (snap.exists()) {
      const r = snap.data().role;
      if (r === 'admin' || r === 'moderator') return r;
    }
  } catch {
    // Non-admins without a role doc default cleanly to player.
  }
  return 'player';
}

export async function bootstrapSignedInUser(
  user: User,
  local: SavedProgress,
  diagnosis: string
): Promise<{ profile: CloudUserProfile; cloudCleared: number[]; cloudUnlocked: number; cloudBestIq: number | null; cloudBamboozles: number }> {
  const safeName = sanitizeText(local.displayName || user.displayName || 'Player', 32, 'Player');
  const trustedRole = await resolveUserRole(user);

  const userRef = doc(db, 'users', user.uid);
  const userPath = `users/${user.uid}`;
  let banned = false;

  try {
    const existingUser = await getDoc(userRef);
    if (!existingUser.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: (user.email || '').slice(0, 180),
        displayName: safeName,
        role: 'player',
        banned: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      banned = Boolean(existingUser.data().banned);
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, userPath);
  }

  let mergedCleared = Array.from(new Set(local.clearedStages.filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_LEVELS))).slice(0, TOTAL_LEVELS);
  let mergedUnlocked = clampInt(local.unlockedStage, 1, TOTAL_LEVELS);
  let mergedBestIq = local.bestIq !== null ? clampInt(local.bestIq, -9999, 100) : null;
  let mergedBamboozles = clampInt(local.totalBamboozles, 0, 100000);

  if (!banned) {
    const progressRef = doc(db, 'users', user.uid, 'progress', 'main');
    const progressPath = `users/${user.uid}/progress/main`;
    try {
      const pSnap = await getDoc(progressRef);
      if (pSnap.exists()) {
        const d = pSnap.data();
        const remoteCleared = Array.isArray(d.clearedLevels)
          ? d.clearedLevels.filter((n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 1 && n <= TOTAL_LEVELS)
          : [];
        mergedCleared = Array.from(new Set([...mergedCleared, ...remoteCleared])).slice(0, TOTAL_LEVELS);
        mergedUnlocked = clampInt(Math.max(mergedUnlocked, typeof d.unlockedLevel === 'number' ? d.unlockedLevel : 1), 1, TOTAL_LEVELS);
        const remoteBest = typeof d.bestRunIq === 'number' ? clampInt(d.bestRunIq, -9999, 100) : null;
        mergedBestIq = mergedBestIq === null ? remoteBest : remoteBest === null ? mergedBestIq : Math.max(mergedBestIq, remoteBest);
        mergedBamboozles = clampInt(Math.max(mergedBamboozles, typeof d.totalBamboozles === 'number' ? d.totalBamboozles : 0), 0, 100000);

        await updateDoc(progressRef, {
          currentLevel: clampInt(mergedUnlocked, 1, TOTAL_LEVELS),
          unlockedLevel: mergedUnlocked,
          clearedLevels: mergedCleared,
          bestRunIq: mergedBestIq ?? 100,
          totalBamboozles: mergedBamboozles,
          completedRuns: clampInt(Math.max(local.completedRuns, typeof d.completedRuns === 'number' ? d.completedRuns : 0), 0, 10000),
          preferredMode: (d.preferredMode === 'HARDCORE' ? 'HARDCORE' : 'NORMAL') as GameMode,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(progressRef, {
          ownerId: user.uid,
          currentLevel: mergedUnlocked,
          unlockedLevel: mergedUnlocked,
          clearedLevels: mergedCleared,
          bestRunIq: mergedBestIq ?? 100,
          totalBamboozles: mergedBamboozles,
          completedRuns: clampInt(local.completedRuns, 0, 10000),
          preferredMode: 'NORMAL' as GameMode,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, progressPath);
    }

    const playerRef = doc(db, 'players', user.uid);
    const playerPath = `players/${user.uid}`;
    try {
      const plSnap = await getDoc(playerRef);
      const safeDiagnosis = sanitizeText(diagnosis, 64, 'In Progress');
      const payload = {
        displayName: safeName,
        bestIq: mergedBestIq ?? 100,
        levelsCleared: clampInt(mergedCleared.length, 0, TOTAL_LEVELS),
        highestLevel: mergedUnlocked,
        totalBamboozles: mergedBamboozles,
        bestTimeSec: clampInt(local.bestTimeSec ?? 0, 0, 86400),
        diagnosis: safeDiagnosis,
        updatedAt: serverTimestamp(),
      };
      if (plSnap.exists()) {
        await updateDoc(playerRef, payload);
      } else {
        await setDoc(playerRef, {
          ownerId: user.uid,
          ...payload,
          isFlagged: false,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, playerPath);
    }
  }

  return {
    profile: {
      uid: user.uid,
      email: user.email || '',
      displayName: safeName,
      role: trustedRole,
      banned,
    },
    cloudCleared: mergedCleared,
    cloudUnlocked: mergedUnlocked,
    cloudBestIq: mergedBestIq,
    cloudBamboozles: mergedBamboozles,
  };
}

export async function syncProgressMilestone(
  user: User,
  progress: SavedProgress,
  currentLevel: number,
  mode: GameMode,
  diagnosis: string
): Promise<void> {
  const safeName = sanitizeText(progress.displayName || user.displayName || 'Player', 32, 'Player');
  const cleared = Array.from(new Set(progress.clearedStages.filter((n) => Number.isInteger(n) && n >= 1 && n <= TOTAL_LEVELS))).slice(0, TOTAL_LEVELS);
  const unlocked = clampInt(progress.unlockedStage, 1, TOTAL_LEVELS);
  const bestIq = clampInt(progress.bestIq ?? 100, -9999, 100);
  const bamboozles = clampInt(progress.totalBamboozles, 0, 100000);
  const bestTime = clampInt(progress.bestTimeSec ?? 0, 0, 86400);

  const progressPath = `users/${user.uid}/progress/main`;
  try {
    await updateDoc(doc(db, 'users', user.uid, 'progress', 'main'), {
      currentLevel: clampInt(currentLevel, 1, TOTAL_LEVELS),
      unlockedLevel: unlocked,
      clearedLevels: cleared,
      bestRunIq: bestIq,
      totalBamboozles: bamboozles,
      completedRuns: clampInt(progress.completedRuns, 0, 10000),
      preferredMode: mode,
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, progressPath);
  }

  const playerPath = `players/${user.uid}`;
  try {
    await updateDoc(doc(db, 'players', user.uid), {
      displayName: safeName,
      bestIq,
      levelsCleared: clampInt(cleared.length, 0, TOTAL_LEVELS),
      highestLevel: unlocked,
      totalBamboozles: bamboozles,
      bestTimeSec: bestTime,
      diagnosis: sanitizeText(diagnosis, 64, 'In Progress'),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, playerPath);
  }
}

export async function updateProfileDisplayName(user: User, nextName: string): Promise<string> {
  const safeName = sanitizeText(nextName, 32, 'Player');
  try {
    await updateDoc(doc(db, 'users', user.uid), {
      displayName: safeName,
      updatedAt: serverTimestamp(),
    });
    await updateDoc(doc(db, 'players', user.uid), {
      displayName: safeName,
      updatedAt: serverTimestamp(),
    });
    return safeName;
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${user.uid}`);
  }
}

export async function fetchLeaderboard(includeFlagged = false): Promise<LeaderboardEntry[]> {
  const path = 'players';
  try {
    const q = includeFlagged
      ? query(collection(db, path), limit(50))
      : query(
          collection(db, path),
          where('isFlagged', '==', false),
          where('levelsCleared', '>=', 0),
          limit(50)
        );
    const snap = await getDocs(q);
    const list: LeaderboardEntry[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        ownerId: String(data.ownerId || d.id),
        displayName: String(data.displayName || 'Player'),
        bestIq: Number(data.bestIq ?? 0),
        levelsCleared: Number(data.levelsCleared ?? 0),
        highestLevel: Number(data.highestLevel ?? 1),
        totalBamboozles: Number(data.totalBamboozles ?? 0),
        bestTimeSec: Number(data.bestTimeSec ?? 0),
        diagnosis: String(data.diagnosis || 'Survivor'),
        isFlagged: Boolean(data.isFlagged),
      };
    });
    return list.sort((a, b) => {
      if (b.levelsCleared !== a.levelsCleared) return b.levelsCleared - a.levelsCleared;
      if (b.bestIq !== a.bestIq) return b.bestIq - a.bestIq;
      return a.bestTimeSec - b.bestTimeSec;
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function submitLevelReport(
  user: User,
  displayName: string,
  levelId: number,
  category: 'bug' | 'unfair' | 'idea' | 'typo',
  message: string
): Promise<void> {
  const safeMsg = sanitizeText(message, 320, '');
  if (safeMsg.length < 5) {
    throw new Error('Please write at least 5 characters.');
  }
  const id = `rep_${user.uid.slice(0, 8)}_${Date.now()}`;
  const path = `reports/${id}`;
  try {
    await setDoc(doc(db, 'reports', id), {
      authorId: user.uid,
      authorName: sanitizeText(displayName || 'Player', 32, 'Player'),
      levelId: clampInt(levelId, 1, TOTAL_LEVELS),
      category,
      message: safeMsg,
      status: 'open',
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function fetchReports(isMod: boolean, uid: string): Promise<LevelReportRecord[]> {
  const path = 'reports';
  try {
    const q = isMod
      ? query(collection(db, path), where('levelId', '>=', 1), limit(50))
      : query(collection(db, path), where('authorId', '==', uid), limit(30));
    const snap = await getDocs(q);
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        authorId: String(data.authorId),
        authorName: String(data.authorName || 'Player'),
        levelId: Number(data.levelId),
        category: data.category,
        message: String(data.message || ''),
        status: data.status,
        resolutionNote: typeof data.resolutionNote === 'string' ? data.resolutionNote : undefined,
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function writeAuditLog(
  actorId: string,
  actorRole: 'moderator' | 'admin',
  action: string,
  targetId: string,
  summary: string
): Promise<void> {
  const id = `log_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
  const path = `auditLogs/${id}`;
  try {
    await setDoc(doc(db, 'auditLogs', id), {
      actorId,
      actorRole,
      action: sanitizeText(action, 64, 'action'),
      targetId: targetId.replace(/[^a-zA-Z0-9_\-]/g, '_').slice(0, 128),
      summary: sanitizeText(summary, 240, 'Moderation action'),
      createdAt: serverTimestamp(),
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.CREATE, path);
  }
}

export async function triageReport(
  actorId: string,
  actorRole: 'moderator' | 'admin',
  reportId: string,
  status: 'reviewing' | 'resolved' | 'dismissed',
  resolutionNote: string
): Promise<void> {
  const path = `reports/${reportId}`;
  const note = sanitizeText(resolutionNote, 200, 'Reviewed');
  try {
    await updateDoc(doc(db, 'reports', reportId), {
      status,
      resolutionNote: note,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog(actorId, actorRole, 'triage_report', reportId, `Set report ${reportId} to ${status}: ${note}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function flagLeaderboardPlayer(
  actorId: string,
  actorRole: 'moderator' | 'admin',
  targetUid: string,
  flagged: boolean
): Promise<void> {
  const path = `players/${targetUid}`;
  try {
    await updateDoc(doc(db, 'players', targetUid), {
      isFlagged: flagged,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog(
      actorId,
      actorRole,
      flagged ? 'flag_player' : 'unflag_player',
      targetUid,
      `${flagged ? 'Flagged' : 'Unflagged'} leaderboard profile ${targetUid}`
    );
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}

export async function fetchLevelConfigs(): Promise<Record<number, LevelConfigRecord>> {
  const path = 'levelConfig';
  try {
    const q = query(collection(db, path), where('levelId', '>=', 1), where('levelId', '<=', TOTAL_LEVELS), limit(67));
    const snap = await getDocs(q);
    const map: Record<number, LevelConfigRecord> = {};
    snap.docs.forEach((d) => {
      const data = d.data();
      const id = Number(data.levelId);
      if (id >= 1 && id <= TOTAL_LEVELS) {
        map[id] = {
          levelId: id,
          enabled: Boolean(data.enabled),
          bonusHint: String(data.bonusHint || ''),
          note: String(data.note || ''),
          updatedBy: String(data.updatedBy || ''),
        };
      }
    });
    return map;
  } catch {
    return {};
  }
}

export async function upsertLevelConfig(
  adminUid: string,
  levelId: number,
  enabled: boolean,
  bonusHint: string,
  note: string
): Promise<void> {
  const safeId = clampInt(levelId, 1, TOTAL_LEVELS);
  const path = `levelConfig/${safeId}`;
  try {
    await setDoc(doc(db, 'levelConfig', String(safeId)), {
      levelId: safeId,
      enabled,
      bonusHint: sanitizeText(bonusHint, 200, ''),
      note: sanitizeText(note, 160, ''),
      updatedBy: adminUid,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog(adminUid, 'admin', 'update_level_config', `lvl_${safeId}`, `Level ${safeId} enabled=${enabled}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, path);
  }
}

export async function fetchAdminUsers(): Promise<CloudUserProfile[]> {
  const path = 'users';
  try {
    const snap = await getDocs(query(collection(db, path), limit(50)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        uid: String(data.uid || d.id),
        email: String(data.email || ''),
        displayName: String(data.displayName || 'Player'),
        role: (data.role === 'admin' || data.role === 'moderator' ? data.role : 'player') as UserRole,
        banned: Boolean(data.banned),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function adminSetUserBan(adminUid: string, targetUid: string, banned: boolean): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      banned,
      updatedAt: serverTimestamp(),
    });
    await writeAuditLog(adminUid, 'admin', banned ? 'ban_user' : 'unban_user', targetUid, `${banned ? 'Banned' : 'Unbanned'} user ${targetUid}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function adminSetUserRole(adminUid: string, targetUid: string, role: UserRole): Promise<void> {
  try {
    await updateDoc(doc(db, 'users', targetUid), {
      role,
      updatedAt: serverTimestamp(),
    });
    if (role === 'player') {
      await deleteDoc(doc(db, 'roles', targetUid));
    } else {
      await setDoc(doc(db, 'roles', targetUid), {
        uid: targetUid,
        role,
        grantedBy: adminUid,
        updatedAt: serverTimestamp(),
      });
    }
    await writeAuditLog(adminUid, 'admin', 'set_role', targetUid, `Assigned role ${role} to ${targetUid}`);
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, `roles/${targetUid}`);
  }
}

export async function fetchAuditLogs(): Promise<AuditLogRecord[]> {
  const path = 'auditLogs';
  try {
    const snap = await getDocs(query(collection(db, path), limit(40)));
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        actorId: String(data.actorId),
        actorRole: data.actorRole === 'admin' ? 'admin' : 'moderator',
        action: String(data.action || ''),
        targetId: String(data.targetId || ''),
        summary: String(data.summary || ''),
      };
    });
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}
