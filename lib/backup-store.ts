/**
 * Where the backup reminder keeps its two dates. Separate keys from the
 * expense data so a restore or "delete all" never touches them.
 */

import { BACKUP_SNOOZE_DAYS } from "./backup"
import { downloadTextFile } from "./download"
import { toDateKey, type Budget, type Expense } from "./expenses"
import { createLocalStore } from "./local-store"

export const lastBackupStore = createLocalStore("rupeemate_last_backup_v1")
export const backupSnoozeStore = createLocalStore("rupeemate_backup_snooze_v1")

export function markBackedUp(now: Date = new Date()): void {
  lastBackupStore.set(now.toISOString())
}

export function snoozeBackupReminder(now: Date = new Date()): void {
  backupSnoozeStore.set(new Date(now.getTime() + BACKUP_SNOOZE_DAYS * 86_400_000).toISOString())
}

/** Download the JSON backup that Settings can restore, and remember when. */
export function downloadBackup(expenses: Expense[], budget: Budget, now: Date = new Date()): void {
  const backup = { app: "rupeemate", version: 1, exportedAt: now.toISOString(), expenses, budget }
  downloadTextFile(`rupeemate-backup-${toDateKey(now)}.json`, JSON.stringify(backup, null, 2), "application/json")
  markBackedUp(now)
}
