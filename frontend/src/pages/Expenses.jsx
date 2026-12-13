import { useMemo, useState } from 'react'
import { CheckCircle2, Plus, Receipt, Search, Wallet } from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { Field, Input, Select, Textarea } from '../components/ui/Form.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { useAppData } from '../context/appDataContext.js'
import { EXPENSE_CATEGORIES } from '../data/demoData.js'
import { formatDate, formatRelativeDay, shiftDays, toISODate, todayISO } from '../utils/date.js'
import { formatCurrency, formatNumber } from '../utils/format.js'

export default function Expenses() {
  const { expenses, isLoading, addExpense } = useAppData()
  const [category, setCategory] = useState(EXPENSE_CATEGORIES[0])
  const [amount, setAmount] = useState('')
  const [date, setDate] = useState(todayISO())
  const [description, setDescription] = useState('')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  const sortedExpenses = useMemo(
    () =>
      [...expenses].sort((a, b) =>
        `${b.date} ${b.time || '00:00'}`.localeCompare(`${a.date} ${a.time || '00:00'}`),
      ),
    [expenses],
  )

  const visibleExpenses = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return sortedExpenses
    return sortedExpenses.filter(
      (expense) =>
        (expense.category || '').toLowerCase().includes(term) ||
        (expense.description || '').toLowerCase().includes(term),
    )
  }, [sortedExpenses, search])

  const totals = useMemo(() => {
    const today = todayISO()
    const month = today.slice(0, 7)
    const weekStart = toISODate(shiftDays(-6))
    const sum = (rows) => rows.reduce((total, row) => total + (Number(row.amount) || 0), 0)
    return {
      today: sum(sortedExpenses.filter((expense) => expense.date === today)),
      week: sum(sortedExpenses.filter((expense) => expense.date >= weekStart)),
      month: sum(sortedExpenses.filter((expense) => expense.date.slice(0, 7) === month)),
    }
  }, [sortedExpenses])

  const visibleTotal = visibleExpenses.reduce(
    (total, expense) => total + (Number(expense.amount) || 0),
    0,
  )

  function handleSubmit(event) {
    event.preventDefault()
    const value = Number(amount)
    if (!value || value <= 0) return
    addExpense({ category, amount: value, date: date || todayISO(), description })
    setNotice(`${formatCurrency(value)} added under ${category}.`)
    setAmount('')
    setDescription('')
  }

  return (
    <>
      <PageHeader
        title="Expenses"
        subtitle="Keep every shop cost in one place — stock, rent, transport and the small daily spends."
        actions={<Badge tone="warning">{formatCurrency(totals.month)} this month</Badge>}
      />

      <div className="split-grid">
        <Card className="form-card">
          <CardHeader
            title="Add an expense"
            subtitle="Write down what you paid and why."
            icon={Wallet}
          />
          <div className="card-body">
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <Field label="Category" htmlFor="expense-category" required>
                  <Select
                    id="expense-category"
                    value={category}
                    onChange={(event) => setCategory(event.target.value)}
                  >
                    {EXPENSE_CATEGORIES.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </Select>
                </Field>

                <Field label="Amount (₹)" htmlFor="expense-amount" required>
                  <Input
                    id="expense-amount"
                    type="number"
                    min="1"
                    step="1"
                    inputMode="numeric"
                    value={amount}
                    onChange={(event) => setAmount(event.target.value)}
                    placeholder="0"
                    required
                  />
                </Field>

                <Field label="Date" htmlFor="expense-date" required>
                  <Input
                    id="expense-date"
                    type="date"
                    value={date}
                    onChange={(event) => setDate(event.target.value)}
                    required
                  />
                </Field>

                <Field label="Amount preview" htmlFor="expense-preview">
                  <Input
                    id="expense-preview"
                    value={formatCurrency(Number(amount) || 0)}
                    readOnly
                    tabIndex={-1}
                    aria-live="polite"
                  />
                </Field>

                <Field
                  label="What was it for?"
                  htmlFor="expense-description"
                  className="span-2"
                  hint="Example: dairy restock from Amul distributor."
                >
                  <Textarea
                    id="expense-description"
                    rows={3}
                    value={description}
                    onChange={(event) => setDescription(event.target.value)}
                    placeholder="Short note about this expense"
                  />
                </Field>

                <div className="form-actions span-2">
                  <Button type="submit" icon={Plus}>
                    Add expense
                  </Button>
                </div>

                {notice ? (
                  <p className="form-success span-2">
                    <CheckCircle2 aria-hidden="true" />
                    {notice}
                  </p>
                ) : null}
              </div>
            </form>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Expense history"
            subtitle="Newest first"
            icon={Receipt}
            action={<Badge tone="neutral">{formatNumber(expenses.length)} entries</Badge>}
          />

          <div className="toolbar">
            <div className="search-field">
              <Search aria-hidden="true" />
              <input
                type="search"
                className="input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search category or note…"
                aria-label="Search expenses"
              />
            </div>
            <div className="toolbar-meta">
              <span>{formatCurrency(visibleTotal)} shown</span>
            </div>
          </div>

          <div className="card-body card-body-flush">
            {isLoading ? (
              <LoadingState label="Loading expenses…" rows={6} columns={4} />
            ) : visibleExpenses.length === 0 ? (
              <EmptyState
                icon={Receipt}
                title={expenses.length === 0 ? 'No expenses recorded yet' : 'No expenses match your search'}
                message={
                  expenses.length === 0
                    ? 'Add rent, stock purchases and daily spends to see where your money goes.'
                    : 'Try another category or a different word from the note.'
                }
                action={
                  expenses.length === 0 ? null : (
                    <Button variant="outline" onClick={() => setSearch('')}>
                      Clear search
                    </Button>
                  )
                }
              />
            ) : (
              <div className="table-wrap">
                <table className="table">
                  <thead>
                    <tr>
                      <th scope="col">Date</th>
                      <th scope="col">Category</th>
                      <th scope="col">Note</th>
                      <th scope="col" className="align-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleExpenses.map((expense) => (
                      <tr key={expense.id}>
                        <td>
                          <div className="cell-stack">
                            <span className="cell-strong">{formatRelativeDay(expense.date)}</span>
                            <span className="cell-sub">{formatDate(expense.date)}</span>
                          </div>
                        </td>
                        <td>
                          <Badge tone="neutral">{expense.category}</Badge>
                        </td>
                        <td>
                          <div className="cell-stack">
                            <span>{expense.description || expense.category}</span>
                            <span className="cell-sub">{expense.recordedBy || 'Shop owner'}</span>
                          </div>
                        </td>
                        <td className="align-right">
                          <span className="cell-amount">{formatCurrency(expense.amount)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {!isLoading && visibleExpenses.length > 0 ? (
            <div className="table-foot">
              <span>
                Showing {formatNumber(visibleExpenses.length)} of {formatNumber(expenses.length)}{' '}
                entries
              </span>
              <span className="u-num">
                Total <strong>{formatCurrency(visibleTotal)}</strong>
              </span>
            </div>
          ) : null}
        </Card>
      </div>

      <div className="summary-strip">
        <div className="summary-item">
          <span className="summary-label">Spent today</span>
          <span className="summary-value">{formatCurrency(totals.today)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Last 7 days</span>
          <span className="summary-value">{formatCurrency(totals.week)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">This month</span>
          <span className="summary-value">{formatCurrency(totals.month)}</span>
        </div>
      </div>
    </>
  )
}
