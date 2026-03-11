import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import {
  BarChart3, Calendar, CheckCircle2, AlertCircle,
  TrendingUp, TrendingDown, Clock, Info
} from 'lucide-react'

export default function DashboardPage() {
  const navigate = useNavigate()
  const { getSubjectStats, getOverallStats, searchQuery } = useApp()
  const stats = getSubjectStats ? getSubjectStats() : []
  const filteredStats = stats.filter(sub =>
  (sub.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sub.code?.toLowerCase().includes(searchQuery.toLowerCase()))
  )
  const overall = getOverallStats ? getOverallStats() : { overallPct: 0, totalClasses: 0, totalAttended: 0, classesNeeded: 0 }

  const getStatusBadge = (pct) => {
    if (pct >= 75) return <span className="badge badge-success">Above 75%</span>
    if (pct >= 65) return <span className="badge badge-warning">On Verge (65-75%)</span>
    return <span className="badge badge-danger">Critical (&lt; 65%)</span>
  }

  return (
    <div className="page-enter">
      {/* Stat Cards */}
      <div className="stats-grid">
        <div className="stat-card primary">
          <div className="stat-icon-wrap"><TrendingUp size={22} /></div>
          <div className="stat-label">Overall Attendance</div>
          <div className="stat-value">{overall.overallPct}%</div>
          <div className="stat-change">Across all subjects</div>
        </div>

        <div className="stat-card success">
          <div className="stat-icon-wrap"><Calendar size={22} /></div>
          <div className="stat-label">Total Classes</div>
          <div className="stat-value">{overall.totalClasses}</div>
          <div className="stat-change">Scheduled till now</div>
        </div>

        <div className="stat-card warning">
          <div className="stat-icon-wrap"><CheckCircle2 size={22} /></div>
          <div className="stat-label">Attended</div>
          <div className="stat-value">{overall.totalAttended}</div>
          <div className="stat-change">Classes present</div>
        </div>

        <div className="stat-card danger">
          <div className="stat-icon-wrap"><AlertCircle size={22} /></div>
          <div className="stat-label">Goal (75%)</div>
          <div className="stat-value">+{overall.classesNeeded}</div>
          <div className="stat-change">Next classes needed</div>
        </div>
      </div>

      <div className="grid-3" style={{ gridTemplateColumns: '2fr 1fr', marginBottom: '24px' }}>
        {/* Subject-wise Table */}
        <div className="card">
          <div className="card-header">
            <div>
              <h3 className="card-title">Subject-wise Attendance</h3>
              <p className="card-subtitle">Detailed breakdown of your attendance status</p>
            </div>
            <button className="btn btn-secondary btn-sm" onClick={() => navigate('/analytics')}>View Full Analytics</button>
          </div>

          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Subject</th>
                  <th>Type</th>
                  <th>Attended</th>
                  <th>Total</th>
                  <th>Percentage</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filteredStats.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                      <div className="flex-center" style={{ flexDirection: 'column', gap: '8px' }}>
                        <BarChart3 size={32} opacity={0.5} />
                        <p>No matching subjects found.</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredStats.map(sub => (
                    <tr key={sub.id}>
                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{sub.name}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{sub.code}</div>
                      </td>
                      <td>
                        <span className={`badge ${sub.type === 'Theory' ? 'badge-primary' : 'badge-neutral'}`}>
                          {sub.type}
                        </span>
                      </td>
                      <td className="fw-700">{sub.attended}</td>
                      <td>{sub.total}</td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <div className="progress-bar" style={{ width: '60px' }}>
                            <div
                              className="progress-fill"
                              style={{
                                width: `${sub.pct}%`,
                                backgroundColor: sub.pct >= 75 ? 'var(--success)' : sub.pct >= 65 ? 'var(--warning)' : 'var(--danger)'
                              }}
                            />
                          </div>
                          <span className="fw-700" style={{ color: sub.pct >= 75 ? 'var(--success)' : sub.pct >= 65 ? 'var(--warning)' : 'var(--danger)' }}>
                            {sub.pct}%
                          </span>
                        </div>
                      </td>
                      <td>{getStatusBadge(sub.pct)}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Right Sidebar Info */}
        <div className="flex" style={{ flexDirection: 'column', gap: '20px' }}>
          <div className="card" style={{ background: 'var(--primary-bg)', borderColor: 'rgba(79,70,229,0.2)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px', color: 'var(--primary)' }}>
              <Info size={18} />
              <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Quick Tip</h4>
            </div>
            <p style={{ fontSize: '13px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
              Maintain at least <strong>75%</strong> attendance in all subjects to stay eligible for final examinations.
            </p>
          </div>

          <div className="card">
            <h3 className="card-title" style={{ marginBottom: '16px' }}>Upcoming Classes</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {[
                { time: '10:00 AM', sub: 'Mathematics', room: 'R-201' },
                { time: '11:30 AM', sub: 'Physics Lab', room: 'L-104' },
                { time: '02:00 PM', sub: 'Web Dev', room: 'R-402' },
              ].map((c, i) => (
                <div key={i} style={{ display: 'flex', gap: '12px', padding: '10px', borderRadius: 'var(--radius)', background: 'var(--surface2)' }}>
                  <div style={{ width: '3px', borderRadius: '3px', background: 'var(--primary)' }}></div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--text-primary)' }}>{c.sub}</div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '2px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>{c.time}</span>
                      <span style={{ fontSize: '11px', fontWeight: 600, color: 'var(--primary)' }}>{c.room}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
