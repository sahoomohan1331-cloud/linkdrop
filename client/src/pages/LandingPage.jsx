import { Link } from 'react-router-dom'
import './LandingPage.css'

const features = [
  {
    icon: '⚡',
    title: 'One Link, Everything',
    desc: 'Replace the chaos of multiple links with one clean, professional landing page your audience actually enjoys using.'
  },
  {
    icon: '📊',
    title: 'Real-Time Analytics',
    desc: 'Know exactly which links perform best. Track clicks, devices, and trends with charts that update as visitors land.'
  },
  {
    icon: '🎨',
    title: 'Gorgeous Themes',
    desc: 'Five handcrafted color themes that make your page look like it was designed by a professional agency — in seconds.'
  }
]

const stats = [
  { value: '10K+', label: 'Links Created' },
  { value: '50K+', label: 'Clicks Tracked' },
  { value: '99.9%', label: 'Uptime' },
]

const steps = [
  { num: '01', title: 'Create your free account', desc: 'Just an email and password. No credit card, no spam.' },
  { num: '02', title: 'Add your links', desc: 'Drop in your Instagram, YouTube, store, portfolio — anything.' },
  { num: '03', title: 'Share your page', desc: 'Paste your unique URL in your bio. Done. Start tracking clicks.' },
]

export default function LandingPage() {
  return (
    <div className="landing">
      {/* Floating Orbs Background */}
      <div className="bg-orb orb-1" />
      <div className="bg-orb orb-2" />
      <div className="bg-orb orb-3" />

      {/* Nav */}
      <nav className="landing-nav">
        <div className="landing-nav-inner container">
          <div className="landing-logo">
            <div className="logo-mark">
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path d="M14 2L25.66 9V21L14 28L2.34 21V9L14 2Z" fill="url(#logo-grad)" opacity="0.9"/>
                <path d="M14 7L20.93 11.5V19.5L14 24L7.07 19.5V11.5L14 7Z" fill="rgba(255,255,255,0.15)"/>
                <defs>
                  <linearGradient id="logo-grad" x1="2" y1="2" x2="26" y2="28">
                    <stop stopColor="#8b5cf6"/>
                    <stop offset="1" stopColor="#06b6d4"/>
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <span className="logo-text">LinkDrop</span>
          </div>
          <div className="landing-nav-links">
            <a href="#features" className="nav-link">Features</a>
            <a href="#how" className="nav-link">How It Works</a>
            <Link to="/login" className="btn btn-ghost">Sign In</Link>
            <Link to="/register" className="btn btn-primary">Get Started Free</Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="hero">
        <div className="hero-glow" />
        <div className="container hero-inner">
          <div className="hero-badge animate-fade-in">
            <span className="badge-dot" />
            The smarter Linktree alternative — 100% Free
          </div>
          <h1 className="hero-title animate-fade-in">
            One link for<br />
            <span className="gradient-text">everything you share.</span>
          </h1>
          <p className="hero-subtitle animate-fade-in">
            Build a stunning mobile landing page in under 2 minutes. 
            Track every click. Grow your audience. No design skills needed.
          </p>
          <div className="hero-cta animate-fade-in">
            <Link to="/register" className="btn btn-primary btn-lg hero-btn-main">
              <span>Create Your Free Page</span>
              <span className="btn-arrow">→</span>
            </Link>
            <Link to="/login" className="btn btn-secondary btn-lg">
              I already have an account
            </Link>
          </div>

          <div className="hero-social-proof animate-fade-in">
            <div className="avatar-stack">
              <div className="stack-avatar" style={{background: 'linear-gradient(135deg, #8b5cf6, #a78bfa)'}}>M</div>
              <div className="stack-avatar" style={{background: 'linear-gradient(135deg, #ec4899, #f472b6)'}}>A</div>
              <div className="stack-avatar" style={{background: 'linear-gradient(135deg, #06b6d4, #22d3ee)'}}>R</div>
              <div className="stack-avatar" style={{background: 'linear-gradient(135deg, #22c55e, #4ade80)'}}>S</div>
            </div>
            <span className="proof-text">Trusted by <strong>200+</strong> creators & businesses</span>
          </div>

          {/* Phone Mockup */}
          <div className="hero-showcase animate-fade-scale">
            <div className="showcase-phone">
              <div className="phone-bezel">
                <div className="phone-notch" />
                <div className="phone-screen">
                  <div className="mock-glow" />
                  <div className="mock-avatar" />
                  <div className="mock-name">Sarah Johnson</div>
                  <div className="mock-bio">Digital Creator & Designer ✨</div>
                  <div className="mock-link mock-purple">
                    <span className="mock-link-icon">📸</span>
                    <span>Follow me on Instagram</span>
                    <span className="mock-link-chevron">›</span>
                  </div>
                  <div className="mock-link mock-cyan">
                    <span className="mock-link-icon">🎬</span>
                    <span>Watch my latest video</span>
                    <span className="mock-link-chevron">›</span>
                  </div>
                  <div className="mock-link mock-pink">
                    <span className="mock-link-icon">🛒</span>
                    <span>Shop my collection</span>
                    <span className="mock-link-chevron">›</span>
                  </div>
                  <div className="mock-link mock-green">
                    <span className="mock-link-icon">📧</span>
                    <span>Contact me</span>
                    <span className="mock-link-chevron">›</span>
                  </div>
                  <div className="mock-footer">⬡ Made with LinkDrop</div>
                </div>
              </div>
            </div>
            {/* Floating stats */}
            <div className="floating-card float-card-1">
              <div className="float-card-icon">📈</div>
              <div>
                <div className="float-card-value">+284%</div>
                <div className="float-card-label">Click growth</div>
              </div>
            </div>
            <div className="floating-card float-card-2">
              <div className="float-card-icon">🔥</div>
              <div>
                <div className="float-card-value">1,284</div>
                <div className="float-card-label">Clicks this week</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="stats-bar">
        <div className="container stats-bar-inner">
          {stats.map((s, i) => (
            <div key={i} className="stats-bar-item">
              <span className="stats-bar-value gradient-text">{s.value}</span>
              <span className="stats-bar-label">{s.label}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="features" id="features">
        <div className="container">
          <div className="section-header">
            <div className="badge badge-purple" style={{marginBottom: '1rem'}}>Features</div>
            <h2 className="section-title">Everything you need,<br/>nothing you don't</h2>
            <p className="section-subtitle">Built for creators, freelancers, and small businesses who want more than just a link page.</p>
          </div>
          <div className="features-grid">
            {features.map((f, i) => (
              <div key={i} className="feature-card glass-card" style={{animationDelay: `${i * 0.1}s`}}>
                <div className="feature-icon-wrap">
                  <span className="feature-icon">{f.icon}</span>
                </div>
                <h3 className="feature-title">{f.title}</h3>
                <p className="feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="how-section" id="how">
        <div className="container">
          <div className="section-header">
            <div className="badge badge-purple" style={{marginBottom: '1rem'}}>How It Works</div>
            <h2 className="section-title">Up and running in 3 steps</h2>
          </div>
          <div className="steps-grid">
            {steps.map((s, i) => (
              <div key={i} className="step-card">
                <div className="step-num gradient-text">{s.num}</div>
                <div className="step-line" />
                <h3 className="step-title">{s.title}</h3>
                <p className="step-desc">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-banner">
        <div className="container cta-inner">
          <div className="cta-glow" />
          <h2>Ready to own your online presence?</h2>
          <p>Join hundreds of creators who ditched the clutter. Build your page in 2 minutes.</p>
          <Link to="/register" className="btn btn-primary btn-lg hero-btn-main">
            <span>Get Started — It's Free</span>
            <span className="btn-arrow">→</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <div className="landing-logo" style={{fontSize: '1rem'}}>
              <div className="logo-mark" style={{width: 20, height: 20}}>
                <svg width="20" height="20" viewBox="0 0 28 28" fill="none">
                  <path d="M14 2L25.66 9V21L14 28L2.34 21V9L14 2Z" fill="url(#logo-grad2)" opacity="0.9"/>
                  <defs><linearGradient id="logo-grad2" x1="2" y1="2" x2="26" y2="28"><stop stopColor="#8b5cf6"/><stop offset="1" stopColor="#06b6d4"/></linearGradient></defs>
                </svg>
              </div>
              <span className="logo-text" style={{fontSize: '1rem'}}>LinkDrop</span>
            </div>
            <span className="footer-tagline">One link. Every destination.</span>
          </div>
          <div className="footer-meta">
            <span>Built as a B.Tech CSE Project · 2024–2027</span>
            <span>Made with 💜 in India</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
