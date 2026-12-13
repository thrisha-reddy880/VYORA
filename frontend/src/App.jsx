
import { useState } from 'react'
import { Routes, Route } from 'react-router-dom'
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


function BusinessIllustration() {
  return (
    <svg viewBox="0 0 420 310" width="100%" role="img"
      aria-label="3D modern retail shop illustration">
      <defs>
        <linearGradient id="shopWall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#e9e2ff" />
        </linearGradient>
        <linearGradient id="shopRoof" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="100%" stopColor="#cfc0ff" />
        </linearGradient>
        <linearGradient id="shopGlass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#dff8ff" />
          <stop offset="100%" stopColor="#a9d9ef" />
        </linearGradient>
        <linearGradient id="shopPurple" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#a98aff" />
          <stop offset="100%" stopColor="#6942cf" />
        </linearGradient>
        <filter id="shopShadow" x="-30%" y="-30%" width="160%" height="170%">
          <feDropShadow dx="0" dy="9" stdDeviation="7"
            floodColor="#38216d" floodOpacity=".2" />
        </filter>
      </defs>

      <ellipse cx="210" cy="282" rx="165" ry="15"
        fill="#30205f" opacity=".17" />

      {/* Modern shop building */}
      <g filter="url(#shopShadow)">
        <path d="M92 105 L125 54 L320 54 L351 105 L351 259 L92 259 Z"
          fill="url(#shopWall)" />
        <path d="M92 105 L125 54 L320 54 L351 105 Z"
          fill="url(#shopRoof)" />
        <path d="M320 54 L351 105 L351 259 L320 245 Z"
          fill="#c9b8fa" />

        {/* Signboard */}
        <rect x="157" y="67" width="132" height="34" rx="9"
          fill="url(#shopPurple)" />
        <text x="223" y="89" fontSize="16" fontWeight="800"
          textAnchor="middle" fill="#ffffff" letterSpacing="2">
          VYORA
        </text>

        {/* Awning */}
        <path d="M87 109 L356 109 L342 139 L101 139 Z"
          fill="#ffffff" />
        {Array.from({ length: 6 }, (_, i) => (
          <path key={i}
            d={`M${90 + i * 44} 109 L${102 + i * 40} 139`}
            stroke="#9a7aee" strokeWidth="13" />
        ))}
        <path d="M101 139 L342 139"
          stroke="#7850d9" strokeWidth="4" />

        {/* Glass storefront */}
        <rect x="112" y="146" width="225" height="105" rx="5"
          fill="#a9c8ed" />
        <rect x="117" y="151" width="215" height="95" rx="3"
          fill="url(#shopGlass)" />

        {/* Shop interior */}
        <rect x="125" y="166" width="105" height="74" rx="3"
          fill="#f6f0ff" />
        <rect x="238" y="166" width="87" height="74" rx="3"
          fill="#f0eaff" />

        {/* Product shelves */}
        <rect x="132" y="194" width="91" height="5" rx="2"
          fill="#a78bfa" />
        <rect x="132" y="222" width="91" height="5" rx="2"
          fill="#a78bfa" />

        {/* Products */}
        <rect x="140" y="176" width="17" height="18" rx="4"
          fill="#ffb86c" />
        <rect x="162" y="181" width="15" height="13" rx="3"
          fill="#8dcebd" />
        <rect x="183" y="173" width="18" height="21" rx="4"
          fill="#c4a2ff" />
        <rect x="140" y="204" width="19" height="17" rx="3"
          fill="#ff9cae" />
        <rect x="165" y="207" width="17" height="14" rx="3"
          fill="#8ab8ff" />
        <rect x="190" y="203" width="20" height="18" rx="3"
          fill="#ffc76b" />

        {/* Entrance door */}
        <rect x="243" y="151" width="81" height="95" rx="4"
          fill="#b9e4f5" stroke="#ffffff" strokeWidth="4" />
        <rect x="252" y="158" width="63" height="80" rx="3"
          fill="#d9f2ff" />
        <path d="M283 158 V238" stroke="#ffffff" strokeWidth="3" />
        <circle cx="275" cy="201" r="3" fill="#7652c8" />
        <circle cx="291" cy="201" r="3" fill="#7652c8" />

        {/* Glass reflections */}
        <path d="M119 153 L151 153 L119 207 Z"
          fill="#ffffff" opacity=".45" />
        <path d="M293 155 L316 155 L293 192 Z"
          fill="#ffffff" opacity=".4" />
      </g>

      {/* Shopping bags */}
      <g filter="url(#shopShadow)">
        <path d="M45 225 L93 225 L88 273 L50 273 Z"
          fill="#ffca87" />
        <path d="M55 226 Q69 193 83 226"
          fill="none" stroke="#ffffff" strokeWidth="5" />
        <path d="M58 239 H82" stroke="#e89d4c" strokeWidth="3" />
        <path d="M325 235 L374 235 L369 276 L331 276 Z"
          fill="#bda7ff" />
        <path d="M338 236 Q349 207 361 236"
          fill="none" stroke="#ffffff" strokeWidth="5" />
      </g>

      {/* Decorative plants */}
      <path d="M65 246 Q43 218 52 204 Q70 211 65 246"
        fill="#78c9a6" />
      <path d="M69 246 Q82 213 96 215 Q91 236 69 246"
        fill="#58b68d" />
      <path d="M353 250 Q340 218 352 207 Q370 221 353 250"
        fill="#78c9a6" />
      <path d="M357 250 Q379 222 390 232 Q378 251 357 250"
        fill="#58b68d" />

      {/* Floating accents */}
      <circle cx="62" cy="91" r="15" fill="#ffffff" opacity=".3" />
      <path d="M55 91 L61 97 L71 84"
        fill="none" stroke="#ffffff" strokeWidth="4"
        strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="359" cy="85" r="7" fill="#ffdb8a" />
      <circle cx="82" cy="165" r="5" fill="#ffffff" opacity=".7" />
    </svg>
  )
}

function AuthPage() {
  const [mode, setMode] = useState('signup')
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    businessName: ''
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function update(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      const endpoint = mode === 'signup'
        ? '/auth/register'
        : '/auth/login'

      const payload = mode === 'signup'
        ? form
        : { email: form.email, password: form.password }

      const response = await api.post(endpoint, payload)
      const data = response.data?.data

      if (!data?.token) {
        throw new Error('Authentication token was not received.')
      }

      localStorage.setItem('vyora_token', data.token)
      localStorage.setItem('vyora_user', JSON.stringify(data.user))

      window.location.href = '/'
    } catch (err) {
      setError(
        err.response?.data?.message ||
        err.message ||
        'Something went wrong. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  const fieldStyle = {
    width: '100%',
    padding: '13px 15px',
    border: '1px solid #e6e0f2',
    borderRadius: 10,
    marginTop: 7,
    marginBottom: 17,
    fontSize: 14,
    outlineColor: '#8055e8',
    boxSizing: 'border-box',
    background: '#fff'
  }

  const labelStyle = {
    color: '#39324b',
    fontSize: 13,
    fontWeight: 600
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: '#f1edff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 24,
      fontFamily: 'Inter, Arial, sans-serif',
      boxSizing: 'border-box'
    }}>
      <div style={{
        width: '100%',
        maxWidth: 1050,
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))',
        background: '#fff',
        borderRadius: 25,
        overflow: 'hidden',
        boxShadow: '0 20px 65px rgba(73,49,139,0.12)'
      }}>

        {/* LEFT BRANDING SECTION */}
        <div style={{
          background: 'linear-gradient(145deg,#7048d8,#a78bfa)',
          color: '#fff',
          padding: '40px 35px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          minHeight: 570,
          boxSizing: 'border-box'
        }}>
          <div>
            <h1 style={{
              fontSize: 35,
              letterSpacing: 3,
              margin: 0,
              fontWeight: 800
            }}>
              VYORA.
            </h1>
            <p style={{ fontSize: 14, opacity: .9 }}>
              Smart Business. Smarter Growth.
            </p>
          </div>

          <div style={{ textAlign: 'center', margin: '25px 0' }}>
            <BusinessIllustration />

            <h2 style={{ fontSize: 27, marginBottom: 10 }}>
              Start Your Business Journey
            </h2>

            <p style={{
              lineHeight: 1.8,
              fontSize: 14,
              opacity: .9,
              maxWidth: 370,
              margin: 'auto'
            }}>
              Everything you need to manage your business
              in one simple and intelligent platform.
            </p>

            <div style={{
              display: 'flex',
              justifyContent: 'center',
              flexWrap: 'wrap',
              gap: 9,
              marginTop: 24
            }}>
              {['Inventory', 'Sales', 'Customers', 'Udhaar', 'Expenses'].map(item => (
                <span key={item} style={{
                  padding: '8px 12px',
                  borderRadius: 20,
                  background: 'rgba(255,255,255,.17)',
                  fontSize: 12
                }}>
                  {item}
                </span>
              ))}
            </div>
          </div>

          <p style={{ fontSize: 11, opacity: .75 }}>
            © 2026 VYORA. All rights reserved.
          </p>
        </div>

        {/* RIGHT AUTHENTICATION SECTION */}
        <div style={{
          padding: '45px clamp(22px, 5vw, 55px)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          boxSizing: 'border-box'
        }}>
          <div style={{
            textAlign: 'right',
            fontSize: 13,
            color: '#777',
            marginBottom: 25
          }}>
            {mode === 'signup'
              ? 'Already have an account? '
              : "New to VYORA? "}
            <span
              onClick={() => {
                setMode(mode === 'signup' ? 'login' : 'signup')
                setError('')
              }}
              style={{
                color: '#7950e8',
                fontWeight: 700,
                cursor: 'pointer'
              }}
            >
              {mode === 'signup' ? 'Sign In' : 'Create Account'}
            </span>
          </div>

          <h2 style={{
            color: '#28213c',
            fontSize: 28,
            margin: '0 0 8px'
          }}>
            {mode === 'signup'
              ? 'Create Your Account'
              : 'Welcome Back!'}
          </h2>

          <p style={{
            color: '#898397',
            fontSize: 14,
            marginBottom: 28
          }}>
            {mode === 'signup'
              ? 'Enter your details to get started with VYORA.'
              : 'Sign in to continue managing your business.'}
          </p>

          <form onSubmit={handleSubmit}>
            {mode === 'signup' && (
              <>
                <label style={labelStyle}>Full Name</label>
                <input
                  style={fieldStyle}
                  name="name"
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={update}
                  required
                />

                <label style={labelStyle}>Business Name</label>
                <input
                  style={fieldStyle}
                  name="businessName"
                  placeholder="Enter your business name"
                  value={form.businessName}
                  onChange={update}
                  required
                />
              </>
            )}

            <label style={labelStyle}>Email Address</label>
            <input
              style={fieldStyle}
              type="email"
              name="email"
              placeholder="Enter your email address"
              value={form.email}
              onChange={update}
              required
            />

            <label style={labelStyle}>Password</label>
            <input
              style={fieldStyle}
              type="password"
              name="password"
              placeholder="Enter your password"
              value={form.password}
              onChange={update}
              minLength={8}
              required
            />

            {error && (
              <p style={{
                color: '#dc2626',
                background: '#fff0f0',
                padding: 11,
                borderRadius: 8,
                fontSize: 13
              }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: 15,
                border: 0,
                borderRadius: 10,
                background: loading ? '#a994e8' : '#7950e8',
                color: '#fff',
                fontSize: 15,
                fontWeight: 700,
                cursor: loading ? 'wait' : 'pointer',
                marginTop: 8,
                boxShadow: '0 7px 18px rgba(121,80,232,.2)'
              }}
            >
              {loading
                ? 'Please wait...'
                : mode === 'signup'
                  ? 'Create Account →'
                  : 'Sign In →'}
            </button>
          </form>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            margin: '25px 0',
            color: '#aaa',
            fontSize: 12
          }}>
            <div style={{ flex: 1, height: 1, background: '#eee' }} />
            OR
            <div style={{ flex: 1, height: 1, background: '#eee' }} />
          </div>

          <div style={{
            textAlign: 'center',
            fontSize: 12,
            color: '#898397',
            lineHeight: 1.7
          }}>
            🔒 Your business data is securely protected.
            <br />
            Manage your business, your way.
          </div>
        </div>
      </div>
    </div>
  )
}

export default function App() {
  const token = localStorage.getItem('vyora_token')

  if (!token) {
    return <AuthPage />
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