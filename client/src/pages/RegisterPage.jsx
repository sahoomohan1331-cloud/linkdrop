import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import api from '../api'
import { useAuth } from '../context/AuthContext'
import './AuthPage.css'

export default function RegisterPage() {
  const navigate = useNavigate()
  const { login } = useAuth()

  // Steps: 1 = email, 2 = otp, 3 = password
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [password, setPassword] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [verifyToken, setVerifyToken] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [countdown, setCountdown] = useState(0)

  const otpRefs = useRef([])

  // Countdown timer for resend
  useEffect(() => {
    if (countdown <= 0) return
    const timer = setTimeout(() => setCountdown(c => c - 1), 1000)
    return () => clearTimeout(timer)
  }, [countdown])

  // Step 1: Send OTP
  const handleSendOTP = async (e) => {
    e.preventDefault()
    if (!email || !email.includes('@')) return setError('Please enter a valid email address.')
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/send-otp', { email })
      setStep(2)
      setCountdown(60)
      setTimeout(() => otpRefs.current[0]?.focus(), 100)
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Handle OTP input
  const handleOtpChange = (index, value) => {
    if (value.length > 1) value = value.slice(-1)
    if (!/^\d*$/.test(value)) return

    const newOtp = [...otp]
    newOtp[index] = value
    setOtp(newOtp)
    setError('')

    // Auto-focus next input
    if (value && index < 5) {
      otpRefs.current[index + 1]?.focus()
    }
  }

  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus()
    }
  }

  const handleOtpPaste = (e) => {
    e.preventDefault()
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (pasted.length === 6) {
      setOtp(pasted.split(''))
      otpRefs.current[5]?.focus()
    }
  }

  // Step 2: Verify OTP
  const handleVerifyOTP = async (e) => {
    e.preventDefault()
    const otpCode = otp.join('')
    if (otpCode.length !== 6) return setError('Please enter the complete 6-digit code.')
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/verify-otp', { email, otp: otpCode })
      setVerifyToken(data.verifyToken)
      setStep(3)
    } catch (err) {
      setError(err.response?.data?.error || 'Invalid OTP. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Step 3: Create account
  const handleCreateAccount = async (e) => {
    e.preventDefault()
    if (!password || password.length < 6) return setError('Password must be at least 6 characters.')
    setLoading(true)
    setError('')
    try {
      const { data } = await api.post('/auth/register', {
        email,
        password,
        displayName: displayName || email.split('@')[0],
        verifyToken
      })
      login(data.token, data.user)
      navigate('/dashboard')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  // Resend OTP
  const handleResend = async () => {
    if (countdown > 0) return
    setLoading(true)
    setError('')
    try {
      await api.post('/auth/send-otp', { email })
      setCountdown(60)
      setOtp(['', '', '', '', '', ''])
      otpRefs.current[0]?.focus()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP.')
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

        {/* Step indicator */}
        <div className="otp-steps">
          <div className={`otp-step ${step >= 1 ? 'active' : ''}`}>
            <div className="otp-step-num">{step > 1 ? '✓' : '1'}</div>
            <span>Email</span>
          </div>
          <div className="otp-step-line" />
          <div className={`otp-step ${step >= 2 ? 'active' : ''}`}>
            <div className="otp-step-num">{step > 2 ? '✓' : '2'}</div>
            <span>Verify</span>
          </div>
          <div className="otp-step-line" />
          <div className={`otp-step ${step >= 3 ? 'active' : ''}`}>
            <div className="otp-step-num">3</div>
            <span>Account</span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}

        {/* Step 1: Enter Email */}
        {step === 1 && (
          <form className="auth-form animate-fade-in" onSubmit={handleSendOTP}>
            <h1 className="auth-title">Create your page</h1>
            <p className="auth-subtitle">We'll send a verification code to your email.</p>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-email">Email Address</label>
              <input
                id="reg-email"
                className="form-input"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={e => { setEmail(e.target.value); setError('') }}
                autoFocus
              />
            </div>
            <button
              id="send-otp-btn"
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%', marginTop: '0.5rem' }}
              disabled={loading}
            >
              {loading ? <span className="spinner" /> : 'Send Verification Code →'}
            </button>
          </form>
        )}

        {/* Step 2: Enter OTP */}
        {step === 2 && (
          <form className="auth-form animate-fade-in" onSubmit={handleVerifyOTP}>
            <h1 className="auth-title">Check your email</h1>
            <p className="auth-subtitle">
              Enter the 6-digit code sent to<br />
              <strong style={{ color: 'var(--color-primary)' }}>{email}</strong>
            </p>

            <div className="otp-input-group" onPaste={handleOtpPaste}>
              {otp.map((digit, i) => (
                <input
                  key={i}
                  ref={el => otpRefs.current[i] = el}
                  className="otp-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  value={digit}
                  onChange={e => handleOtpChange(i, e.target.value)}
                  onKeyDown={e => handleOtpKeyDown(i, e)}
                  autoFocus={i === 0}
                />
              ))}
            </div>

            <button
              id="verify-otp-btn"
              type="submit"
              className="btn btn-primary btn-lg"
              style={{ width: '100%' }}
              disabled={loading || otp.join('').length !== 6}
            >
              {loading ? <span className="spinner" /> : 'Verify Code'}
            </button>

            <div className="otp-resend">
              {countdown > 0 ? (
                <span className="otp-countdown">Resend code in {countdown}s</span>
              ) : (
                <button type="button" className="auth-link" onClick={handleResend} disabled={loading}>
                  Resend code
                </button>
              )}
              <button type="button" className="auth-link" onClick={() => { setStep(1); setError('') }} style={{ marginLeft: 'auto' }}>
                Change email
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Create Account */}
        {step === 3 && (
          <form className="auth-form animate-fade-in" onSubmit={handleCreateAccount}>
            <h1 className="auth-title">Almost there! 🎉</h1>
            <p className="auth-subtitle">Set up your account details.</p>

            <div className="alert alert-success" style={{ marginBottom: '0.5rem' }}>
              ✓ Email verified: {email}
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="reg-name">Display Name</label>
              <input
                id="reg-name"
                className="form-input"
                type="text"
                placeholder="Your Name or Brand"
                value={displayName}
                onChange={e => setDisplayName(e.target.value)}
                autoFocus
              />
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="reg-password">Password</label>
              <input
                id="reg-password"
                className="form-input"
                type="password"
                placeholder="Min. 6 characters"
                value={password}
                onChange={e => { setPassword(e.target.value); setError('') }}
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
        )}

        <div className="auth-footer">
          Already have an account?{' '}
          <Link to="/login" className="auth-link">Sign in →</Link>
        </div>
      </div>
    </div>
  )
}
