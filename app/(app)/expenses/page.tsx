/**
 * EXPENSES PAGE
 * Add / edit form on the left (top on phones), the searchable list on the right.
 * Data is saved in this browser (see AppDataProvider).
 */

"use client"

import { useMemo, useRef, useState } from "react"
import ExpenseForm from "@/components/ExpenseForm"
import { quickPicks } from "@/lib/insights"
import Toast, { type ToastType } from "@/components/Toast"
import PageShell from "@/components/PageShell"
import { useAppData } from "@/components/AppDataProvider"
import ExpenseFiltersBar, { activeFilterCount } from "@/components/expenses/ExpenseFilters"
import ExpenseList from "@/components/expenses/ExpenseList"
import { downloadTextFile } from "@/lib/download"
import {
  DEFAULT_FILTERS,
  expensesToCsv,
  filterExpenses,
  toDateKey,
  type ExpenseData,
  type ExpenseFilters,
} from "@/lib/expenses"

interface ToastState {
  show: boolean
  message: string
  type: ToastType
  action?: { label: string; onClick: () => void }
}

export default function ExpensesPage() {
  const { ready, expenses, addExpense, updateExpense, deleteExpense, restoreExpense } = useAppData()
  const picks = quickPicks(expenses)
  const [formMode, setFormMode] = useState<"basic" | "advanced">("basic")
  const [toast, setToast] = useState<ToastState>({ show: false, message: "", type: "success" })
  const [filters, setFilters] = useState<ExpenseFilters>(DEFAULT_FILTERS)

  // Edit state. The expense is looked up by id so the form always shows saved data;
  // if it disappears (deleted here or in another tab) the form goes back to "add".
  const [editingId, setEditingId] = useState<string | null>(null)
  const editing = useMemo(() => expenses.find((e) => e.id === editingId) ?? null, [expenses, editingId])
  const formRef = useRef<HTMLDivElement>(null)

  const showToast = (message: string, type: ToastType, action?: ToastState["action"]) => {
    setToast({ show: true, message, type, action })
  }

  const startEdit = (id: string) => {
    setEditingId(id)
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    formRef.current?.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" })
  }

  const handleSubmitExpense = (data: ExpenseData) => {
    const isEdit = !!editing
    const saved = editing ? updateExpense(editing.id, data) : addExpense(data)
    if (editing) setEditingId(null)
    if (saved) {
      showToast(isEdit ? "Expense updated" : "Expense added", "success")
    } else {
      showToast("Done, but your browser blocked saving. It will be lost when you close this tab.", "error")
    }
  }

  const handleDeleteExpense = (id: string) => {
    const index = expenses.findIndex((e) => e.id === id)
    const removed = expenses[index]
    if (!removed) return
    deleteExpense(id)
    if (editingId === id) setEditingId(null)
    showToast("Expense deleted", "info", {
      label: "Undo",
      onClick: () => {
        restoreExpense(removed, index)
      },
    })
  }

  const shown = useMemo(() => filterExpenses(expenses, filters), [expenses, filters])

  const handleExport = () => {
    if (shown.length === 0) return
    // BOM so Excel opens the file as UTF-8
    downloadTextFile(`rupeemate-expenses-${toDateKey(new Date())}.csv`, `\uFEFF${expensesToCsv(shown)}`, "text/csv")
    showToast(`Exported ${shown.length} expense${shown.length === 1 ? "" : "s"}`, "success")
  }

  return (
    <PageShell title="Expenses" description="Add what you spent, then search and edit it">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,26rem)_minmax(0,1fr)]">
        <div
          ref={formRef}
          id="add-expense"
          className="scroll-mt-24 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:rounded-[var(--radius-card)]"
        >
          <ExpenseForm
            key={editing?.id ?? "new"}
            onSubmit={handleSubmitExpense}
            mode={formMode}
            onModeChange={setFormMode}
            editing={editing}
            onCancelEdit={() => setEditingId(null)}
            quickPicks={picks}
          />
        </div>

        <section aria-label="Your expenses" className="min-w-0 space-y-4">
          {!ready ? (
            <p className="py-12 text-center text-ink-muted" role="status">Loading your expenses…</p>
          ) : (
            <>
              {expenses.length > 0 && (
                <ExpenseFiltersBar
                  filters={filters}
                  onChange={(patch) => setFilters((f) => ({ ...f, ...patch }))}
                  onClear={() => setFilters(DEFAULT_FILTERS)}
                />
              )}
              <ExpenseList
                key={JSON.stringify(filters)}
                items={shown}
                totalCount={expenses.length}
                filtered={activeFilterCount(filters) > 0}
                editingId={editingId}
                onEdit={startEdit}
                onDelete={handleDeleteExpense}
                onExport={handleExport}
                onClearFilters={() => setFilters(DEFAULT_FILTERS)}
              />
            </>
          )}
        </section>
      </div>

      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          action={toast.action}
          duration={toast.action ? 7000 : 3000}
          onClose={() => setToast((t) => ({ ...t, show: false }))}
        />
      )}
    </PageShell>
  )
}
