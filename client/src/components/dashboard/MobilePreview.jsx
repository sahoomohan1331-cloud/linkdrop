import './MobilePreview.css'

const THEME_COLORS = {
  purple: { primary: '#a78bfa', bg: '#060608' },
  cyan:   { primary: '#00f0ff', bg: '#060608' },
  pink:   { primary: '#ff5f1f', bg: '#060608' },
  green:  { primary: '#d4f93e', bg: '#060608' },
  orange: { primary: '#f59e0b', bg: '#060608' },
}

export default function MobilePreview({ page, links }) {
  const theme = THEME_COLORS[page?.theme] || THEME_COLORS.purple
  const activeLinks = links.filter(l => l.isActive)

  return (
    <div className="mobile-frame">
      <div className="mobile-notch" />
      <div className="mobile-screen" style={{ background: theme.bg }}>
        {/* Glow */}
        <div className="preview-bg-glow" style={{ background: `radial-gradient(ellipse at 50% 0%, ${theme.primary}30 0%, transparent 70%)` }} />

        <div className="preview-inner">
          {/* Avatar */}
          <div
            className="preview-avatar-img"
            style={{
              backgroundImage: page?.avatarUrl ? `url(${page.avatarUrl})` : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              borderColor: theme.primary,
            }}
          >
            {!page?.avatarUrl && <span style={{ fontSize: '1.75rem' }}>👤</span>}
          </div>

          {/* Name */}
          <div className="preview-name-text" style={{ color: 'white' }}>
            {page?.displayName || 'Your Name'}
          </div>

          {/* Bio */}
          {page?.bio && (
            <div className="preview-bio-text">{page.bio}</div>
          )}

          {/* Links */}
          <div className="preview-links">
            {activeLinks.length === 0 ? (
              <div className="preview-placeholder">Your links will appear here</div>
            ) : (
              activeLinks.map(link => (
                <div
                  key={link.id}
                  className="preview-link-btn"
                  style={{
                    background: theme.primary,
                    color: '#000000',
                    border: '2px solid #000000',
                    boxShadow: '2px 2px 0px #000000',
                  }}
                >
                  <span style={{ fontSize: '1.1rem' }}>{link.icon}</span>
                  <span style={{ flex: 1, textAlign: 'left', fontWeight: 'bold' }}>{link.title}</span>
                  <span>→</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
