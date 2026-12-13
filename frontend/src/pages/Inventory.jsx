import { useEffect, useMemo, useState } from 'react'
import { Package, PackagePlus, PackageSearch, Plus, Search, TriangleAlert } from 'lucide-react'
import Badge from '../components/ui/Badge.jsx'
import Button from '../components/ui/Button.jsx'
import Card, { CardHeader } from '../components/ui/Card.jsx'
import EmptyState from '../components/ui/EmptyState.jsx'
import { Field, Input, Select } from '../components/ui/Form.jsx'
import LoadingState from '../components/ui/LoadingState.jsx'
import Modal from '../components/ui/Modal.jsx'
import PageHeader from '../components/ui/PageHeader.jsx'
import { useAppData } from '../context/appDataContext.js'
import { PRODUCT_CATEGORIES } from '../data/demoData.js'
import { formatCurrency, formatNumber } from '../utils/format.js'
import { getInventoryValue, getStockStatus } from '../utils/metrics.js'

const EMPTY_FORM = {
  name: '',
  category: PRODUCT_CATEGORIES[0],
  unit: 'piece',
  price: '',
  stock: '',
  lowStockAt: '10',
}

const STATUS_TONE = { ok: 'success', low: 'warning', out: 'danger' }

export default function Inventory() {
  const { products, isLoading, addProduct } = useAppData()
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [lowOnly, setLowOnly] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const [form, setForm] = useState(EMPTY_FORM)
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!notice) return undefined
    const timer = setTimeout(() => setNotice(''), 4000)
    return () => clearTimeout(timer)
  }, [notice])

  const categories = useMemo(
    () => Array.from(new Set([...PRODUCT_CATEGORIES, ...products.map((product) => product.category)])),
    [products],
  )

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    return products.filter((product) => {
      if (category !== 'all' && product.category !== category) return false
      if (lowOnly && getStockStatus(product).key === 'ok') return false
      if (!term) return true
      return (
        product.name.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        String(product.sku || '').toLowerCase().includes(term)
      )
    })
  }, [products, search, category, lowOnly])

  const lowStockCount = products.filter(
    (product) => getStockStatus(product).key !== 'ok',
  ).length

  const updateField = (key) => (event) =>
    setForm((previous) => ({ ...previous, [key]: event.target.value }))

  function openModal() {
    setForm({ ...EMPTY_FORM, category: categories[0] ?? PRODUCT_CATEGORIES[0] })
    setModalOpen(true)
  }

  function handleSubmit(event) {
    event.preventDefault()
    const name = form.name.trim()
    if (!name) return
    addProduct({
      name,
      category: form.category,
      unit: form.unit,
      price: form.price,
      stock: form.stock,
      lowStockAt: form.lowStockAt,
    })
    setModalOpen(false)
    setNotice(`${name} was added to your inventory.`)
  }

  const filtersActive = search.trim() !== '' || category !== 'all' || lowOnly

  function clearFilters() {
    setSearch('')
    setCategory('all')
    setLowOnly(false)
  }

  return (
    <>
      <PageHeader
        title="Inventory"
        subtitle="Every product you sell, with its price and how much is left on the shelf."
        actions={
          <Button icon={Plus} onClick={openModal}>
            Add product
          </Button>
        }
      />

      <Card>
        <CardHeader
          title="All products"
          subtitle="Search by name or SKU, or filter by category"
          icon={Package}
          action={<Badge tone="brand">{formatNumber(products.length)} products</Badge>}
        />

        <div className="toolbar">
          <div className="search-field">
            <Search aria-hidden="true" />
            <input
              type="search"
              className="input"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search products…"
              aria-label="Search products"
            />
          </div>

          <Select
            className="toolbar-select"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {categories.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </Select>

          <div className="chip-row">
            <button
              type="button"
              className={`chip ${lowOnly ? 'is-active' : ''}`.trim()}
              onClick={() => setLowOnly((previous) => !previous)}
              aria-pressed={lowOnly}
            >
              <TriangleAlert aria-hidden="true" />
              Low stock only
            </button>
          </div>

          <div className="toolbar-meta">
            <span>
              {formatNumber(filtered.length)} shown · stock value{' '}
              <strong>{formatCurrency(getInventoryValue(products))}</strong>
            </span>
            {lowStockCount ? <Badge tone="warning">{lowStockCount} low</Badge> : null}
          </div>
        </div>

        <div className="card-body card-body-flush">
          {notice ? (
            <p className="form-success inline-notice">
              <PackagePlus aria-hidden="true" />
              {notice}
            </p>
          ) : null}

          {isLoading ? (
            <LoadingState label="Loading products…" rows={6} columns={5} />
          ) : products.length === 0 ? (
            <EmptyState
              icon={PackagePlus}
              title="No products yet"
              message="Add the items you sell to start tracking stock and low-stock alerts."
              action={
                <Button icon={Plus} onClick={openModal}>
                  Add your first product
                </Button>
              }
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={PackageSearch}
              title="No products match these filters"
              message="Try a different search word or clear the filters to see all products."
              action={
                <Button variant="outline" onClick={clearFilters}>
                  Clear filters
                </Button>
              }
            />
          ) : (
            <div className="table-wrap">
              <table className="table">
                <thead>
                  <tr>
                    <th scope="col">Product</th>
                    <th scope="col">Category</th>
                    <th scope="col" className="align-right">
                      Price
                    </th>
                    <th scope="col">Stock</th>
                    <th scope="col">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered.map((product) => {
                    const status = getStockStatus(product)
                    return (
                      <tr key={product.id}>
                        <td>
                          <div className="cell-stack">
                            <span className="cell-strong">{product.name}</span>
                            <span className="cell-sub">
                              {product.sku || '—'} · per {product.unit || 'piece'}
                            </span>
                          </div>
                        </td>
                        <td>
                          <Badge tone="neutral">{product.category}</Badge>
                        </td>
                        <td className="align-right">
                          <span className="cell-amount">{formatCurrency(product.price)}</span>
                        </td>
                        <td>
                          <div className="cell-stack">
                            <span className="cell-strong">
                              {formatNumber(product.stock)} {product.unit || 'pcs'}
                            </span>
                            <span className="cell-sub">
                              reorder at {formatNumber(product.lowStockAt)}
                            </span>
                          </div>
                        </td>
                        <td>
                          <Badge tone={STATUS_TONE[status.key]}>{status.label}</Badge>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {!isLoading && filtered.length > 0 ? (
          <div className="table-foot">
            <span>
              Showing {formatNumber(filtered.length)} of {formatNumber(products.length)} products
            </span>
            {filtersActive ? (
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : null}
          </div>
        ) : null}
      </Card>

      <Modal
        open={modalOpen}
        title="Add a product"
        subtitle="New products appear in your inventory straight away."
        onClose={() => setModalOpen(false)}
        footer={
          <>
            <Button variant="outline" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" form="add-product-form" icon={Plus}>
              Add product
            </Button>
          </>
        }
      >
        <form id="add-product-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <Field label="Product name" htmlFor="product-name" className="span-2" required>
              <Input
                id="product-name"
                value={form.name}
                onChange={updateField('name')}
                placeholder="e.g. Aashirvaad Atta 5 kg"
                required
                autoFocus
              />
            </Field>

            <Field label="Category" htmlFor="product-category">
              <Select
                id="product-category"
                value={form.category}
                onChange={updateField('category')}
              >
                {categories.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </Select>
            </Field>

            <Field label="Sold by" htmlFor="product-unit">
              <Select id="product-unit" value={form.unit} onChange={updateField('unit')}>
                {['piece', 'kg', 'packet', 'bottle', 'bag', 'pack', 'box', 'bar', 'tube'].map(
                  (unit) => (
                    <option key={unit} value={unit}>
                      {unit}
                    </option>
                  ),
                )}
              </Select>
            </Field>

            <Field label="Selling price (₹)" htmlFor="product-price" required>
              <Input
                id="product-price"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.price}
                onChange={updateField('price')}
                placeholder="0"
                required
              />
            </Field>

            <Field label="Stock in hand" htmlFor="product-stock" required>
              <Input
                id="product-stock"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.stock}
                onChange={updateField('stock')}
                placeholder="0"
                required
              />
            </Field>

            <Field
              label="Warn me when stock reaches"
              htmlFor="product-low"
              hint="A low-stock alert appears below this number."
            >
              <Input
                id="product-low"
                type="number"
                min="0"
                step="1"
                inputMode="numeric"
                value={form.lowStockAt}
                onChange={updateField('lowStockAt')}
              />
            </Field>
          </div>
        </form>
      </Modal>
    </>
  )
}
