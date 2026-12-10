"use client"

/**
 * BACKUP REMINDER
 * A quiet card on the dashboard when there is data worth saving and no recent
 * backup. "Not now" hides it for a week.
 */

import { useSyncExternalStore } from "react"
import { CloudArrowDownIcon } from "@phosphor-icons/react/ssr"
import { useAppData } from "@/components/AppDataProvider"
import Button from "@/components/ui/Button"
import { needsBackupReminder } from "@/lib/backup"
import { isDemoExpense } from "@/lib/demo"
import { backupSnoozeStore, downloadBackup, lastBackupStore, snoozeBackupReminder } from "@/lib/backup-store"

const none = () => null

export default function BackupReminder() {
  const { expenses, budget } = useAppData()
  const lastBackup = useSyncExternalStore(lastBackupStore.subscribe, lastBackupStore.getSnapshot, none)
  const snoozedUntil = useSyncExternalStore(backupSnoozeStore.subscribe, backupSnoozeStore.getSnapshot, none)
  // Sample data is not worth backing up
  const realExpenses = expenses.filter((e) => !isDemoExpense(e))
  const real = realExpenses.length

  if (!needsBackupReminder({ count: real, lastBackup, snoozedUntil })) return null

  return (
    <section
      aria-labelledby="backup-heading"
      className="mb-6 flex flex-col gap-4 rounded-[var(--radius-card)] border border-saffron/40 bg-saffron-wash p-4 sm:flex-row sm:items-center sm:p-5"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-surface text-saffron-text">
        <CloudArrowDownIcon size={24} weight="duotone" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <h2 id="backup-heading" className="font-display text-lg font-semibold text-ink">
          {lastBackup ? "Time for a fresh backup" : "Back up your expenses"}
        </h2>
        <p className="text-ink-muted">
          Your <span className="num text-ink">{real}</span> expenses live only in this browser. A backup file lets you restore them on any device.
        </p>
      </div>
      <div className="flex shrink-0 gap-2">
        <Button onClick={() => downloadBackup(realExpenses, budget)}>Download backup</Button>
        <Button variant="ghost" onClick={() => snoozeBackupReminder()}>Not now</Button>
      </div>
    </section>
  )
}
