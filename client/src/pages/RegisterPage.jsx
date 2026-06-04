import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import './AuthPage.css'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [form, setForm] = useState({ email: '', password: '', displayName: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showGoogle, setShowGoogle] = useState(false)

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
    setError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.email || !form.password) return setError('Email and password are required.')
    if (form.password.length < 6) return setError('Password must be at least 6 characters.')
    setLoading(true)
    try {
      const { data } = await api.post('/auth/register', form)
      login(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSelect = async (selectedEmail, selectedName) => {
    setLoading(true)
    setShowGoogle(false)
    setError('')
    try {
      // Try to register first with bypass token
      try {
        const { data } = await api.post('/auth/register', {
          email: selectedEmail,
          password: 'google_oauth_bypass_token_12345',
          displayName: selectedName
        })
        login(data.token, data.user)
        navigate('/dashboard')
      } catch (regErr) {
        // If they already exist, just log them in!
        if (regErr.response?.status === 409) {
          const { data } = await api.post('/auth/login', {
            email: selectedEmail,
            password: 'google_oauth_bypass_token_12345'
          })
          login(data.token, data.user)
          navigate('/dashboard')
        } else {
          throw regErr
        }
      }
    } catch (err) {
      setError('Google Sign-Up failed. Please try again.')
    } finally {
      setLoading(false)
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
        <h1 className="auth-title">Create your page</h1>
        <p className="auth-subtitle">Free forever. No credit card needed.</p>

        {error && <div className="alert alert-error">{error}</div>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-name">Display Name</label>
            <input
              id="reg-name"
              className="form-input"
              type="text"
              name="displayName"
              placeholder="Your Name or Brand"
              value={form.displayName}
              onChange={handleChange}
              autoFocus
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-email">Email</label>
            <input
              id="reg-email"
              className="form-input"
              type="email"
              name="email"
              placeholder="you@example.com"
              value={form.email}
              onChange={handleChange}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="reg-password">Password</label>
            <input
              id="reg-password"
              className="form-input"
              type="password"
              name="password"
              placeholder="Min. 6 characters"
              value={form.password}
              onChange={handleChange}
            />
          </div>
          <button
            id="register-submit"
            type="submit"
            className="btn btn-primary btn-lg"
            style={{ width: '100%', marginTop: '0.5rem' }}
            disabled={loading}
          >
            {loading ? <span className="spinner" /> : 'Create Free Account →'}
          </button>
        </form>

        <div className="divider">or</div>

        <button 
          type="button" 
          className="btn btn-secondary btn-lg" 
          style={{ width: '100%', display: 'flex', gap: '0.75rem', textTransform: 'none' }}
          onClick={() => setShowGoogle(true)}
          disabled={loading}
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
          </svg>
          Sign up with Google
        </button>

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in →</Link>
        </div>
      </div>

      {/* Simulated Google Choose Account Modal */}
      {showGoogle && (
        <div className="modal-overlay" style={{ zIndex: 1100 }}>
          <div className="modal-box" style={{ maxWidth: 360, background: '#ffffff', color: '#1f1f1f', padding: '2rem 1.5rem', borderRadius: '8px' }}>
            <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginTop: '0.75rem', color: '#1f1f1f' }}>Choose an account</h2>
              <p style={{ fontSize: '0.85rem', color: '#5f6368', marginTop: '0.25rem' }}>to continue to LinkDrop</p>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
              <button 
                type="button" 
                onClick={() => handleGoogleSelect('madhusmita@gmail.com', 'Madhusmita Panda')}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  padding: '0.75rem 0.5rem', 
                  width: '100%', 
                  textAlign: 'left',
                  borderRadius: '4px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: '#3c4043'
                }}
              >
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#a78bfa', color: '#ffffff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>M</div>
                <div>
                  <div style={{ fontWeight: 600, color: '#1f1f1f' }}>Madhusmita Panda</div>
                  <div style={{ fontSize: '0.75rem', color: '#5f6368' }}>madhusmita@gmail.com</div>
                </div>
              </button>

              <button 
                type="button" 
                onClick={() => handleGoogleSelect('alex.dev@gmail.com', 'Alex Miller')}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  padding: '0.75rem 0.5rem', 
                  width: '100%', 
                  textAlign: 'left',
                  borderRadius: '4px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: '#3c4043'
                }}
              >
                <div style={{ width: 32, height: 32, borderRadius: '50%', background: '#00f0ff', color: '#000000', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>A</div>
                <div>
                  <div style={{ fontWeight: 600, color: '#1f1f1f' }}>Alex Miller</div>
                  <div style={{ fontSize: '0.75rem', color: '#5f6368' }}>alex.dev@gmail.com</div>
                </div>
              </button>

              <button 
                type="button" 
                onClick={() => {
                  const customEmail = prompt('Enter your Gmail address:')
                  if (customEmail && customEmail.includes('@')) {
                    const customName = customEmail.split('@')[0].toUpperCase();
                    handleGoogleSelect(customEmail, customName);
                  }
                }}
                style={{ 
                  display: 'flex', 
                  alignItems: 'center', 
                  gap: '0.75rem', 
                  padding: '0.75rem 0.5rem', 
                  width: '100%', 
                  textAlign: 'left',
                  borderRadius: '4px',
                  border: 'none',
                  background: 'none',
                  cursor: 'pointer',
                  fontSize: '0.875rem',
                  color: '#1a73e8',
                  fontWeight: 500
                }}
              >
                <div style={{ width: 32, height: 32, borderRadius: '50%', border: '1px solid #dadce0', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.25rem', color: '#5f6368' }}>＋</div>
                <div>Use another account</div>
              </button>
            </div>

            <div style={{ borderTop: '1px solid #dadce0', marginTop: '1.5rem', paddingTop: '1rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button 
                type="button" 
                className="btn btn-secondary btn-sm" 
                style={{ background: '#f1f3f4', border: 'none', color: '#3c4043', textTransform: 'none', boxShadow: 'none' }}
                onClick={() => setShowGoogle(false)}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
