import React, { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { Bell, Search, HelpCircle } from 'lucide-react'
import { useApp } from '../context/AppContext'

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', subtitle: 'Your attendance overview at a glance' },
  '/timetable': { title: 'Timetable', subtitle: 'Manage your weekly class schedule' },
  '/attendance': { title: 'Mark Attendance', subtitle: 'Record your daily class attendance' },
  '/subjects': { title: 'Subject Management', subtitle: 'Add and manage your subjects' },
  '/analytics': { title: 'Analytics', subtitle: 'Visualize your attendance trends' },
  '/calculator': { title: 'Attendance Calculator', subtitle: 'Plan and predict your attendance' },
  '/profile': { title: 'Profile', subtitle: 'Manage your account settings' },
}

export default function TopNav() {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, notifications, searchQuery, setSearchQuery } = useApp()
  const [showNotifs, setShowNotifs] = useState(false)

  const page = PAGE_TITLES[location.pathname] || { title: 'AttendTrack', subtitle: '' }
  const initials = user?.full_name
    ? user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'ST'

  return (
    <header className="top-nav">
      <div className="topnav-left">
        <div>
          <div className="topnav-title">{page.title}</div>
          <div className="topnav-subtitle">{page.subtitle}</div>
        </div>
      </div>

      <div className="topnav-right">
        <div className="search-wrap" style={{ display: 'flex', alignItems: 'center' }}>
          <Search size={14} className="search-icon" />
          <input
            placeholder="Search subjects, codes..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <div style={{ position: 'relative' }}>
          <button
            className="icon-btn"
            onClick={() => setShowNotifs(v => !v)}
            title="Notifications"
          >
            <Bell size={16} />
            {notifications.length > 0 && <span className="notif-dot" />}
          </button>

          {showNotifs && (
            <div style={{
              position: 'absolute', right: 0, top: 46,
              width: 300, background: 'var(--surface)',
              border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)',
              boxShadow: 'var(--shadow-lg)', zIndex: 200, overflow: 'hidden'
            }}>
              <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--border)', fontWeight: 700, fontSize: 14 }}>
                Notifications
              </div>
              {notifications.length === 0 ? (
                <div style={{ padding: 24, textAlign: 'center', color: 'var(--text-muted)', fontSize: 13 }}>
                  No notifications
                </div>
              ) : (
                notifications.slice(0, 5).map(n => (
                  <div key={n.id} style={{
                    padding: '12px 16px', borderBottom: '1px solid var(--border-light)',
                    fontSize: 13, color: 'var(--text-secondary)', cursor: 'pointer'
                  }}>
                    <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: 2 }}>{n.title}</div>
                    <div>{n.message}</div>
                  </div>
                ))
              )}
            </div>
          )}
        </div>

        <button className="icon-btn" title="Help"><HelpCircle size={16} /></button>

        <div
          className="topnav-avatar"
          onClick={() => navigate('/profile')}
          title="Profile"
          style={{ overflow: 'hidden', background: user?.avatar_url ? 'white' : 'var(--primary-light)' }}
        >
          {user?.avatar_url ? (
            <img src={user.avatar_url} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
          ) : (
            initials
          )}
        </div>
      </div>
    </header>
  )
}
