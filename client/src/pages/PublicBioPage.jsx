import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import './PublicBioPage.css'

const BACKEND_URL = import.meta.env.DEV ? '' : 'https://linkdrop-1owu.onrender.com'

const THEME_CONFIG = {
  purple: { primary: '#a78bfa', glow: 'rgba(167,139,250,0.25)', bg: '#060608' },
  cyan:   { primary: '#00f0ff', glow: 'rgba(0,240,255,0.25)',   bg: '#060608' },
  pink:   { primary: '#ff5f1f', glow: 'rgba(255,95,31,0.25)',   bg: '#060608' },
  green:  { primary: '#d4f93e', glow: 'rgba(212,249,62,0.25)',   bg: '#060608' },
  orange: { primary: '#f59e0b', glow: 'rgba(245,158,11,0.25)',   bg: '#060608' },
}

export default function PublicBioPage() {
  const { username } = useParams()
  const [page, setPage]       = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  
  // Subscription state
  const [email, setEmail] = useState('')
  const [subscribing, setSubscribing] = useState(false)
  const [subMsg, setSubMsg] = useState('')
  const [subError, setSubError] = useState('')

  useEffect(() => {
    const fetchPage = async () => {
      try {
        const { data } = await axios.get(`${BACKEND_URL}/p/${username}`)
        setPage(data)
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    fetchPage()
  }, [username])

  const handleLinkClick = async (link) => {
    try {
      const { data } = await axios.post(`${BACKEND_URL}/api/track/${link.id}`)
      window.open(data.redirectUrl, '_blank', 'noopener,noreferrer')
    } catch {
      window.open(link.url, '_blank', 'noopener,noreferrer')
    }
  }

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!email.trim() || !email.includes('@')) {
      setSubError('Please enter a valid email address.')
      return
    }
    setSubscribing(true)
    setSubError('')
    setSubMsg('')
    try {
      const { data } = await axios.post(`${BACKEND_URL}/p/${username}/subscribe`, { email })
      setSubMsg(data.message || 'Thanks for subscribing!')
      setEmail('')
    } catch (err) {
      setSubError(err.response?.data?.error || 'Failed to subscribe. Please try again.')
    } finally {
      setSubscribing(false)
    }
  }

  if (loading) return (
    <div className="bio-loading">
      <div className="spinner" style={{ width: 36, height: 36 }} />
    </div>
  )

  if (notFound) return (
    <div className="bio-not-found">
      <div style={{ fontSize: '4rem' }}>🔗</div>
      <h1>Page not found</h1>
      <p>The link <strong>/{username}</strong> doesn't exist yet.</p>
      <a href="/register" className="btn btn-primary" style={{ marginTop: '1rem' }}>
        Create yours free →
      </a>
    </div>
  )

  const theme = THEME_CONFIG[page.theme] || THEME_CONFIG.purple

  return (
    <div className="bio-page" style={{ background: theme.bg }}>
      {/* Top glow */}
      <div className="bio-glow" style={{ background: `radial-gradient(ellipse at 50% 0%, ${theme.glow} 0%, transparent 65%)` }} />

      <div className="bio-inner">
        {/* Avatar */}
        <div
          className="bio-avatar"
          style={{
            backgroundImage: page.avatarUrl ? `url(${page.avatarUrl})` : undefined,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            borderColor: theme.primary,
          }}
        >
          {!page.avatarUrl && <span style={{ fontSize: '3rem' }}>👤</span>}
        </div>

        {/* Name */}
        <h1 className="bio-name">{page.displayName || username}</h1>

        {/* Bio */}
        {page.bio && <p className="bio-text">{page.bio}</p>}

        {/* Links */}
        <div className="bio-links">
          {page.links.map(link => (
            <button
              key={link.id}
              className="bio-link-btn"
              id={`link-${link.id}`}
              onClick={() => handleLinkClick(link)}
              style={{
                background: theme.primary,
              }}
            >
              <span className="bio-link-icon">{link.icon}</span>
              <span className="bio-link-title">{link.title}</span>
              <span className="bio-link-arrow">→</span>
            </button>
          ))}
        </div>

        {/* Email Capture Box */}
        <div 
          className="bio-subscribe-box" 
          style={{ 
            borderColor: theme.primary, 
            background: 'rgba(255, 255, 255, 0.02)' 
          }}
        >
          <h3>Join the newsletter</h3>
          <p>Get updates sent straight to your inbox.</p>
          
          {subMsg && <div className="bio-sub-msg" style={{ color: theme.primary }}>{subMsg}</div>}
          {subError && <div className="bio-sub-err">{subError}</div>}
          
          <form onSubmit={handleSubscribe} className="bio-sub-form">
            <input 
              type="email" 
              placeholder="Your email address" 
              value={email}
              onChange={e => { setEmail(e.target.value); setSubError(''); setSubMsg('') }}
              className="bio-sub-input"
              style={{ borderColor: 'rgba(255, 255, 255, 0.08)' }}
              required
            />
            <button 
              type="submit" 
              className="bio-sub-btn" 
              style={{ background: theme.primary }}
              disabled={subscribing}
            >
              {subscribing ? '...' : 'Subscribe'}
            </button>
          </form>
        </div>

        {/* Footer */}
        <div className="bio-footer">
          <a href="/" className="bio-brand" style={{ color: theme.primary }}>
            ⬡ Made with <strong>LinkDrop</strong>
          </a>
        </div>
      </div>
    </div>
  )
}
