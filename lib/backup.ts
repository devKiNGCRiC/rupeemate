/**
 * BACKUP REMINDER
 * Data lives only in this browser, so people who never export can lose
 * everything when they clear site data or change phones. The dashboard shows a
 * gentle reminder once there is enough to lose.
 */

/** Below this many expenses there is little to lose, so no nagging. */
export const BACKUP_MIN_EXPENSES = 10
export const BACKUP_EVERY_DAYS = 30
export const BACKUP_SNOOZE_DAYS = 7

const DAY_MS = 86_400_000

const toTime = (iso: string | null): number | null => {
  if (!iso) return null
  const t = Date.parse(iso)
  return Number.isNaN(t) ? null : t
}

export function needsBackupReminder({
  count,
  lastBackup,
  snoozedUntil,
  now = new Date(),
}: {
  count: number
  /** ISO time of the last export, or null if never. */
  lastBackup: string | null
  /** ISO time until which the reminder is hidden. */
  snoozedUntil: string | null
  now?: Date
}): boolean {
  if (count < BACKUP_MIN_EXPENSES) return false
  const snooze = toTime(snoozedUntil)
  if (snooze !== null && snooze > now.getTime()) return false
  const last = toTime(lastBackup)
  return last === null || now.getTime() - last >= BACKUP_EVERY_DAYS * DAY_MS
}
