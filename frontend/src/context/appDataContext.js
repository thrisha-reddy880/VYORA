import { createContext, useContext } from 'react'

/**
 * Shared app data (products, sales, expenses, customers, udhaar) plus the
 * mutations every screen uses. Kept in its own module so the provider file only
 * exports a component.
 */
export const AppDataContext = createContext(null)

export function useAppData() {
  const context = useContext(AppDataContext)
  if (!context) {
    throw new Error('useAppData must be used inside <AppDataProvider>')
  }
  return context
}
