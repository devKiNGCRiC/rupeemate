/**
 * SETTINGS PAGE
 * Your data lives only in this browser, so this page is where you back it up,
 * restore it, export it to a spreadsheet, or wipe it.
 */

"use client"

import { useRef, useState } from "react"
import { DownloadSimpleIcon, FileArrowDownIcon, HardDrivesIcon, SparkleIcon, TrashIcon, UploadSimpleIcon } from "@phosphor-icons/react/ssr"
import Button from "@/components/ui/Button"
import Card from "@/components/ui/Card"
import SupportCard from "@/components/SupportCard"
import { useAppData } from "@/components/AppDataProvider"
import PageShell from "@/components/PageShell"
import Toast, { type ToastType } from "@/components/Toast"
import { downloadTextFile } from "@/lib/download"
import { downloadBackup } from "@/lib/backup-store"
import { expensesToCsv, parseBudget, parseExpenses, toDateKey } from "@/lib/expenses"

const MAX_IMPORT_BYTES = 5 * 1024 * 1024

export default function SettingsPage() {
  const { ready, expenses, budget, importExpenses, saveBudget, clearExpenses, clearBudget, hasDemo, loadDemo, removeDemo } = useAppData()
  const fileInput = useRef<HTMLInputElement>(null)
  const [confirmingClear, setConfirmingClear] = useState(false)
  const [toast, setToast] = useState<{ message: string; type: ToastType } | null>(null)

  const hasBudget = budget.monthly > 0 || Object.keys(budget.categories).length > 0
  const empty = expenses.length === 0 && !hasBudget

  const notify = (message: string, type: ToastType) => setToast({ message, type })

  const exportCsv = () => {
    // BOM so Excel opens the file as UTF-8
    downloadTextFile(`rupeemate-expenses-${toDateKey(new Date())}.csv`, `﻿${expensesToCsv(expenses)}`, "text/csv")
    notify(`Exported ${expenses.length} expense${expenses.length === 1 ? "" : "s"} to CSV`, "success")
  }

  const exportBackup = () => {
    downloadBackup(expenses, budget)
    notify("Backup downloaded. Keep it somewhere safe.", "success")
  }

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = "" // allow picking the same file again
    if (!file) return

    if (file.size > MAX_IMPORT_BYTES) {
      notify("That file is too large to be a RupeeMate backup (limit 5 MB).", "error")
      return
    }

    try {
      const data: unknown = JSON.parse(await file.text())
      const record = typeof data === "object" && data !== null && !Array.isArray(data) ? (data as Record<string, unknown>) : null
      const rawList = Array.isArray(data) ? data : record?.expenses
      if (!Array.isArray(rawList)) throw new Error("no expenses")

      const valid = parseExpenses(JSON.stringify(rawList))
      const result = importExpenses(valid)
      const invalid = rawList.length - valid.length

      let restoredBudget = false
      if (record?.budget) {
        const parsed = parseBudget(JSON.stringify(record.budget))
        if (parsed.monthly > 0 || Object.keys(parsed.categories).length > 0) {
          saveBudget(parsed)
          restoredBudget = true
        }
      }

      const parts = [`Imported ${result.added} expense${result.added === 1 ? "" : "s"}`]
      if (result.skipped) parts.push(`${result.skipped} already existed`)
      if (invalid) parts.push(`${invalid} invalid skipped`)
      if (restoredBudget) parts.push("budget restored")
      notify(`${parts.join(", ")}.`, result.saved ? "success" : "error")
    } catch {
      notify("Could not read that file. Choose a backup made by RupeeMate (.json).", "error")
    }
  }

  const handleClear = () => {
    clearExpenses()
    clearBudget()
    setConfirmingClear(false)
    notify("All data deleted from this browser.", "info")
  }

  const h2 = "font-display text-lg font-semibold text-ink"
  const body = "mt-1 text-ink-muted"

  return (
    <PageShell title="Settings" description="Back up, restore and manage the data saved in this browser">
      {!ready ? (
        <p className="py-12 text-center text-ink-muted" role="status">Loading…</p>
      ) : (
        <div className="max-w-3xl space-y-4">
          <Card as="section" aria-labelledby="storage-heading" className="border-good/30 bg-good-wash">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-control)] bg-good/10 text-good">
                <HardDrivesIcon size={22} weight="duotone" aria-hidden="true" />
              </span>
              <div>
                <h2 id="storage-heading" className={h2}>Where your data lives</h2>
                <p className={`${body} leading-relaxed`}>
                  RupeeMate has no accounts and no server database. Your <span className="num text-ink">{expenses.length}</span> expense{expenses.length === 1 ? "" : "s"}
                  {hasBudget ? " and your budget are" : " are"} saved only in this browser on this device.
                  Clearing site data, using a private window or switching browsers will lose them,
                  so download a backup now and then.
                </p>
              </div>
            </div>
          </Card>

          <Card as="section" aria-labelledby="export-heading">
            <h2 id="export-heading" className={h2}>Download your data</h2>
            <p className={body}>A spreadsheet to read in Excel or Google Sheets, or a backup file to restore into RupeeMate later.</p>
            <div className="mt-4 flex flex-col gap-3 sm:flex-row">
              <Button onClick={exportBackup} disabled={empty}>
                <FileArrowDownIcon size={18} aria-hidden="true" />
                Backup file (.json)
              </Button>
              <Button variant="secondary" onClick={exportCsv} disabled={expenses.length === 0}>
                <DownloadSimpleIcon size={18} aria-hidden="true" />
                Spreadsheet (.csv)
              </Button>
            </div>
          </Card>

          <Card as="section" aria-labelledby="import-heading">
            <h2 id="import-heading" className={h2}>Restore from a backup</h2>
            <p className={body}>
              Choose a RupeeMate backup (.json). Expenses are added to what you already have and duplicates are skipped.
              If the backup includes a budget, it replaces your current one.
            </p>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              onChange={handleImport}
              className="sr-only"
              aria-label="Choose backup file"
              tabIndex={-1}
            />
            <Button variant="secondary" onClick={() => fileInput.current?.click()} className="mt-4">
              <UploadSimpleIcon size={18} aria-hidden="true" />
              Choose backup file
            </Button>
          </Card>

          <Card as="section" aria-labelledby="sample-heading">
            <h2 id="sample-heading" className={h2}>Sample data</h2>
            <p className={body}>
              {hasDemo
                ? "Sample expenses are mixed in with yours. Removing them leaves everything you added yourself."
                : "Fill the app with six months of example spending to see how every page looks. You can remove it in one tap."}
            </p>
            <Button
              variant="secondary"
              className="mt-4"
              onClick={() => {
                const saved = hasDemo ? removeDemo() : loadDemo()
                if (!saved) notify("Done, but your browser blocked saving. It will be lost when you close this tab.", "error")
                else notify(hasDemo ? "Sample data removed" : "Sample data added", "success")
              }}
            >
              <SparkleIcon size={18} aria-hidden="true" />
              {hasDemo ? "Remove sample data" : "Add sample data"}
            </Button>
          </Card>

          <SupportCard onCopied={(ok) => notify(ok ? "UPI ID copied" : "Could not copy. Select the ID and copy it yourself.", ok ? "success" : "error")} />

          <Card as="section" aria-labelledby="danger-heading" className="border-danger/30">
            <h2 id="danger-heading" className="font-display text-lg font-semibold text-danger">Delete all data</h2>
            <p className={body}>
              Permanently removes every expense and your budget from this browser. This cannot be undone, so download a backup first.
            </p>
            {confirmingClear ? (
              <div className="mt-4 flex flex-col gap-3 sm:flex-row" role="alertdialog" aria-label="Confirm delete all data">
                <Button variant="danger" onClick={handleClear}>
                  <TrashIcon size={18} aria-hidden="true" />
                  Yes, delete everything
                </Button>
                <Button variant="secondary" onClick={() => setConfirmingClear(false)}>
                  Keep my data
                </Button>
              </div>
            ) : (
              <Button variant="secondary" onClick={() => setConfirmingClear(true)} disabled={empty} className="mt-4 text-danger hover:border-danger/40">
                <TrashIcon size={18} aria-hidden="true" />
                Delete all data
              </Button>
            )}
          </Card>
        </div>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </PageShell>
  )
}
