import { useState, useEffect, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core'
import { arrayMove, SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable'
import api from '../api'
import LinkCard from '../components/dashboard/LinkCard'
import AddLinkModal from '../components/dashboard/AddLinkModal'
import MobilePreview from '../components/dashboard/MobilePreview'
import AnalyticsPanel from '../components/dashboard/AnalyticsPanel'
import SubscribersPanel from '../components/dashboard/SubscribersPanel'
import './DashboardPage.css'

const THEMES = [
  { id: 'purple',    label: 'Purple Glow',   color: '#8b5cf6' },
  { id: 'cyan',      label: 'Ocean',         color: '#06b6d4' },
  { id: 'pink',      label: 'Rose',          color: '#ec4899' },
  { id: 'green',     label: 'Forest',        color: '#22c55e' },
  { id: 'orange',    label: 'Sunset',        color: '#f97316' },
  { id: 'midnight',  label: 'Midnight',      color: '#3b82f6' },
  { id: 'magenta',   label: 'Neon Magenta',  color: '#e11d9f' },
  { id: 'gold',      label: 'Gold Luxe',     color: '#eab308' },
  { id: 'arctic',    label: 'Arctic Ice',    color: '#67e8f9' },
  { id: 'lavender',  label: 'Lavender',      color: '#a78bfa' },
  { id: 'cherry',    label: 'Cherry Red',    color: '#ef4444' },
  { id: 'mono',      label: 'Monochrome',    color: '#9ca3af' },
]

export default function DashboardPage() {
  const { user, logout, updateUser } = useAuth()
  const [page, setPage]       = useState(null)
  const [links, setLinks]     = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving]   = useState(false)
  const [showAdd, setShowAdd] = useState(false)
  const [activeTab, setActiveTab] = useState('links')
  const [saveMsg, setSaveMsg] = useState('')
  const [clickCounts, setClickCounts] = useState({})

  // Profile edit state
  const [profile, setProfile] = useState({ displayName: '', bio: '', username: '', theme: 'purple' })

  // DnD sensors
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    })
  )

  const fetchPage = useCallback(async () => {
    try {
      const { data } = await api.get('/page')
      setPage(data)
      setLinks(data.links || [])
      setProfile({
        displayName: data.displayName,
        bio: data.bio,
        username: data.username,
        theme: data.theme
      })
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [])

  // Fetch click counts for links
  const fetchClickCounts = useCallback(async () => {
    try {
      const { data } = await api.get('/analytics/summary')
      if (data.linkBreakdown) {
        const counts = {}
        data.linkBreakdown.forEach(lb => {
          counts[lb.linkId] = lb._count?.id || lb.clicks || 0
        })
        setClickCounts(counts)
      }
    } catch (err) {
      // Analytics may not be available
    }
  }, [])

  useEffect(() => { fetchPage() }, [fetchPage])
  useEffect(() => { fetchClickCounts() }, [fetchClickCounts])

  const handleSaveProfile = async () => {
    setSaving(true)
    try {
      const { data } = await api.patch('/page', profile)
      setPage(data)
      updateUser({ username: data.username, displayName: data.displayName })
      setSaveMsg('Saved!')
      setTimeout(() => setSaveMsg(''), 2500)
    } catch (err) {
      setSaveMsg(err.response?.data?.error || 'Failed to save.')
      setTimeout(() => setSaveMsg(''), 3000)
    } finally {
      setSaving(false)
    }
  }

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0]
    if (!file) return
    if (file.size > 1024 * 1024) return alert('Image must be under 1MB.')
    const reader = new FileReader()
    reader.onload = async () => {
      try {
        const { data } = await api.patch('/page', { avatarUrl: reader.result })
        setPage(data)
      } catch (err) { console.error(err) }
    }
    reader.readAsDataURL(file)
  }

  const handleAddLink = async (linkData) => {
    try {
      const { data } = await api.post('/links', linkData)
      setLinks(prev => [...prev, data])
      setShowAdd(false)
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to add link.')
    }
  }

  const handleUpdateLink = async (id, updates) => {
    try {
      const { data } = await api.patch(`/links/${id}`, updates)
      setLinks(prev => prev.map(l => l.id === id ? data : l))
    } catch (err) { console.error(err) }
  }

  const handleDeleteLink = async (id) => {
    if (!confirm('Delete this link?')) return
    try {
      await api.delete(`/links/${id}`)
      setLinks(prev => prev.filter(l => l.id !== id))
    } catch (err) { console.error(err) }
  }

  // Drag and drop handler
  const handleDragEnd = async (event) => {
    const { active, over } = event
    if (!over || active.id === over.id) return

    const oldIndex = links.findIndex(l => l.id === active.id)
    const newIndex = links.findIndex(l => l.id === over.id)

    const newLinks = arrayMove(links, oldIndex, newIndex)
    setLinks(newLinks)

    try {
      const payload = newLinks.map((link, idx) => ({
        id: link.id,
        sortOrder: idx
      }))
      await api.patch('/links/reorder', { links: payload })
    } catch (err) {
      console.error('Failed to reorder links:', err)
      fetchPage()
    }
  }

  const bioUrl = `${window.location.origin}/${page?.username}`
  const qrCodeUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&color=ffffff&bgcolor=13131f&data=${encodeURIComponent(bioUrl)}`

  if (loading) return (
    <div className="dash-loading">
      <div className="spinner" style={{ width: 40, height: 40 }} />
      <p>Loading your dashboard...</p>
    </div>
  )

  return (
    <div className="dashboard">
      {/* Top Nav */}
      <nav className="dash-nav">
        <div className="dash-nav-inner">
          <div className="dash-logo">
            <span>⬡</span>
            <span className="gradient-text">LinkDrop</span>
          </div>
          <div className="dash-nav-right">
            {page?.username && (
              <a
                href={`/${page.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-secondary btn-sm"
                id="view-public-page-btn"
              >
                👁 View Page
              </a>
            )}
            <button className="btn btn-ghost btn-sm" onClick={logout} id="logout-btn">
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="dash-body">
        {/* LEFT: Editor */}
        <aside className="dash-sidebar">
          {/* Profile Section */}
          <div className="dash-section glass-card">
            <h2 className="dash-section-title">Profile</h2>

            {/* Avatar */}
            <div className="avatar-upload">
              <div className="avatar-preview" style={{
                backgroundImage: page?.avatarUrl ? `url(${page.avatarUrl})` : undefined,
                backgroundSize: 'cover', backgroundPosition: 'center'
              }}>
                {!page?.avatarUrl && <span style={{ fontSize: '2rem' }}>👤</span>}
              </div>
              <label className="btn btn-secondary btn-sm" htmlFor="avatar-input">
                Upload Photo
              </label>
              <input id="avatar-input" type="file" accept="image/*" style={{ display: 'none' }} onChange={handleAvatarChange} />
            </div>

            <div className="form-group">
              <label className="form-label">Display Name</label>
              <input
                id="display-name-input"
                className="form-input"
                value={profile.displayName}
                onChange={e => setProfile(p => ({ ...p, displayName: e.target.value }))}
                placeholder="Your name or brand"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Username</label>
              <div className="username-input-wrap">
                <span className="username-prefix">linkdrop/</span>
                <input
                  id="username-input"
                  className="form-input username-input"
                  value={profile.username}
                  onChange={e => setProfile(p => ({ ...p, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') }))}
                  placeholder="yourname"
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Bio</label>
              <textarea
                id="bio-input"
                className="form-input"
                rows={3}
                value={profile.bio}
                onChange={e => setProfile(p => ({ ...p, bio: e.target.value }))}
                placeholder="Tell visitors who you are..."
                style={{ resize: 'vertical' }}
              />
            </div>

            {/* Theme Picker — expanded */}
            <div className="form-group">
              <label className="form-label">Theme</label>
              <div className="theme-picker">
                {THEMES.map(t => (
                  <button
                    key={t.id}
                    className={`theme-dot ${profile.theme === t.id ? 'active' : ''}`}
                    style={{ background: t.color }}
                    onClick={() => setProfile(p => ({ ...p, theme: t.id }))}
                    title={t.label}
                    id={`theme-${t.id}`}
                  />
                ))}
              </div>
            </div>

            <button
              id="save-profile-btn"
              className="btn btn-primary"
              style={{ width: '100%' }}
              onClick={handleSaveProfile}
              disabled={saving}
            >
              {saving ? <span className="spinner" /> : saveMsg || 'Save Profile'}
            </button>

            {/* Share URL */}
            {page?.username && (
              <div className="share-url">
                <span className="share-url-text">{bioUrl}</span>
                <button
                  className="btn btn-ghost btn-sm"
                  id="copy-url-btn"
                  onClick={() => { navigator.clipboard.writeText(bioUrl); setSaveMsg('Copied!'); setTimeout(() => setSaveMsg(''), 2000) }}
                  title="Copy Page Link"
                >
                  📋
                </button>
              </div>
            )}
          </div>

          {/* QR Code Section */}
          {page?.username && (
            <div className="dash-section glass-card" style={{ alignItems: 'center', textAlign: 'center', gap: '0.75rem' }}>
              <h2 className="dash-section-title" style={{ width: '100%', textAlign: 'left' }}>Your QR Code</h2>
              <div style={{ background: '#13131f', padding: '1rem', borderRadius: '1rem', border: '1px solid var(--color-border)', display: 'inline-block' }}>
                <img src={qrCodeUrl} alt="QR Code" style={{ width: 140, height: 140, display: 'block' }} />
              </div>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                Print it on flyers, menus, or cards so visitors can scan to view your profile!
              </p>
              <a
                href={qrCodeUrl}
                download="linkdrop-qr-code.png"
                target="_blank"
                rel="noreferrer"
                className="btn btn-secondary btn-sm"
                style={{ width: '100%' }}
              >
                📥 Download QR Image
              </a>
            </div>
          )}
        </aside>

        {/* CENTER: Links + Subscribers + Analytics Tabs */}
        <main className="dash-main">
          {/* Tab Switcher */}
          <div className="dash-tabs">
            <button
              className={`dash-tab ${activeTab === 'links' ? 'active' : ''}`}
              onClick={() => setActiveTab('links')}
              id="tab-links"
            >
              🔗 Links
            </button>
            <button
              className={`dash-tab ${activeTab === 'subscribers' ? 'active' : ''}`}
              onClick={() => setActiveTab('subscribers')}
              id="tab-subscribers"
            >
              ✉️ Subscribers
            </button>
            <button
              className={`dash-tab ${activeTab === 'analytics' ? 'active' : ''}`}
              onClick={() => setActiveTab('analytics')}
              id="tab-analytics"
            >
              📊 Analytics
            </button>
          </div>

          {activeTab === 'links' && (
            <div className="links-panel animate-fade-in">
              <div className="links-header">
                <h2>Your Links <span className="badge badge-purple">{links.length}</span></h2>
                <button
                  id="add-link-btn"
                  className="btn btn-primary btn-sm"
                  onClick={() => setShowAdd(true)}
                >
                  + Add Link
                </button>
              </div>

              {links.length === 0 ? (
                <div className="empty-state glass-card">
                  <div style={{ fontSize: '3rem' }}>🔗</div>
                  <h3>No links yet</h3>
                  <p>Add your first link to get started!</p>
                  <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                    + Add Your First Link
                  </button>
                </div>
              ) : (
                <DndContext
                  sensors={sensors}
                  collisionDetection={closestCenter}
                  onDragEnd={handleDragEnd}
                >
                  <SortableContext items={links.map(l => l.id)} strategy={verticalListSortingStrategy}>
                    <div className="links-list">
                      {links.map((link) => (
                        <LinkCard
                          key={link.id}
                          link={link}
                          onUpdate={handleUpdateLink}
                          onDelete={handleDeleteLink}
                          clickCount={clickCounts[link.id] || 0}
                        />
                      ))}
                    </div>
                  </SortableContext>
                </DndContext>
              )}
            </div>
          )}

          {activeTab === 'subscribers' && (
            <SubscribersPanel />
          )}

          {activeTab === 'analytics' && (
            <AnalyticsPanel pageId={page?.id} />
          )}
        </main>

        {/* RIGHT: Mobile Preview */}
        <aside className="dash-preview">
          <h3 className="preview-label">Live Preview</h3>
          <MobilePreview page={page} links={links} />
        </aside>
      </div>

      {showAdd && (
        <AddLinkModal
          onAdd={handleAddLink}
          onClose={() => setShowAdd(false)}
        />
      )}
    </div>
  )
}
