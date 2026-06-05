import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { SocialIcon, getPlatformColor } from '../utils/socialIcons'
import './PublicBioPage.css'

const BACKEND_URL = import.meta.env.DEV ? '' : 'https://linkdrop-1owu.onrender.com'

const THEME_CONFIG = {
  purple:   { primary: '#a78bfa', glow: 'rgba(167,139,250,0.25)', bg: '#060608', card: 'rgba(167,139,250,0.06)' },
  cyan:     { primary: '#00f0ff', glow: 'rgba(0,240,255,0.25)',   bg: '#060608', card: 'rgba(0,240,255,0.06)' },
  pink:     { primary: '#ec4899', glow: 'rgba(236,72,153,0.25)',  bg: '#060608', card: 'rgba(236,72,153,0.06)' },
  green:    { primary: '#22c55e', glow: 'rgba(34,197,94,0.25)',   bg: '#060608', card: 'rgba(34,197,94,0.06)' },
  orange:   { primary: '#f97316', glow: 'rgba(249,115,22,0.25)',  bg: '#060608', card: 'rgba(249,115,22,0.06)' },
  midnight: { primary: '#3b82f6', glow: 'rgba(59,130,246,0.25)',  bg: '#060608', card: 'rgba(59,130,246,0.06)' },
  magenta:  { primary: '#e11d9f', glow: 'rgba(225,29,159,0.25)',  bg: '#060608', card: 'rgba(225,29,159,0.06)' },
  gold:     { primary: '#eab308', glow: 'rgba(234,179,8,0.25)',   bg: '#060608', card: 'rgba(234,179,8,0.06)' },
  arctic:   { primary: '#67e8f9', glow: 'rgba(103,232,249,0.25)', bg: '#060608', card: 'rgba(103,232,249,0.06)' },
  lavender: { primary: '#c4b5fd', glow: 'rgba(196,181,253,0.25)', bg: '#060608', card: 'rgba(196,181,253,0.06)' },
  cherry:   { primary: '#ef4444', glow: 'rgba(239,68,68,0.25)',   bg: '#060608', card: 'rgba(239,68,68,0.06)' },
  mono:     { primary: '#d1d5db', glow: 'rgba(209,213,219,0.15)', bg: '#060608', card: 'rgba(209,213,219,0.04)' },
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

        // SEO: Set document title and meta tags
        document.title = `${data.displayName || username} — LinkDrop`
        const metaDesc = document.querySelector('meta[name="description"]')
        if (metaDesc) {
          metaDesc.setAttribute('content', data.bio || `Check out ${data.displayName || username}'s links on LinkDrop`)
        }
        // OG Tags
        const setMeta = (property, content) => {
          let tag = document.querySelector(`meta[property="${property}"]`)
          if (!tag) {
            tag = document.createElement('meta')
            tag.setAttribute('property', property)
            document.head.appendChild(tag)
          }
          tag.setAttribute('content', content)
        }
        setMeta('og:title', `${data.displayName || username} — LinkDrop`)
        setMeta('og:description', data.bio || `Check out ${data.displayName || username}'s links`)
        setMeta('og:type', 'profile')
        setMeta('og:url', window.location.href)
        if (data.avatarUrl) setMeta('og:image', data.avatarUrl)
      } catch {
        setNotFound(true)
      } finally {
        setLoading(false)
      }
    }
    fetchPage()

    // Cleanup: restore title
    return () => { document.title = 'LinkDrop — Your Smart Bio Link Page' }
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

      {/* Animated background particles */}
      <div className="bio-particles">
        <div className="particle" style={{ '--color': theme.primary, '--delay': '0s', '--x': '20%' }} />
        <div className="particle" style={{ '--color': theme.primary, '--delay': '2s', '--x': '80%' }} />
        <div className="particle" style={{ '--color': theme.primary, '--delay': '4s', '--x': '50%' }} />
      </div>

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
          {page.links.map(link => {
            const platformColor = getPlatformColor(link.url)
            return (
              <button
                key={link.id}
                className="bio-link-btn"
                id={`link-${link.id}`}
                onClick={() => handleLinkClick(link)}
                style={{
                  background: platformColor || theme.primary,
                }}
              >
                <span className="bio-link-icon">
                  <SocialIcon url={link.url} size={20} fallbackEmoji={link.icon} />
                </span>
                <span className="bio-link-title">{link.title}</span>
                <span className="bio-link-arrow">→</span>
              </button>
            )
          })}
        </div>

        {/* Email Capture Box */}
        <div 
          className="bio-subscribe-box" 
          style={{ 
            borderColor: theme.primary, 
            background: theme.card 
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
