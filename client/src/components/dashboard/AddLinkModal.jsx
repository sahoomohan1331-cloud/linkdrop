import { useState } from 'react'

const ICON_OPTIONS = ['🔗','🌐','📸','🎬','🛒','📧','💼','🎵','📱','💬','⭐','🔥','📚','🎮','🏠']

export default function AddLinkModal({ onAdd, onClose }) {
  const [form, setForm] = useState({ title: '', url: '', icon: '🔗', scheduledStart: '', scheduledEnd: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return setError('Title is required.')
    if (!form.url.trim()) return setError('URL is required.')
    if (!form.url.startsWith('http')) return setError('URL must start with http:// or https://')
    
    setLoading(true)
    setError('')
    
    const payload = {
      title: form.title,
      url: form.url,
      icon: form.icon,
      scheduledStart: form.scheduledStart ? new Date(form.scheduledStart).toISOString() : null,
      scheduledEnd: form.scheduledEnd ? new Date(form.scheduledEnd).toISOString() : null
    }
    
    await onAdd(payload)
    setLoading(false)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal-box">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h2 style={{ fontWeight: 700, fontSize: '1.25rem' }}>Add a New Link</h2>
          <button className="btn btn-ghost btn-sm" onClick={onClose}>✕</button>
        </div>

        {error && <div className="alert alert-error" style={{ marginBottom: '1rem' }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="form-group">
            <label className="form-label">Icon (emoji)</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.4rem', marginBottom: '0.5rem' }}>
              {ICON_OPTIONS.map(ic => (
                <button
                  type="button"
                  key={ic}
                  onClick={() => setForm(f => ({ ...f, icon: ic }))}
                  style={{
                    fontSize: '1.25rem',
                    padding: '0.25rem',
                    borderRadius: '0.5rem',
                    background: form.icon === ic ? 'rgba(139,92,246,0.3)' : 'rgba(255,255,255,0.05)',
                    border: form.icon === ic ? '1px solid rgba(139,92,246,0.6)' : '1px solid transparent',
                    cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                >
                  {ic}
                </button>
              ))}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="new-link-title">Link Title</label>
            <input
              id="new-link-title"
              className="form-input"
              placeholder="e.g. My Instagram"
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              autoFocus
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="new-link-url">URL</label>
            <input
              id="new-link-url"
              className="form-input"
              placeholder="https://instagram.com/yourname"
              value={form.url}
              onChange={e => setForm(f => ({ ...f, url: e.target.value }))}
            />
          </div>

          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">Start Time (Optional)</label>
              <input
                type="datetime-local"
                className="form-input"
                value={form.scheduledStart}
                onChange={e => setForm(f => ({ ...f, scheduledStart: e.target.value }))}
              />
            </div>
            <div className="form-group" style={{ flex: 1 }}>
              <label className="form-label">End Time (Optional)</label>
              <input
                type="datetime-local"
                className="form-input"
                value={form.scheduledEnd}
                onChange={e => setForm(f => ({ ...f, scheduledEnd: e.target.value }))}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
            <button type="button" className="btn btn-secondary" style={{ flex: 1 }} onClick={onClose}>
              Cancel
            </button>
            <button id="confirm-add-link" type="submit" className="btn btn-primary" style={{ flex: 1 }} disabled={loading}>
              {loading ? <span className="spinner" /> : 'Add Link'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
