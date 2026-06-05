import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import './AuthPage.css'

export default function LoginPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // Forgot password state
  const [showForgot, setShowForgot] = useState(false)
  const [forgotEmail, setForgotEmail] = useState('')
  const [forgotOtp, setForgotOtp] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [forgotStep, setForgotStep] = useState(1) // 1=email, 2=otp+password
  const [forgotMsg, setForgotMsg] = useState('')
  const [forgotError, setForgotError] = useState('')
  const [forgotLoading, setForgotLoading] = useState(false)

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Please fill in all fields.')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/login', form)
      login(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Forgot password: send OTP
  const handleForgotSend = async (e) => {
    e.preventDefault()
    if (!forgotEmail || !forgotEmail.includes('@')) return setForgotError('Enter a valid email.')
    setForgotLoading(true)
    setForgotError('')
    try {
      const { data } = await api.post('/auth/forgot-password', { email: forgotEmail })
      setForgotMsg(data.message)
      setForgotStep(2)
    } catch (err) {
      setForgotError(err.response?.data?.error || 'Failed to send reset email.')
    } finally {
      setForgotLoading(false)
    }
  }

  // Forgot password: reset
  const handleForgotReset = async (e) => {
    e.preventDefault()
    if (!forgotOtp || !newPassword) return setForgotError('All fields are required.')
    if (newPassword.length < 6) return setForgotError('Password must be at least 6 characters.')
    setForgotLoading(true)
    setForgotError('')
    try {
      const { data } = await api.post('/auth/reset-password', {
        email: forgotEmail,
        otp: forgotOtp,
        newPassword
      })
      setForgotMsg(data.message)
      setTimeout(() => {
        setShowForgot(false)
        setForgotStep(1)
        setForgotMsg('')
        setForm(prev => ({ ...prev, email: forgotEmail }))
      }, 2000)
    } catch (err) {
      setForgotError(err.response?.data?.error || 'Password reset failed.')
    } finally {
      setForgotLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-glow" />
      <div className="auth-card glass-card animate-fade-scale">
        <div className="auth-logo">
          <span style={{ fontSize: '2rem' }}>⬡</span>
          <span className="gradient-text" style={{ fontWeight: 800, fontSize: '1.5rem' }}>LinkDrop</span>
        </div>
        <h1 className="auth-title">Welcome back</h1>
        <p className="auth-subtitle">Sign in to your account</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="login-email">Email</label>
            <input
              id="login-email"
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="login-password">Password</label>
            <input
              id="login-password"
              className="form-input"
              type="password"
              name="password"
              placeholder="••••••••"
              value={form.password}
              onChange={handleChange}
            />
          </div>
          <button
            id="login-submit"
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : 'Sign In'}
          </button>
        </form>

        <button
          type="button"
          className="auth-link"
          onClick={() => { setShowForgot(true); setForgotEmail(form.email) }}
          style={{ marginTop: '0.75rem', fontSize: '0.85rem', display: 'block', textAlign: 'center', width: '100%', background: 'none', border: 'none', cursor: 'pointer' }}
        >
          Forgot your password?
        </button>

        <div className="auth-footer">
          Don't have an account?{' '}
          <Link to="/register" className="auth-link">Create one free →</Link>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgot && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-box" style={{ maxWidth: 420 }}>
            <h2 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.5rem' }}>
              {forgotStep === 1 ? 'Reset Password' : 'Enter Code & New Password'}
            </h2>

            {forgotMsg && <div className="alert alert-success" style={{ marginBottom: '0.75rem' }}>{forgotMsg}</div>}
            {forgotError && <div className="alert alert-error" style={{ marginBottom: '0.75rem' }}>{forgotError}</div>}

            {forgotStep === 1 ? (
              <form onSubmit={handleForgotSend}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginBottom: '1rem' }}>
                  Enter your email address and we'll send you a verification code.
                </p>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <input
                    className="form-input"
                    type="email"
                    placeholder="you@example.com"
                    value={forgotEmail}
                    onChange={e => { setForgotEmail(e.target.value); setForgotError('') }}
                    autoFocus
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={forgotLoading} style={{ flex: 1 }}>
                    {forgotLoading ? <span className="spinner" /> : 'Send Code'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setShowForgot(false); setForgotStep(1); setForgotError(''); setForgotMsg('') }}>
                    Cancel
                  </button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleForgotReset}>
                <div className="form-group" style={{ marginBottom: '0.75rem' }}>
                  <label className="form-label">Verification Code</label>
                  <input
                    className="form-input"
                    type="text"
                    inputMode="numeric"
                    placeholder="6-digit code from email"
                    value={forgotOtp}
                    onChange={e => { setForgotOtp(e.target.value); setForgotError('') }}
                    maxLength={6}
                    autoFocus
                  />
                </div>
                <div className="form-group" style={{ marginBottom: '1rem' }}>
                  <label className="form-label">New Password</label>
                  <input
                    className="form-input"
                    type="password"
                    placeholder="Min. 6 characters"
                    value={newPassword}
                    onChange={e => { setNewPassword(e.target.value); setForgotError('') }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button type="submit" className="btn btn-primary" disabled={forgotLoading} style={{ flex: 1 }}>
                    {forgotLoading ? <span className="spinner" /> : 'Reset Password'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setShowForgot(false); setForgotStep(1); setForgotError(''); setForgotMsg('') }}>
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
