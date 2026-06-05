import { useState } from 'react'
import { useSortable } from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { SocialIcon, getPlatformName } from '../../utils/socialIcons'
import './LinkCard.css'

export default function LinkCard({ link, onUpdate, onDelete, clickCount = 0 }) {
  const [editing, setEditing] = useState(false)
  const [title, setTitle]     = useState(link.title)
  const [url, setUrl]         = useState(link.url)
  const [icon, setIcon]       = useState(link.icon)
  const [start, setStart]     = useState(link.scheduledStart ? link.scheduledStart.substring(0, 16) : '')
  const [end, setEnd]         = useState(link.scheduledEnd ? link.scheduledEnd.substring(0, 16) : '')

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: link.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : undefined,
  }

  const handleSave = () => {
    if (!title.trim() || !url.trim()) return
    onUpdate(link.id, { 
      title, 
      url, 
      icon,
      scheduledStart: start ? new Date(start).toISOString() : null,
      scheduledEnd: end ? new Date(end).toISOString() : null
    })
    setEditing(false)
  }

  const handleToggle = () => {
    onUpdate(link.id, { isActive: !link.isActive })
  }

  const platformName = getPlatformName(link.url)

  // Determine current scheduling status
  const getSchedulingStatus = () => {
    if (!link.isActive) return null;
    const now = new Date();
    const hasStart = !!link.scheduledStart;
    const hasEnd = !!link.scheduledEnd;
    const startDate = hasStart ? new Date(link.scheduledStart) : null;
    const endDate = hasEnd ? new Date(link.scheduledEnd) : null;

    if (hasStart && startDate > now) {
      return { label: 'Upcoming', class: 'badge-orange', desc: `Starts ${startDate.toLocaleDateString()} ${startDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` };
    }
    if (hasEnd && endDate < now) {
      return { label: 'Expired', class: 'badge-red', desc: `Ended ${endDate.toLocaleDateString()}` };
    }
    if (hasStart || hasEnd) {
      return { label: 'Scheduled Active', class: 'badge-green', desc: hasEnd ? `Until ${endDate.toLocaleDateString()} ${endDate.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}` : 'Active' };
    }
    return null;
  }

  const status = getSchedulingStatus();

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={`link-card glass-card ${!link.isActive ? 'inactive' : ''} ${isDragging ? 'dragging' : ''}`}
    >
      {editing ? (
        <div className="link-card-edit">
          <div className="edit-row">
            <input
              className="form-input icon-input"
              value={icon}
              onChange={e => setIcon(e.target.value)}
              placeholder="🔗"
              maxLength={2}
            />
            <input
              className="form-input"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="Link title"
              style={{ flex: 1 }}
              autoFocus
            />
          </div>
          <input
            className="form-input"
            value={url}
            onChange={e => setUrl(e.target.value)}
            placeholder="https://..."
          />
          
          <div className="scheduling-row">
            <div className="form-group flex-1">
              <label className="form-label" style={{ fontSize: '0.7rem' }}>Start Time (Optional)</label>
              <input
                type="datetime-local"
                className="form-input date-input"
                value={start}
                onChange={e => setStart(e.target.value)}
              />
            </div>
            <div className="form-group flex-1">
              <label className="form-label" style={{ fontSize: '0.7rem' }}>End Time (Optional)</label>
              <input
                type="datetime-local"
                className="form-input date-input"
                value={end}
                onChange={e => setEnd(e.target.value)}
              />
            </div>
          </div>

          <div className="edit-actions">
            <button className="btn btn-primary btn-sm" onClick={handleSave}>Save</button>
            <button className="btn btn-ghost btn-sm" onClick={() => setEditing(false)}>Cancel</button>
          </div>
        </div>
      ) : (
        <div className="link-card-view">
          {/* Drag Handle */}
          <div className="drag-handle" {...attributes} {...listeners}>
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor">
              <circle cx="5" cy="3" r="1.5"/>
              <circle cx="11" cy="3" r="1.5"/>
              <circle cx="5" cy="8" r="1.5"/>
              <circle cx="11" cy="8" r="1.5"/>
              <circle cx="5" cy="13" r="1.5"/>
              <circle cx="11" cy="13" r="1.5"/>
            </svg>
          </div>

          <div className="link-card-icon">
            <SocialIcon url={link.url} size={20} fallbackEmoji={link.icon} />
          </div>
          <div className="link-card-info">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', flexWrap: 'wrap' }}>
              <span className="link-card-title">{link.title}</span>
              {platformName && (
                <span className="badge badge-purple" style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem' }}>
                  {platformName}
                </span>
              )}
              {status && (
                <span className={`badge ${status.class}`} style={{ fontSize: '0.65rem', padding: '0.15rem 0.4rem' }} title={status.desc}>
                  ⏰ {status.label}
                </span>
              )}
            </div>
            <span className="link-card-url">{link.url}</span>
            {status && <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{status.desc}</span>}
          </div>
          <div className="link-card-actions">
            {clickCount > 0 && (
              <span className="click-counter" title={`${clickCount} clicks`}>
                🔥 {clickCount}
              </span>
            )}
            <label className="toggle" title={link.isActive ? 'Disable link' : 'Enable link'}>
              <input type="checkbox" checked={link.isActive} onChange={handleToggle} />
              <span className="toggle-slider" />
            </label>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setEditing(true)}
              title="Edit link"
            >
              ✏️
            </button>
            <button
              className="btn btn-danger btn-sm"
              onClick={() => onDelete(link.id)}
              title="Delete link"
            >
              🗑
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
