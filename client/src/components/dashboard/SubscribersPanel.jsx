import { useState, useEffect } from 'react'
import api from '../../api'
import './SubscribersPanel.css'

export default function SubscribersPanel() {
  const [subscribers, setSubscribers] = useState([])
  const [loading, setLoading]         = useState(true)
  const [copied, setCopied]           = useState(false)

  const fetchSubscribers = async () => {
    try {
      const { data } = await api.get('/page/subscribers')
      setSubscribers(data)
    } catch (err) {
      console.error('Failed to load subscribers:', err)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchSubscribers()
  }, [])

  const handleCopyAll = () => {
    if (subscribers.length === 0) return
    const emailsList = subscribers.map(s => s.email).join(', ')
    navigator.clipboard.writeText(emailsList)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleExportCSV = () => {
    if (subscribers.length === 0) return
    const headers = 'Email,Subscribed At\n'
    const rows = subscribers.map(s => `"${s.email}","${new Date(s.createdAt).toLocaleString()}"`).join('\n')
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.setAttribute('download', 'linkdrop_subscribers.csv')
    link.click()
  }

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  )

  return (
    <div className="subscribers-panel animate-fade-in">
      <div className="subscribers-header">
        <div>
          <h2 style={{ fontSize: '1.25rem', fontWeight: 800, color: 'white' }}>Email Subscribers</h2>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
            Capture email leads directly from your public bio page.
          </p>
        </div>
        
        {subscribers.length > 0 && (
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button className="btn btn-secondary btn-sm" onClick={handleCopyAll}>
              {copied ? '✓ Copied' : '📋 Copy All'}
            </button>
            <button className="btn btn-primary btn-sm" onClick={handleExportCSV}>
              📥 Export CSV
            </button>
          </div>
        )}
      </div>

      {subscribers.length === 0 ? (
        <div className="empty-state glass-card" style={{ padding: '3rem 2rem' }}>
          <div style={{ fontSize: '3rem' }}>✉️</div>
          <h3 style={{ marginTop: '0.5rem' }}>No subscribers yet</h3>
          <p style={{ maxWidth: '320px', margin: '0.5rem auto' }}>
            Add the subscription section to your public profile to start building your audience.
          </p>
        </div>
      ) : (
        <div className="subscribers-table-wrapper glass-card">
          <table className="subscribers-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Subscribed Date</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map(sub => (
                <tr key={sub.id}>
                  <td className="sub-email">{sub.email}</td>
                  <td className="sub-date">{new Date(sub.createdAt).toLocaleDateString()} at {new Date(sub.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
