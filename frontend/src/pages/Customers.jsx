
import { useMemo, useState } from 'react'
import {
  CalendarDays,
  HandCoins,
  MapPin,
  Phone,
  Receipt,
  Search,
  ShoppingBag,
  Users,
} from 'lucide-react'

import Avatar from '../components/ui/Avatar.jsx'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'

import { useAppData } from '../context/appDataContext.js'
import { formatDate, formatRelativeDay } from '../utils/date.js'
import { formatCurrency, formatNumber } from '../utils/format.js'
import {
  getCustomerCredit,
  getCustomerPurchases,
} from '../utils/metrics.js'

export default function Customers() {
  const {
    customers,
    sales,
    udhaar,
    isLoading,
    addCustomer,
  } = useAppData()

  const [search, setSearch] = useState('')
  const [selectedId, setSelectedId] = useState(null)
  const [showAddForm, setShowAddForm] = useState(false)

  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    address: '',
  })

  // Search customers
  const visibleCustomers = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return customers

    return customers.filter(
      (customer) =>
        (customer.name || '').toLowerCase().includes(term) ||
        String(customer.phone || '').includes(term) ||
        String(customer.area || customer.address || '')
          .toLowerCase()
          .includes(term),
    )
  }, [customers, search])

  // Selected customer
  const selected =
    customers.find((customer) => customer.id === selectedId) ??
    customers[0] ??
    null

  // Calculate customer metrics from actual sales
  const customerStats = useMemo(() => {
    return customers.map((customer) => {
      const customerSales = getCustomerPurchases(sales, customer)

      const totalSpent = customerSales.reduce(
        (total, sale) =>
          total + (Number(sale.amount) || 0),
        0,
      )

      return {
        id: customer.id,
        orders: customerSales.length,
        totalSpent,
        lastVisit: customerSales.reduce(
          (latest, sale) => {
            if (!sale.date) return latest

            if (!latest) return sale.date

            return new Date(sale.date) > new Date(latest)
              ? sale.date
              : latest
          },
          null,
        ),
      }
    })
  }, [customers, sales])

  const getStats = (customer) =>
    customerStats.find((item) => item.id === customer.id) || {
      orders: 0,
      totalSpent: 0,
      lastVisit: null,
    }

  // Selected customer purchase history
  const purchases = useMemo(
    () => getCustomerPurchases(sales, selected),
    [sales, selected],
  )

  const outstanding = selected
    ? getCustomerCredit(udhaar, selected)
    : 0

  const purchaseTotal = purchases.reduce(
    (total, sale) =>
      total + (Number(sale.amount) || 0),
    0,
  )

  // Add customer
  const handleAddCustomer = (event) => {
    event.preventDefault()

    if (!form.name.trim()) return

    const customer = addCustomer(form)

    setSelectedId(customer.id)
    setSearch('')
    setForm({
      name: '',
      phone: '',
      email: '',
      address: '',
    })
    setShowAddForm(false)
  }

  const selectedStats = selected
    ? getStats(selected)
    : null

  return (
    <>
      <PageHeader
        title="Customers"
        subtitle="Know who shops with you, what they buy and how much udhaar is still open."
        actions={
          <div className="toolbar">
            <Badge tone="brand">
              {formatNumber(customers.length)} customers
            </Badge>

            <Button
              onClick={() =>
                setShowAddForm((value) => !value)
              }
            >
              {showAddForm ? 'Cancel' : '+ Add Customer'}
            </Button>
          </div>
        }
      />

      {/* Add Customer Form */}
      {showAddForm && (
        <Card>
          <CardHeader
            title="Add new customer"
            subtitle="Enter the customer's contact details."
            icon={Users}
          />

          <form
            className="form-grid"
            onSubmit={handleAddCustomer}
          >
            <label className="field">
              Customer name *
              <input
                className="input"
                required
                value={form.name}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    name: event.target.value,
                  }))
                }
                placeholder="Enter customer name"
              />
            </label>

            <label className="field">
              Phone number
              <input
                className="input"
                value={form.phone}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    phone: event.target.value,
                  }))
                }
                placeholder="Enter phone number"
              />
            </label>

            <label className="field">
              Email
              <input
                className="input"
                type="email"
                value={form.email}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    email: event.target.value,
                  }))
                }
                placeholder="Enter email"
              />
            </label>

            <label className="field">
              Address / Area
              <input
                className="input"
                value={form.address}
                onChange={(event) =>
                  setForm((previous) => ({
                    ...previous,
                    address: event.target.value,
                  }))
                }
                placeholder="Enter area or address"
              />
            </label>

            <div className="toolbar">
              <Button type="submit">
                Save Customer
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => setShowAddForm(false)}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      )}

      <div className="customers-grid">
        {/* Customer List */}
        <Card>
          <CardHeader
            title="Customer list"
            subtitle="Tap a name to see their purchases"
            icon={Users}
          />

          <div className="toolbar">
            <div className="search-field">
              <Search aria-hidden="true" />

              <input
                type="search"
                className="input"
                value={search}
                onChange={(event) =>
                  setSearch(event.target.value)
                }
                placeholder="Search name or phone..."
                aria-label="Search customers"
              />
            </div>
          </div>

          <div className="card-body card-body-flush">
            {isLoading ? (
              <LoadingState
                label="Loading customers..."
                rows={4}
                columns={2}
              />
            ) : customers.length === 0 ? (
              <EmptyState
                icon={Users}
                title="No customers yet"
                message="Add a customer or record a sale with their name."
              />
            ) : visibleCustomers.length === 0 ? (
              <EmptyState
                icon={Search}
                title="No customer found"
                message="Try a different name, phone number or area."
                action={
                  <Button
                    variant="outline"
                    onClick={() => setSearch('')}
                  >
                    Clear search
                  </Button>
                }
              />
            ) : (
              <div className="customer-list">
                {visibleCustomers.map((customer) => {
                  const stats = getStats(customer)

                  return (
                    <button
                      type="button"
                      key={customer.id}
                      className={`customer-item ${
                        selected?.id === customer.id
                          ? 'is-active'
                          : ''
                      }`.trim()}
                      onClick={() =>
                        setSelectedId(customer.id)
                      }
                      aria-pressed={
                        selected?.id === customer.id
                      }
                    >
                      <Avatar
                        name={customer.name || 'Customer'}
                      />

                      <span className="customer-item-text">
                        <span className="customer-item-name">
                          {customer.name}
                        </span>

                        <span className="customer-item-meta">
                          {formatNumber(stats.orders)} visits
                          {' · '}
                          {customer.area ||
                            customer.address ||
                            'Area not saved'}
                        </span>
                      </span>

                      <span className="customer-item-amount">
                        {formatCurrency(stats.totalSpent)}
                      </span>
                    </button>
                  )
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Customer Details */}
        <Card>
          {!selected ? (
            <EmptyState
              icon={Users}
              title="Select a customer"
              message="Choose a customer from the list to see their purchase history."
            />
          ) : (
            <>
              <div className="customer-detail-head">
                <Avatar
                  name={selected.name || 'Customer'}
                  size="lg"
                />

                <div>
                  <h2 className="customer-detail-name">
                    {selected.name}
                  </h2>

                  <div className="customer-detail-meta">
                    <span>
                      <Phone aria-hidden="true" />
                      {selected.phone || 'No phone saved'}
                    </span>

                    <span>
                      <MapPin aria-hidden="true" />
                      {selected.area ||
                        selected.address ||
                        'Area not saved'}
                    </span>

                    <span>
                      <CalendarDays aria-hidden="true" />
                      Last visit{' '}
                      {selectedStats?.lastVisit
                        ? formatRelativeDay(selectedStats.lastVisit)
                        : 'Not available'}
                    </span>
                  </div>
                </div>

                {outstanding > 0 ? (
                  <Badge
                    tone="warning"
                    icon={HandCoins}
                  >
                    {formatCurrency(outstanding)} udhaar
                  </Badge>
                ) : (
                  <Badge tone="success">
                    No pending udhaar
                  </Badge>
                )}
              </div>

              {/* Customer Statistics */}
              <div className="customer-stats">
                <div className="customer-stat">
                  <span className="customer-stat-label">
                    Total purchases
                  </span>

                  <span className="customer-stat-value">
                    {formatCurrency(purchaseTotal)}
                  </span>
                </div>

                <div className="customer-stat">
                  <span className="customer-stat-label">
                    Orders placed
                  </span>

                  <span className="customer-stat-value">
                    {formatNumber(purchases.length)}
                  </span>
                </div>

                <div className="customer-stat">
                  <span className="customer-stat-label">
                    Udhaar outstanding
                  </span>

                  <span
                    className={`customer-stat-value ${
                      outstanding > 0
                        ? 'u-negative'
                        : 'u-positive'
                    }`.trim()}
                  >
                    {formatCurrency(outstanding)}
                  </span>
                </div>
              </div>

              {/* Purchase History */}
              <div className="card-body card-body-flush">
                <div className="toolbar toolbar--plain">
                  <p className="section-label">
                    Purchase history
                  </p>

                  <div className="toolbar-meta">
                    <span>
                      {formatNumber(purchases.length)} bills
                      {' · '}
                      <strong>
                        {formatCurrency(purchaseTotal)}
                      </strong>
                    </span>
                  </div>
                </div>

                {purchases.length === 0 ? (
                  <EmptyState
                    icon={Receipt}
                    title="No purchases recorded yet"
                    message="This customer has not been part of a recorded sale so far."
                  />
                ) : (
                  <div className="table-wrap">
                    <table className="table">
                      <thead>
                        <tr>
                          <th scope="col">Bill</th>
                          <th scope="col">Date</th>
                          <th scope="col">Items</th>
                          <th scope="col">Payment</th>
                          <th
                            scope="col"
                            className="align-right"
                          >
                            Amount
                          </th>
                        </tr>
                      </thead>

                      <tbody>
                        {purchases.map((sale) => (
                          <tr key={sale.id}>
                            <td>
                              <span className="cell-strong">
                                {sale.id}
                              </span>
                            </td>

                            <td>
                              <div className="cell-stack">
                                <span>
                                  {formatRelativeDay(sale.date)}
                                </span>

                                <span className="cell-sub">
                                  {formatDate(sale.date)}
                                </span>
                              </div>
                            </td>

                            <td>
                              <div className="cell-stack">
                                <span>
                                  {formatNumber(
                                    sale.quantity ??
                                      sale.items?.length ??
                                      0,
                                  )}{' '}
                                  items
                                </span>

                                <span className="cell-sub">
                                  {(sale.items ?? [])
                                    .slice(0, 2)
                                    .map((item) => item.name)
                                    .join(', ') || '—'}
                                </span>
                              </div>
                            </td>

                            <td>
                              <Badge tone="neutral">
                                {sale.paymentMode || 'Cash'}
                              </Badge>
                            </td>

                            <td className="align-right">
                              <span className="cell-amount">
                                {formatCurrency(sale.amount)}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              <div className="card-foot">
                <p className="form-note">
                  <ShoppingBag aria-hidden="true" />
                  Purchase history is built from the sales recorded in VYORA.
                </p>
              </div>
            </>
          )}
        </Card>
      </div>
    </>
  )
}