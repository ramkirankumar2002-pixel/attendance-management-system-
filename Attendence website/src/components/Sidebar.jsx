import React from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  LayoutDashboard, Calendar, CheckSquare, BookOpen,
  BarChart2, Calculator, User, LogOut, GraduationCap
} from 'lucide-react'

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/timetable', label: 'Timetable', icon: Calendar },
  { to: '/attendance', label: 'Attendance', icon: CheckSquare },
  { to: '/subjects', label: 'Subjects', icon: BookOpen },
  { to: '/analytics', label: 'Analytics', icon: BarChart2 },
  { to: '/calculator', label: 'Attendance Calculator', icon: Calculator },
  { to: '/profile', label: 'Profile', icon: User },
]

export default function Sidebar() {
  const { user, logout, getSubjectStats } = useApp()
  const navigate = useNavigate()

  const stats = getSubjectStats()
  const belowThreshold = stats.filter(s => s.pct < 65 && s.total > 0).length

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const initials = user?.full_name
    ? user.full_name.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase()
    : 'ST'

  return (
    <nav className="sidebar">
      <div className="sidebar-logo">
        <div className="sidebar-logo-inner">
          <div className="logo-icon">
            <GraduationCap size={20} />
          </div>
          <div className="logo-text">Attend<span>Track</span></div>
        </div>
      </div>

      <div className="sidebar-nav">
        <div className="nav-section-label">Main Menu</div>

        {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
          >
            <Icon className="nav-icon" size={18} />
            <span>{label}</span>
            {to === '/attendance' && belowThreshold > 0 && (
              <span className="nav-badge">{belowThreshold}</span>
            )}
          </NavLink>
        ))}
      </div>

      <div className="sidebar-footer">
        <div className="sidebar-user">
          <div className="user-avatar" style={{ overflow: 'hidden', background: user?.avatar_url ? 'white' : 'var(--primary-light)' }}>
            {user?.avatar_url ? (
              <img src={user.avatar_url} alt="User" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
            ) : (
              initials
            )}
          </div>
          <div className="user-info">
            <div className="user-name">{user?.full_name || 'Student'}</div>
            <div className="user-role">{user?.course || 'B.Tech CSE'}</div>
          </div>
        </div>
        <button className="nav-item w-full" style={{ marginTop: 4 }} onClick={handleLogout}>
          <LogOut size={18} className="nav-icon" style={{ color: 'var(--danger)' }} />
          <span style={{ color: 'var(--danger)' }}>Logout</span>
        </button>
      </div>
    </nav>
  )
}
