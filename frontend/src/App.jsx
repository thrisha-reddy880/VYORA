
import { useState } from 'react'
import { Route, Routes, Navigate } from 'react-router-dom'
import api from './api/client.js'
import AppLayout from './components/layout/AppLayout.jsx'
import Assistant from './pages/Assistant.jsx'
import Customers from './pages/Customers.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Expenses from './pages/Expenses.jsx'
import Inventory from './pages/Inventory.jsx'
import NotFound from './pages/NotFound.jsx'
import Sales from './pages/Sales.jsx'
import Udhaar from './pages/Udhaar.jsx'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleLogin(event) {
    event.preventDefault()
    setError('')
    setLoading(true)

    try {
      const response = await api.post('/auth/login', {
        email,
        password,
      })

      const token = response.data?.data?.token

      if (!token) {
        throw new Error('Login response did not contain a token')
      }

      localStorage.setItem('vyora_token', token)
      localStorage.setItem(
        'vyora_user',
        JSON.stringify(response.data.data.user)
      )

      window.location.reload()
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Login failed. Please try again.'
      )
      setLoading(false)
    }
  }

  return (
    <div style={{
      minHeight: '100vh',
      display: 'grid',
      placeItems: 'center',
      background: '#f5f3ff',
      padding: 20,
    }}>
      <form onSubmit={handleLogin} style={{
        width: '100%',
        maxWidth: 410,
        background: '#fff',
        padding: 36,
        borderRadius: 20,
        boxShadow: '0 15px 50px rgba(55, 40, 100, 0.10)',
      }}>
        <h1 style={{ color: '#6d4aff', marginBottom: 5 }}>VYORA</h1>
        <p style={{ color: '#777', marginBottom: 28 }}>
          Smart business, simplified.
        </p>

        <h2 style={{ marginBottom: 8 }}>Welcome back</h2>
        <p style={{ color: '#777', marginBottom: 22 }}>
          Sign in to manage your business.
        </p>

        <label>Email address</label>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter your email"
          style={fieldStyle}
        />

        <label>Password</label>
        <input
          type="password"
          required
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Enter your password"
          style={fieldStyle}
        />

        {error && (
          <p style={{ color: '#dc2626', fontSize: 14 }}>{error}</p>
        )}

        <button
          type="submit"
          disabled={loading}
          style={{
            width: '100%',
            padding: 14,
            marginTop: 12,
            border: 0,
            borderRadius: 10,
            background: '#7048e8',
            color: '#fff',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {loading ? 'Signing in...' : 'Sign in'}
        </button>
      </form>
    </div>
  )
}

const fieldStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  padding: 13,
  margin: '8px 0 18px',
  border: '1px solid #ddd',
  borderRadius: 9,
  fontSize: 15,
}

export default function App() {
  const token = localStorage.getItem('vyora_token')

  if (!token) {
    return <Login />
  }

  return (
    <Routes>
      <Route element={<AppLayout />}>
        <Route index element={<Dashboard />} />
        <Route path="inventory" element={<Inventory />} />
        <Route path="sales" element={<Sales />} />
        <Route path="expenses" element={<Expenses />} />
        <Route path="customers" element={<Customers />} />
        <Route path="udhaar" element={<Udhaar />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}