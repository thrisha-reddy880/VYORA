import {
  HandCoins,
  LayoutDashboard,
  Package,
  Receipt,
  ShoppingCart,
  Sparkles,
  Users,
} from 'lucide-react'

/**
 * Single source of truth for the sidebar and the topbar title, so a new screen
 * only has to be added here (plus a route in App.jsx).
 */
export const NAV_SECTIONS = [
  {
    title: 'Overview',
    items: [
      {
        to: '/',
        label: 'Dashboard',
        icon: LayoutDashboard,
        end: true,
        subtitle: "Today's sales, expenses and profit",
      },
    ],
  },
  {
    title: 'Daily operations',
    items: [
      {
        to: '/inventory',
        label: 'Inventory',
        icon: Package,
        subtitle: 'Stock, prices and low-stock alerts',
      },
      {
        to: '/sales',
        label: 'Sales',
        icon: ShoppingCart,
        subtitle: "Record a sale and see the day's bills",
      },
      {
        to: '/expenses',
        label: 'Expenses',
        icon: Receipt,
        subtitle: 'Shop spending by category',
      },
    ],
  },
  {
    title: 'Customers',
    items: [
      {
        to: '/customers',
        label: 'Customers',
        icon: Users,
        subtitle: 'People who shop with you',
      },
      {
        to: '/udhaar',
        label: 'Udhaar',
        icon: HandCoins,
        subtitle: 'Credit given and payments received',
      },
    ],
  },
  {
    title: 'Assistant',
    items: [
      {
        to: '/assistant',
        label: 'AI Assistant',
        icon: Sparkles,
        subtitle: 'Ask about your business in your language',
      },
    ],
  },
]

export const NAV_ITEMS = NAV_SECTIONS.flatMap((section) => section.items)

export function findNavItem(pathname) {
  return (
    NAV_ITEMS.find((item) =>
      item.end ? pathname === item.to : pathname.startsWith(item.to),
    ) ?? null
  )
}
