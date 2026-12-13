import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { CheckCircle2, Info, Package, Plus, Receipt, Search, ShoppingCart } from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { Field, Input, Select } from '../components/ui/Form.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { useAppData } from '../context/appDataContext.js'
import { PAYMENT_MODES } from '../data/demoData.js'
import { formatDate, formatRelativeDay, todayISO } from '../utils/date.js'
import { formatCurrency, formatNumber } from '../utils/format.js'

export default function Sales() {
  const { products, sales, customers, isLoading, addSale } = useAppData()
  const [productId, setProductId] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [date, setDate] = useState(todayISO())
  const [customerId, setCustomerId] = useState('')
  const [paymentMode, setPaymentMode] = useState('Cash')
  const [search, setSearch] = useState('')
  const [notice, setNotice] = useState('')

  const selectedProduct = products.find((product) => product.id === productId) ?? products[0]
  const qty = Math.max(0, Number(quantity) || 0)
  const total = selectedProduct ? selectedProduct.price * qty : 0

  const sortedSales = useMemo(
    () =>
      [...sales].sort((a, b) =>
        `${b.date} ${b.time || '00:00'}`.localeCompare(`${a.date} ${a.time || '00:00'}`),
      ),
    [sales],
  )

  const visibleSales = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return sortedSales
    return sortedSales.filter(
      (sale) =>
        String(sale.id).toLowerCase().includes(term) ||
        (sale.customer || '').toLowerCase().includes(term) ||
        (sale.paymentMode || '').toLowerCase().includes(term),
    )
  }, [sortedSales, search])

  const visibleTotal = visibleSales.reduce((sum, sale) => sum + (Number(sale.amount) || 0), 0)
  const todayBills = sortedSales.filter((sale) => sale.date === todayISO())
  const todayTotal = todayBills.reduce((sum, sale) => sum + (Number(sale.amount) || 0), 0)
  const todayAverage = todayBills.length ? todayTotal / todayBills.length : 0

  function handleSubmit(event) {
    event.preventDefault()
    if (!selectedProduct || qty <= 0) return
    const customer = customers.find((entry) => entry.id === customerId)
    addSale({
      items: [
        {
          productId: selectedProduct.id,
          name: selectedProduct.name,
          qty,
          price: selectedProduct.price,
        },
      ],
      customer: customer?.name ?? 'Walk-in customer',
      customerId: customer?.id ?? null,
      paymentMode,
      date: date || todayISO(),
    })
    setNotice(
      `Sale of ${formatCurrency(selectedProduct.price * qty)} recorded for ${customer?.name ?? 'a walk-in customer'}.`,
    )
    setQuantity('1')
    setCustomerId('')
  }

  return (
    <>
      <PageHeader
        title="Sales"
        subtitle="Record a bill in a few taps and keep every sale in one place."
        actions={
          <Link to="/inventory" className="btn btn-outline">
            <Package aria-hidden="true" />
            Check stock
          </Link>
        }
      />

      <div className="split-grid">
        <Card className="form-card">
          <CardHeader
            title="Record a sale"
            subtitle="Pick the product, set the quantity and save."
            icon={ShoppingCart}
          />
          <div className="card-body">
            {products.length === 0 && !isLoading ? (
              <EmptyState
                icon={Package}
                title="Add a product first"
                message="Sales are recorded against a product, so add your items to inventory before billing."
                action={
                  <Link to="/inventory" className="btn btn-primary btn-sm">
                    Go to inventory
                  </Link>
                }
              />
            ) : (
              <form onSubmit={handleSubmit}>
                <div className="form-grid">
                  <Field label="Product" htmlFor="sale-product" className="span-2" required>
                    <Select
                      id="sale-product"
                      value={selectedProduct?.id ?? ''}
                      onChange={(event) => setProductId(event.target.value)}
                      required
                    >
                      {products.map((product) => (
                        <option key={product.id} value={product.id}>
                          {product.name} — {formatCurrency(product.price)}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <Field label="Quantity" htmlFor="sale-quantity" required>
                    <Input
                      id="sale-quantity"
                      type="number"
                      min="1"
                      step="1"
                      inputMode="numeric"
                      value={quantity}
                      onChange={(event) => setQuantity(event.target.value)}
                      required
                    />
                  </Field>

                  <Field label="Date" htmlFor="sale-date" required>
                    <Input
                      id="sale-date"
                      type="date"
                      value={date}
                      onChange={(event) => setDate(event.target.value)}
                      required
                    />
                  </Field>

                  <Field label="Customer" htmlFor="sale-customer" hint="Leave blank for walk-ins.">
                    <Select
                      id="sale-customer"
                      value={customerId}
                      onChange={(event) => setCustomerId(event.target.value)}
                    >
                      <option value="">Walk-in customer</option>
                      {customers.map((customer) => (
                        <option key={customer.id} value={customer.id}>
                          {customer.name}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <Field label="Payment mode" htmlFor="sale-payment">
                    <Select
                      id="sale-payment"
                      value={paymentMode}
                      onChange={(event) => setPaymentMode(event.target.value)}
                    >
                      {PAYMENT_MODES.map((mode) => (
                        <option key={mode} value={mode}>
                          {mode}
                        </option>
                      ))}
                    </Select>
                  </Field>

                  <div className="span-2 total-preview">
                    <span className="total-preview-label">
                      Total amount
                      {selectedProduct && qty ? (
                        <>
                          <br />
                          {formatNumber(qty)} × {formatCurrency(selectedProduct.price)}
                        </>
                      ) : null}
                    </span>
                    <span className="total-preview-value">{formatCurrency(total)}</span>
                  </div>

                  {selectedProduct && qty > selectedProduct.stock ? (
                    <p className="form-note span-2">
                      <Info aria-hidden="true" />
                      Only {formatNumber(selectedProduct.stock)} {selectedProduct.unit} left in stock.
                    </p>
                  ) : null}

                  <div className="form-actions span-2">
                    <Button type="submit" icon={Plus} disabled={!selectedProduct || qty <= 0}>
                      Record sale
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
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Sales history"
            subtitle="Every bill you have recorded"
            icon={Receipt}
            action={<Badge tone="success">{formatCurrency(todayTotal)} today</Badge>}
          />

          <div className="toolbar">
            <div className="search-field">
              <Search aria-hidden="true" />
              <input
                type="search"
                className="input"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search bill number or customer…"
                aria-label="Search sales"
              />
            </div>
            <div className="toolbar-meta">
              <span>{formatNumber(visibleSales.length)} bills</span>
            </div>
          </div>

          <div className="card-body card-body-flush">
            {isLoading ? (
              <LoadingState label="Loading sales…" rows={6} columns={5} />
            ) : visibleSales.length === 0 ? (
              <EmptyState
                icon={ShoppingCart}
                title={sales.length === 0 ? 'No sales recorded yet' : 'No bills match your search'}
                message={
                  sales.length === 0
                    ? 'Use the form on the left to record your first sale.'
                    : 'Try another bill number or customer name.'
                }
                action={
                  sales.length === 0 ? null : (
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
                      <th scope="col">Bill</th>
                      <th scope="col">Customer</th>
                      <th scope="col">Date</th>
                      <th scope="col">Payment</th>
                      <th scope="col" className="align-right">
                        Amount
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibleSales.map((sale) => (
                      <tr key={sale.id}>
                        <td>
                          <div className="cell-stack">
                            <span className="cell-strong">{sale.id}</span>
                            <span className="cell-sub">
                              {formatNumber(sale.quantity ?? 0)} items
                            </span>
                          </div>
                        </td>
                        <td>
                          <div className="cell-stack">
                            <span>{sale.customer || 'Walk-in customer'}</span>
                            <span className="cell-sub">{sale.time || '—'}</span>
                          </div>
                        </td>
                        <td>
                          <div className="cell-stack">
                            <span>{formatRelativeDay(sale.date)}</span>
                            <span className="cell-sub">{formatDate(sale.date)}</span>
                          </div>
                        </td>
                        <td>
                          <Badge tone={sale.paymentMode === 'Credit (Udhaar)' ? 'warning' : 'neutral'}>
                            {sale.paymentMode || 'Cash'}
                          </Badge>
                        </td>
                        <td className="align-right">
                          <span className="cell-amount">{formatCurrency(sale.amount)}</span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {!isLoading && visibleSales.length > 0 ? (
            <div className="table-foot">
              <span>
                Showing {formatNumber(visibleSales.length)} of {formatNumber(sales.length)} bills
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
          <span className="summary-label">Sales today</span>
          <span className="summary-value">{formatCurrency(todayTotal)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Bills today</span>
          <span className="summary-value">{formatNumber(todayBills.length)}</span>
        </div>
        <div className="summary-item">
          <span className="summary-label">Average bill today</span>
          <span className="summary-value">{formatCurrency(todayAverage)}</span>
        </div>
      </div>
    </>
  )
}
