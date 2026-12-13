import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  HandCoins,
  Search,
  TriangleAlert,
  Users,
  Wallet,
} from 'lucide-react'
import Avatar from '../components/ui/Avatar.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { Field, Input } from '../components/ui/Form.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import Modal from '../components/ui/Modal.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { useAppData } from '../context/appDataContext.js'
import { formatDate, formatRelativeDay } from '../utils/date.js'
import { formatCurrency, formatNumber } from '../utils/format.js'
import { getUdhaarSummary } from '../utils/metrics.js'

const STATUS = {
  cleared: { tone: 'success', label: 'Cleared' },
  pending: { tone: 'warning', label: 'Pending' },
  overdue: { tone: 'danger', label: 'Overdue' },
}

export default function Udhaar() {
  const { udhaar, isLoading, recordUdhaarPayment } = useAppData()
  const [search, setSearch] = useState('')
  const [pendingOnly, setPendingOnly] = useState(false)
  const [paymentId, setPaymentId] = useState(null)
  const [paymentAmount, setPaymentAmount] = useState('')
  const [notice, setNotice] = useState('')

  const summary = useMemo(() => getUdhaarSummary(udhaar), [udhaar])

  const visibleRows = useMemo(() => {
    const term = search.trim().toLowerCase()
    return summary.rows.filter((row) => {
      if (pendingOnly && row.outstanding <= 0) return false
      if (!term) return true
      return (
        row.customer.toLowerCase().includes(term) || String(row.phone || '').includes(term)
      )
    })
  }, [summary.rows, search, pendingOnly])

  const activeEntry = summary.rows.find((row) => row.id === paymentId) ?? null

  function openPayment(row) {
    setPaymentId(row.id)
    setPaymentAmount(String(row.outstanding))
  }

  function closePayment() {
    setPaymentId(null)
    setPaymentAmount('')
  }

  function handlePayment(event) {
    event.preventDefault()
    if (!activeEntry) return
    const amount = Math.min(Number(paymentAmount) || 0, activeEntry.outstanding)
    if (amount <= 0) return
    recordUdhaarPayment(activeEntry.id, amount)
    setNotice(`${formatCurrency(amount)} received from ${activeEntry.customer}.`)
    closePayment()
  }

  return (
    <>
      <PageHeader
        title="Udhaar"
        subtitle="Who owes you money, how much they have paid back and what is still open."
        actions={
          <Badge tone={summary.overdueCount ? 'danger' : 'success'}>
            {summary.overdueCount
              ? `${formatNumber(summary.overdueCount)} overdue`
              : 'Nothing overdue'}
          </Badge>
        }
      />

      <div className="stat-grid">
        <StatCard
          label="Total outstanding"
          value={formatCurrency(summary.totalOutstanding)}
          icon={HandCoins}
          tone="warning"
          hint={`from ${formatNumber(summary.pendingCount)} customers`}
        />
        <StatCard
          label="Collected so far"
          value={formatCurrency(summary.totalPaid)}
          icon={CheckCircle2}
          tone="success"
          hint={`of ${formatCurrency(summary.totalBilled)} billed`}
        />
        <StatCard
          label="Accounts cleared"
          value={formatNumber(summary.clearedCount)}
          icon={Users}
          tone="brand"
          hint="paid in full"
        />
        <StatCard
          label="Overdue accounts"
          value={formatNumber(summary.overdueCount)}
          icon={TriangleAlert}
          tone="warning"
          hint="past their due date"
        />
      </div>

      <Card>
        <CardHeader
          title="Customer credit balances"
          subtitle="Amount paid and outstanding amount for each customer"
          icon={HandCoins}
          action={<Badge tone="neutral">{formatNumber(summary.rows.length)} accounts</Badge>}
        />

        <div className="toolbar">
          <div className="search-field">
            <Search aria-hidden="true" />
            <input
              type="search"
              className="input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search customer or phone…"
              aria-label="Search udhaar accounts"
            />
          </div>
          <div className="chip-row">
            <button
              type="button"
              className={`chip ${pendingOnly ? 'is-active' : ''}`.trim()}
              onClick={() => setPendingOnly((previous) => !previous)}
              aria-pressed={pendingOnly}
            >
              <HandCoins aria-hidden="true" />
              Only pending
            </button>
          </div>
          <div className="toolbar-meta">
            <span>
              {formatCurrency(
                visibleRows.reduce((total, row) => total + row.outstanding, 0),
              )}{' '}
              shown
            </span>
          </div>
        </div>

        <div className="card-body card-body-flush">
          {notice ? (
            <p className="form-success inline-notice">
              <CheckCircle2 aria-hidden="true" />
              {notice}
            </p>
          ) : null}

          {isLoading ? (
            <LoadingState label="Loading udhaar accounts…" rows={5} columns={5} />
          ) : summary.rows.length === 0 ? (
            <EmptyState
              icon={HandCoins}
              title="No udhaar accounts yet"
              message="When you give goods on credit, the balance will appear here."
            />
          ) : visibleRows.length === 0 ? (
            <EmptyState
              icon={Search}
              title="No accounts match this filter"
              message="Try another name, or turn off the pending-only filter."
              action={
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearch('')
                    setPendingOnly(false)
                  }}
                >
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Customer</th>
                    <th scope="col" className="align-right">
                      Billed
                    </th>
                    <th scope="col" className="align-right">
                      Paid
                    </th>
                    <th scope="col">Outstanding</th>
                    <th scope="col">Due</th>
                    <th scope="col">Status</th>
                    <th scope="col" className="align-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visibleRows.map((row) => {
                    const status = STATUS[row.status] ?? STATUS.pending
                    return (
                      <tr key={row.id}>
                        <td>
                          <div className="customer-cell">
                            <Avatar name={row.customer} />
                            <div className="cell-stack">
                              <span className="cell-strong">{row.customer}</span>
                              <span className="cell-sub">{row.phone || '—'}</span>
                            </div>
                          </div>
                        </td>
                        <td className="align-right">
                          <span className="cell-amount">{formatCurrency(row.totalBilled)}</span>
                        </td>
                        <td className="align-right">
                          <span className="cell-amount u-positive">{formatCurrency(row.paid)}</span>
                        </td>
                        <td>
                          <div className="outstanding-cell">
                            <span
                              className={`outstanding-value ${
                                row.outstanding <= 0 ? 'is-cleared' : ''
                              }`.trim()}
                            >
                              {formatCurrency(row.outstanding)}
                            </span>
                            <span className="progress">
                              <span
                                className="progress-bar"
                                style={{ width: `${row.paidPercent}%` }}
                              />
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="cell-stack">
                            <span>{formatDate(row.dueDate)}</span>
                            <span className="cell-sub">
                              {row.status === 'overdue'
                                ? `${formatNumber(row.overdueDays)} days late`
                                : row.lastPaymentDate
                                  ? `paid ${formatRelativeDay(row.lastPaymentDate)}`
                                  : '—'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <Badge tone={status.tone}>{status.label}</Badge>
                        </td>
                        <td className="align-right">
                          <Button
                            variant="outline"
                            size="sm"
                            icon={Wallet}
                            onClick={() => openPayment(row)}
                            disabled={row.outstanding <= 0}
                          >
                            {row.outstanding > 0 ? 'Record payment' : 'Settled'}
                          </Button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {!isLoading && visibleRows.length > 0 ? (
          <div className="table-foot">
            <span>
              {formatNumber(visibleRows.length)} of {formatNumber(summary.rows.length)} accounts
            </span>
            <span className="u-num">
              Outstanding <strong>{formatCurrency(summary.totalOutstanding)}</strong>
            </span>
          </div>
        ) : null}
      </Card>

      <Modal
        open={Boolean(activeEntry)}
        title="Record a payment"
        subtitle={
          activeEntry
            ? `${activeEntry.customer} · ${formatCurrency(activeEntry.outstanding)} outstanding`
            : ''
        }
        onClose={closePayment}
        footer={
          <>
            <Button variant="outline" onClick={closePayment}>
              Cancel
            </Button>
            <Button type="submit" form="udhaar-payment-form" icon={Wallet}>
              Save payment
            </Button>
          </>
        }
      >
        <form id="udhaar-payment-form" onSubmit={handlePayment}>
          <div className="form-grid">
            <Field
              label="Amount received (₹)"
              htmlFor="payment-amount"
              className="span-2"
              hint={
                activeEntry
                  ? `Billed ${formatCurrency(activeEntry.totalBilled)} · already paid ${formatCurrency(activeEntry.paid)}`
                  : undefined
              }
              required
            >
              <Input
                id="payment-amount"
                type="number"
                min="1"
                step="1"
                inputMode="numeric"
                max={activeEntry?.outstanding ?? undefined}
                value={paymentAmount}
                onChange={(event) => setPaymentAmount(event.target.value)}
                required
                autoFocus
              />
            </Field>

            {activeEntry ? (
              <div className="span-2 total-preview">
                <span className="total-preview-label">Balance after this payment</span>
                <span className="total-preview-value">
                  {formatCurrency(
                    Math.max(0, activeEntry.outstanding - (Number(paymentAmount) || 0)),
                  )}
                </span>
              </div>
            ) : null}

            <p className="form-note span-2">
              <Wallet aria-hidden="true" />
              The payment is added to this customer&apos;s credit balance.
            </p>
          </div>
        </form>
      </Modal>
    </>
  )
}
