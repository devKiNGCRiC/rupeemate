/**
 * ⚡ CYBERPUNK EXPENSE TRACKER PAGE
 *
 * URL: /expenses
 *
 * FEATURES:
 * - Basic/Advanced form modes
 * - Expense list with search, filters and sorting
 * - Data saved in this browser (see AppDataProvider) and CSV export
 */

"use client"

import { useState, useMemo, useRef } from "react"
import ExpenseForm from "@/components/ExpenseForm"
import Toast, { ToastType } from "@/components/Toast"
import PageShell from "@/components/PageShell"
import { useAppData } from "@/components/AppDataProvider"
import { downloadTextFile } from "@/lib/download"
import {
  CATEGORIES,
  PAYMENT_METHODS,
  categoryMeta,
  expensesToCsv,
  formatDisplayDate,
  formatINR,
  matchesDateFilter,
  sumAmounts,
  toDateKey,
  type DateFilter,
  type ExpenseData,
} from "@/lib/expenses"
import {
  Trash2, Calendar, TrendingUp, MapPin, Tag, CreditCard, Users, Repeat,
  Search, X, SlidersHorizontal, ArrowUpDown, Download, HardDrive, Pencil
} from "lucide-react"

type SortBy = "date-desc" | "date-asc" | "amount-desc" | "amount-asc"

interface ToastState {
  show: boolean
  message: string
  type: ToastType
  action?: { label: string; onClick: () => void }
}

const DATE_CHIPS: { value: DateFilter; label: string }[] = [
  { value: "all", label: "All time" },
  { value: "today", label: "Today" },
  { value: "week", label: "Last 7 days" },
  { value: "month", label: "Last 30 days" },
]

export default function ExpensesPage() {
  const { ready, expenses, addExpense, updateExpense, deleteExpense, restoreExpense } = useAppData()
  const [formMode, setFormMode] = useState<"basic" | "advanced">("basic")
  const [toast, setToast] = useState<ToastState>({ show: false, message: "", type: "success" })

  // Search & Filter States
  const [searchQuery, setSearchQuery] = useState("")
  const [showFilters, setShowFilters] = useState(false)
  const [selectedCategories, setSelectedCategories] = useState<string[]>([])
  const [selectedPaymentMethods, setSelectedPaymentMethods] = useState<string[]>([])
  const [dateFilter, setDateFilter] = useState<DateFilter>("all")
  const [customDateRange, setCustomDateRange] = useState({ start: "", end: "" })
  const [sortBy, setSortBy] = useState<SortBy>("date-desc")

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

  const cancelEdit = () => setEditingId(null)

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

  // Filter and search logic
  const filteredAndSortedExpenses = useMemo(() => {
    let filtered = [...expenses]

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase()
      filtered = filtered.filter(exp =>
        exp.description.toLowerCase().includes(query) ||
        exp.category.toLowerCase().includes(query) ||
        exp.subCategory?.toLowerCase().includes(query) ||
        exp.tags?.some(tag => tag.toLowerCase().includes(query)) ||
        exp.location?.toLowerCase().includes(query) ||
        exp.notes?.toLowerCase().includes(query)
      )
    }

    // Category filter
    if (selectedCategories.length > 0) {
      filtered = filtered.filter(exp => selectedCategories.includes(exp.category))
    }

    // Payment method filter
    if (selectedPaymentMethods.length > 0) {
      filtered = filtered.filter(exp =>
        exp.paymentMethod && selectedPaymentMethods.includes(exp.paymentMethod)
      )
    }

    // Date filter (local calendar dates, see lib/expenses.ts)
    filtered = filtered.filter(exp => matchesDateFilter(exp, dateFilter, customDateRange))

    // Sorting (dates are YYYY-MM-DD, so string comparison is chronological)
    filtered.sort((a, b) => {
      switch (sortBy) {
        case "date-desc":
          return `${b.date}${b.time ?? ""}`.localeCompare(`${a.date}${a.time ?? ""}`)
        case "date-asc":
          return `${a.date}${a.time ?? ""}`.localeCompare(`${b.date}${b.time ?? ""}`)
        case "amount-desc":
          return b.amount - a.amount
        case "amount-asc":
          return a.amount - b.amount
        default:
          return 0
      }
    })

    return filtered
  }, [expenses, searchQuery, selectedCategories, selectedPaymentMethods, dateFilter, customDateRange, sortBy])

  const totalAmount = sumAmounts(filteredAndSortedExpenses)

  // Clear all filters
  const clearAllFilters = () => {
    setSearchQuery("")
    setSelectedCategories([])
    setSelectedPaymentMethods([])
    setDateFilter("all")
    setCustomDateRange({ start: "", end: "" })
    setSortBy("date-desc")
  }

  const hasActiveFilters = !!searchQuery || selectedCategories.length > 0 ||
    selectedPaymentMethods.length > 0 || dateFilter !== "all"

  const handleExport = () => {
    if (filteredAndSortedExpenses.length === 0) return
    // BOM so Excel opens the file as UTF-8
    downloadTextFile(
      `rupeemate-expenses-${toDateKey(new Date())}.csv`,
      `﻿${expensesToCsv(filteredAndSortedExpenses)}`,
      "text/csv",
    )
    showToast(`Exported ${filteredAndSortedExpenses.length} expense${filteredAndSortedExpenses.length === 1 ? "" : "s"}`, "success")
  }

  const chipClass = (active: boolean) => `
    px-3 py-2 min-h-9 rounded-lg font-rajdhani text-sm font-medium transition-colors cursor-pointer
    ${active
      ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-200'
      : 'bg-black/30 border border-cyan-400/15 text-cyan-100/75 hover:border-cyan-400/30'
    }
  `

  const filterChipClass = (active: boolean) => `
    px-3 py-2 min-h-9 rounded-lg font-rajdhani text-sm font-medium transition-colors cursor-pointer
    ${active
      ? 'bg-cyan-400/20 border border-cyan-400/50 text-cyan-200'
      : 'bg-black/30 border border-cyan-400/15 text-cyan-100/75 hover:border-cyan-400/30'
    }
  `

  return (
    <PageShell
      title="EXPENSES"
      subtitle="Add what you spent, then search and edit it below"
      aside={
        <div className="hidden md:flex items-center gap-2 px-3 py-2 rounded-xl bg-black/40 border border-cyan-400/15">
          <HardDrive className="w-4 h-4 text-cyan-300" aria-hidden="true" />
          <span className="text-sm font-rajdhani text-cyan-100/75">Saved in this browser</span>
        </div>
      }
    >
        {/* ========================================
            📝 EXPENSE FORM
            ======================================== */}
        <div ref={formRef} id="add-expense" className="max-w-2xl mb-12 md:mb-16 scroll-mt-24">
          <ExpenseForm
            key={editing?.id ?? "new"}
            onSubmit={handleSubmitExpense}
            mode={formMode}
            onModeChange={setFormMode}
            editing={editing}
            onCancelEdit={cancelEdit}
          />
        </div>

        {/* ========================================
            💰 SEARCH, FILTERS & TOTAL
            ======================================== */}
        {ready && expenses.length > 0 && (
          <>
            {/* Search Bar & Filters */}
            <div className="max-w-4xl mb-6 space-y-4">
              {/* Search & Filter Buttons */}
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Search Input */}
                <div className="relative flex-1">
                  <div className="absolute left-4 top-1/2 -translate-y-1/2">
                    <Search className="w-4 h-4 neon-text-cyan" />
                  </div>
                  <input
                    type="search"
                    aria-label="Search expenses"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search expenses..."
                    className="w-full pl-12 pr-12 py-3.5 min-h-12 rounded-xl bg-black/40 border border-cyan-400/20 text-white font-rajdhani placeholder:text-cyan-100/50 focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300 [&::-webkit-search-cancel-button]:appearance-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-4 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-cyan-400/10 transition-colors cursor-pointer"
                    >
                      <X className="w-4 h-4 text-cyan-200" aria-hidden="true" />
                    </button>
                  )}
                </div>

                {/* Filter Toggle Button */}
                <button
                  type="button"
                  aria-expanded={showFilters}
                  onClick={() => setShowFilters(!showFilters)}
                  className={`
                    flex items-center gap-2 px-5 py-3.5 min-h-12 rounded-xl font-rajdhani font-semibold
                    transition-all duration-300 cursor-pointer whitespace-nowrap
                    ${showFilters
                      ? 'bg-cyan-400/15 border border-cyan-400/60 text-cyan-200'
                      : 'bg-black/40 border border-cyan-400/20 text-cyan-100 hover:border-cyan-400/40'
                    }
                  `}
                >
                  <SlidersHorizontal className="w-4 h-4" />
                  Filters
                  {hasActiveFilters && (
                    <span className="px-1.5 py-0.5 rounded-full bg-cyan-400 text-xs font-bold text-black num">
                      {selectedCategories.length + selectedPaymentMethods.length + (dateFilter !== "all" ? 1 : 0) + (searchQuery ? 1 : 0)}
                    </span>
                  )}
                </button>

                {/* Sort Dropdown */}
                <div className="relative">
                  <select
                    aria-label="Sort expenses"
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as SortBy)}
                    className="appearance-none w-full sm:w-auto pl-4 pr-10 py-3.5 min-h-12 rounded-xl bg-black/40 border border-cyan-400/20 text-white font-rajdhani cursor-pointer focus:outline-none focus:border-cyan-400/50 focus:ring-2 focus:ring-cyan-400/20 transition-all duration-300"
                  >
                    <option value="date-desc">Newest first</option>
                    <option value="date-asc">Oldest first</option>
                    <option value="amount-desc">Highest amount</option>
                    <option value="amount-asc">Lowest amount</option>
                  </select>
                  <ArrowUpDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 neon-text-cyan pointer-events-none" />
                </div>
              </div>

              {/* Quick Filter Chips */}
              <div className="flex flex-wrap gap-2">
                {DATE_CHIPS.map((chip) => (
                  <button
                    type="button"
                    key={chip.value}
                    aria-pressed={dateFilter === chip.value}
                    onClick={() => setDateFilter(chip.value)}
                    className={chipClass(dateFilter === chip.value)}
                  >
                    {chip.label}
                  </button>
                ))}
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="px-3 py-2 min-h-9 rounded-lg font-rajdhani text-sm font-medium border border-cyan-400/30 text-cyan-200 hover:bg-cyan-400/10 transition-all duration-300 cursor-pointer flex items-center gap-1"
                  >
                    <X className="w-3 h-3" />
                    Clear filters
                  </button>
                )}
              </div>

              {/* Filters Panel */}
              {showFilters && (
                <div className="holo-card p-5 rounded-xl border border-cyan-400/15">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Category Filters */}
                    <div>
                      <h4 className="text-sm font-rajdhani font-bold text-cyan-100 mb-3 flex items-center gap-2">
                        <Tag className="w-4 h-4" />
                        Category
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {CATEGORIES.map((cat) => (
                          <button
                            type="button"
                            key={cat.name}
                            aria-pressed={selectedCategories.includes(cat.name)}
                            onClick={() => {
                              setSelectedCategories(prev =>
                                prev.includes(cat.name)
                                  ? prev.filter(c => c !== cat.name)
                                  : [...prev, cat.name]
                              )
                            }}
                            className={filterChipClass(selectedCategories.includes(cat.name))}
                          >
                            {cat.icon} {cat.name}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Payment Method Filters */}
                    <div>
                      <h4 className="text-sm font-rajdhani font-bold text-cyan-100 mb-3 flex items-center gap-2">
                        <CreditCard className="w-4 h-4" />
                        Payment method
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {PAYMENT_METHODS.map((method) => (
                          <button
                            type="button"
                            key={method}
                            aria-pressed={selectedPaymentMethods.includes(method)}
                            onClick={() => {
                              setSelectedPaymentMethods(prev =>
                                prev.includes(method)
                                  ? prev.filter(m => m !== method)
                                  : [...prev, method]
                              )
                            }}
                            className={filterChipClass(selectedPaymentMethods.includes(method))}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Custom Date Range */}
                    <div className="md:col-span-2">
                      <h4 className="text-sm font-rajdhani font-bold text-cyan-100 mb-3 flex items-center gap-2">
                        <Calendar className="w-4 h-4" />
                        Date range
                      </h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="filter-from" className="block text-sm font-rajdhani text-cyan-100/75 mb-1">From</label>
                          <input
                            id="filter-from"
                            type="date"
                            value={customDateRange.start}
                            onChange={(e) => {
                              setCustomDateRange(prev => ({ ...prev, start: e.target.value }))
                              if (e.target.value && customDateRange.end) {
                                setDateFilter("custom")
                              }
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-black/40 border border-cyan-400/20 text-white font-rajdhani text-sm focus:outline-none focus:border-cyan-400/50 transition-all duration-300"
                          />
                        </div>
                        <div>
                          <label htmlFor="filter-to" className="block text-sm font-rajdhani text-cyan-100/75 mb-1">To</label>
                          <input
                            id="filter-to"
                            type="date"
                            value={customDateRange.end}
                            onChange={(e) => {
                              setCustomDateRange(prev => ({ ...prev, end: e.target.value }))
                              if (e.target.value && customDateRange.start) {
                                setDateFilter("custom")
                              }
                            }}
                            className="w-full px-3 py-2 rounded-lg bg-black/40 border border-cyan-400/20 text-white font-rajdhani text-sm focus:outline-none focus:border-cyan-400/50 transition-all duration-300"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Total Amount Card */}
            <div className="max-w-4xl mb-10">
              <div className="holo-card p-6 md:p-8 rounded-2xl border border-cyan-400/15 overflow-hidden">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-cyan-400/10 flex items-center justify-center">
                      <TrendingUp className="w-6 h-6 text-cyan-300" aria-hidden="true" />
                    </div>
                    <div>
                      <p className="text-sm font-rajdhani text-cyan-100/75 mb-0.5">
                        {hasActiveFilters ? "Filtered total" : "Total spent"}
                      </p>
                      <p className="text-3xl md:text-4xl num text-white">
                        {formatINR(totalAmount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-rajdhani text-cyan-100/70">
                        {filteredAndSortedExpenses.length} {filteredAndSortedExpenses.length === 1 ? "transaction" : "transactions"}
                      </p>
                      {hasActiveFilters && expenses.length !== filteredAndSortedExpenses.length && (
                        <p className="text-sm font-rajdhani text-cyan-100/65">
                          of {expenses.length} total
                        </p>
                      )}
                    </div>
                    <div className="w-px h-8 bg-cyan-400/20 hidden sm:block"></div>
                    <button
                      type="button"
                      onClick={handleExport}
                      disabled={filteredAndSortedExpenses.length === 0}
                      className="flex items-center gap-2 px-4 min-h-11 rounded-xl border border-cyan-400/30 text-sm font-rajdhani font-semibold text-cyan-200 hover:bg-cyan-400/10 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      <Download className="w-4 h-4" />
                      Export CSV
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}

        {/* ========================================
            📋 EXPENSE LIST
            ======================================== */}
        {!ready ? (
          <p className="text-center font-rajdhani text-cyan-100/70 py-12" role="status">Loading your expenses…</p>
        ) : filteredAndSortedExpenses.length === 0 ? (
          <div className="max-w-2xl text-center py-12 sm:py-16">
            <div className="holo-card p-8 sm:p-10 rounded-3xl border border-cyan-400/20">
              <div className="w-16 sm:w-20 h-16 sm:h-20 mx-auto mb-6 rounded-2xl bg-linear-to-br from-cyan-400/10 to-cyan-400/5 flex items-center justify-center">
                <span className="text-3xl sm:text-4xl" aria-hidden="true">
                  {expenses.length === 0 ? "💸" : "🔍"}
                </span>
              </div>
              <h3 className="text-xl sm:text-2xl font-orbitron font-bold neon-text-cyan mb-2 sm:mb-3">
                {expenses.length === 0 ? "No expenses yet" : "No matching expenses"}
              </h3>
              <p className="font-rajdhani text-cyan-100/70 text-sm sm:text-base mb-6 px-4 leading-relaxed">
                {expenses.length === 0
                  ? "Add your first expense above to start tracking where your money goes."
                  : "No expenses match your search or filter criteria. Try adjusting your filters."
                }
              </p>
              {expenses.length === 0 ? (
                <>
                  <div className="flex items-center justify-center gap-2 text-sm font-rajdhani text-cyan-100/65">
                    <HardDrive className="w-4 h-4" aria-hidden="true" />
                    Saved only in this browser. Nothing is uploaded.
                  </div>
                </>
              ) : (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="inline-flex items-center gap-2 px-5 min-h-11 rounded-xl border border-cyan-400/30 text-sm font-rajdhani font-semibold text-cyan-200 hover:bg-cyan-400/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                  Clear filters
                </button>
              )}
            </div>
          </div>
        ) : (
          <ul className="max-w-4xl space-y-4" aria-label="Expenses">
            {filteredAndSortedExpenses.map((expense) => (
              <li
                key={expense.id}
                className={`holo-card p-4 sm:p-5 rounded-2xl relative border ${
                  editing?.id === expense.id
                    ? "border-cyan-400/70 ring-1 ring-cyan-400/40"
                    : "border-cyan-400/10"
                }`}
              >
                <div className="relative flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3 sm:gap-4">
                  {/* Left: Category Icon & Info */}
                  <div className="flex items-start gap-4 flex-1 min-w-0">
                    <div className="w-12 h-12 rounded-xl bg-cyan-400/10 flex items-center justify-center shrink-0">
                      <span className="text-2xl" aria-hidden="true">{categoryMeta(expense.category).icon}</span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 mb-1">
                        <span className="px-2 py-0.5 rounded-md bg-cyan-400/10 text-xs font-rajdhani font-semibold text-cyan-200">
                          {expense.category}
                        </span>
                        {expense.subCategory && (
                          <span className="px-2 py-0.5 rounded-md bg-white/5 text-xs font-rajdhani text-cyan-100/80">
                            {expense.subCategory}
                          </span>
                        )}
                        {expense.isRecurring && (
                          <span className="px-2 py-0.5 rounded-md bg-white/5 text-xs font-rajdhani text-cyan-100/80 flex items-center gap-1">
                            <Repeat className="w-3 h-3" />
                            {expense.recurringFrequency}
                          </span>
                        )}
                      </div>
                      <p className="font-rajdhani text-base text-cyan-100 font-semibold truncate">
                        {expense.description}
                      </p>
                      <div className="flex flex-wrap items-center gap-3 mt-1">
                        <p className="font-rajdhani text-sm text-cyan-100/65 flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {formatDisplayDate(expense.date)}
                          {expense.time && `, ${expense.time}`}
                        </p>
                        {expense.paymentMethod && (
                          <p className="font-rajdhani text-sm text-cyan-100/65 flex items-center gap-1">
                            <CreditCard className="w-3 h-3" />
                            {expense.paymentMethod}
                          </p>
                        )}
                        {expense.location && (
                          <p className="font-rajdhani text-sm text-cyan-100/65 flex items-center gap-1">
                            <MapPin className="w-3 h-3" />
                            {expense.location}
                          </p>
                        )}
                      </div>

                      {/* Tags & Shared With */}
                      {(expense.tags?.length || expense.splitWith?.length) ? (
                        <div className="flex flex-wrap items-center gap-2 mt-2">
                          {expense.tags?.map((tag) => (
                            <span key={tag} className="px-2 py-0.5 rounded-md bg-white/5 text-xs font-rajdhani text-cyan-100/80 flex items-center gap-1">
                              <Tag className="w-3 h-3" />
                              {tag}
                            </span>
                          ))}
                          {expense.splitWith?.length ? (
                            <span className="px-2 py-0.5 rounded-md bg-white/5 text-xs font-rajdhani text-cyan-100/80 flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              Shared with {expense.splitWith.join(", ")}
                            </span>
                          ) : null}
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* Right: Amount & Actions */}
                  <div className="flex items-center gap-3 justify-between sm:justify-end w-full sm:w-auto">
                    <div className="text-right">
                      <p className="text-2xl num text-white">
                        {formatINR(expense.amount)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => startEdit(expense.id)}
                      className="w-11 h-11 flex items-center justify-center rounded-xl border border-cyan-400/20 hover:bg-cyan-400/15 transition-colors cursor-pointer"
                      title="Edit expense"
                      aria-label={`Edit expense: ${expense.description}`}
                    >
                      <Pencil className="w-4 h-4 text-cyan-200" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteExpense(expense.id)}
                      className="w-11 h-11 flex items-center justify-center rounded-xl border border-rose-400/25 hover:bg-rose-500/15 transition-colors cursor-pointer"
                      title="Delete expense"
                      aria-label={`Delete expense: ${expense.description}`}
                    >
                      <Trash2 className="w-4 h-4 text-rose-300" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}

      {/* Toast Notifications */}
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
