import { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import api from '../../api'
import './AnalyticsPanel.css'

export default function AnalyticsPanel() {
  const [summary, setSummary]   = useState(null)
  const [chartData, setChart]   = useState([])
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const [s, c] = await Promise.all([
          api.get('/analytics/summary'),
          api.get('/analytics/chart?days=7')
        ])
        setSummary(s.data)
        setChart(c.data)
      } catch (err) { console.error(err) }
      finally { setLoading(false) }
    }
    load()
  }, [])

  if (loading) return (
    <div style={{ display: 'flex', justifyContent: 'center', padding: '3rem' }}>
      <div className="spinner" style={{ width: 32, height: 32 }} />
    </div>
  )

  const CustomTooltip = ({ active, payload, label }) => {
    if (active && payload?.length) return (
      <div style={{ background: '#0b0b0e', border: '2px solid var(--color-border)', borderRadius: '4px', padding: '0.5rem 0.875rem', fontSize: '0.8125rem' }}>
        <p style={{ color: 'var(--text-secondary)', marginBottom: '0.2rem' }}>{label}</p>
        <p style={{ color: 'var(--color-primary)', fontWeight: 800 }}>{payload[0].value} clicks</p>
      </div>
    )
    return null
  }

  // Calculate device percentages
  const mobileCount = summary?.devices?.Mobile || 0;
  const desktopCount = summary?.devices?.Desktop || 0;
  const deviceTotal = mobileCount + desktopCount || 1;
  const mobilePct = Math.round((mobileCount / deviceTotal) * 100);
  const desktopPct = Math.round((desktopCount / deviceTotal) * 100);

  return (
    <div className="analytics animate-fade-in">
      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card glass-card">
          <div className="stat-card-value">{summary?.totalClicks ?? 0}</div>
          <div className="stat-card-label">Total Clicks</div>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-card-value">{summary?.totalLinks ?? 0}</div>
          <div className="stat-card-label">Total Links</div>
        </div>
        <div className="stat-card glass-card">
          <div className="stat-card-value">
            {chartData.reduce((s, d) => s + d.clicks, 0)}
          </div>
          <div className="stat-card-label">Last 7 Days</div>
        </div>
      </div>

      {/* 7-Day Chart */}
      <div className="chart-card glass-card">
        <h3 className="chart-title">Clicks — Last 7 Days</h3>
        <div style={{ height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 4, right: 4, left: -20, bottom: 0 }}>
              <XAxis
                dataKey="date"
                tickFormatter={d => d.slice(5)}
                tick={{ fill: '#8f9099', fontSize: 11, fontWeight: 'bold' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis tick={{ fill: '#8f9099', fontSize: 11, fontWeight: 'bold' }} axisLine={false} tickLine={false} allowDecimals={false} />
              <Tooltip content={<CustomTooltip />} cursor={{ fill: 'rgba(255,255,255,0.02)' }} />
              <Bar dataKey="clicks" radius={[0, 0, 0, 0]}>
                {chartData.map((_, i) => (
                  <Cell key={i} fill={`url(#bar-gradient)`} />
                ))}
              </Bar>
              <defs>
                <linearGradient id="bar-gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#d4f93e" stopOpacity={1} />
                  <stop offset="100%" stopColor="#00f0ff" stopOpacity={0.7} />
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Two Column Grid for Devices, Countries, and Top Links */}
      <div className="analytics-details-grid">
        {/* Devices Panel */}
        <div className="chart-card glass-card">
          <h3 className="chart-title">Devices</h3>
          {summary?.totalClicks > 0 ? (
            <div className="device-stats">
              <div className="device-bar-container">
                <div className="device-bar mobile" style={{ width: `${mobilePct}%` }} title={`Mobile: ${mobilePct}%`} />
                <div className="device-bar desktop" style={{ width: `${desktopPct}%` }} title={`Desktop: ${desktopPct}%`} />
              </div>
              <div className="device-labels">
                <div className="device-label-item">
                  <span className="label-dot mobile-dot" />
                  <span>Mobile: <strong>{mobilePct}%</strong> ({mobileCount})</span>
                </div>
                <div className="device-label-item">
                  <span className="label-dot desktop-dot" />
                  <span>Desktop: <strong>{desktopPct}%</strong> ({desktopCount})</span>
                </div>
              </div>
            </div>
          ) : (
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>No device data recorded yet.</p>
          )}
        </div>

        {/* Top Countries Panel */}
        <div className="chart-card glass-card">
          <h3 className="chart-title">Top Locations</h3>
          {summary?.countries?.length > 0 ? (
            <div className="countries-list">
              {summary.countries.map(c => {
                const countryPct = Math.round((c.clicks / (summary.totalClicks || 1)) * 100);
                return (
                  <div key={c.country} className="country-row">
                    <span className="country-name">{c.country}</span>
                    <div className="country-bar-wrap">
                      <div className="country-bar" style={{ width: `${countryPct}%` }} />
                    </div>
                    <span className="country-pct">{countryPct}%</span>
                  </div>
                );
              })}
            </div>
          ) : (
            <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>No location data recorded yet.</p>
          )}
        </div>
      </div>

      {/* Top Links */}
      {summary?.topLinks?.length > 0 && (
        <div className="chart-card glass-card">
          <h3 className="chart-title">Top Clicked Links</h3>
          <div className="top-links-list">
            {summary.topLinks.map((link, i) => (
              <div key={link.id} className="top-link-row">
                <span className="top-link-rank">#{i + 1}</span>
                <span className="top-link-icon">{link.icon}</span>
                <span className="top-link-title">{link.title}</span>
                <span className="top-link-count badge badge-purple">{link.clickCount}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {summary?.totalClicks === 0 && (
        <div className="empty-state glass-card" style={{ padding: '2rem' }}>
          <div style={{ fontSize: '2.5rem' }}>📊</div>
          <h3>No clicks yet</h3>
          <p>Share your link and clicks will appear here!</p>
        </div>
      )}
    </div>
  )
}
