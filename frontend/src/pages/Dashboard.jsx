
import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  Package,
  Plus,
  Receipt,
  ShoppingCart,
  TrendingUp,
} from 'lucide-react'
import SalesChart from '../components/charts/SalesChart.jsx'
import Badge from '../components/ui/Badge.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { StatSkeleton, TableSkeleton } from '../components/ui/LoadingState.jsx'
import StatCard from '../components/ui/StatCard.jsx'
import { useAppData } from '../context/appDataContext.js'
import { formatDate, formatLongDate, formatRelativeDay, getGreeting } from '../utils/date.js'
import { formatCurrency, formatNumber, formatPercent } from '../utils/format.js'
import {
  getLowStockProducts,
  getRecentTransactions,
  getTodaySnapshot,
  getWeeklySeries,
  percentChange,
} from '../utils/metrics.js'

export default function Dashboard() {
  const { products, sales, expenses, isLoading } = useAppData()

  // Get the currently logged-in user's details.
  let user = {}
  try {
    user = JSON.parse(localStorage.getItem('vyora_user') || '{}')
  } catch {
    user = {}
  }

  const ownerFirstName = user.name?.trim()?.split(/\s+/)[0] || 'there'
  const businessName = user.businessName?.trim() || 'Your Business'

  const view = useMemo(() => {
    const today = getTodaySnapshot(sales, expenses)
    const week = getWeeklySeries(sales, expenses)
    const yesterday = week[week.length - 2] ?? { sales: 0, expenses: 0 }
    const weekSales = week.reduce((total, day) => total + day.sales, 0)
    const lowStock = getLowStockProducts(products)

    return {
      today,
      week,
      weekSales,
      yesterday,
      lowStock,
      recent: getRecentTransactions(sales, expenses, 8),
      salesChange: percentChange(today.salesValue, yesterday.sales),
      expenseChange: percentChange(today.expensesValue, yesterday.expenses),
    }
  }, [products, sales, expenses])

  const { today, lowStock } = view

  return (
    <>
      <div className="dash-hero">
        <div className="dash-hero-text">
          <h1 className="dash-greeting">
            {getGreeting()}, {ownerFirstName}
          </h1>
          <p className="dash-date">
            <CalendarDays aria-hidden="true" />
            {formatLongDate()} · {businessName}
          </p>
        </div>

        <div className="dash-hero-actions">
          <Link to="/sales" className="btn btn-primary">
            <Plus aria-hidden="true" />
            Record a sale
          </Link>
          <Link to="/expenses" className="btn btn-outline">
            <Receipt aria-hidden="true" />
            Add expense
          </Link>
        </div>
      </div>

      {isLoading ? (
        <StatSkeleton />
      ) : (
        <div className="stat-grid">
          <StatCard
            label="Today's sales"
            value={formatCurrency(today.salesValue)}
            icon={ShoppingCart}
            tone="brand"
            hint={`from ${formatNumber(today.saleCount)} bills`}
            trend={
              view.salesChange === null
                ? null
                : {
                    direction: view.salesChange < 0 ? 'down' : 'up',
                    label: formatPercent(view.salesChange),
                  }
            }
          />
          <StatCard
            label="Today's expenses"
            value={formatCurrency(today.expensesValue)}
            icon={Receipt}
            tone="warning"
            hint={`${formatNumber(today.expenseCount)} entries today`}
            trend={
              view.expenseChange === null
                ? null
                : {
                    direction: view.expenseChange < 0 ? 'down' : 'up',
                    label: formatPercent(view.expenseChange),
                  }
            }
          />
          <StatCard
            label="Estimated profit"
            value={formatCurrency(today.profit)}
            icon={TrendingUp}
            tone={today.profit < 0 ? 'warning' : 'success'}
            hint="Sales minus expenses today"
          />
          <StatCard
            label="Total products"
            value={formatNumber(products.length)}
            icon={Package}
            tone="info"
            hint={`${formatNumber(lowStock.length)} need restocking`}
          />
        </div>
      )}

      <div className="dashboard-grid">
        <Card>
          <CardHeader
            title="Weekly sales"
            subtitle="Sales and expenses for the last 7 days"
            icon={TrendingUp}
            action={
              <div className="chart-legend">
                <span className="legend-item">
                  <span className="legend-dot legend-dot--sales" />
                  Sales
                </span>
                <span className="legend-item">
                  <span className="legend-dot legend-dot--expenses" />
                  Expenses
                </span>
              </div>
            }
          />
          <div className="card-body card-body-flush">
            {isLoading ? (
              <div className="loading-state">
                <span className="skeleton skeleton-chart" />
              </div>
            ) : view.weekSales === 0 ? (
              <EmptyState
                icon={TrendingUp}
                title="No sales recorded this week"
                message="Record your first sale and this chart will show how each day went."
                action={
                  <Link to="/sales" className="btn btn-primary btn-sm">
                    <Plus aria-hidden="true" />
                    Record a sale
                  </Link>
                }
              />
            ) : (
              <div className="chart-wrap">
                <SalesChart data={view.week} />
              </div>
            )}
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Low-stock alerts"
            subtitle="Reorder before you run out"
            icon={AlertTriangle}
            action={
              lowStock.length ? (
                <Badge tone="warning">{formatNumber(lowStock.length)} items</Badge>
              ) : null
            }
          />
          <div className="card-body card-body-flush">
            {isLoading ? (
              <div className="loading-state">
                <span className="skeleton skeleton-line" />
                <span className="skeleton skeleton-line" style={{ width: '80%' }} />
                <span className="skeleton skeleton-line" style={{ width: '65%' }} />
              </div>
            ) : lowStock.length === 0 ? (
              <EmptyState
                icon={Package}
                title="Everything is well stocked"
                message="No product has reached its reorder level."
              />
            ) : (
              <div className="low-stock-list">
                {lowStock.slice(0, 5).map((product) => (
                  <div className="low-stock-item" key={product.id}>
                    <span
                      className={`stat-icon ${
                        product.stock <= 0 ? 'stat-icon--warning' : 'stat-icon--brand'
                      }`}
                    >
                      <Package aria-hidden="true" />
                    </span>
                    <div className="low-stock-text">
                      <span className="low-stock-name">{product.name}</span>
                      <span className="low-stock-meta">
                        {product.category} · reorder at {formatNumber(product.lowStockAt)}
                      </span>
                    </div>
                    <span
                      className={`low-stock-count ${product.stock <= 0 ? 'is-out' : ''}`.trim()}
                    >
                      {product.stock <= 0 ? 'Out' : `${formatNumber(product.stock)} left`}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
          <div className="card-foot">
            <Link to="/inventory" className="btn btn-outline btn-sm btn-block">
              Open inventory
              <ArrowRight aria-hidden="true" />
            </Link>
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Recent transactions"
          subtitle="Your latest sales and expenses"
          icon={Receipt}
          action={
            <Link to="/sales" className="btn btn-ghost btn-sm">
              View all sales
              <ArrowRight aria-hidden="true" />
            </Link>
          }
        />
        <div className="card-body card-body-flush">
          {isLoading ? (
            <TableSkeleton rows={5} columns={4} />
          ) : view.recent.length === 0 ? (
            <EmptyState
              icon={Receipt}
              title="No transactions yet"
              message="Sales and expenses you record will appear here."
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">When</th>
                    <th scope="col">Description</th>
                    <th scope="col">Type</th>
                    <th scope="col" className="align-right">
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {view.recent.map((transaction) => (
                    <tr key={`${transaction.type}-${transaction.id}`}>
                      <td>
                        <div className="cell-stack">
                          <span className="cell-strong">
                            {formatRelativeDay(transaction.date)}
                          </span>
                          <span className="cell-sub">
                            {transaction.time || formatDate(transaction.date)}
                          </span>
                        </div>
                      </td>
                      <td>
                        <div className="cell-stack">
                          <span>{transaction.title}</span>
                          <span className="cell-sub">{transaction.subtitle}</span>
                        </div>
                      </td>
                      <td>
                        <Badge tone={transaction.type === 'sale' ? 'success' : 'neutral'}>
                          {transaction.type === 'sale' ? 'Sale' : 'Expense'}
                        </Badge>
                      </td>
                      <td className="align-right">
                        <span
                          className={`cell-amount ${
                            transaction.type === 'sale' ? 'u-positive' : ''
                          }`.trim()}
                        >
                          {formatCurrency(transaction.amount)}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>
    </>
  )
}