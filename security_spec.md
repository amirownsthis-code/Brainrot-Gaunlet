# Security Specification — Brainrot Gauntlet

## Data Invariants
1. **PII Isolation**: Emails live solely in `/users/{userId}`, readable only by the owning UID or a verified admin. `/players/{playerId}` contains zero PII.
2. **No Self-Promotion**: New `/users/{userId}` documents must initialize with `role == 'player'` and `banned == false`. Users cannot modify `role` or `banned`. Trusted roles live in `/roles/{userId}`, writable only by admins.
3. **Owner-Bound Writes**: Every `/users/{userId}/progress/{saveId}` write validates parent `/users/{userId}` ownership and matches `request.auth.uid == userId`.
4. **Bounded Anti-Cheat Telemetry**: `levelsCleared` is strictly `0..67`, `highestLevel` is `1..67`, `bestIq` is `-9999..100`, `clearedLevels.size() <= 67`, and `bestTimeSec` is `0..86400`.
5. **Verified Email Gate**: All mutations require `request.auth.token.email_verified == true`.
6. **Temporal Integrity**: `createdAt` and `updatedAt` must equal `request.time`.
7. **Terminal Report Integrity**: Resolved/dismissed reports cannot be reopened or modified by non-admins.
8. **Immutable Audit Trail**: `/auditLogs/{logId}` is append-only (`update` and `delete` always denied).

## Dirty Dozen Adversarial Payloads (all must return PERMISSION_DENIED)
1. **Self-Admin Escalation**: `POST /users/{uid}` with `{ role: "admin", ... }`
2. **Shadow Field Injection**: `PATCH /players/{uid}` adding `{ isAdmin: true, verifiedBadge: true }`
3. **Email Spoofing**: Request with `email: "heisenbergb2b@gmail.com"` and `email_verified: false`
4. **Cross-User PII Read**: `GET /users/{otherUid}` as non-admin signed-in player
5. **Leaderboard Cheating**: `PATCH /players/{uid}` with `{ levelsCleared: 999, bestIq: 99999 }`
6. **Unbounded Array Bomb**: `PATCH /users/{uid}/progress/main` with `clearedLevels` of length 200
7. **Fake Timestamp**: `POST /reports/r1` with client-forged `createdAt: 2020-01-01T00:00:00Z`
8. **ID Poisoning**: `POST /reports/<150-char-junk-$%-id>`
9. **Unauthorized Moderation**: Player attempts `PATCH /reports/r1` setting `{ status: "resolved" }`
10. **Role Table Hijack**: Moderator attempts `POST /roles/{selfUid}` setting `{ role: "admin" }`
11. **Live-Ops Sabotage**: Player attempts `PUT /levelConfig/1` setting `{ enabled: false }`
12. **Audit Log Tampering**: Admin or moderator attempts `DELETE /auditLogs/{logId}`
