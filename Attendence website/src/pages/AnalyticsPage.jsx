import React from 'react'
import { useApp } from '../context/AppContext'
import { 
  Chart as ChartJS, ArcElement, Tooltip, Legend, 
  CategoryScale, LinearScale, PointElement, LineElement, 
  BarElement, Title, Filler 
} from 'chart.js'
import { Pie, Line, Bar } from 'react-chartjs-2'
import { AlertCircle, TrendingUp, Calendar, Info, FileDown, CheckCircle2, Target } from 'lucide-react'
import { exportToPDF, exportToExcel } from '../utils/exportUtils'

ChartJS.register(
  ArcElement, Tooltip, Legend, 
  CategoryScale, LinearScale, PointElement, LineElement, 
  BarElement, Title, Filler
)

export default function AnalyticsPage() {
  const { getSubjectStats, getOverallStats, attendance, user } = useApp()
  
  const stats = getSubjectStats()
  const overall = getOverallStats()

  if (Object.keys(attendance).length === 0) {
    return (
      <div className="page-enter">
        <div className="page-header">
          <div>
            <h2 className="page-title">Attendance Analytics</h2>
            <p className="page-desc">Visual insights and performance metrics</p>
          </div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '60px 20px', marginTop: '24px' }}>
          <div className="empty-state-icon" style={{ margin: '0 auto 20px', background: 'var(--surface2)', color: 'var(--text-muted)' }}>
            <TrendingUp size={40} />
          </div>
          <h3 style={{ fontSize: '20px', fontWeight: 700, marginBottom: '10px' }}>No attendance data available yet</h3>
          <p style={{ color: 'var(--text-secondary)', maxWidth: '400px', margin: '0 auto' }}>
            Start marking your attendance in the Attendance tab to see visual insights and performance metrics here.
          </p>
        </div>
      </div>
    )
  }

  const handleExportPDF = () => exportToPDF(stats, user?.name || 'Student')
  const handleExportExcel = () => exportToExcel(stats)

  // 1. Subject-wise attendance bar chart
  const barData = {
    labels: stats.map(s => s.name),
    datasets: [{
      label: 'Attendance %',
      data: stats.map(s => s.pct),
      backgroundColor: stats.map(s => s.pct >= s.minAttendance ? 'rgba(34, 197, 94, 0.6)' : 'rgba(239, 68, 68, 0.6)'),
      borderColor: stats.map(s => s.pct >= s.minAttendance ? '#22C55E' : '#EF4444'),
      borderWidth: 1,
      borderRadius: 6
    }]
  }

  // 2. Overall attendance pie chart (Present vs Absent)
  const pieData = {
    labels: ['Attended', 'Missed'],
    datasets: [{
      data: [overall.totalAttended, overall.totalClasses - overall.totalAttended],
      backgroundColor: ['#4F46E5', '#E2E8F0'],
      borderWidth: 0,
      hoverOffset: 4
    }]
  }

  // 3. Attendance trend line graph (existing)
  const sortedDates = Object.keys(attendance).sort().slice(-7)
  const lineData = {
    labels: sortedDates.map(d => new Date(d).toLocaleDateString(undefined, { weekday: 'short' })),
    datasets: [{
      label: 'Classes Attended',
      data: sortedDates.map(date => {
        const dayData = attendance[date] || {}
        return Object.values(dayData).filter(v => v === 'present').length
      }),
      borderColor: '#4F46E5',
      backgroundColor: 'rgba(79, 70, 229, 0.1)',
      fill: true,
      tension: 0.4,
    }]
  }

  const criticalSubjects = stats.filter(s => s.pct < 75 && s.total > 0)

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h2 className="page-title">Attendance Analytics</h2>
          <p className="page-desc">Visual insights and performance metrics</p>
        </div>
        <div className="flex gap-2">
          <button className="btn btn-secondary" onClick={handleExportPDF}>
            <FileDown size={18} /> PDF Report
          </button>
          <button className="btn btn-secondary" onClick={handleExportExcel}>
            <FileDown size={18} /> Excel Report
          </button>
        </div>
      </div>

      <div className="grid-3" style={{ marginBottom: '24px' }}>
        <div className="card" style={{ background: 'var(--primary-bg)', borderColor: 'rgba(79,70,229,0.2)' }}>
          <div className="flex-center" style={{ flexDirection: 'column', textAlign: 'center', height: '100%' }}>
            <Target size={32} style={{ color: 'var(--primary)', marginBottom: '12px' }} />
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: 'var(--primary)' }}>Attendance Prediction</h4>
            <div style={{ fontSize: '32px', fontWeight: 900, margin: '8px 0' }}>
              {overall.classesNeeded > 0 ? `+${overall.classesNeeded}` : 'On Track'}
            </div>
            <p style={{ fontSize: '12px', color: 'var(--text-secondary)' }}>
              {overall.classesNeeded > 0 
                ? `Attend next ${overall.classesNeeded} classes to reach 75% goal`
                : 'Great! You have maintained the 75% attendance criteria.'}
            </p>
          </div>
        </div>

        <div className="card" style={{ gridColumn: 'span 2' }}>
          <h3 className="card-title" style={{ marginBottom: '16px' }}>Subject-wise Attendance</h3>
          <div style={{ height: '200px' }}>
            <Bar 
              data={barData} 
              options={{ 
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { y: { beginAtZero: true, max: 100 } }
              }} 
            />
          </div>
        </div>
      </div>

      <div className="grid-2" style={{ marginBottom: '24px' }}>
        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '20px' }}>Overall Attendance (Present vs Absent)</h3>
          <div className="chart-container" style={{ height: '250px' }}>
            <Pie data={pieData} options={{ maintainAspectRatio: false }} />
          </div>
        </div>

        <div className="card">
          <h3 className="card-title" style={{ marginBottom: '20px' }}>Daily Attendance Trend</h3>
          <div className="chart-container" style={{ height: '250px' }}>
            <Line 
              data={lineData} 
              options={{ 
                maintainAspectRatio: false,
                scales: { y: { beginAtZero: true, ticks: { stepSize: 1 } } }
              }} 
            />
          </div>
        </div>
      </div>

      <h3 className="card-title" style={{ marginBottom: '16px' }}>Warnings & Alerts</h3>
      <div className="grid-3">
        {criticalSubjects.length === 0 ? (
          <div className="card" style={{ gridColumn: 'span 3', textAlign: 'center', padding: '40px' }}>
            <CheckCircle2 size={40} style={{ color: 'var(--success)', margin: '0 auto 16px' }} />
            <p style={{ fontWeight: 600 }}>All Good! No subjects are below the 75% threshold.</p>
          </div>
        ) : (
          criticalSubjects.map(s => (
            <div key={s.id} className="card" style={{ borderLeft: '4px solid var(--danger)' }}>
              <div style={{ display: 'flex', gap: '12px' }}>
                <AlertCircle size={20} style={{ color: 'var(--danger)', flexShrink: 0 }} />
                <div>
                  <h4 style={{ fontSize: '14px', fontWeight: 700 }}>{s.name}</h4>
                  <p style={{ fontSize: '24px', fontWeight: 900, color: 'var(--danger)', margin: '4px 0' }}>{s.pct}%</p>
                  <p style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                    Below 75% threshold. Needs immediate attention.
                  </p>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}
