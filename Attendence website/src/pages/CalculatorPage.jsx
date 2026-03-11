import React, { useState, useEffect } from 'react'
import { useApp } from '../context/AppContext'
import { 
  Calculator, TrendingUp, Info, AlertTriangle, 
  CheckCircle2, MinusCircle, RefreshCw, HelpCircle 
} from 'lucide-react'

export default function CalculatorPage() {
  const { getOverallStats, getSubjectStats } = useApp()
  const overall = getOverallStats()
  const subStats = getSubjectStats()

  const [attended, setAttended] = useState(overall.totalAttended)
  const [total, setTotal] = useState(overall.totalClasses)
  const [target, setTarget] = useState(75)
  const [result, setResult] = useState(null)

  useEffect(() => {
    calculate()
  }, [attended, total, target])

  const calculate = () => {
    const pct = total > 0 ? (attended / total) * 100 : 0
    let message = ''
    let type = ''
    let value = 0

    if (pct < target) {
      // (attended + x) / (total + x) = target / 100
      // 100 * attended + 100x = target * total + target * x
      // (100 - target)x = target * total - 100 * attended
      // x = (target * total - 100 * attended) / (100 - target)
      value = Math.max(0, Math.ceil((target * total - 100 * attended) / (100 - target)))
      message = `To reach ${target}%, you must attend the next ${value} classes without missing any.`
      type = 'need'
    } else {
      // attended / (total + x) = target / 100
      // 100 * attended = target * total + target * x
      // target * x = 100 * attended - target * total
      // x = (100 * attended - target * total) / target
      value = Math.max(0, Math.floor((100 * attended - target * total) / target))
      message = `You can miss the next ${value} classes and still maintain ${target}% attendance.`
      type = 'bunk'
    }

    setResult({ pct: Math.round(pct), value, message, type })
  }

  return (
    <div className="page-enter">
      <div className="page-header">
        <div>
          <h2 className="page-title">Attendance Calculator</h2>
          <p className="page-desc">Predict and plan your target attendance</p>
        </div>
      </div>

      <div className="grid-2">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Calculator Inputs</h3>
            <button className="btn btn-ghost btn-sm" onClick={() => {
              setAttended(overall.totalAttended)
              setTotal(overall.totalClasses)
            }}>
              <RefreshCw size={14} style={{ marginRight: '6px' }} /> Sync with Data
            </button>
          </div>

          <div className="form-group">
            <label className="form-label">Total Classes Attended</label>
            <input 
              type="number" 
              className="form-input" 
              value={attended} 
              onChange={e => setAttended(parseInt(e.target.value) || 0)} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Total Classes Conducted</label>
            <input 
              type="number" 
              className="form-input" 
              value={total} 
              onChange={e => setTotal(parseInt(e.target.value) || 0)} 
            />
          </div>

          <div className="form-group">
            <label className="form-label">Target Percentage (%)</label>
            <select 
              className="form-select" 
              value={target} 
              onChange={e => setTarget(parseInt(e.target.value))}
            >
              <option value="60">60%</option>
              <option value="65">65%</option>
              <option value="70">70%</option>
              <option value="75">75% (Recommended)</option>
              <option value="80">80%</option>
              <option value="85">85%</option>
              <option value="90">90%</option>
            </select>
          </div>

          <div className="alert alert-primary mt-4">
            <HelpCircle size={18} className="alert-icon" />
            <p>Adjust these numbers to simulate your future attendance scenarios.</p>
          </div>
        </div>

        <div>
          <div className="calc-result" style={{ background: result?.type === 'bunk' ? 'linear-gradient(135deg, #059669, #10B981)' : 'linear-gradient(135deg, #3730A3, #4F46E5)' }}>
            <div className="calc-pct">{result?.pct}%</div>
            <div className="calc-label">Calculated Attendance</div>
            <div className="calc-status">
              {result?.type === 'need' ? (
                <>Status: <strong style={{ color: '#FEE2E2' }}>Below Target</strong></>
              ) : (
                <>Status: <strong style={{ color: '#D1FAE5' }}>Safe Zone</strong></>
              )}
            </div>
          </div>

          <div className="card mt-4" style={{ border: '2px solid', borderColor: result?.type === 'bunk' ? 'var(--success)' : 'var(--primary)' }}>
            <div style={{ display: 'flex', gap: '16px' }}>
              <div style={{ 
                width: '48px', height: '48px', borderRadius: '12px',
                background: result?.type === 'bunk' ? 'var(--success-bg)' : 'var(--primary-bg)',
                color: result?.type === 'bunk' ? 'var(--success)' : 'var(--primary)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
              }}>
                {result?.type === 'bunk' ? <CheckCircle2 size={24} /> : <TrendingUp size={24} />}
              </div>
              <div>
                <h4 style={{ fontSize: '16px', fontWeight: 800, marginBottom: '6px' }}>
                  {result?.type === 'bunk' ? 'Bunk Predictor' : 'Recovery Goal'}
                </h4>
                <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.5 }}>
                  {result?.message}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card mt-4">
        <h3 className="card-title" style={{ marginBottom: '20px' }}>Subject-wise Bunk Check</h3>
        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Subject</th>
                <th>Current %</th>
                <th>Min. Required</th>
                <th>Status</th>
                <th>Can Bunk?</th>
              </tr>
            </thead>
            <tbody>
              {subStats.map(s => {
                const canBunk = s.pct >= s.minAttendance && s.total > 0
                  ? Math.floor((100 * s.attended - s.minAttendance * s.total) / s.minAttendance)
                  : 0
                const need = s.pct < s.minAttendance && s.total > 0
                  ? Math.ceil((s.minAttendance * s.total - 100 * s.attended) / (100 - s.minAttendance))
                  : 0
                
                return (
                  <tr key={s.id}>
                    <td className="fw-700">{s.name}</td>
                    <td style={{ color: s.pct >= s.minAttendance ? 'var(--success)' : 'var(--danger)', fontWeight: 700 }}>{s.pct}%</td>
                    <td className="text-muted">{s.minAttendance}%</td>
                    <td>
                      {s.pct >= s.minAttendance 
                        ? <span className="badge badge-success">Safe</span> 
                        : <span className="badge badge-danger">Critical</span>}
                    </td>
                    <td>
                      {s.pct >= s.minAttendance ? (
                        <span style={{ color: 'var(--success)', fontWeight: 600 }}>{canBunk} classes</span>
                      ) : (
                        <span style={{ color: 'var(--danger)', fontWeight: 600 }}>Need {need} more</span>
                      )}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
